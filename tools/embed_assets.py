#!/usr/bin/env python3
"""Embed scene images, MP3 files, and timing JSON into an offline JS payload."""

from __future__ import annotations

import argparse
import base64
import hashlib
import json
import mimetypes
import os
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable, Sequence


SCRIPT_VERSION = "1.0"
IMAGE_EXTENSIONS = {".avif", ".gif", ".jpeg", ".jpg", ".png", ".svg", ".webp"}
DEFAULT_PLACEHOLDERS = (
    "/*__OFFLINE_ASSETS__*/",
    "<!--__OFFLINE_ASSETS__-->",
    "/* __OFFLINE_ASSETS__ */",
    "<!-- __OFFLINE_ASSETS__ -->",
)
MIME_OVERRIDES = {
    ".avif": "image/avif",
    ".gif": "image/gif",
    ".jpeg": "image/jpeg",
    ".jpg": "image/jpeg",
    ".mp3": "audio/mpeg",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
}


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def data_uri(path: Path) -> tuple[str, str, int, str]:
    payload = path.read_bytes()
    mime = MIME_OVERRIDES.get(path.suffix.casefold())
    if not mime:
        mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    encoded = base64.b64encode(payload).decode("ascii")
    return f"data:{mime};base64,{encoded}", mime, len(payload), sha256_bytes(payload)


def safe_key(value: str) -> str:
    key = re.sub(r"[^A-Za-z0-9_-]+", "-", value.strip()).strip("-")
    return key or "asset"


def parse_scene_specs(specs: Iterable[str], project_root: Path) -> dict[str, Path]:
    scenes: dict[str, Path] = {}
    for spec in specs:
        if "=" in spec:
            key, raw_path = spec.split("=", 1)
        else:
            raw_path = spec
            key = Path(raw_path).stem
        path = Path(raw_path).expanduser()
        if not path.is_absolute():
            path = (project_root / path).resolve()
        else:
            path = path.resolve()
        if not path.is_file():
            raise FileNotFoundError(f"Scene image does not exist: {path}")
        if path.suffix.casefold() not in IMAGE_EXTENSIONS:
            raise ValueError(f"Unsupported scene image type: {path}")
        normalized_key = safe_key(key)
        if normalized_key in scenes:
            raise ValueError(f"Duplicate scene key: {normalized_key}")
        scenes[normalized_key] = path
    return scenes


def scene_candidates(directory: Path) -> list[Path]:
    return sorted(
        (
            path
            for path in directory.rglob("*")
            if path.is_file() and path.suffix.casefold() in IMAGE_EXTENSIONS
        ),
        key=lambda path: str(path).casefold(),
    )


def discover_scenes(project_root: Path, scene_dir: str | None) -> dict[str, Path]:
    if scene_dir:
        directory = Path(scene_dir).expanduser()
        if not directory.is_absolute():
            directory = project_root / directory
        directory = directory.resolve()
        if not directory.is_dir():
            raise FileNotFoundError(f"Scene directory does not exist: {directory}")
        candidates = scene_candidates(directory)
        if len(candidates) != 7:
            raise ValueError(
                f"Expected exactly seven images under {directory}, found "
                f"{len(candidates)}. Use repeated --scene KEY=PATH for an exact list."
            )
        return {safe_key(path.stem): path for path in candidates}

    directories = [
        project_root / "assets" / "scenes",
        project_root / "scenes",
        project_root / "assets" / "images",
        project_root / "images",
    ]
    findings: list[str] = []
    for directory in directories:
        if not directory.is_dir():
            continue
        candidates = scene_candidates(directory)
        findings.append(f"{directory} ({len(candidates)})")
        if len(candidates) == 7:
            return {safe_key(path.stem): path for path in candidates}
        preferred = [
            path
            for path in candidates
            if re.search(
                r"(?:^|[-_])(scene|background|bg)(?:[-_]|\d|$)",
                path.stem,
                re.IGNORECASE,
            )
        ]
        if len(preferred) == 7:
            return {safe_key(path.stem): path for path in preferred}
    detail = ", ".join(findings) if findings else "no standard scene directory found"
    raise FileNotFoundError(
        "Could not auto-detect exactly seven scene images "
        f"({detail}). Use --scene-dir DIR or seven --scene KEY=PATH arguments."
    )


