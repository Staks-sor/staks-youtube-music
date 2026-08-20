#!/usr/bin/env python3
from __future__ import annotations

import argparse
import json
import mimetypes
import os
import re
import signal
import subprocess
import sys
import threading
import time
import webbrowser
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import unquote, urlparse

import requests
from ytmusicapi import YTMusic

VERSION = "0.7.1"
HEARTBEAT_SECONDS = 0.75
MAX_COMMAND_BYTES = 64 * 1024
ALLOWED_BROWSER_ORIGINS = {"null", "file://"}
SUPPORTED_BROWSERS = {"chrome", "firefox", "safari", "brave", "edge", "chromium", "vivaldi"}
VIDEO_ID_RE = re.compile(r"^[A-Za-z0-9_-]{6,32}$")

parser = argparse.ArgumentParser(description="HackHub YouTube Music local bridge")
parser.add_argument("--dir", required=True, help="Bridge data directory")
parser.add_argument("--host", default="127.0.0.1")
parser.add_argument("--port", type=int, default=18741)
parser.add_argument("--browser", default=os.environ.get("YTMUSIC_BROWSER", "chrome"))
parser.add_argument("--parent-pid", type=int, default=None)
args = parser.parse_args()

BRIDGE = Path(args.dir).expanduser().resolve()
CACHE = BRIDGE / "cache"
THUMBS = BRIDGE / "thumbs"
STATE_FILE = BRIDGE / "state.json"
CONFIG_FILE = BRIDGE / "bridge-config.json"
for p in (BRIDGE, CACHE, THUMBS):
    p.mkdir(parents=True, exist_ok=True)

state_lock = threading.RLock()
stop_event = threading.Event()
busy_download = threading.Lock()


def now_ms() -> int:
    return int(time.time() * 1000)


def read_json(path: Path, fallback: Any = None) -> Any:
    try:
        return json.loads(path.read_text("utf-8"))
    except Exception:
        return fallback


def atomic_write_json(path: Path, value: Any) -> None:
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2), "utf-8")
    os.replace(tmp, path)


def load_config() -> dict[str, Any]:
    cfg = read_json(CONFIG_FILE, {}) or {}
    if not cfg.get("browser"):
        cfg["browser"] = args.browser
    return cfg


def save_config(cfg: dict[str, Any]) -> None:
    atomic_write_json(CONFIG_FILE, cfg)


def current_browser() -> str:
    browser = str(load_config().get("browser") or args.browser or "chrome").strip().lower()
    return browser if browser in SUPPORTED_BROWSERS else "chrome"


def default_state() -> dict[str, Any]:
    return {
        "version": VERSION,
        "bridgeOnline": True,
        "updatedAt": now_ms(),
        "browser": {"name": current_browser(), "status": "unchecked", "error": None},
        "search": {"query": "", "loading": False, "results": [], "error": None},
        "library": {"kind": "popular", "loading": False, "results": [], "error": None},
        "player": {"status": "idle", "track": None, "fileName": None, "mime": None, "progress": None, "error": None},
    }


def merge_dict(dst: dict[str, Any], patch: dict[str, Any]) -> dict[str, Any]:
    for key, value in patch.items():
        if isinstance(value, dict) and isinstance(dst.get(key), dict):
            merge_dict(dst[key], value)
        else:
            dst[key] = value
    return dst


def get_state() -> dict[str, Any]:
    st = read_json(STATE_FILE, None)
    return st if isinstance(st, dict) else default_state()


def patch_state(patch: dict[str, Any]) -> dict[str, Any]:
    with state_lock:
        st = get_state()
        st["version"] = VERSION
        st["bridgeOnline"] = True
        st["updatedAt"] = now_ms()
        merge_dict(st, patch)
        atomic_write_json(STATE_FILE, st)
        return st


def normalize_thumbnails(raw: Any) -> str:
    if isinstance(raw, list):
        for item in reversed(raw):
            if isinstance(item, dict) and item.get("url"):
                return str(item["url"])
    if isinstance(raw, dict):
        for item in reversed(list(raw.values())):
            if isinstance(item, dict) and item.get("url"):
                return str(item["url"])
    return ""


