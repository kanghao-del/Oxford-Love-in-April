#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const QA_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(QA_DIR, "..");
const HTML_PATH = path.join(ROOT, "index.html");
const DATA_PATH = path.join(ROOT, "story-data.js");

const EXPECTED = Object.freeze({
  dialogues: 196,
  vocabulary: 64,
  expressions: 44,
  expressionGroups: [12, 12, 10, 10],
  liaisons: 30,
  choices: 42,
  endings: 3,
});

const checks = [];
const diagnostics = [];

function addCheck(ok, label, detail = "") {
  checks.push({ ok: Boolean(ok), label, detail: String(detail || "") });
}

function addDiagnostic(message) {
  diagnostics.push(String(message));
}

function readText(file, label) {
  try {
    if (!fs.existsSync(file)) {
      addCheck(false, `${label} 存在`, `未找到 ${path.relative(ROOT, file)}`);
      return "";
    }
    const text = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
    addCheck(text.trim().length > 0, `${label} 存在`, `${path.relative(ROOT, file)}，${text.length} 字符`);
    return text;
  } catch (error) {
    addCheck(false, `${label} 可读取`, error?.message || error);
    return "";
  }
}

function normalizeKey(value) {
  return String(value ?? "").replace(/[^a-z0-9]/gi, "").toLowerCase();
}

function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function preview(value, max = 72) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function isObject(value) {
  return value !== null && typeof value === "object";
}

function isPlainObject(value) {
  return isObject(value) && !Array.isArray(value) && Object.prototype.toString.call(value) === "[object Object]";
}

function walkRoots(roots, visitor) {
  const seen = new WeakSet();

  function visit(value, pathParts = [], parent = null, key = null, ancestors = []) {
    if (!isObject(value) || seen.has(value)) return;
    seen.add(value);
    visitor(value, pathParts, parent, key, ancestors);

    const nextAncestors = [...ancestors, value];
    if (Array.isArray(value)) {
      value.forEach((child, index) => {
        if (isObject(child)) visit(child, [...pathParts, index], value, index, nextAncestors);
      });
      return;
    }

    for (const [childKey, child] of Object.entries(value)) {
      if (isObject(child)) {
        visit(child, [...pathParts, childKey], value, childKey, nextAncestors);
      }
    }
  }

  roots.forEach((root, index) => visit(root, [`$root${index}`]));
}

