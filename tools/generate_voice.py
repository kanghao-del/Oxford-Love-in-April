#!/usr/bin/env python3
"""Generate cached Eleanor voice assets from story-data.js or JSON.

The script is deliberately self-contained and Windows-friendly.  It reads the
story source, extracts Eleanor dialogue/replies/learning explanations, splits
them into sentences, then synthesizes one low-bitrate mono MP3 per unique
sentence with edge-tts.
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import math
import os
import random
import re
import shutil
import subprocess
import sys
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable, Sequence


SCRIPT_VERSION = "1.0"
DEFAULT_VOICE = "en-GB-LibbyNeural"
DEFAULT_RATE = "-8%"
DEFAULT_PITCH = "-4Hz"
AUDIO_FORMAT = "audio-24khz-48kbitrate-mono-mp3"

LEARNING_HINTS = {
    "analysis",
    "culture",
    "explain",
    "explanation",
    "feedback",
    "grammar",
    "learn",
    "learning",
    "lesson",
    "meaning",
    "note",
    "pronunciation",
    "teaching",
    "tip",
    "usage",
    "vocab",
    "vocabulary",
}
LEARNING_TEXT_KEYS = {
    "body",
    "content",
    "definition",
    "en",
    "example",
    "explanation",
    "meaning",
    "note",
    "replyen",
    "summary",
    "text",
    "title",
}
NON_SPOKEN_KEYS = {
    "audio",
    "class",
    "href",
    "icon",
    "id",
    "image",
    "key",
    "path",
    "slug",
    "speaker",
    "src",
    "style",
    "type",
    "url",
    "zh",
    "zhcn",
}
ABBREVIATIONS = (
    "Mr.",
    "Mrs.",
    "Ms.",
    "Dr.",
    "Prof.",
    "Sr.",
    "Jr.",
    "St.",
    "vs.",
    "etc.",
    "e.g.",
    "i.e.",
    "U.K.",
    "U.S.",
    "a.m.",
    "p.m.",
)


@dataclass(frozen=True)
class Occurrence:
    path: str
    kind: str
    raw_text: str
    sentence_index: int
    text: str


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def normalize_key(key: Any) -> str:
    return re.sub(r"[^a-z0-9]+", "", str(key).casefold())


def json_path(parent: str, key: Any) -> str:
    if isinstance(key, int):
        return f"{parent}[{key}]"
    key_text = str(key)
    if re.fullmatch(r"[A-Za-z_$][\w$]*", key_text):
        return f"{parent}.{key_text}"
    return f"{parent}[{json.dumps(key_text, ensure_ascii=False)}]"


def looks_english(text: str) -> bool:
    letters = len(re.findall(r"[A-Za-z]", text))
    cjk = len(re.findall(r"[\u3400-\u9fff]", text))
    return letters >= 3 and letters / max(1, letters + cjk) >= 0.65


def clean_spoken_text(text: str) -> str:
    text = text.replace("\ufeff", "").replace("\u00a0", " ")
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def split_sentences(text: str, max_chars: int = 400) -> list[str]:
    """Split spoken text without breaking common English abbreviations."""
    text = clean_spoken_text(text)
    if not text:
        return []

    sentinel = "\uE000"
    protected = text
    for abbreviation in ABBREVIATIONS:
        protected = protected.replace(abbreviation, abbreviation.replace(".", sentinel))
    protected = re.sub(
        r"\b([A-Z])\.([A-Z])\.",
        lambda match: f"{match.group(1)}{sentinel}{match.group(2)}{sentinel}",
        protected,
    )

    parts = re.split(
        r"(?<=[.!?])([\"'’”)\]]*)\s+(?=[A-Z0-9“\"'])|\s*\n+\s*",
        protected,
    )
    joined: list[str] = []
    index = 0
    while index < len(parts):
        piece = parts[index] or ""
        if index + 1 < len(parts) and parts[index + 1] and re.fullmatch(
            r"[\"'’”)\]]+", parts[index + 1]
        ):
            piece += parts[index + 1]
            index += 1
        piece = piece.replace(sentinel, ".").strip()
        if piece:
            joined.append(piece)
        index += 1

    result: list[str] = []
    for piece in joined or [text]:
        if len(piece) <= max_chars:
            result.append(piece)
            continue
        result.extend(split_long_sentence(piece, max_chars))
    return [item for item in result if item]


def split_long_sentence(text: str, max_chars: int) -> list[str]:
    chunks: list[str] = []
    remaining = text.strip()
    while len(remaining) > max_chars:
        window = remaining[: max_chars + 1]
        candidates = [
            window.rfind("; "),
            window.rfind(": "),
            window.rfind(", "),
            window.rfind(" — "),
            window.rfind(" - "),
            window.rfind(" "),
        ]
        cut = max(candidates)
        if cut < max_chars // 2:
            cut = max_chars
        chunk = remaining[: cut + (1 if remaining[cut : cut + 1] in ";:," else 0)].strip()
        if chunk:
            chunks.append(chunk)
        remaining = remaining[len(chunk) :].strip()
    if remaining:
        chunks.append(remaining)
    return chunks


def extract_balanced_literal(source: str) -> str | None:
    """Extract the first assigned/exported object or array literal from JS."""
    starts: list[int] = []
    export_match = re.search(r"\bexport\s+default\b", source)
    if export_match:
        starts.append(export_match.end())
    for match in re.finditer(
        r"(?:\b(?:const|let|var)\s+[A-Za-z_$][\w$]*|"
        r"(?:window|globalThis|self)\s*\.\s*[A-Za-z_$][\w$]*|"
        r"[A-Za-z_$][\w$]*)\s*=",
        source,
    ):
        starts.append(match.end())
    starts.append(0)

    for start in sorted(set(starts)):
        open_match = re.search(r"[\[{]", source[start:])
        if not open_match:
            continue
        begin = start + open_match.start()
        opening = source[begin]
        closing = "}" if opening == "{" else "]"
        stack = [closing]
        quote: str | None = None
        escaped = False
        line_comment = False
        block_comment = False
        index = begin + 1

        while index < len(source):
            char = source[index]
            nxt = source[index + 1] if index + 1 < len(source) else ""
            if line_comment:
                if char in "\r\n":
                    line_comment = False
            elif block_comment:
                if char == "*" and nxt == "/":
                    block_comment = False
                    index += 1
            elif quote:
                if escaped:
                    escaped = False
                elif char == "\\":
                    escaped = True
                elif char == quote:
                    quote = None
            elif char == "/" and nxt == "/":
                line_comment = True
                index += 1
            elif char == "/" and nxt == "*":
                block_comment = True
                index += 1
            elif char in "\"'`":
                quote = char
            elif char in "[{":
                stack.append("}" if char == "{" else "]")
            elif char in "]}":
                if not stack or char != stack[-1]:
                    break
                stack.pop()
                if not stack:
                    return source[begin : index + 1]
            index += 1
    return None


def parse_js_literal_with_node(literal: str, node_command: str = "node") -> Any:
    node = shutil.which(node_command) or (
        node_command if Path(node_command).exists() else None
    )
    if not node:
        raise RuntimeError(
            "Node.js was not found. Supply an intermediate JSON file instead."
        )
    evaluator = r"""
