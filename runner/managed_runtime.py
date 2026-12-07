"""Shared helpers for Galley's managed GenericAgent runtime.

This module is imported only by Galley-owned runner entrypoints. External /
attach mode must keep using the user's GenericAgent config and prompt as-is.
"""
from __future__ import annotations

import json
import os
import queue
import socket
import threading
from collections.abc import Iterable
from typing import Any

GALLEY_RUNTIME_KIND_ENV = "GALLEY_RUNTIME_KIND"
GALLEY_MANAGED_STATE_ROOT_ENV = "GALLEY_GA_STATE_ROOT"
GALLEY_MANAGED_MODEL_CONFIG_ENV = "GALLEY_MANAGED_MODEL_CONFIG_JSON"
GALLEY_RUNTIME_PROMPT_TEXT_ENV = "GALLEY_RUNTIME_PROMPT_TEXT"
# Core sets this to "1" on the main chat's runner and on no other
# (core/src/runner_commands.rs `MAIN_CHAT_ENV`; workbench sessions,
# subtasks and the IM channels never have it). It is read through
# `is_managed_main_chat` for the main chat's own `tell_user` tool (ticket
# 137, runner/tell_user.py `offered_here`), a step's words sent mid-run
# (ticket 142, workbench_bridge `_tell_step_text`, through `offered_here`)
# and the interjections Core hands a running run (ticket 136,
# workbench_bridge `_interjections_allowed`).
# Until 2026-11-03 it also armed the main chat's browser guard (ticket
# 135), taken out by ticket 139 (main chat PRD ruling 186).
GALLEY_MAIN_CHAT_ENV = "GALLEY_MAIN_CHAT"
# Literal Core leaves in prompt templates whose supervisor identity can
# only be known per agent instance (core/src/managed_prompt.rs).
SUPERVISOR_ID_PLACEHOLDER = "__GALLEY_SUPERVISOR_ID__"
_CREDENTIAL_IPC_TIMEOUT_SECS = 10


def is_managed_runtime() -> bool:
    return os.environ.get(GALLEY_RUNTIME_KIND_ENV) == "managed"


def is_managed_main_chat() -> bool:
    """Whether this runner is the main chat's in Galley's managed runtime:
    the mark exactly "1" and the runtime managed. The second test keeps
    attach mode inert even if the variable leaked into an external GA's
    environment (CLAUDE.md Rule 1)."""
    return os.environ.get(GALLEY_MAIN_CHAT_ENV) == "1" and is_managed_runtime()


def managed_state_root() -> str | None:
    return os.environ.get(GALLEY_MANAGED_STATE_ROOT_ENV)


def _credential_from_ipc(
    ipc: dict[str, Any],
    api_key_ref: str,
    credential_kind: str,
) -> dict[str, Any]:
    req = (
        json.dumps(
            {
                "token": str(ipc.get("token") or ""),
                "apiKeyRef": api_key_ref,
                "credentialKind": credential_kind,
            },
            ensure_ascii=False,
        ).encode()
        + b"\n"
    )
    kind = str(ipc.get("kind") or "")
    address = str(ipc.get("address") or "")
    try:
        if kind == "unix":
            with socket.socket(socket.AF_UNIX, socket.SOCK_STREAM) as s:
                s.settimeout(_CREDENTIAL_IPC_TIMEOUT_SECS)
                s.connect(address)
                s.sendall(req)
                chunks: list[bytes] = []
                while True:
                    chunk = s.recv(65536)
                    if not chunk:
                        break
                    chunks.append(chunk)
                    if b"\n" in chunk:
                        break
        elif kind == "windows_named_pipe":
            chunks = [
                _read_windows_named_pipe(address, req, _CREDENTIAL_IPC_TIMEOUT_SECS)
            ]
        else:
            raise RuntimeError(f"unsupported credential IPC kind {kind!r}")
        raw = b"".join(chunks).decode("utf-8").strip()
        if not raw:
            raise RuntimeError("credential IPC returned an empty response")
        data = json.loads(raw)
    except Exception as e:
        raise RuntimeError(f"Galley credential IPC failed: {e}") from e
    if not isinstance(data, dict):
        raise RuntimeError("Galley credential IPC response is not an object.")
    error = data.get("error")
    if isinstance(error, str):
        message = data.get("message")
        detail = f": {message}" if isinstance(message, str) and message else ""
        raise RuntimeError(f"Galley credential IPC rejected request ({error}{detail})")
    return data


