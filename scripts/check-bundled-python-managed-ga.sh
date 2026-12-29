#!/usr/bin/env bash
# Verify that Galley's bundled Python can import the managed GenericAgent
# payload and the runtime dependencies Galley owns.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEFAULT_PYTHON_DIR="${REPO_ROOT}/core/python-bundle/python"
SOURCE_MANAGED_GA_PATH="${2:-${REPO_ROOT}/managed-ga/code}"
PYTHON_BIN="${1:-}"

if [[ -z "$PYTHON_BIN" ]]; then
  if [[ -x "${DEFAULT_PYTHON_DIR}/bin/python3" ]]; then
    PYTHON_BIN="${DEFAULT_PYTHON_DIR}/bin/python3"
  elif [[ -x "${DEFAULT_PYTHON_DIR}/python.exe" ]]; then
    PYTHON_BIN="${DEFAULT_PYTHON_DIR}/python.exe"
  else
    echo "[bundled-python-managed-ga] missing bundled Python at core/python-bundle/python" >&2
    echo "[bundled-python-managed-ga] run ./scripts/bundle-python.sh {mac-x64|mac-arm64|win-x64} first" >&2
    exit 1
  fi
fi

if [[ ! -x "$PYTHON_BIN" ]]; then
  echo "[bundled-python-managed-ga] Python is not executable: ${PYTHON_BIN}" >&2
  exit 1
fi

if [[ ! -d "$SOURCE_MANAGED_GA_PATH" ]]; then
  echo "[bundled-python-managed-ga] missing managed GA payload: ${SOURCE_MANAGED_GA_PATH}" >&2
  exit 1
fi

python_host_path() {
  local path="$1"
  if [[ "$(basename "$PYTHON_BIN")" == "python.exe" ]] && command -v cygpath >/dev/null 2>&1; then
    cygpath -w "$path"
  else
    printf '%s\n' "$path"
  fi
}

SMOKE_ROOT="$(mktemp -d "${TMPDIR:-/tmp}/galley-bundled-python-smoke.XXXXXX")"
cleanup() {
  rm -rf "$SMOKE_ROOT"
}
trap cleanup EXIT

STATE_ROOT="${SMOKE_ROOT}/state"
MANAGED_GA_PATH="${SMOKE_ROOT}/code"
mkdir -p "$STATE_ROOT"
cp -R "$SOURCE_MANAGED_GA_PATH" "$MANAGED_GA_PATH"

VERIFY_GA_PATH="$(python_host_path "$MANAGED_GA_PATH")"
VERIFY_STATE_ROOT="$(python_host_path "$STATE_ROOT")"

echo "[bundled-python-managed-ga] python: ${PYTHON_BIN}"
echo "[bundled-python-managed-ga] managed GA: ${SOURCE_MANAGED_GA_PATH}"

PYTHONDONTWRITEBYTECODE=1 \
GALLEY_GA_STATE_ROOT="$VERIFY_STATE_ROOT" \
GALLEY_VERIFY_GA_PATH="$VERIFY_GA_PATH" \
"$PYTHON_BIN" - <<'PY'
import importlib.util
import io
import os
from pathlib import Path
import sys

sys.path.insert(0, os.environ["GALLEY_VERIFY_GA_PATH"])
state = Path(os.environ["GALLEY_GA_STATE_ROOT"])
# Simulate an existing L1 from before the split into personal and fixed sections.
insight = state / "memory" / "global_mem_insight.txt"
insight.parent.mkdir()
original = "personal index " + "x" * 5000 + "outside the prompt"
insight.write_text(original, encoding="utf-8")

import agentmain
import ga_media
import aiohttp
import bottle
import bs4
import discord
import dotenv
import lark_oapi
import qrcode
import requests
import simple_websocket_server
import telegram
import TMWebDriver
from Crypto.Cipher import AES
from PIL import Image

assert callable(getattr(agentmain, "GenericAgent", None))
# find_spec only (do not import): upstream's Desktop 2.0 desktop_bridge
# uses script-style sibling imports (`from data_backup import ...`) that
# break under package import — and it is not on Galley's execution path;
# this line only asserts the payload ships it.
assert importlib.util.find_spec("frontends.desktop_bridge") is not None
assert importlib.util.find_spec("frontends.wechatapp") is not None
assert importlib.util.find_spec("frontends.fsapp") is not None
assert importlib.util.find_spec("frontends.tgapp") is not None
assert importlib.util.find_spec("frontends.dcapp") is not None
assert AES is not None
# A real round trip catches missing lazy dependencies and code-tree writes.
cache = state / "temp" / ".ga_images"
assert ga_media.CACHE == cache
image = io.BytesIO()
Image.new("RGB", (2, 2)).save(image, "PNG")
ref = ga_media.snapshot(image.getvalue())
assert ref["type"] == "image_ref", ref
assert (cache / ref["sha256"]).is_file()
assert ga_media.expand(ref)["source"]["media_type"] == "image/png"
prompt = agentmain.get_system_prompt()
assert original[:5000] in prompt and "outside the prompt" not in prompt
assert insight.read_text(encoding="utf-8") == original
assert "frontends.suggest" not in sys.modules and "plugins.ga_live" not in sys.modules
assert aiohttp is not None
assert bottle is not None
assert bs4 is not None
assert discord is not None
assert dotenv is not None
assert lark_oapi is not None
assert qrcode is not None
assert requests is not None
assert simple_websocket_server is not None
assert telegram is not None
assert TMWebDriver is not None

print("  managed GA import OK (bundle is bridge-ready)")
PY

echo "[bundled-python-managed-ga] OK"