def normalize_track(item: dict[str, Any]) -> dict[str, Any] | None:
    video_id = item.get("videoId") or item.get("id")
    if not video_id:
        return None
    artists_raw = item.get("artists") or []
    artists: list[str] = []
    if isinstance(artists_raw, list):
        for a in artists_raw:
            if isinstance(a, dict) and a.get("name"):
                artists.append(str(a["name"]))
            elif isinstance(a, str):
                artists.append(a)
    artist = ", ".join(artists) or str(item.get("artist") or item.get("uploader") or item.get("channel") or "YouTube Music")
    album = item.get("album")
    if isinstance(album, dict):
        album = album.get("name")
    return {
        "id": str(video_id),
        "title": str(item.get("title") or "Untitled"),
        "artist": artist,
        "album": str(album or ""),
        "duration": str(item.get("duration") or ""),
        "thumbnailRemote": normalize_thumbnails(item.get("thumbnails")),
        "thumbnail": "",
    }


def download_thumbnail(track: dict[str, Any]) -> dict[str, Any]:
    url = str(track.get("thumbnailRemote") or "")
    if not url:
        track.pop("thumbnailRemote", None)
        return track
    target = THUMBS / f"{track['id']}.jpg"
    try:
        if not target.exists() or target.stat().st_size < 100:
            r = requests.get(url, timeout=12)
            r.raise_for_status()
            target.write_bytes(r.content)
        track["thumbnail"] = f"thumbs/{target.name}"
    except Exception:
        track["thumbnail"] = ""
    track.pop("thumbnailRemote", None)
    return track


def cache_thumbnails(tracks: list[dict[str, Any]]) -> list[dict[str, Any]]:
    with ThreadPoolExecutor(max_workers=5) as pool:
        return list(pool.map(download_thumbnail, tracks))


def yt_dlp_cmd(*extra: str) -> list[str]:
    return [sys.executable, "-m", "yt_dlp", *extra]


def browser_args(browser: str | None = None) -> list[str]:
    return ["--cookies-from-browser", browser or current_browser()]


def run_subprocess(cmd: list[str], timeout: int = 180) -> subprocess.CompletedProcess[str]:
    return subprocess.run(cmd, text=True, capture_output=True, timeout=timeout)


def test_browser(browser: str) -> None:
    browser = browser.strip().lower() or "chrome"
    if browser not in SUPPORTED_BROWSERS:
        patch_state({"browser": {"name": "chrome", "status": "error", "error": "Unsupported browser."}})
        return
    cfg = load_config(); cfg["browser"] = browser; save_config(cfg)
    patch_state({"browser": {"name": browser, "status": "checking", "error": None}})
    cmd = yt_dlp_cmd(
        *browser_args(browser),
        "--flat-playlist",
        "--playlist-end", "1",
        "--dump-single-json",
        "https://www.youtube.com/playlist?list=LM",
    )
    try:
        p = run_subprocess(cmd, timeout=180)
        if p.returncode != 0:
            raise RuntimeError((p.stderr or p.stdout or "yt-dlp browser session test failed").strip()[-1200:])
        data = json.loads(p.stdout)
        if data.get("id") != "LM" or data.get("availability") != "private":
            raise RuntimeError("YouTube Music session is not signed in. Open it in Chrome and sign in first.")
        patch_state({"browser": {"name": browser, "status": "ready", "error": None}})
    except subprocess.TimeoutExpired:
        patch_state({"browser": {"name": browser, "status": "error", "error": "Chrome не подтвердил доступ. Проверь системное окно macOS для Chrome Safe Storage и нажми «Разрешить», затем повтори проверку."}})
    except Exception as exc:
        patch_state({"browser": {"name": browser, "status": "error", "error": str(exc)}})


def run_search(query: str) -> None:
    query = query.strip()
    if not query:
        return
    try:
        patch_state({"search": {"query": query, "loading": True, "results": [], "error": None}})
        api = YTMusic(language="ru")
        raw = api.search(query, filter="songs", limit=30, ignore_spelling=False)
        tracks = [t for t in (normalize_track(x) for x in raw) if t]
        patch_state({"search": {"query": query, "loading": False, "results": cache_thumbnails(tracks), "error": None}})
    except Exception as exc:
        patch_state({"search": {"query": query, "loading": False, "results": [], "error": str(exc)}})