function evaluateStoryData(source) {
  if (!source.trim()) return { roots: [], error: "story-data.js 为空或不存在" };

  const declaredNames = new Set();
  const declarationPattern = /\b(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/g;
  for (const match of source.matchAll(declarationPattern)) declaredNames.add(match[1]);

  let transformed = source
    .replace(/^\s*export\s+default\s+/gm, "globalThis.__qaDefaultExport = ")
    .replace(/^\s*export\s+(?=(?:const|let|var|function|class)\b)/gm, "")
    .replace(/^\s*export\s*\{[^}]*\}\s*;?\s*$/gm, "");

  const exposures = [...declaredNames]
    .map((name) => `${JSON.stringify(name)}:(typeof ${name}==="undefined"?undefined:${name})`)
    .join(",");
  transformed += `\n;globalThis.__qaDeclared={${exposures}};`;

  const sandbox = {
    module: { exports: {} },
    exports: {},
    console: Object.freeze({ log() {}, warn() {}, error() {} }),
    setTimeout() {
      throw new Error("story-data.js 不应在解析时启动定时器");
    },
    clearTimeout() {},
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;

  try {
    const context = vm.createContext(sandbox, {
      name: "story-data-qa",
      codeGeneration: { strings: false, wasm: false },
    });
    new vm.Script(transformed, { filename: DATA_PATH }).runInContext(context, { timeout: 2000 });

    const candidates = [
      sandbox.module?.exports,
      sandbox.exports,
      sandbox.__qaDefaultExport,
      sandbox.STORY_DATA,
      sandbox.storyData,
      sandbox.GAME_DATA,
      sandbox.gameData,
      sandbox.OXFORD_DATA,
      sandbox.oxfordData,
      sandbox.__qaDeclared,
    ];

    const roots = [];
    const seen = new WeakSet();
    const addRoot = (value) => {
      if (!isObject(value) || seen.has(value)) return;
      seen.add(value);
      if (isPlainObject(value) && Object.keys(value).length === 0) return;
      roots.push(value);
    };

    for (const candidate of candidates) {
      if (!isObject(candidate)) continue;
      if (candidate === sandbox.__qaDeclared) {
        Object.values(candidate).forEach(addRoot);
      } else {
        addRoot(candidate);
      }
    }

    return roots.length
      ? { roots, error: "" }
      : { roots: [], error: "脚本已执行，但没有发现可分析的数据对象" };
  } catch (error) {
    return { roots: [], error: error?.stack || error?.message || String(error) };
  }
}

function pathString(parts) {
  return parts
    .map((part, index) => (typeof part === "number" ? `[${part}]` : index === 0 ? part : `.${part}`))
    .join("");
}

function getTextField(object) {
  for (const key of ["text", "en", "line", "dialogue", "content", "sentence", "transcript"]) {
    if (typeof object?.[key] === "string" && object[key].trim()) return object[key];
  }
  return "";
}

function getSpeaker(object) {
  for (const key of ["speaker", "character", "speakerName", "actor", "voice"]) {
    if (typeof object?.[key] === "string" && object[key].trim()) return object[key];
  }
  return "";
}

function isDialogueObject(object) {
  if (!isPlainObject(object)) return false;
  const text = getTextField(object);
  if (!text) return false;
  const type = normalizeKey(object.type ?? object.kind ?? object.nodeType);
  return Boolean(getSpeaker(object)) || ["dialogue", "dialog", "line", "speech", "narration"].includes(type);
}

function itemSignature(value, fallback = "") {
  if (typeof value === "string" || typeof value === "number") {
    return normalizeText(value || fallback);
  }
  if (!isObject(value)) return normalizeText(fallback);
  for (const key of [
    "id",
    "word",
    "term",
    "phrase",
    "expression",
    "natural",
    "text",
    "line",
    "liaison",
    "pattern",
    "title",
    "name",
  ]) {
    if (typeof value[key] === "string" && value[key].trim()) {
      return `${normalizeKey(key)}:${normalizeText(value[key])}`;
    }
  }
  return normalizeText(fallback || JSON.stringify(value));
}

function looksLikeVocabItem(object) {
  if (!isPlainObject(object)) return false;
  const keys = Object.keys(object).map(normalizeKey);
  const hasTerm = keys.some((key) => ["word", "term", "headword", "vocab"].includes(key));
  const hasDetail = keys.some((key) =>
    ["definition", "meaning", "translation", "cn", "ipa", "example", "collocation"].includes(key),
  );
  return hasTerm || hasDetail;
}

function looksLikeExpressionItem(object) {
  if (!isPlainObject(object) || isDialogueObject(object)) return false;
  const keys = Object.keys(object).map(normalizeKey);
  return keys.some((key) =>
    ["phrase", "expression", "natural", "improved", "original", "explanation", "usage"].includes(key),
  );
}

function looksLikeLiaisonItem(object) {
  if (!isPlainObject(object)) return false;
  const keys = Object.keys(object).map(normalizeKey);
  return keys.some((key) =>
    ["liaison", "linking", "connectedspeech", "phonetic", "pronunciation", "explanation"].includes(key),
  );
}

function collectCollectionItems(value, kind, output, fallbackKey = "", category = "") {
  if (value == null) return;
  const targetSet = category
    ? output.groups.get(category) ?? new Set()
    : null;
  if (category && !output.groups.has(category)) output.groups.set(category, targetSet);

  const add = (item, fallback = fallbackKey) => {
    const signature = itemSignature(item, fallback);
    if (!signature) return;
    output.items.add(signature);
    if (targetSet) targetSet.add(signature);
  };

  if (typeof value === "string" || typeof value === "number") {
    add(value);
    return;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === "string" || typeof item === "number") {
        add(item);
      } else if (
        (kind === "vocab" && looksLikeVocabItem(item)) ||
        (kind === "expression" && looksLikeExpressionItem(item)) ||
        (kind === "liaison" && looksLikeLiaisonItem(item))
      ) {
        add(item);
        if (kind === "expression" && typeof item.category === "string") {
          const itemCategory = item.category.trim();
          if (itemCategory) {
            if (!output.groups.has(itemCategory)) output.groups.set(itemCategory, new Set());
            output.groups.get(itemCategory).add(itemSignature(item));
          }
        }
      } else if (isObject(item)) {
        collectCollectionItems(item, kind, output, fallbackKey, category);
      }
    }
    return;
  }

  if (!isPlainObject(value)) return;
  if (
    (kind === "vocab" && looksLikeVocabItem(value)) ||
    (kind === "expression" && looksLikeExpressionItem(value)) ||
    (kind === "liaison" && looksLikeLiaisonItem(value))
  ) {
    add(value);
    return;
  }

  for (const [childKey, child] of Object.entries(value)) {
    const childCategory = kind === "expression" && !category ? childKey : category;
    if (typeof child === "string" || typeof child === "number") {
      add(child, childKey);
    } else {
      collectCollectionItems(child, kind, output, childKey, childCategory);
    }
  }
}

