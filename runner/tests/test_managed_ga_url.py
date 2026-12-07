"""Managed-GA patch 0027: ``llmcore.auto_make_url`` treats a qualified version
segment (``/v1beta``) as a version, like ``/v1`` (galley#32).

Google Gemini's OpenAI-compatible base is
``https://generativelanguage.googleapis.com/v1beta/openai/``. Upstream's rule
only knew all-digit versions and inserted a second ``/v1/``, so the
documented base failed. "Test model" and the model list run in the engine
since 2026-12-07 (``runner/managed_model_probe.py``) and use this function
themselves, so Core no longer keeps a copy of the rule; the cases that used
to hold the copy to the engine live here.

The function is loaded from the shipped payload's source without importing
llmcore (which pulls in requests / urllib3 and patches them at import).
"""

from __future__ import annotations

import ast
import re
from collections.abc import Callable
from pathlib import Path
from typing import Any

import pytest

_REPO = Path(__file__).resolve().parents[2]
_LLMCORE = _REPO / "managed-ga" / "code" / "llmcore.py"

_GEMINI = "https://generativelanguage.googleapis.com/v1beta/openai"


def _load_auto_make_url() -> Callable[[str, str], str]:
    tree = ast.parse(_LLMCORE.read_text(encoding="utf-8"))
    func = next(
        node
        for node in tree.body
        if isinstance(node, ast.FunctionDef) and node.name == "auto_make_url"
    )
    namespace: dict[str, Any] = {"re": re}
    exec(compile(ast.Module(body=[func], type_ignores=[]), str(_LLMCORE), "exec"), namespace)
    loaded: Callable[[str, str], str] = namespace["auto_make_url"]
    return loaded


# (base, path, expected): the `$` pin, a base that already ends with the
# path, and the version-segment rule (a lowercase `v` + digits + an optional
# lowercase qualifier is a version; `V1`, `v1.5`, `/vendor`, `/video`, a
# `v1.` host are not).
_CASES: list[tuple[str, str, str]] = [
    (_GEMINI + "/", "chat/completions", _GEMINI + "/chat/completions"),
    (_GEMINI, "chat/completions", _GEMINI + "/chat/completions"),
    (_GEMINI + "/", "responses", _GEMINI + "/responses"),
    (_GEMINI + "/chat/completions", "chat/completions", _GEMINI + "/chat/completions"),
    ("https://api.openai.com/v1", "responses", "https://api.openai.com/v1/responses"),
    ("https://api.openai.com/v1", "chat/completions", "https://api.openai.com/v1/chat/completions"),
    ("https://openrouter.ai/api/v1/", "responses", "https://openrouter.ai/api/v1/responses"),
    (
        "https://openrouter.ai/api/v1/",
        "chat/completions",
        "https://openrouter.ai/api/v1/chat/completions",
    ),
    ("https://relay.example", "responses", "https://relay.example/v1/responses"),
    ("https://relay.example", "chat/completions", "https://relay.example/v1/chat/completions"),
    ("https://relay.example/v1/responses", "responses", "https://relay.example/v1/responses"),
    (
        "https://relay.example/v1/chat/completions",
        "chat/completions",
        "https://relay.example/v1/chat/completions",
    ),
    ("https://relay.example/v1/messages", "messages", "https://relay.example/v1/messages"),
    (
        "https://relay.example/custom/endpoint/$",
        "responses",
        "https://relay.example/custom/endpoint",
    ),
    (
        "https://relay.example/custom/endpoint/$",
        "chat/completions",
        "https://relay.example/custom/endpoint",
    ),
    ("https://api.anthropic.com", "messages", "https://api.anthropic.com/v1/messages"),
    (
        "https://api.deepseek.com/anthropic",
        "messages",
        "https://api.deepseek.com/anthropic/v1/messages",
    ),
    (
        "https://relay.example/v1beta1",
        "chat/completions",
        "https://relay.example/v1beta1/chat/completions",
    ),
    (
        "https://relay.example/v2alpha/api",
        "chat/completions",
        "https://relay.example/v2alpha/api/chat/completions",
    ),
    (
        "https://relay.example/vendor/api",
        "chat/completions",
        "https://relay.example/vendor/api/v1/chat/completions",
    ),
    (
        "https://relay.example/v/x",
        "chat/completions",
        "https://relay.example/v/x/v1/chat/completions",
    ),
    (
        "https://relay.example/video",
        "chat/completions",
        "https://relay.example/video/v1/chat/completions",
    ),
    (
        "https://relay.example/version/api",
        "chat/completions",
        "https://relay.example/version/api/v1/chat/completions",
    ),
    (
        "https://relay.example/V1",
        "chat/completions",
        "https://relay.example/V1/v1/chat/completions",
    ),
    (
        "https://relay.example/v1.5",
        "chat/completions",
        "https://relay.example/v1.5/v1/chat/completions",
    ),
    (
        "https://v1.relay.example/api",
        "chat/completions",
        "https://v1.relay.example/api/v1/chat/completions",
    ),
    # The model list's GET (`managed_model_probe.models_url`).
    ("https://relay.example/v1", "models", "https://relay.example/v1/models"),
    (_GEMINI + "/", "models", _GEMINI + "/models"),
]


@pytest.mark.parametrize(("base", "path", "expected"), _CASES)
def test_auto_make_url(base: str, path: str, expected: str) -> None:
    assert _load_auto_make_url()(base, path) == expected