def _read_windows_named_pipe(address: str, req: bytes, timeout_secs: float) -> bytes:
    result: queue.Queue[bytes | BaseException] = queue.Queue(maxsize=1)

    def worker() -> None:
        try:
            with open(address, "r+b", buffering=0) as f:
                f.write(req)
                result.put(f.readline())
        except BaseException as e:
            result.put(e)

    thread = threading.Thread(target=worker, daemon=True)
    thread.start()
    thread.join(timeout_secs)
    if thread.is_alive():
        raise TimeoutError(
            f"credential IPC named pipe timed out after {timeout_secs:g}s"
        )
    try:
        value = result.get_nowait()
    except queue.Empty as e:
        raise RuntimeError("credential IPC named pipe returned no result") from e
    if isinstance(value, BaseException):
        raise value
    return value


def managed_model_config_from_env() -> dict[str, Any]:
    """Build GA-style mykey entries from Galley's in-memory model config."""
    raw = os.environ.get(GALLEY_MANAGED_MODEL_CONFIG_ENV)
    if not raw:
        raise RuntimeError("Galley managed model config was not provided.")
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as e:
        raise RuntimeError(f"Galley managed model config is invalid JSON: {e}") from e
    return managed_model_config_from_dict(data)


def managed_model_config_from_dict(data: Any) -> dict[str, Any]:
    """Build GA-style mykey entries from Galley's model config, already
    parsed: the object Core serializes from `ManagedRuntimeModelConfig`
    (`core/src/runner_commands.rs`). Every managed runner gets it in
    `GALLEY_MANAGED_MODEL_CONFIG_JSON` (`managed_model_config_from_env`);
    the one-shot "Test model" process gets one model of it on stdin
    (`runner/managed_model_probe.py`). One entry per usable model, keyed
    `native_claude_config_<i>` / `native_oai_config_<i>` (the key picks
    llmcore's session class)."""
    models = data.get("models") if isinstance(data, dict) else None
    if not isinstance(models, list) or not models:
        raise RuntimeError("Galley managed model config has no usable models.")

    out: dict[str, Any] = {}
    for idx, model in enumerate(models):
        if not isinstance(model, dict):
            continue
        protocol = str(model.get("protocol") or "").strip().lower()
        if protocol == "anthropic":
            key = f"native_claude_config_{idx}"
        elif protocol == "openai":
            key = f"native_oai_config_{idx}"
        else:
            continue
        auth_kind = str(model.get("authKind") or "api_key").strip().lower()
        api_key = str(model.get("apiKey") or "")
        api_key_ref = str(model.get("apiKeyRef") or "")
        credential_ipc = model.get("credentialIpc")
        if auth_kind == "api_key" and api_key_ref and isinstance(credential_ipc, dict):
            api_key = str(
                _credential_from_ipc(credential_ipc, api_key_ref, "api_key").get("apiKey")
                or ""
            )
        cfg: dict[str, Any] = {
            "name": str(model.get("displayName") or model.get("model") or key),
            "apikey": api_key,
            "apibase": str(model.get("apiBase") or "").rstrip("/"),
            "model": str(model.get("model") or ""),
        }
        advanced = model.get("advancedOptions") or {}
        if isinstance(advanced, dict):
            cfg.update(advanced)
            if "connect_timeout" in advanced and "timeout" not in advanced:
                cfg["timeout"] = advanced["connect_timeout"]
        if auth_kind == "chatgpt_codex_oauth":
            # Sign in with ChatGPT (patch 0007: the access token comes from
            # Core over credential IPC, Galley's own headers, plan error
            # codes). Single post-merge block: these keys must win over
            # anything in advancedOptions. (This used to exist as two
            # copies, one pre-merge and one post-merge, and they had
            # already drifted.)
            cfg["codex_backend"] = True
            cfg["api_mode"] = "responses"
            cfg["stream"] = True
            cfg["galley_api_key_ref"] = api_key_ref
            if isinstance(credential_ipc, dict):
                cfg["galley_credential_ipc"] = credential_ipc
            # A `minimal` effort is raised to `medium` by the engine itself
            # (patch 0007, `BaseSession.__init__` on `codex_backend`).
        # auth_kind "none" is a deliberate no-auth endpoint (e.g. local
        # Ollama): an empty apikey is its real credential — GA sends the
        # auth header unconditionally and such endpoints ignore it.
        if auth_kind != "none" and not cfg["apikey"]:
            continue
        if not cfg["apibase"] or not cfg["model"]:
            continue
        out[key] = cfg
    if not out:
        raise RuntimeError("Galley managed model config has no usable models.")
    return out