def read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8-sig"))


def relative_or_absolute(path: Path, base: Path) -> str:
    try:
        return path.relative_to(base).as_posix()
    except ValueError:
        return str(path)


def collect_voice_assets(
    manifest_path: Path | None, voice_dir: Path
) -> tuple[dict[str, dict[str, Any]], dict[str, Any] | None]:
    assets: dict[str, dict[str, Any]] = {}
    manifest: dict[str, Any] | None = None
    manifest_base = voice_dir

    if manifest_path and manifest_path.is_file():
        manifest = read_json(manifest_path)
        manifest_base = manifest_path.parent
        for utterance in manifest.get("utterances", []):
            if utterance.get("status") == "failed":
                continue
            asset_id = str(utterance.get("id") or "").strip()
            mp3_value = utterance.get("mp3")
            if not asset_id or not mp3_value:
                continue
            mp3_path = (manifest_base / mp3_value).resolve()
            timing_value = utterance.get("timing")
            timing_path = (
                (manifest_base / timing_value).resolve() if timing_value else None
            )
            assets[asset_id] = {
                "id": asset_id,
                "text": utterance.get("text"),
                "mp3Path": mp3_path,
                "timingPath": timing_path,
                "sourcePaths": utterance.get("sourcePaths", []),
                "sourceKinds": utterance.get("sourceKinds", []),
            }

    if voice_dir.is_dir():
        for mp3_path in sorted(voice_dir.rglob("*.mp3")):
            asset_id = mp3_path.stem
            assets.setdefault(
                asset_id,
                {
                    "id": asset_id,
                    "text": None,
                    "mp3Path": mp3_path.resolve(),
                    "timingPath": None,
                    "sourcePaths": [],
                    "sourceKinds": [],
                },
            )
        timing_by_stem = {
            path.stem: path.resolve()
            for path in voice_dir.rglob("*.json")
            if path.name.casefold() not in {"manifest.json", "failures.json"}
        }
        for asset_id, item in assets.items():
            if not item.get("timingPath") and asset_id in timing_by_stem:
                item["timingPath"] = timing_by_stem[asset_id]

    if not assets:
        raise FileNotFoundError(
            f"No MP3 assets were found under {voice_dir}. Run generate_voice.py first."
        )
    missing = [
        str(item["mp3Path"])
        for item in assets.values()
        if not Path(item["mp3Path"]).is_file()
    ]
    if missing:
        raise FileNotFoundError(
            "Manifest references missing MP3 files:\n  " + "\n  ".join(missing)
        )
    return assets, manifest