function collectMetrics(roots) {
  const dialogues = [];
  const vocabulary = { items: new Set(), groups: new Map() };
  const expressions = { items: new Set(), groups: new Map() };
  const liaisons = { items: new Set(), groups: new Map() };
  const choices = new Set();

  const vocabKeys = new Set(["vocab", "vocabulary", "vocabularies", "words", "wordbank", "vocabbank"]);
  const expressionKeys = new Set([
    "expression",
    "expressions",
    "expressionbank",
    "naturalexpressions",
    "expressioncategories",
    "phrases",
  ]);
  const liaisonKeys = new Set([
    "liaison",
    "liaisons",
    "connected",
    "connectedspeech",
    "linking",
    "linkingsounds",
    "listening",
    "pronunciation",
  ]);

  walkRoots(roots, (object, parts) => {
    if (isDialogueObject(object)) {
      dialogues.push({
        object,
        path: pathString(parts),
        text: getTextField(object),
        speaker: getSpeaker(object),
      });
    }

    if (Array.isArray(object)) return;
    for (const [key, value] of Object.entries(object)) {
      const normalized = normalizeKey(key);
      if (vocabKeys.has(normalized)) collectCollectionItems(value, "vocab", vocabulary, key);
      if (expressionKeys.has(normalized)) collectCollectionItems(value, "expression", expressions, key);
      if (liaisonKeys.has(normalized)) collectCollectionItems(value, "liaison", liaisons, key);
      if (["choices", "options", "answers"].includes(normalized) && Array.isArray(value)) {
        value.forEach((choice, index) => choices.add(itemSignature(choice, `${pathString(parts)}.${key}[${index}]`)));
      }
    }
  });

  return { dialogues, vocabulary, expressions, liaisons, choices };
}

function isNodeLike(object) {
  if (!isPlainObject(object)) return false;
  const keys = Object.keys(object).map(normalizeKey);
  const type = normalizeKey(object.type ?? object.kind ?? object.nodeType);
  return (
    isDialogueObject(object) ||
    keys.some((key) => ["choices", "options", "next", "nextid", "nextnode", "nextscene"].includes(key)) ||
    ["node", "scene", "ending", "end"].includes(type)
  );
}

function graphAnalysis(roots) {
  const records = [];
  const byId = new Map();
  const byObject = new WeakMap();
  const nodeContainerKeys = new Set([
    "nodes",
    "scenes",
    "story",
    "chapters",
    "episodes",
    "dialogues",
    "endings",
  ]);

  function addNode(id, object, nodePath) {
    const normalizedId = String(id ?? "").trim();
    if (!normalizedId || !isPlainObject(object)) return;
    if (byObject.has(object)) {
      byId.set(normalizedId, byObject.get(object));
      return;
    }
    const record = { id: normalizedId, object, path: nodePath, edges: [] };
    records.push(record);
    byId.set(normalizedId, record);
    byObject.set(object, record);
  }

  walkRoots(roots, (object, parts, parent, key) => {
    if (!isPlainObject(object)) return;
    const explicitId = object.id ?? object.nodeId ?? object.sceneId ?? object.key;
    if (explicitId != null && isNodeLike(object)) addNode(explicitId, object, pathString(parts));

    const parentKey = parts.length >= 2 ? normalizeKey(parts.at(-2)) : "";
    if (
      typeof key === "string" &&
      nodeContainerKeys.has(parentKey) &&
      isNodeLike(object)
    ) {
      addNode(key, object, pathString(parts));
    }
  });

  // Fallback for a flat array of node-like objects without explicit ids.
  if (records.length === 0) {
    walkRoots(roots, (object, parts, parent, key) => {
      if (isPlainObject(object) && Array.isArray(parent) && isNodeLike(object)) {
        addNode(key, object, pathString(parts));
      }
    });
  }

  const nextFields = new Set(["next", "nextid", "nextnode", "nextscene", "nextchapter"]);
  const pointers = [];

  function collectPointers(value, owner, parts = [], arrayAncestors = []) {
    if (!isObject(value)) return;
    const nextArrays = Array.isArray(value) ? [...arrayAncestors, value] : arrayAncestors;

    if (Array.isArray(value)) {
      value.forEach((child, index) => collectPointers(child, owner, [...parts, index], nextArrays));
      return;
    }

    for (const [key, child] of Object.entries(value)) {
      const normalized = normalizeKey(key);
      if (nextFields.has(normalized)) {
        const targets = Array.isArray(child) ? child : [child];
        for (const target of targets) {
          pointers.push({
            owner,
            fieldPath: `${owner.path}.${[...parts, key].join(".")}`,
            target,
            arrays: nextArrays,
          });
        }
      }
      if (isObject(child) && byObject.get(child) !== owner) {
        collectPointers(child, owner, [...parts, key], nextArrays);
      }
    }
  }

  records.forEach((record) => collectPointers(record.object, record));

  const terminalSentinels = new Set(["end", "ending", "finish", "finished", "complete", "completed", "null"]);
  const invalidPointers = [];
  for (const pointer of pointers) {
    const target = pointer.target;
    let valid = false;
    let targetRecord = null;

    if (target == null || target === "") {
      valid = true;
    } else if (isPlainObject(target)) {
      targetRecord = byObject.get(target) ?? null;
      valid = Boolean(targetRecord);
    } else if (typeof target === "number") {
      targetRecord = byId.get(String(target)) ?? null;
      valid =
        Boolean(targetRecord) ||
        (Number.isInteger(target) &&
          target >= 0 &&
          pointer.arrays.some((array) => target < array.length));
    } else if (typeof target === "string") {
      const trimmed = target.trim();
      targetRecord = byId.get(trimmed) ?? null;
      valid = Boolean(targetRecord) || terminalSentinels.has(normalizeKey(trimmed));
    }

    if (!valid) {
      invalidPointers.push(pointer);
    } else if (targetRecord) {
      pointer.owner.edges.push(targetRecord);
    }
  }

  const starts = new Set();
  const startKeys = new Set([
    "start",
    "startid",
    "startnode",
    "initial",
    "initialnode",
    "entry",
    "entrynode",
    "firstnode",
  ]);
  walkRoots(roots, (object) => {
    if (Array.isArray(object)) return;
    for (const [key, value] of Object.entries(object)) {
      if (!startKeys.has(normalizeKey(key))) continue;
      if (isPlainObject(value) && byObject.has(value)) starts.add(byObject.get(value));
      if (typeof value === "string" || typeof value === "number") {
        const record = byId.get(String(value));
        if (record) starts.add(record);
      }
    }
  });
  if (starts.size === 0 && records.length > 0) starts.add(records[0]);

  const endings = records.filter((record) => {
    const object = record.object;
    const type = normalizeKey(object.type ?? object.kind ?? object.nodeType ?? object.status);
    const selectorLike = /(selector|router|chooser|choice)/i.test(record.id) || type === "selector";
    if (selectorLike) return false;
    return (
      object.ending === true ||
      object.isEnding === true ||
      ["end", "ending", "finale"].includes(type) ||
      /(^|[_-])(end|ending)([_-]|$)/i.test(record.id) ||
      /^(good|bad|neutral|true|best).*end/i.test(record.id)
    );
  });

  const reachable = new Set();
  const queue = [...starts];
  while (queue.length) {
    const current = queue.shift();
    if (!current || reachable.has(current)) continue;
    reachable.add(current);
    current.edges.forEach((edge) => {
      if (!reachable.has(edge)) queue.push(edge);
    });
  }

  return {
    records,
    pointers,
    invalidPointers,
    starts: [...starts],
    endings,
    reachableEndings: endings.filter((ending) => reachable.has(ending)),
  };
}