def install_managed_mykey_loader() -> None:
    """Patch managed GA's llmcore to read Galley-owned model config.

    The config is the env JSON Core spawned this process with, so it
    cannot change while the process lives. The loader reports no file to
    watch (path and mtime ``None``): ``MyKeys.reload`` then keeps its
    first load for good instead of rebuilding every client when Core
    rewrites managed-models.json after a Settings edit. A rebuild would
    bring back the same config but drop what Galley wrote onto the
    backends (``extra_sys_prompt``, the reasoning-effort override), and
    since upstream ``2ba5529`` GA reloads at every task start and end.
    ``MyKeys`` itself arrived in upstream ``a5979ea``.
    """
    import llmcore  # type: ignore[import-not-found]

    def _load_managed_mykeys() -> tuple[dict[str, Any], None, None]:
        return managed_model_config_from_env(), None, None

    store = llmcore.mykeys_store
    with store.lock:
        store._load = _load_managed_mykeys
        store.data, store.path, store.mtime, store.updated_at = {}, None, None, None


def managed_prompt_profile(
    extra_env_names: Iterable[str] = (),
    supervisor_id: str | None = None,
) -> str:
    """Compose the managed prompt from Galley-injected env text.

    ``supervisor_id`` resolves the deferred identity placeholder Core
    leaves in a prompt *template* (see ``install_managed_prompt_profile``).
    Substitution happens on the composed text, so a prompt without the
    placeholder is returned unchanged.
    """
    prompts = []
    for env_name in (
        GALLEY_RUNTIME_PROMPT_TEXT_ENV,
        *extra_env_names,
    ):
        raw_prompt = os.environ.get(env_name)
        if not raw_prompt:
            raise RuntimeError(f"managed runtime missing {env_name}")
        prompts.append(raw_prompt.strip())
    extra_prompt = "\n\n".join(p for p in prompts if p)
    if not extra_prompt:
        raise RuntimeError("managed prompt profile is empty")
    if supervisor_id:
        extra_prompt = extra_prompt.replace(SUPERVISOR_ID_PLACEHOLDER, supervisor_id)
    return extra_prompt


def install_managed_prompt_profile(
    agent: Any,
    extra_env_names: Iterable[str] = (),
    supervisor_id: str | None = None,
) -> None:
    """Install Galley's managed prompt onto one agent instance.

    Single-context platforms call this once with the prompt Core already
    rendered. Multi-context platforms (Discord: one supervisor context
    per channel) call it once per agent with the prompt *template* env
    name plus that channel's ``supervisor_id`` — the identity binds per
    agent instance here instead of process-wide, because concurrently
    rewriting ``os.environ`` per channel is not an option.
    """
    extra_prompt = managed_prompt_profile(extra_env_names, supervisor_id)

    clients = list(getattr(agent, "llmclients", []) or [])
    if not clients and getattr(agent, "llmclient", None) is not None:
        clients = [agent.llmclient]
    for client in clients:
        backend = getattr(client, "backend", None)
        if backend is not None:
            backend.extra_sys_prompt = "\n\n" + extra_prompt