def build_payload(
    scenes: dict[str, Path],
    voice_assets: dict[str, dict[str, Any]],
    manifest: dict[str, Any] | None,
    project_root: Path,
) -> dict[str, Any]:
    scene_payload: dict[str, Any] = {}
    for key, path in scenes.items():
        uri, mime, byte_count, digest = data_uri(path)
        scene_payload[key] = {
            "filename": path.name,
            "source": relative_or_absolute(path, project_root),
            "mime": mime,
            "bytes": byte_count,
            "sha256": digest,
            "dataUri": uri,
        }

    audio_payload: dict[str, Any] = {}
    for asset_id in sorted(voice_assets):
        item = voice_assets[asset_id]
        mp3_path = Path(item["mp3Path"])
        uri, mime, byte_count, digest = data_uri(mp3_path)
        timing_path = item.get("timingPath")
        timing = None
        if timing_path:
            timing_path = Path(timing_path)
            if timing_path.is_file():
                timing = read_json(timing_path)
        audio_payload[asset_id] = {
            "filename": mp3_path.name,
            "text": item.get("text"),
            "mime": mime,
            "bytes": byte_count,
            "sha256": digest,
            "dataUri": uri,
            "timing": timing,
            "sourcePaths": item.get("sourcePaths", []),
            "sourceKinds": item.get("sourceKinds", []),
        }

    compact_manifest = None
    path_audio: dict[str, str] = {}
    if manifest:
        for occurrence in manifest.get("occurrences", []):
            path = occurrence.get("path")
            asset_id = occurrence.get("utteranceId")
            if path and asset_id:
                path_audio[str(path)] = str(asset_id)
        compact_manifest = {
            "schemaVersion": manifest.get("schemaVersion"),
            "generatedAt": manifest.get("generatedAt"),
            "config": manifest.get("config"),
            "stats": manifest.get("stats"),
            "occurrences": manifest.get("occurrences", []),
        }
    return {
        "schemaVersion": 1,
        "createdAt": utc_now(),
        "generator": f"embed_assets.py/{SCRIPT_VERSION}",
        "sceneCount": len(scene_payload),
        "audioCount": len(audio_payload),
        "scenes": scene_payload,
        "audio": audio_payload,
        "pathAudio": path_audio,
        "manifest": compact_manifest,
    }


def build_javascript(payload: dict[str, Any], variable_name: str) -> str:
    serialized = json.dumps(
        payload, ensure_ascii=False, separators=(",", ":"), sort_keys=True
    ).replace("</script", "<\\/script")
    return (
        "(function (root) {\n"
        f"  const assets = {serialized};\n"
        f"  root[{json.dumps(variable_name)}] = assets;\n"
        "  if (typeof root.dispatchEvent === \"function\" && "
        "typeof root.CustomEvent === \"function\") {\n"
        "    root.dispatchEvent(new root.CustomEvent("
        "\"oxford-offline-assets-ready\", { detail: assets }));\n"
        "  }\n"
        "})(globalThis);\n"
    )