function findExternalRequests(htmlSource, dataSource) {
  const findings = new Set();
  const add = (kind, value) => findings.add(`${kind}: ${preview(value, 110)}`);

  const tagPattern = /<(script|img|audio|video|source|iframe|link)\b[^>]*?\b(src|href|poster)\s*=\s*(["'])(.*?)\3/gis;
  for (const match of htmlSource.matchAll(tagPattern)) {
    if (/^https?:\/\//i.test(match[4].trim()) || /^\/\//.test(match[4].trim())) {
      add(`<${match[1]}> ${match[2]}`, match[4]);
    }
  }

  const combined = `${htmlSource}\n${dataSource}`;
  const requestPatterns = [
    [/\bfetch\s*\(\s*(["'`])((?:https?:)?\/\/.*?)\1/gis, "fetch"],
    [/\b(?:axios\.(?:get|post|put|patch|delete)|XMLHttpRequest|WebSocket|EventSource)\b[^\n]{0,180}?(https?:\/\/[^\s"'`<>)]+)/gis, "network API"],
    [/\bimport\s*\(\s*(["'`])((?:https?:)?\/\/.*?)\1/gis, "dynamic import"],
    [/\burl\s*\(\s*(["']?)((?:https?:)?\/\/.*?)\1\s*\)/gis, "CSS url"],
  ];
  for (const [pattern, kind] of requestPatterns) {
    for (const match of combined.matchAll(pattern)) add(kind, match[2] || match[1] || match[0]);
  }

  const genericUrls = combined.match(/https?:\/\/[^\s"'`<>)]+/gi) ?? [];
  for (const url of genericUrls) {
    if (/^https?:\/\/www\.w3\.org\//i.test(url)) continue;
    add("URL", url);
  }
  return [...findings];
}

function canvasChecks(htmlSource) {
  const hasDesktopSize =
    /(?:1440\s*[,x×]\s*900|(?:width|w)\s*[:=]\s*1440[\s\S]{0,100}(?:height|h)\s*[:=]\s*900)/i.test(
      htmlSource,
    ) ||
    (/\b1440\b/.test(htmlSource) && /\b900\b/.test(htmlSource));
  const hasMobileSize =
    /(?:390\s*[,x×]\s*867|(?:width|w)\s*[:=]\s*390[\s\S]{0,100}(?:height|h)\s*[:=]\s*867)/i.test(
      htmlSource,
    ) ||
    (/\b390\b/.test(htmlSource) && /\b867\b/.test(htmlSource));
  const hasContainScale =
    /Math\s*\.\s*min\s*\(/.test(htmlSource) &&
    /(innerWidth|clientWidth|viewport|availableWidth)/i.test(htmlSource) &&
    /(innerHeight|clientHeight|availableHeight)/i.test(htmlSource) &&
    /(scale\s*\(|transform\s*[:=]|--scale|setTransform)/i.test(htmlSource);
  const hasLetterbox =
    hasContainScale &&
    /(letterbox|contain|margin\s*:\s*auto|translate\s*\(|translateX\s*\(|translateY\s*\(|left\s*:\s*50%|top\s*:\s*50%)/i.test(
      htmlSource,
    );
  const hasResizeHandling = /(resize|orientationchange|ResizeObserver)/i.test(htmlSource);

  return { hasDesktopSize, hasMobileSize, hasContainScale, hasLetterbox, hasResizeHandling };
}

function embeddedResourceChecks(htmlSource) {
  const imageData = htmlSource.match(/data:image\/[a-z0-9.+-]+(?:;charset=[^;,]+)?;base64,/gi) ?? [];
  const audioData = htmlSource.match(/data:audio\/[a-z0-9.+-]+(?:;codecs?=[^;,]+)?;base64,/gi) ?? [];
  const inlineSvg = /<svg\b[\s\S]*?<\/svg>/i.test(htmlSource);
  return {
    embeddedImages: imageData.length,
    inlineSvg,
    embeddedAudio: audioData.length,
  };
}

function hasAudioPayload(value, embeddedAudioIds) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (/^data:audio\//i.test(trimmed)) return true;
  if (/^[A-Za-z0-9_-]+$/.test(trimmed) && embeddedAudioIds.has(trimmed.replace(/^#/, ""))) return true;
  if (/^#[A-Za-z0-9_-]+$/.test(trimmed) && embeddedAudioIds.has(trimmed.slice(1))) return true;
  return false;
}

function extractEmbeddedAudioIds(htmlSource) {
  const ids = new Set();
  const audioTagPattern = /<(audio|source)\b([^>]*)>/gis;
  for (const match of htmlSource.matchAll(audioTagPattern)) {
    const attributes = match[2];
    if (!/data:audio\//i.test(attributes)) continue;
    const idMatch = attributes.match(/\bid\s*=\s*(["'])(.*?)\1/i);
    if (idMatch?.[2]) ids.add(idMatch[2]);
  }

  // Also accept an <audio id="x"><source src="data:audio..."></audio> structure.
  const wrappedPattern = /<audio\b([^>]*)>[\s\S]*?data:audio\/[\s\S]*?<\/audio>/gis;
  for (const match of htmlSource.matchAll(wrappedPattern)) {
    const idMatch = match[1].match(/\bid\s*=\s*(["'])(.*?)\1/i);
    if (idMatch?.[2]) ids.add(idMatch[2]);
  }
  return ids;
}

function hasTimingValue(value) {
  if (typeof value === "number") return Number.isFinite(value) && value >= 0;
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  if (!isPlainObject(value)) return false;
  const timingKeys = new Set([
    "timing",
    "timings",
    "cue",
    "cues",
    "wordtimings",
    "timestamps",
    "start",
    "end",
    "duration",
    "offset",
    "audiodurationms",
    "offsetms",
    "durationms",
  ]);
  return Object.entries(value).some(([key, child]) => {
    if (!timingKeys.has(normalizeKey(key))) return false;
    if (typeof child === "number") return Number.isFinite(child) && child >= 0;
    if (Array.isArray(child)) return child.length > 0;
    if (isPlainObject(child)) return Object.keys(child).length > 0;
    return child != null && child !== "";
  });
}

function normalizeSourcePath(value) {
  return String(value ?? "")
    .replace(/^\$root\d+/, "$")
    .replace(/\.en$/, "")
    .trim();
}

function extractHtmlAssetRoots(htmlSource) {
  const roots = [];
  const patterns = [
    /\bconst\s+assets\s*=\s*(\{[\s\S]*?\})\s*;\s*root\s*\[/g,
    /\bglobalThis\s*\[\s*["'][^"']*(?:ASSET|AUDIO|VOICE)[^"']*["']\s*\]\s*=\s*(\{[\s\S]*?\})\s*;/gi,
  ];
  const seenJson = new Set();

  for (const pattern of patterns) {
    for (const match of htmlSource.matchAll(pattern)) {
      const json = match[1];
      if (seenJson.has(json)) continue;
      seenJson.add(json);
      try {
        const parsed = JSON.parse(json);
        if (isObject(parsed)) roots.push(parsed);
      } catch {
        // The final HTML may contain ordinary JS object literals. They are
        // ignored here; the official embed_assets.py output is strict JSON.
      }
    }
  }
  return roots;
}

function dialogueAliases(dialogue) {
  const aliases = new Set();
  const object = dialogue.object;
  for (const key of ["id", "dialogueId", "lineId", "nodeId", "audioId", "key"]) {
    if (object[key] != null && String(object[key]).trim()) aliases.add(String(object[key]).trim());
  }
  const lastPathKey = dialogue.path.match(/\.([A-Za-z0-9_$-]+)$/)?.[1];
  if (lastPathKey) aliases.add(lastPathKey);
  const sourcePath = normalizeSourcePath(dialogue.path);
  aliases.add(sourcePath);
  aliases.add(`${sourcePath}.en`);
  aliases.add(normalizeText(dialogue.text));
  return aliases;
}

function audioCoverage(roots, dialogues, htmlSource) {
  const embeddedAudioIds = extractEmbeddedAudioIds(htmlSource);
  const records = [];
  const timingAliases = new Set();
  const audioAliases = new Set();
  const textAliases = new Map();
  const audioKeyWords = /(audio|voice|sound|clip|speech|tts)/i;
  const timingKeyWords = /(timing|timestamp|cue|duration|offset)/i;

  walkRoots(roots, (object, parts, parent, key) => {
    const pathLabel = pathString(parts);
    const pathHasAudio = audioKeyWords.test(pathLabel);
    const pathHasTiming = timingKeyWords.test(pathLabel);

    if (isPlainObject(object)) {
      const aliases = new Set();
      for (const aliasKey of ["id", "dialogueId", "lineId", "nodeId", "key", "audioId"]) {
        if (object[aliasKey] != null && String(object[aliasKey]).trim()) {
          aliases.add(String(object[aliasKey]).trim());
        }
      }
      if (typeof key === "string") aliases.add(key);

      const text = getTextField(object);
      if (text) aliases.add(normalizeText(text));
      if (Array.isArray(object.sourcePaths)) {
        object.sourcePaths.forEach((sourcePath) => {
          if (typeof sourcePath !== "string") return;
          aliases.add(sourcePath);
          aliases.add(normalizeSourcePath(sourcePath));
        });
      }

      let audio = false;
      let timing = hasTimingValue(object);
      for (const [childKey, child] of Object.entries(object)) {
        if (
          hasAudioPayload(child, embeddedAudioIds) &&
          (pathHasAudio || audioKeyWords.test(childKey) || ["datauri", "src", "url"].includes(normalizeKey(childKey)))
        ) {
          audio = true;
        }
        if (timingKeyWords.test(childKey) && hasTimingValue(child)) timing = true;
      }

      if (audio || timing || pathHasAudio || pathHasTiming) {
        records.push({ aliases, text, audio, timing, path: pathLabel });
        for (const alias of aliases) {
          if (audio) audioAliases.add(alias);
          if (timing) timingAliases.add(alias);
        }
        if (text) {
          const normalized = normalizeText(text);
          const current = textAliases.get(normalized) ?? { audio: false, timing: false };
          current.audio ||= audio;
          current.timing ||= timing;
          textAliases.set(normalized, current);
        }
      }
    }

    if (typeof key === "string" && parent && !Array.isArray(parent)) {
      const value = parent[key];
      if (pathHasAudio && hasAudioPayload(value, embeddedAudioIds)) audioAliases.add(key);
      if (pathHasTiming && hasTimingValue(value)) timingAliases.add(key);
    }
  });

  // Capture scalar map entries, which object-only traversal cannot visit directly.
  function scanScalarMaps(value, parts = [], seen = new WeakSet()) {
    if (!isObject(value) || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) {
      value.forEach((child, index) => scanScalarMaps(child, [...parts, index], seen));
      return;
    }
    for (const [key, child] of Object.entries(value)) {
      const label = [...parts, key].join(".");
      if (audioKeyWords.test(label) && hasAudioPayload(child, embeddedAudioIds)) audioAliases.add(key);
      if (timingKeyWords.test(label) && hasTimingValue(child)) timingAliases.add(key);
      if (isObject(child)) scanScalarMaps(child, [...parts, key], seen);
    }
  }
  roots.forEach((root) => scanScalarMaps(root));

  const eleanor = dialogues.filter((dialogue) => normalizeText(dialogue.speaker) === "eleanor");
  const missingAudio = [];
  const missingTiming = [];

  for (const dialogue of eleanor) {
    const aliases = dialogueAliases(dialogue);
    const directAudio = Object.entries(dialogue.object).some(
      ([key, value]) => audioKeyWords.test(key) && hasAudioPayload(value, embeddedAudioIds),
    );
    const directTiming = hasTimingValue(dialogue.object);
    const textRecord = textAliases.get(normalizeText(dialogue.text));
    const mappedAudio =
      directAudio ||
      textRecord?.audio ||
      [...aliases].some((alias) => audioAliases.has(alias));
    const mappedTiming =
      directTiming ||
      textRecord?.timing ||
      [...aliases].some((alias) => timingAliases.has(alias));

    if (!mappedAudio) missingAudio.push(dialogue);
    if (!mappedTiming) missingTiming.push(dialogue);
  }

  return { eleanor, missingAudio, missingTiming, records };
}

function formatExamples(items, formatter, limit = 8) {
  if (!items.length) return "";
  const selected = items.slice(0, limit).map(formatter);
  const suffix = items.length > limit ? `；另有 ${items.length - limit} 项` : "";
  return `${selected.join("；")}${suffix}`;
}

function run() {
  const htmlSource = readText(HTML_PATH, "index.html");
  const dataSource = readText(DATA_PATH, "story-data.js");

  const parsed = evaluateStoryData(dataSource);
  addCheck(
    parsed.roots.length > 0,
    "story-data.js 可解析",
    parsed.roots.length ? `发现 ${parsed.roots.length} 个数据根对象` : preview(parsed.error, 500),
  );
  if (parsed.error && parsed.roots.length === 0) addDiagnostic(parsed.error);

  const metrics = collectMetrics(parsed.roots);
  const expressionGroupCounts = [...metrics.expressions.groups.values()]
    .map((set) => set.size)
    .filter((count) => count > 0)
    .sort((a, b) => b - a);

  addCheck(
    metrics.dialogues.length >= EXPECTED.dialogues,
    `对白不少于 ${EXPECTED.dialogues}`,
    `实际 ${metrics.dialogues.length}`,
  );
  addCheck(
    metrics.vocabulary.items.size >= EXPECTED.vocabulary,
    `词汇不少于 ${EXPECTED.vocabulary}`,
    `实际 ${metrics.vocabulary.items.size}`,
  );
  addCheck(
    metrics.expressions.items.size >= EXPECTED.expressions,
    `表达不少于 ${EXPECTED.expressions}`,
    `实际 ${metrics.expressions.items.size}`,
  );

  const groupRequirementMet =
    expressionGroupCounts.length === EXPECTED.expressionGroups.length &&
    EXPECTED.expressionGroups.every((minimum, index) => expressionGroupCounts[index] >= minimum);
  addCheck(
    groupRequirementMet,
    `表达分为 4 组且达到 ${EXPECTED.expressionGroups.join("/")}`,
    `实际 ${expressionGroupCounts.length ? expressionGroupCounts.join("/") : "未识别到分组"}`,
  );
  addCheck(
    metrics.liaisons.items.size >= EXPECTED.liaisons,
    `连读不少于 ${EXPECTED.liaisons}`,
    `实际 ${metrics.liaisons.items.size}`,
  );
  addCheck(
    metrics.choices.size >= EXPECTED.choices,
    `选择不少于 ${EXPECTED.choices}`,
    `实际 ${metrics.choices.size}`,
  );

  const graph = graphAnalysis(parsed.roots);
  addCheck(graph.records.length > 0, "识别到剧情节点", `实际 ${graph.records.length}`);
  addCheck(
    graph.invalidPointers.length === 0,
    "所有 next 指向有效节点",
    graph.invalidPointers.length
      ? formatExamples(
          graph.invalidPointers,
          (item) => `${item.fieldPath} -> ${preview(item.target)}`,
          12,
        )
      : `检查 ${graph.pointers.length} 个 next 指针`,
  );
  addCheck(
    graph.endings.length >= EXPECTED.endings,
    `至少定义 ${EXPECTED.endings} 个结局`,
    `实际 ${graph.endings.length}${graph.endings.length ? `：${graph.endings.map((item) => item.id).join(", ")}` : ""}`,
  );
  addCheck(
    graph.reachableEndings.length >= EXPECTED.endings,
    `至少 ${EXPECTED.endings} 个结局从起点可达`,
    `起点 ${graph.starts.map((item) => item.id).join(", ") || "未识别"}；可达结局 ${
      graph.reachableEndings.map((item) => item.id).join(", ") || "0"
    }`,
  );

  const storageOk =
    /\blocalStorage\s*\.\s*setItem\s*\(/.test(htmlSource) &&
    /\blocalStorage\s*\.\s*getItem\s*\(/.test(htmlSource);
  addCheck(storageOk, "存在 localStorage 保存与读取", storageOk ? "检测到 setItem/getItem" : "需同时存在 setItem 和 getItem");

  const rates = [0.75, 1, 1.25];
  const missingRates = rates.filter((rate) => {
    const escaped = String(rate).replace(".", "\\.");
    return !new RegExp(`(?:^|[^\\d])${escaped}(?:[^\\d]|$)`).test(htmlSource);
  });
  const playbackRateUsed = /\bplaybackRate\b/.test(htmlSource);
  addCheck(
    missingRates.length === 0 && playbackRateUsed,
    "存在 0.75/1/1.25 倍速",
    `${playbackRateUsed ? "检测到 playbackRate" : "未检测到 playbackRate"}${
      missingRates.length ? `；缺少 ${missingRates.join("/")}` : ""
    }`,
  );

  const canvas = canvasChecks(htmlSource);
  addCheck(canvas.hasDesktopSize, "包含桌面 1440×900 固定画布尺寸");
  addCheck(canvas.hasMobileSize, "包含手机 390×867 固定画布尺寸");
  addCheck(
    canvas.hasContainScale && canvas.hasLetterbox && canvas.hasResizeHandling,
    "存在 letterbox contain 缩放算法",
    [
      canvas.hasContainScale ? "contain 比例缩放" : "缺少 Math.min 宽高比缩放",
      canvas.hasLetterbox ? "居中/letterbox" : "缺少居中或 letterbox",
      canvas.hasResizeHandling ? "响应尺寸变化" : "缺少 resize/orientation 处理",
    ].join("；"),
  );

  const externalRequests = findExternalRequests(htmlSource, dataSource);
  addCheck(
    externalRequests.length === 0,
    "无 http/https 外部请求",
    externalRequests.length ? externalRequests.slice(0, 12).join("；") : "未发现外部 URL 或请求入口",
  );

  const resources = embeddedResourceChecks(htmlSource);
  addCheck(
    resources.embeddedImages > 0 || resources.inlineSvg,
    "HTML 内嵌图片",
    `data:image ${resources.embeddedImages} 个${resources.inlineSvg ? "；另有 inline SVG" : ""}`,
  );
  addCheck(
    resources.embeddedAudio > 0,
    "HTML 内嵌音频",
    `data:audio ${resources.embeddedAudio} 个`,
  );

  const htmlAssetRoots = extractHtmlAssetRoots(htmlSource);
  const coverage = audioCoverage([...parsed.roots, ...htmlAssetRoots], metrics.dialogues, htmlSource);
  addCheck(
    coverage.eleanor.length > 0,
    "识别到 Eleanor 台词",
    `实际 ${coverage.eleanor.length} 条`,
  );
  addCheck(
    coverage.eleanor.length > 0 && coverage.missingAudio.length === 0,
    "所有 Eleanor 台词都有音频映射",
    coverage.missingAudio.length
      ? formatExamples(
          coverage.missingAudio,
          (item) => `${item.path}「${preview(item.text, 46)}」`,
          10,
        )
      : coverage.eleanor.length
        ? `覆盖 ${coverage.eleanor.length}/${coverage.eleanor.length}`
        : "没有可供核对的 Eleanor 台词",
  );
  addCheck(
    coverage.eleanor.length > 0 && coverage.missingTiming.length === 0,
    "所有 Eleanor 台词都有 timing",
    coverage.missingTiming.length
      ? formatExamples(
          coverage.missingTiming,
          (item) => `${item.path}「${preview(item.text, 46)}」`,
          10,
        )
      : coverage.eleanor.length
        ? `覆盖 ${coverage.eleanor.length}/${coverage.eleanor.length}`
        : "没有可供核对的 Eleanor 台词",
  );

  const passed = checks.filter((check) => check.ok).length;
  const failed = checks.length - passed;

  console.log(`Oxford Story 自动验收`);
  console.log(`工作区：${ROOT}`);
  console.log("");
  checks.forEach((check) => {
    console.log(`${check.ok ? "PASS" : "FAIL"}  ${check.label}${check.detail ? ` — ${check.detail}` : ""}`);
  });
  console.log("");
  console.log(
    `统计：对白 ${metrics.dialogues.length}，词汇 ${metrics.vocabulary.items.size}，表达 ${metrics.expressions.items.size}` +
      `（分组 ${expressionGroupCounts.join("/") || "无"}），连读 ${metrics.liaisons.items.size}，选择 ${metrics.choices.size}`,
  );
  console.log(`结果：${passed}/${checks.length} 通过，${failed} 失败`);

  if (diagnostics.length) {
    console.log("");
    console.log("解析诊断：");
    diagnostics.forEach((message) => console.log(preview(message, 1200)));
  }

  process.exitCode = failed === 0 ? 0 : 1;
}

try {
  run();
} catch (error) {
  console.error("FAIL  验收器自身发生未处理错误");
  console.error(error?.stack || error?.message || String(error));
  process.exitCode = 2;
}