def run_liked() -> None:
    if (get_state().get("browser") or {}).get("status") != "ready":
        patch_state({"library": {"kind": "liked", "loading": False, "results": [], "error": "Сначала открой вкладку «Аккаунт» и нажми «Я вошёл — проверить»."}})
        return
    try:
        patch_state({"library": {"kind": "liked", "loading": True, "results": [], "error": None}})
        cmd = yt_dlp_cmd(*browser_args(), "--flat-playlist", "--playlist-end", "75", "--dump-single-json", "https://music.youtube.com/playlist?list=LM")
        p = run_subprocess(cmd, timeout=180)
        if p.returncode != 0:
            raise RuntimeError((p.stderr or p.stdout or "Could not read liked music").strip()[-1400:])
        data = json.loads(p.stdout)
        entries = [item for item in (data.get("entries") or []) if isinstance(item, dict)]
        with ThreadPoolExecutor(max_workers=8) as pool:
            checked = [item for item in pool.map(validate_music_item, entries) if item]
        tracks = unique_tracks(checked, limit=75)
        patch_state({"library": {"kind": "liked", "loading": False, "results": cache_thumbnails(tracks), "error": None}})
    except Exception as exc:
        patch_state({"library": {"kind": "liked", "loading": False, "results": [], "error": str(exc)}})


def unique_tracks(items: list[dict[str, Any]], limit: int = 40) -> list[dict[str, Any]]:
    tracks: list[dict[str, Any]] = []
    seen: set[str] = set()
    for item in items:
        if item.get("videoType") not in {"MUSIC_VIDEO_TYPE_ATV", "MUSIC_VIDEO_TYPE_OMV"}:
            continue
        track = normalize_track(item)
        if not track or track["id"] in seen:
            continue
        seen.add(track["id"])
        tracks.append(track)
        if len(tracks) >= limit:
            break
    return tracks


def validate_music_item(item: dict[str, Any]) -> dict[str, Any] | None:
    video_id = str(item.get("videoId") or item.get("id") or "")
    if not VIDEO_ID_RE.fullmatch(video_id):
        return None
    try:
        song = YTMusic(language="ru").get_song(video_id)
        details = song.get("videoDetails") or {}
        video_type = details.get("musicVideoType")
        if video_type not in {"MUSIC_VIDEO_TYPE_ATV", "MUSIC_VIDEO_TYPE_OMV"}:
            return None
        if (song.get("playabilityStatus") or {}).get("status") != "OK":
            return None
        checked = dict(item)
        checked["videoType"] = video_type
        checked["videoId"] = video_id
        if not checked.get("title"):
            checked["title"] = details.get("title")
        if not checked.get("artists") and details.get("author"):
            checked["artist"] = details["author"]
        return checked
    except Exception:
        return None


def release_tracks(release: dict[str, Any]) -> list[dict[str, Any]]:
    playlist_id = release.get("audioPlaylistId")
    if not playlist_id:
        return []
    try:
        data = YTMusic(language="ru").get_playlist(str(playlist_id), limit=8)
        return [item for item in (data.get("tracks") or []) if isinstance(item, dict)]
    except Exception:
        return []


def run_discovery(kind: str) -> None:
    label = "new" if kind == "new" else "popular"
    try:
        patch_state({"library": {"kind": label, "loading": True, "results": [], "error": None}})
        explore = YTMusic(language="ru").get_explore()
        if label == "new":
            releases = [item for item in (explore.get("new_releases") or []) if isinstance(item, dict)][:8]
            with ThreadPoolExecutor(max_workers=4) as pool:
                raw = [track for group in pool.map(release_tracks, releases) for track in group]
        else:
            raw = []
            for section in ("top_songs", "trending"):
                block = explore.get(section) or {}
                if isinstance(block, dict):
                    raw.extend(item for item in (block.get("items") or []) if isinstance(item, dict))
            raw.extend(YTMusic(language="ru").search("популярные песни", filter="songs", limit=30))
        tracks = unique_tracks(raw)
        if not tracks:
            raise RuntimeError("YouTube Music не вернул музыкальные треки для этой подборки.")
        patch_state({"library": {"kind": label, "loading": False, "results": cache_thumbnails(tracks), "error": None}})
    except Exception as exc:
        patch_state({"library": {"kind": label, "loading": False, "results": [], "error": str(exc)}})


def cached_audio(video_id: str) -> Path | None:
    for p in CACHE.glob(f"{video_id}.*"):
        if p.is_file() and p.suffix not in (".part", ".ytdl", ".json") and p.stat().st_size > 1024:
            return p
    return None