def atomic_write_text(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(path.name + ".tmp")
    temporary.write_text(content, encoding="utf-8", newline="\n")
    os.replace(temporary, path)


def inject_into_html(
    html: str,
    javascript: str,
    placeholders: Sequence[str],
    *,
    append_if_missing: bool,
    force_script_wrapper: bool,
) -> tuple[str, str]:
    for placeholder in placeholders:
        count = html.count(placeholder)
        if not count:
            continue
        if count > 1:
            raise ValueError(
                f"Placeholder occurs {count} times; expected one: {placeholder}"
            )
        wrap = force_script_wrapper or placeholder.lstrip().startswith("<!--")
        replacement = (
            f"<script>\n{javascript}</script>" if wrap else javascript.rstrip()
        )
        return html.replace(placeholder, replacement, 1), placeholder

    if append_if_missing:
        script = f"<script>\n{javascript}</script>\n"
        closing_head = re.search(r"</head\s*>", html, flags=re.IGNORECASE)
        if closing_head:
            index = closing_head.start()
            return html[:index] + script + html[index:], "</head> insertion"
        closing_body = re.search(r"</body\s*>", html, flags=re.IGNORECASE)
        if closing_body:
            index = closing_body.start()
            return html[:index] + script + html[index:], "</body> insertion"
        return html + "\n" + script, "end-of-file insertion"

    raise ValueError(
        "No offline-assets placeholder was found. Use --placeholder TEXT or "
        "--append-if-missing."
    )


def build_parser() -> argparse.ArgumentParser:
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent
    parser = argparse.ArgumentParser(
        description=(
            "Convert seven scene images plus all MP3/timing assets into a JS "
            "payload, optionally injecting it into an HTML copy for file:// use."
        ),
        formatter_class=argparse.ArgumentDefaultsHelpFormatter,
        epilog=(
            "PowerShell examples:\n"
            "  python .\\tools\\embed_assets.py --scene-dir .\\assets\\scenes\n"
            "  python .\\tools\\embed_assets.py --html .\\index.html "
            "--html-out .\\tools\\index.offline.html\n"
            "  python .\\tools\\embed_assets.py --html .\\index.html --in-place\n"
            "Use seven repeated --scene name=path arguments when auto-detection "
            "is ambiguous."
        ),
    )
    parser.add_argument(
        "--manifest",
        default=str(script_dir / "voice-assets" / "manifest.json"),
        help="generate_voice.py manifest; missing file falls back to MP3 scanning",
    )
    parser.add_argument(
        "--voice-dir",
        default=str(script_dir / "voice-assets"),
        help="directory recursively scanned for MP3 and timing JSON files",
    )
    parser.add_argument("--scene-dir", help="directory containing exactly seven images")
    parser.add_argument(
        "--scene",
        action="append",
        default=[],
        metavar="KEY=PATH",
        help="explicit scene image; repeat exactly seven times",
    )
    parser.add_argument(
        "--snippet-out",
        default=str(script_dir / "offline-assets.js"),
        help="standalone JavaScript injection snippet",
    )
    parser.add_argument("--html", help="source index.html containing a placeholder")
    parser.add_argument(
        "--html-out",
        default=str(script_dir / "index.offline.html"),
        help="offline HTML copy; ignored with --in-place",
    )
    parser.add_argument(
        "--in-place",
        action="store_true",
        help="replace the source HTML itself (explicit opt-in; not used by default)",
    )
    parser.add_argument(
        "--placeholder",
        action="append",
        default=[],
        help="custom placeholder text; repeatable",
    )
    parser.add_argument(
        "--append-if-missing",
        action="store_true",
        help="insert a script before </head>/</body> if no placeholder exists",
    )
    parser.add_argument(
        "--wrap-script",
        action="store_true",
        help="wrap replacement in <script> tags even for a JS-style placeholder",
    )
    parser.add_argument(
        "--variable",
        default="__OXFORD_OFFLINE_ASSETS__",
        help="globalThis property receiving the embedded payload",
    )
    parser.set_defaults(project_root=str(project_root))
    return parser


def main(argv: Sequence[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    project_root = Path(args.project_root).resolve()
    try:
        if args.scene:
            scenes = parse_scene_specs(args.scene, project_root)
            if len(scenes) != 7:
                raise ValueError(
                    f"Exactly seven --scene arguments are required; got {len(scenes)}."
                )
        else:
            scenes = discover_scenes(project_root, args.scene_dir)

        manifest_path = Path(args.manifest).expanduser().resolve() if args.manifest else None
        voice_dir = Path(args.voice_dir).expanduser().resolve()
        voice_assets, manifest = collect_voice_assets(manifest_path, voice_dir)
        payload = build_payload(scenes, voice_assets, manifest, project_root)
        javascript = build_javascript(payload, args.variable)

        snippet_out = Path(args.snippet_out).expanduser().resolve()
        atomic_write_text(snippet_out, javascript)
        print(
            f"JS snippet: {snippet_out}\n"
            f"Embedded scenes: {payload['sceneCount']}; "
            f"audio/timing assets: {payload['audioCount']}"
        )

        if args.html:
            html_path = Path(args.html).expanduser().resolve()
            if not html_path.is_file():
                raise FileNotFoundError(f"HTML source does not exist: {html_path}")
            html = html_path.read_text(encoding="utf-8-sig")
            placeholders = tuple(args.placeholder) or DEFAULT_PLACEHOLDERS
            offline_html, used_placeholder = inject_into_html(
                html,
                javascript,
                placeholders,
                append_if_missing=args.append_if_missing,
                force_script_wrapper=args.wrap_script,
            )
            output_path = (
                html_path
                if args.in_place
                else Path(args.html_out).expanduser().resolve()
            )
            atomic_write_text(output_path, offline_html)
            print(f"Offline HTML: {output_path} ({used_placeholder})")
        elif args.in_place:
            parser.error("--in-place requires --html")
        return 0
    except Exception as error:
        print(f"ERROR: {type(error).__name__}: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