const vm = require("vm");
let source = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", chunk => source += chunk);
process.stdin.on("end", () => {
  try {
    const value = vm.runInNewContext("(" + source + ")", Object.create(null), {
      timeout: 2000
    });
    process.stdout.write(JSON.stringify(value));
  } catch (error) {
    process.stderr.write(String(error && error.stack || error));
    process.exitCode = 2;
  }
});
"""
    completed = subprocess.run(
        [node, "-e", evaluator],
        input=literal,
        text=True,
        encoding="utf-8",
        errors="replace",
        capture_output=True,
        timeout=10,
        check=False,
    )
    if completed.returncode != 0:
        raise RuntimeError(f"Node.js could not parse the JS data: {completed.stderr.strip()}")
    return json.loads(completed.stdout)


def evaluate_story_js_with_node(source: str, node_command: str = "node") -> Any:
    """Evaluate a data-building JS file in a small VM and return its public data."""
    node = shutil.which(node_command) or (
        node_command if Path(node_command).exists() else None
    )
    if not node:
        raise RuntimeError(
            "Node.js was not found. Supply an intermediate JSON file instead."
        )
    evaluator = r"""
const vm = require("vm");
let source = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", chunk => source += chunk);
process.stdin.on("end", () => {
  try {
    const windowObject = {};
    const context = {
      window: windowObject,
      self: windowObject,
      console: { log() {}, warn() {}, error() {} },
      module: { exports: {} },
      exports: {}
    };
    context.globalThis = context;
    vm.runInNewContext(source, context, { timeout: 5000 });
    const candidates = [
      windowObject.OXFORD_DATA,
      windowObject.STORY_DATA,
      windowObject.storyData,
      context.OXFORD_DATA,
      context.STORY_DATA,
      context.storyData,
      context.module.exports,
      context.exports
    ];
    const value = candidates.find(item =>
      item && typeof item === "object" && Object.keys(item).length > 0
    );
    if (!value) throw new Error(
      "No public story object found (tried OXFORD_DATA, STORY_DATA, storyData, module.exports)."
    );
    process.stdout.write(JSON.stringify(value));
  } catch (error) {
    process.stderr.write(String(error && error.stack || error));
    process.exitCode = 2;
  }
});
"""
    completed = subprocess.run(
        [node, "-e", evaluator],
        input=source,
        text=True,
        encoding="utf-8",
        errors="replace",
        capture_output=True,
        timeout=12,
        check=False,
    )
    if completed.returncode != 0:
        raise RuntimeError(
            f"Node.js could not evaluate the story data: {completed.stderr.strip()}"
        )
    return json.loads(completed.stdout)


def load_story_data(path: Path, node_command: str = "node") -> Any:
    source = path.read_text(encoding="utf-8-sig")
    try:
        return json.loads(source)
    except json.JSONDecodeError:
        pass
    literal = extract_balanced_literal(source)
    if not literal:
        raise ValueError(
            f"No object/array data literal was found in {path}. "
            "Export an intermediate JSON file and pass it with --input."
        )
    try:
        return json.loads(literal)
    except json.JSONDecodeError:
        try:
            return parse_js_literal_with_node(literal, node_command)
        except (RuntimeError, json.JSONDecodeError):
            # Some story-data.js files build their final data with helper
            # functions/IIFEs. Evaluate the full local file and read its public
            # window.OXFORD_DATA/STORY_DATA object.
            return evaluate_story_js_with_node(source, node_command)


def is_learning_key(key: Any, extra_fields: set[str]) -> bool:
    normalized = normalize_key(key)
    return normalized in extra_fields or any(hint in normalized for hint in LEARNING_HINTS)


def extract_occurrences(
    data: Any,
    *,
    extra_learning_fields: Iterable[str] = (),
    max_chars: int = 400,
) -> list[Occurrence]:
    raw_occurrences: list[tuple[str, str, str]] = []
    seen_paths: set[tuple[str, str]] = set()
    extra_fields = {normalize_key(item) for item in extra_learning_fields}

    def add(path: str, kind: str, value: Any) -> None:
        if not isinstance(value, str):
            return
        text = clean_spoken_text(value)
        if not text or not looks_english(text):
            return
        marker = (path, kind)
        if marker in seen_paths:
            return
        seen_paths.add(marker)
        raw_occurrences.append((path, kind, text))

    def collect_learning(value: Any, path: str, inherited: bool = False) -> None:
        if isinstance(value, str):
            if inherited:
                add(path, "learning.explanation", value)
            return
        if isinstance(value, list):
            for index, child in enumerate(value):
                collect_learning(child, json_path(path, index), inherited)
            return
        if not isinstance(value, dict):
            return
        normalized_keys = {normalize_key(key): key for key in value}
        # Speak one useful English explanation per notebook item.  This keeps
        # the offline bundle compact instead of narrating labels, IPA, Chinese
        # translations, collocation arrays, and every example field.
        if "word" in normalized_keys:
            key = normalized_keys.get("definition")
            if key is not None:
                add(json_path(path, key), "learning.explanation", value.get(key))
            return
        if "phonetic" in normalized_keys:
            key = normalized_keys.get("explanation")
            if key is not None:
                add(json_path(path, key), "learning.explanation", value.get(key))
            return
        if "phrase" in normalized_keys and "category" in normalized_keys:
            key = normalized_keys.get("usage") or normalized_keys.get("meaning")
            if key is not None:
                add(json_path(path, key), "learning.explanation", value.get(key))
            return
        for key, child in value.items():
            normalized = normalize_key(key)
            child_path = json_path(path, key)
            if normalized in NON_SPOKEN_KEYS and normalized not in {"en"}:
                continue
            if isinstance(child, str):
                if inherited or normalized in LEARNING_TEXT_KEYS or normalized.endswith("en"):
                    add(child_path, "learning.explanation", child)
            elif isinstance(child, (dict, list)):
                collect_learning(
                    child,
                    child_path,
                    inherited or is_learning_key(key, extra_fields),
                )

    def walk(value: Any, path: str = "$", learning_context: bool = False) -> None:
        if isinstance(value, list):
            for index, child in enumerate(value):
                walk(child, json_path(path, index), learning_context)
            return
        if not isinstance(value, dict):
            return

        speaker = str(value.get("speaker", "")).strip().casefold()
        if speaker == "eleanor":
            add(json_path(path, "en"), "eleanor.en", value.get("en"))

        for key, child in value.items():
            normalized = normalize_key(key)
            child_path = json_path(path, key)
            if normalized == "replyen":
                add(child_path, "choice.replyEn", child)
            key_is_learning = is_learning_key(key, extra_fields)
            if key_is_learning:
                collect_learning(child, child_path)
            if isinstance(child, (dict, list)):
                walk(child, child_path, learning_context or key_is_learning)

    walk(data)

    occurrences: list[Occurrence] = []
    for path, kind, raw_text in raw_occurrences:
        parts = [raw_text] if len(raw_text) <= max_chars else split_sentences(raw_text, max_chars)
        for sentence_index, sentence in enumerate(parts):
            occurrences.append(
                Occurrence(
                    path=path,
                    kind=kind,
                    raw_text=raw_text,
                    sentence_index=sentence_index,
                    text=sentence,
                )
            )
    return occurrences


def sha256_text(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def asset_identity(text: str, settings: dict[str, Any]) -> tuple[str, str]:
    fingerprint_source = json.dumps(
        {"text": text, **settings},
        ensure_ascii=False,
        sort_keys=True,
        separators=(",", ":"),
    )
    fingerprint = sha256_text(fingerprint_source)
    return f"el_{fingerprint[:16]}", fingerprint


def atomic_write_json(path: Path, payload: Any, *, pretty: bool = True) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(path.name + ".tmp")
    temporary.write_text(
        json.dumps(
            payload,
            ensure_ascii=False,
            indent=2 if pretty else None,
            separators=None if pretty else (",", ":"),
        )
        + "\n",
        encoding="utf-8",
    )
    os.replace(temporary, path)


def probe_duration_seconds(audio_path: Path) -> float | None:
    ffprobe = shutil.which("ffprobe")
    if ffprobe:
        completed = subprocess.run(
            [
                ffprobe,
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(audio_path),
            ],
            text=True,
            encoding="utf-8",
            errors="replace",
            capture_output=True,
            timeout=20,
            check=False,
        )
        if completed.returncode == 0:
            try:
                duration = float(completed.stdout.strip())
                if duration > 0:
                    return duration
            except ValueError:
                pass
    try:
        # edge-tts uses 48 kbps CBR. This is a useful fallback if ffprobe is absent.
        return max(0.0, audio_path.stat().st_size * 8 / 48_000)
    except OSError:
        return None


def fallback_word_timings(text: str, duration_seconds: float | None) -> dict[str, Any]:
    tokens = re.findall(r"[A-Za-z0-9]+(?:[’'][A-Za-z0-9]+)*|[^\w\s]", text)
    word_items: list[tuple[str, float, float]] = []
    pending_pause = 0.0
    pause_weights = {
        ",": 0.22,
        ";": 0.34,
        ":": 0.30,
        "—": 0.32,
        "-": 0.16,
        ".": 0.48,
        "!": 0.52,
        "?": 0.52,
    }
    for token in tokens:
        if re.search(r"[A-Za-z0-9]", token):
            weight = 0.72 + math.sqrt(max(1, len(token))) * 0.24
            word_items.append((token, weight, pending_pause))
            pending_pause = 0.0
        else:
            pending_pause += pause_weights.get(token, 0.08)
            if word_items:
                word, weight, pause = word_items[-1]
                word_items[-1] = (word + token, weight, pause + pending_pause)
                pending_pause = 0.0

    if not word_items:
        return {"mode": "fallback-punctuation-word-length", "words": []}

    total_weight = sum(weight + pause for _, weight, pause in word_items)
    if not duration_seconds or duration_seconds <= 0:
        duration_seconds = max(0.8, total_weight * 0.34)
    cursor = 0.0
    words: list[dict[str, Any]] = []
    for word, weight, pause in word_items:
        spoken_duration = duration_seconds * weight / total_weight
        pause_duration = duration_seconds * pause / total_weight
        start = cursor
        end = min(duration_seconds, start + spoken_duration)
        words.append(
            {
                "text": word,
                "startMs": round(start * 1000),
                "endMs": round(end * 1000),
                "durationMs": max(0, round((end - start) * 1000)),
            }
        )
        cursor = end + pause_duration
    if words:
        words[-1]["endMs"] = round(duration_seconds * 1000)
        words[-1]["durationMs"] = max(
            0, words[-1]["endMs"] - words[-1]["startMs"]
        )
    return {
        "mode": "fallback-punctuation-word-length",
        "durationMs": round(duration_seconds * 1000),
        "words": words,
    }


def edge_word_timings(boundaries: Sequence[dict[str, Any]]) -> dict[str, Any]:
    words: list[dict[str, Any]] = []
    for item in boundaries:
        offset_ticks = float(item.get("offset", 0))
        duration_ticks = float(item.get("duration", 0))
        start_ms = round(offset_ticks / 10_000)
        duration_ms = max(0, round(duration_ticks / 10_000))
        words.append(
            {
                "text": str(item.get("text", "")),
                "startMs": start_ms,
                "endMs": start_ms + duration_ms,
                "durationMs": duration_ms,
            }
        )
    duration_ms = max((word["endMs"] for word in words), default=0)
    return {"mode": "edge-word-boundary", "durationMs": duration_ms, "words": words}


def cache_is_valid(audio_path: Path, timing_path: Path, fingerprint: str) -> bool:
    if not audio_path.is_file() or audio_path.stat().st_size < 128:
        return False
    try:
        timing = json.loads(timing_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return False
    return timing.get("fingerprint") == fingerprint and bool(timing.get("words"))


async def synthesize_once(
    *,
    text: str,
    temp_audio: Path,
    voice: str,
    rate: str,
    pitch: str,
    word_boundary: bool,
    proxy: str | None,
    connect_timeout: int,
    receive_timeout: int,
) -> list[dict[str, Any]]:
    try:
        import edge_tts
    except ImportError as error:
        raise RuntimeError(
            "edge-tts is not installed. Run: python -m pip install edge-tts"
        ) from error

    communicator = edge_tts.Communicate(
        text,
        voice,
        rate=rate,
        pitch=pitch,
        boundary="WordBoundary" if word_boundary else "SentenceBoundary",
        proxy=proxy,
        connect_timeout=connect_timeout,
        receive_timeout=receive_timeout,
    )
    boundaries: list[dict[str, Any]] = []
    byte_count = 0
    with temp_audio.open("wb") as audio_file:
        async for chunk in communicator.stream():
            if chunk["type"] == "audio":
                data = chunk.get("data", b"")
                audio_file.write(data)
                byte_count += len(data)
            elif chunk["type"] == "WordBoundary":
                boundaries.append(dict(chunk))
    if byte_count < 128:
        raise RuntimeError("edge-tts returned no usable audio bytes")
    return boundaries


async def generate_one(
    *,
    item: dict[str, Any],
    output_dir: Path,
    semaphore: asyncio.Semaphore,
    retries: int,
    force: bool,
    voice: str,
    rate: str,
    pitch: str,
    word_boundary: bool,
    proxy: str | None,
    connect_timeout: int,
    receive_timeout: int,
) -> dict[str, Any]:
    audio_path = output_dir / item["mp3"]
    timing_path = output_dir / item["timing"]
    audio_path.parent.mkdir(parents=True, exist_ok=True)
    timing_path.parent.mkdir(parents=True, exist_ok=True)

    if not force and cache_is_valid(audio_path, timing_path, item["fingerprint"]):
        return {**item, "status": "cached", "attempts": 0}

    if not force and audio_path.is_file() and audio_path.stat().st_size >= 128:
        duration = probe_duration_seconds(audio_path)
        fallback = fallback_word_timings(item["text"], duration)
        atomic_write_json(
            timing_path,
            {
                "schemaVersion": 1,
                "utteranceId": item["id"],
                "fingerprint": item["fingerprint"],
                "text": item["text"],
                "voice": voice,
                "rate": rate,
                "pitch": pitch,
                "audioFormat": AUDIO_FORMAT,
                **fallback,
            },
        )
        return {
            **item,
            "status": "recovered-timing",
            "attempts": 0,
            "timingMode": fallback["mode"],
        }

    last_error = ""
    attempts = max(1, retries + 1)
    for attempt in range(1, attempts + 1):
        temp_audio = audio_path.with_name(
            f"{audio_path.name}.{os.getpid()}.{attempt}.part"
        )
        try:
            async with semaphore:
                boundaries = await synthesize_once(
                    text=item["text"],
                    temp_audio=temp_audio,
                    voice=voice,
                    rate=rate,
                    pitch=pitch,
                    word_boundary=word_boundary,
                    proxy=proxy,
                    connect_timeout=connect_timeout,
                    receive_timeout=receive_timeout,
                )
            os.replace(temp_audio, audio_path)
            duration = probe_duration_seconds(audio_path)
            timing = (
                edge_word_timings(boundaries)
                if boundaries
                else fallback_word_timings(item["text"], duration)
            )
            if duration and timing["mode"] == "edge-word-boundary":
                timing["audioDurationMs"] = round(duration * 1000)
            atomic_write_json(
                timing_path,
                {
                    "schemaVersion": 1,
                    "utteranceId": item["id"],
                    "fingerprint": item["fingerprint"],
                    "text": item["text"],
                    "voice": voice,
                    "rate": rate,
                    "pitch": pitch,
                    "audioFormat": AUDIO_FORMAT,
                    **timing,
                },
            )
            return {
                **item,
                "status": "generated",
                "attempts": attempt,
                "timingMode": timing["mode"],
                "bytes": audio_path.stat().st_size,
            }
        except Exception as error:  # network libraries raise several transient types
            last_error = f"{type(error).__name__}: {error}"
            try:
                temp_audio.unlink(missing_ok=True)
            except OSError:
                pass
            if attempt < attempts:
                delay = min(20.0, 1.2 * (2 ** (attempt - 1))) + random.random()
                await asyncio.sleep(delay)
    return {
        **item,
        "status": "failed",
        "attempts": attempts,
        "error": last_error,
    }


def build_items(
    occurrences: Sequence[Occurrence], settings: dict[str, Any]
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    by_text: dict[str, dict[str, Any]] = {}
    occurrence_rows: list[dict[str, Any]] = []
    for occurrence in occurrences:
        item = by_text.get(occurrence.text)
        if item is None:
            asset_id, fingerprint = asset_identity(occurrence.text, settings)
            item = {
                "id": asset_id,
                "fingerprint": fingerprint,
                "text": occurrence.text,
                "mp3": f"audio/{asset_id}.mp3",
                "timing": f"timings/{asset_id}.json",
                "sourceKinds": [],
                "sourcePaths": [],
            }
            by_text[occurrence.text] = item
        if occurrence.kind not in item["sourceKinds"]:
            item["sourceKinds"].append(occurrence.kind)
        if occurrence.path not in item["sourcePaths"]:
            item["sourcePaths"].append(occurrence.path)
        occurrence_rows.append(
            {
                "path": occurrence.path,
                "kind": occurrence.kind,
                "rawText": occurrence.raw_text,
                "sentenceIndex": occurrence.sentence_index,
                "utteranceId": item["id"],
                "text": occurrence.text,
            }
        )
    return list(by_text.values()), occurrence_rows


def resolve_default_input(project_root: Path) -> Path:
    candidates = [
        project_root / "story-data.js",
        project_root / "story-data.json",
        project_root / "data" / "story-data.json",
        project_root / "tools" / "story-data.json",
    ]
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    raise FileNotFoundError(
        "No story source was found. Pass --input PATH after story-data.js "
        "or an intermediate JSON file has been created."
    )


async def async_main(args: argparse.Namespace) -> int:
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent
    input_path = (
        Path(args.input).expanduser().resolve()
        if args.input
        else resolve_default_input(project_root)
    )
    output_dir = Path(args.output_dir).expanduser().resolve()

    data = load_story_data(input_path, args.node)
    occurrences = extract_occurrences(
        data,
        extra_learning_fields=args.learning_field,
        max_chars=args.max_chars,
    )
    settings = {
        "schemaVersion": 1,
        "scriptVersion": SCRIPT_VERSION,
        "voice": args.voice,
        "rate": args.rate,
        "pitch": args.pitch,
        "boundary": "WordBoundary" if not args.no_word_boundary else "fallback",
        "audioFormat": AUDIO_FORMAT,
    }
    items, occurrence_rows = build_items(occurrences, settings)
    if args.limit is not None:
        allowed_ids = {item["id"] for item in items[: args.limit]}
        items = items[: args.limit]
        occurrence_rows = [
            row for row in occurrence_rows if row["utteranceId"] in allowed_ids
        ]

    output_dir.mkdir(parents=True, exist_ok=True)
    if args.extract_only:
        results = [{**item, "status": "pending", "attempts": 0} for item in items]
    else:
        semaphore = asyncio.Semaphore(max(1, args.concurrency))
        tasks = [
            asyncio.create_task(
                generate_one(
                    item=item,
                    output_dir=output_dir,
                    semaphore=semaphore,
                    retries=max(0, args.retries),
                    force=args.force,
                    voice=args.voice,
                    rate=args.rate,
                    pitch=args.pitch,
                    word_boundary=not args.no_word_boundary,
                    proxy=args.proxy,
                    connect_timeout=args.connect_timeout,
                    receive_timeout=args.receive_timeout,
                )
            )
            for item in items
        ]
        results = []
        for completed_index, task in enumerate(asyncio.as_completed(tasks), start=1):
            result = await task
            results.append(result)
            print(
                f"[{completed_index}/{len(tasks)}] {result['status']}: "
                f"{result['id']} {result['text'][:72]}",
                flush=True,
            )
        result_by_id = {result["id"]: result for result in results}
        results = [result_by_id[item["id"]] for item in items]

    failures = [
        {
            "id": item["id"],
            "text": item["text"],
            "sourcePaths": item["sourcePaths"],
            "attempts": item.get("attempts", 0),
            "error": item.get("error", "unknown error"),
        }
        for item in results
        if item["status"] == "failed"
    ]
    status_counts: dict[str, int] = {}
    for item in results:
        status_counts[item["status"]] = status_counts.get(item["status"], 0) + 1

    manifest = {
        "schemaVersion": 1,
        "generatedAt": utc_now(),
        "source": str(input_path),
        "config": settings,
        "stats": {
            "sourceOccurrences": len(occurrence_rows),
            "uniqueUtterances": len(results),
            "failures": len(failures),
            "statuses": status_counts,
        },
        "utterances": results,
        "occurrences": occurrence_rows,
    }
    atomic_write_json(output_dir / "manifest.json", manifest)
    atomic_write_json(
        output_dir / "failures.json",
        {"generatedAt": utc_now(), "count": len(failures), "failures": failures},
    )
    print(
        f"Manifest: {output_dir / 'manifest.json'}\n"
        f"Unique sentences: {len(results)}; failures: {len(failures)}"
    )
    return 1 if failures else 0


def build_parser() -> argparse.ArgumentParser:
    script_dir = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(
        description=(
            "Extract Eleanor English lines/replies/learning explanations and "
            "generate cached en-GB-LibbyNeural MP3 plus word timings."
        ),
        formatter_class=argparse.ArgumentDefaultsHelpFormatter,
        epilog=(
            "PowerShell examples:\n"
            "  python .\\tools\\generate_voice.py --extract-only\n"
            "  python .\\tools\\generate_voice.py --input .\\story-data.js\n"
            "  python .\\tools\\generate_voice.py --rate=-8% --pitch=-4Hz\n"
            "Values beginning with '-' should use the --name=value form."
        ),
    )
    parser.add_argument("--input", help="story-data.js or intermediate JSON")
    parser.add_argument(
        "--output-dir",
        default=str(script_dir / "voice-assets"),
        help="asset, timing, manifest, and failure-list directory",
    )
    parser.add_argument("--voice", default=DEFAULT_VOICE)
    parser.add_argument("--rate", default=DEFAULT_RATE)
    parser.add_argument("--pitch", default=DEFAULT_PITCH)
    parser.add_argument("--concurrency", type=int, default=4)
    parser.add_argument("--retries", type=int, default=4)
    parser.add_argument("--connect-timeout", type=int, default=15)
    parser.add_argument("--receive-timeout", type=int, default=90)
    parser.add_argument("--proxy")
    parser.add_argument("--max-chars", type=int, default=400)
    parser.add_argument(
        "--learning-field",
        action="append",
        default=[],
        help="extra key name treated as learning/explanation content; repeatable",
    )
    parser.add_argument("--node", default="node", help="Node executable for JS literals")
    parser.add_argument("--limit", type=int, help="only process the first N unique lines")
    parser.add_argument("--force", action="store_true", help="ignore valid cached assets")
    parser.add_argument(
        "--extract-only",
        action="store_true",
        help="extract and write manifests without making network TTS requests",
    )
    parser.add_argument(
        "--no-word-boundary",
        action="store_true",
        help="skip Edge word metadata and use punctuation/word-length fallback timings",
    )
    return parser


def main(argv: Sequence[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    if args.concurrency < 1:
        parser.error("--concurrency must be at least 1")
    if args.max_chars < 40:
        parser.error("--max-chars must be at least 40")
    started = time.monotonic()
    try:
        exit_code = asyncio.run(async_main(args))
    except KeyboardInterrupt:
        print("Interrupted.", file=sys.stderr)
        return 130
    except Exception as error:
        print(f"ERROR: {type(error).__name__}: {error}", file=sys.stderr)
        return 2
    finally:
        elapsed = time.monotonic() - started
        if elapsed >= 1:
            print(f"Elapsed: {elapsed:.1f}s", file=sys.stderr)
    return exit_code


if __name__ == "__main__":
    raise SystemExit(main())