def run_prepare(track: dict[str, Any]) -> None:
    video_id = str(track.get("id") or "").strip()
    if not VIDEO_ID_RE.fullmatch(video_id):
        patch_state({"player": {"status": "error", "track": None, "fileName": None, "progress": None, "error": "Invalid YouTube video ID."}})
        return
    if not busy_download.acquire(blocking=False):
        patch_state({"player": {"status": "error", "error": "Another track is still being prepared."}})
        return
    try:
        existing = cached_audio(video_id)
        if existing:
            mime = mimetypes.guess_type(existing.name)[0] or "audio/mp4"
            patch_state({"player": {"status": "ready", "track": track, "fileName": f"cache/{existing.name}", "mime": mime, "progress": 100, "error": None}})
            return
        patch_state({"player": {"status": "preparing", "track": track, "fileName": None, "progress": None, "error": None}})
        outtmpl = str(CACHE / f"{video_id}.%(ext)s")
        download_args = (
            "--no-playlist",
            "--no-warnings",
            "--retries", "3",
            "--fragment-retries", "3",
            "-f", "bestaudio[ext=m4a]/bestaudio[acodec^=mp4a]/bestaudio[ext=webm]/bestaudio",
            "-o", outtmpl,
            f"https://www.youtube.com/watch?v={video_id}",
        )
        p = run_subprocess(yt_dlp_cmd(*download_args), timeout=240)
        if p.returncode != 0:
            p = run_subprocess(yt_dlp_cmd(*browser_args(), *download_args), timeout=240)
        if p.returncode != 0:
            raise RuntimeError((p.stderr or p.stdout or "yt-dlp failed").strip()[-1800:])
        final = cached_audio(video_id)
        if not final:
            raise RuntimeError("yt-dlp finished but no playable audio file was produced.")
        mime = mimetypes.guess_type(final.name)[0] or ("audio/webm" if final.suffix == ".webm" else "audio/mp4")
        patch_state({"player": {"status": "ready", "track": track, "fileName": f"cache/{final.name}", "mime": mime, "progress": 100, "error": None}})
    except Exception as exc:
        patch_state({"player": {"status": "error", "track": track, "fileName": None, "progress": None, "error": str(exc)}})
    finally:
        busy_download.release()


def clear_cache() -> None:
    for folder in (CACHE, THUMBS):
        for p in folder.iterdir():
            if p.is_file():
                try: p.unlink()
                except Exception: pass
    patch_state({"player": {"status": "idle", "track": None, "fileName": None, "mime": None, "progress": None, "error": None}})


def open_browser_login(browser: str) -> None:
    url = "https://music.youtube.com/"
    browser = browser.strip().lower() or "chrome"
    try:
        if sys.platform == "darwin":
            app = {"chrome": "Google Chrome", "safari": "Safari", "brave": "Brave Browser", "edge": "Microsoft Edge", "chromium": "Chromium", "vivaldi": "Vivaldi"}.get(browser)
            if app:
                subprocess.Popen(["open", "-a", app, url])
                return
        webbrowser.open(url)
    except Exception as exc:
        patch_state({"browser": {"name": browser, "status": "error", "error": str(exc)}})


def spawn(fn, *args) -> None:
    threading.Thread(target=fn, args=args, daemon=True).start()


def handle_command(cmd: dict[str, Any]) -> None:
    kind = str(cmd.get("type") or "")
    payload = cmd.get("payload") or {}
    if kind == "browser.set":
        spawn(test_browser, str(payload.get("browser") or "chrome"))
    elif kind == "browser.open":
        spawn(open_browser_login, str(payload.get("browser") or current_browser()))
    elif kind == "search":
        spawn(run_search, str(payload.get("query") or ""))
    elif kind == "library.liked":
        spawn(run_liked)
    elif kind == "library.popular":
        spawn(run_discovery, "popular")
    elif kind == "library.new":
        spawn(run_discovery, "new")
    elif kind == "player.prepare":
        track = payload.get("track") or {}
        if isinstance(track, dict): spawn(run_prepare, track)
    elif kind == "cache.clear":
        spawn(clear_cache)


def safe_asset_path(relative: str) -> Path | None:
    relative = unquote(relative).lstrip("/")
    candidate = (BRIDGE / relative).resolve()
    try:
        candidate.relative_to(BRIDGE)
    except ValueError:
        return None
    if not candidate.is_file():
        return None
    return candidate


class Handler(BaseHTTPRequestHandler):
    server_version = f"HackHubYTMusic/{VERSION}"

    def log_message(self, fmt: str, *args: Any) -> None:
        # Keep a small request trace: useful when diagnosing HackHub WebView access.
        print(f"[Bridge HTTP] {self.address_string()} - {fmt % args}", flush=True)

    def cors(self) -> None:
        origin = self.headers.get("Origin")
        if origin in ALLOWED_BROWSER_ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET,POST,OPTIONS")
        # Chromium Local/Private Network Access opt-in for loopback requests.
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Cross-Origin-Resource-Policy", "cross-origin")
        self.send_header("Cache-Control", "no-store")

    def send_json(self, value: Any, status: int = 200) -> None:
        data = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_response(status); self.cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers(); self.wfile.write(data)

    def do_OPTIONS(self) -> None:
        if not self.game_client_allowed():
            self.send_error(403)
            return
        self.send_response(204); self.cors(); self.end_headers()

    def origin_allowed(self) -> bool:
        origin = self.headers.get("Origin")
        return origin is None or origin in ALLOWED_BROWSER_ORIGINS

    def game_client_allowed(self) -> bool:
        return self.origin_allowed() and "Electron/" in (self.headers.get("User-Agent") or "")

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/health":
            self.send_json({"ok": True, "version": VERSION, "browser": current_browser()}); return
        if parsed.path == "/state":
            if not self.game_client_allowed():
                self.send_error(403); return
            self.send_json(get_state()); return
        if parsed.path.startswith("/asset/"):
            if not self.game_client_allowed():
                self.send_error(403); return
            rel = parsed.path[len("/asset/"):]
            p = safe_asset_path(rel)
            if not p:
                self.send_error(404); return
            self.send_asset(p); return
        self.send_error(404)

    def send_asset(self, path: Path) -> None:
        size = path.stat().st_size
        start, end = 0, size - 1
        range_header = self.headers.get("Range")
        if range_header and range_header.startswith("bytes="):
            try:
                first, last = range_header[6:].split("-", 1)
                start = int(first) if first else 0
                end = min(int(last), size - 1) if last else size - 1
                if start < 0 or start > end or start >= size:
                    raise ValueError
            except ValueError:
                self.send_response(416); self.cors(); self.send_header("Content-Range", f"bytes */{size}"); self.end_headers(); return
        length = end - start + 1
        self.send_response(206 if range_header else 200); self.cors()
        self.send_header("Content-Type", mimetypes.guess_type(path.name)[0] or "application/octet-stream")
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(length))
        if range_header:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.end_headers()
        with path.open("rb") as source:
            source.seek(start)
            remaining = length
            while remaining:
                chunk = source.read(min(64 * 1024, remaining))
                if not chunk:
                    break
                self.wfile.write(chunk)
                remaining -= len(chunk)

    def do_POST(self) -> None:
        if urlparse(self.path).path != "/command":
            self.send_error(404); return
        if not self.game_client_allowed():
            self.send_error(403); return
        try:
            size = int(self.headers.get("Content-Length") or "0")
            if size < 1 or size > MAX_COMMAND_BYTES:
                raise ValueError(f"Request body must be between 1 and {MAX_COMMAND_BYTES} bytes")
            cmd = json.loads(self.rfile.read(size).decode("utf-8"))
            if not isinstance(cmd, dict): raise ValueError("JSON object required")
            handle_command(cmd)
            self.send_json({"ok": True}, 202)
        except Exception as exc:
            self.send_json({"ok": False, "error": str(exc)}, 400)


def heartbeat() -> None:
    while not stop_event.wait(HEARTBEAT_SECONDS):
        if args.parent_pid:
            try:
                os.kill(args.parent_pid, 0)
            except OSError:
                stop_event.set()
                break
        patch_state({})


def shutdown(*_args: Any) -> None:
    stop_event.set()


signal.signal(signal.SIGINT, shutdown)
signal.signal(signal.SIGTERM, shutdown)
atomic_write_json(STATE_FILE, default_state())
threading.Thread(target=heartbeat, daemon=True).start()
server = ThreadingHTTPServer((args.host, args.port), Handler)
server.timeout = 0.5
print(f"[YouTube Music] Local bridge: http://{args.host}:{args.port}")
print(f"[YouTube Music] Browser session: {current_browser()}")
print(f"[YouTube Music] Cache: {BRIDGE}")
print("[YouTube Music] Keep this window open while using the HackHub app.")
try:
    while not stop_event.is_set():
        server.handle_request()
finally:
    server.server_close()
    try:
        st = get_state(); st["bridgeOnline"] = False; st["updatedAt"] = now_ms(); atomic_write_json(STATE_FILE, st)
    except Exception:
        pass
