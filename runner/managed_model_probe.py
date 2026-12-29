"""Galley's managed runtime: "Test model" and "List models" in a one-shot
engine process.

Core (`core/src/managed_model_probe/engine.rs`) starts this module the way
it starts a managed runner (the same interpreter, the managed code root as
`--ga-path`, `PYTHONDONTWRITEBYTECODE=1`, `GALLEY_RUNTIME_KIND=managed`),
writes one JSON request on stdin and closes it:

    {"mode": "test" | "list", "config": {"schemaVersion": 1, "models": [m]}}

`config` is what Core hands every managed runner in
`GALLEY_MANAGED_MODEL_CONFIG_JSON`, with exactly one model and its secret in
`apiKey` (no credential IPC). It goes through the same conversion
(`managed_runtime.managed_model_config_from_dict`) and the same factory
(`llmcore.resolve_session`) as a conversation's model, so the request is the
one the engine sends for it: headers, URL, streaming, thinking and effort,
`cache_control`, `client_metadata`, `store`. A baseline upgrade that changes
the engine's request changes this one with it.

"test": one minimal user message through the session's `raw_ask`. Changed
from a conversation's request, to bound cost and time, and nothing else
(`_TEST_CONTROLS`):

- no retries (`max_retries = 0`), connect / read timeouts no longer than
  `CONNECT_TIMEOUT_SECS` / `READ_TIMEOUT_SECS`;
- the output cap (`max_tokens`; the engine sends it as `max_tokens`,
  `max_completion_tokens` or `max_output_tokens`) at `output_cap`, the least
  the provider takes; a 400 that names the cap field goes once more without
  it, as a conversation sends it;
- one minimal tool, `PROBE_TOOL`, in the engine's own tool format: Galley
  always runs as an agent, so every real request carries tools, and a
  gateway that takes plain chat but mistranslates tools fails here instead
  of on the first real message;
- the system prompt: only the engine's own action protocol
  (`NativeToolClient._thinking_prompt()`, what every conversation's system
  prompt ends with), not GA's and Galley's long one. The one difference from
  a conversation kept on purpose.

"list": the headers the engine would send on this session's request (built,
then not sent), without the ones about a request body (`BODY_HEADERS`), on a
GET to `auto_make_url(base, "models")`. The engine never lists models.

One JSON object on stdout (the engine's prints go to stderr):

- test: `{"ok": true, "endpoint", "usage": {"input", "output"}, "outputCap"}`
  or `{"ok": false, "endpoint", "failure", "status", "error"}`, `failure`
  one of `http` (the provider answered >= 400; `status` is its code),
  `transport` (no answer: DNS, refused, timeout), `reply` (it answered 2xx and
  the reply carried an error);
- list: `{"ok": true, "endpoint", "status", "body"}` whatever the status
  (Core reads the body), or `{"ok": false, "endpoint", "failure":
  "transport", "error"}`;
- either: `{"ok": false, "failure": "setup", "error"}` when no session could
  be built;
- always `importMs` (module start to `llmcore` imported) and `requestMs`.

`error` is the engine's own text (`!!!Error: HTTP 401: {body}`,
`!!!Error: ConnectTimeout: …`); Core turns it into the GUI's wording.
Nothing is written: no state root, no model log, no history.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
from collections.abc import Callable, Generator
from typing import Any, TextIO

from runner import managed_runtime

_STARTED = time.perf_counter()

PROBE_MESSAGE = "ping"
PROBE_TOOL: dict[str, Any] = {
    "type": "function",
    "function": {
        "name": "ping",
        "description": "Connectivity probe tool. Never invoked.",
        "parameters": {"type": "object", "properties": {}},
    },
}
CONNECT_TIMEOUT_SECS = 10
READ_TIMEOUT_SECS = 20
# The Responses API refuses a `max_output_tokens` below 16.
RESPONSES_MIN_OUTPUT_TOKENS = 16
# Headers that describe a request body or an inference reply, dropped from a
# model-list GET: it has no body and wants JSON, not an event stream.
BODY_HEADERS = frozenset({"content-type", "accept"})
# The inference paths a provider base may end in; a model list joins
# `models` to the base without them, as Core's list always did.
_INFERENCE_SUFFIX = re.compile(r"/(chat/completions|responses|messages)/*$")
# What `_stream_with_retry` raises when a 2xx reply has no content and
# nothing streamed: with an output cap the one token can go to reasoning.
_EMPTY_REPLY = "!!!Error: ConnectionError: empty response"
_CAP_FIELDS = ("max_tokens", "max_completion_tokens", "max_output_tokens")

# What "test" changes on the session, for the report and the tests.
_TEST_CONTROLS = ("max_retries", "connect_timeout", "read_timeout", "max_tokens", "tools", "system")

Sent = dict[str, Any]


def build_session(llmcore: Any, config: Any) -> Any:
    """The engine session for the one model in `config`: Galley's
    conversion, then the engine's own factory."""
    mykeys = managed_runtime.managed_model_config_from_dict(config)
    name, cfg = next(iter(mykeys.items()))
    return llmcore.resolve_session(name, cfg)


def output_cap(llmcore: Any, sess: Any) -> int:
    """The least output cap the provider takes for this session's request.
    Responses: `RESPONSES_MIN_OUTPUT_TOKENS`. Anthropic Messages with
    `thinking_type: enabled`: the thinking budget plus one (the cap must
    exceed it). Otherwise 1: Chat Completions and Messages with adaptive or
    no thinking take it."""
    if isinstance(sess, llmcore.NativeOAISession) and sess.api_mode == "responses":
        return RESPONSES_MIN_OUTPUT_TOKENS
    budget = getattr(sess, "thinking_budget_tokens", None)
    if getattr(sess, "thinking_type", None) == "enabled" and isinstance(budget, int):
        return budget + 1
    return 1


def prepare_for_test(llmcore: Any, sess: Any) -> None:
    """`_TEST_CONTROLS`, applied."""
    sess.max_retries = 0
    sess.connect_timeout = min(int(sess.connect_timeout), CONNECT_TIMEOUT_SECS)
    sess.read_timeout = min(int(sess.read_timeout), READ_TIMEOUT_SECS)
    sess.max_tokens = output_cap(llmcore, sess)
    sess.tools = [PROBE_TOOL]
    sess.system = llmcore.NativeToolClient._thinking_prompt()


def _record_requests(
    llmcore: Any, sent: list[Sent], send: bool
) -> Callable[..., Generator[Any, None, Any]]:
    """A stand-in for `llmcore._stream_with_retry` that notes each request
    the engine builds and, when `send`, hands it to the original."""
    original = llmcore._stream_with_retry

    def stream(
        sess: Any, url: str, headers: Any, payload: Any, *args: Any, **kwargs: Any
    ) -> Generator[Any, None, Any]:
        sent.append({"url": url, "headers": dict(headers), "payload": payload})
        if not send:
            return []
        # Forward the engine's parser, stats and protocol-specific options unchanged.
        return (yield from original(sess, url, headers, payload, *args, **kwargs))

    return stream


def _ask(llmcore: Any, sess: Any, sent: list[Sent], send: bool) -> list[Any]:
    """One `raw_ask` of `PROBE_MESSAGE`, its chunks; the requests it built in
    `sent`. `_stream_with_retry` is swapped only for this call."""
    original = llmcore._stream_with_retry
    llmcore._stream_with_retry = _record_requests(llmcore, sent, send)
    try:
        return list(sess.raw_ask([{"role": "user", "content": PROBE_MESSAGE}]))
    finally:
        llmcore._stream_with_retry = original


def _engine_error(chunks: list[Any]) -> str | None:
    """The engine's error chunk (`!!!Error:` after any leading whitespace,
    as `_stream_with_retry` and the stream parsers write it), if any."""
    for chunk in chunks:
        if isinstance(chunk, str) and chunk.lstrip().startswith("!!!Error:"):
            return chunk.strip()
    return None


def _names_the_cap(error: str) -> bool:
    return error.startswith("!!!Error: HTTP 400") and any(f in error for f in _CAP_FIELDS)


def run_test(llmcore: Any, sess: Any) -> dict[str, Any]:
    prepare_for_test(llmcore, sess)
    cap = sess.max_tokens
    for attempt in range(2):
        sent: list[Sent] = []
        sess.active_response = None
        chunks = _ask(llmcore, sess, sent, send=True)
        error = _engine_error(chunks)
        if error and attempt == 0 and sess.max_tokens is not None and _names_the_cap(error):
            # The provider refused the cap field or its value: once more
            # without it, as a conversation sends the request.
            sess.max_tokens = cap = None
            continue
        break
    endpoint = sent[-1]["url"] if sent else None
    response = getattr(sess, "active_response", None)
    status = getattr(response, "status_code", None)
    result: dict[str, Any] = {"endpoint": endpoint, "outputCap": cap}
    if error is None or (error == _EMPTY_REPLY and isinstance(status, int) and status < 400):
        result.update(
            ok=True,
            usage={
                "input": int(sess.stats.get("inp") or 0),
                "output": int(sess.stats.get("out") or 0),
            },
        )
        return result
    if response is None:
        failure = "transport"
    elif isinstance(status, int) and status >= 400:
        failure = "http"
    else:
        failure = "reply"
    result.update(ok=False, failure=failure, status=status, error=error)
    return result


def models_url(llmcore: Any, api_base: str) -> str:
    """Where the list GET goes: the engine's URL rule (`auto_make_url`) on
    the base without a trailing inference path."""
    return str(llmcore.auto_make_url(_INFERENCE_SUFFIX.sub("", api_base.rstrip("/")), "models"))


def list_headers(llmcore: Any, sess: Any) -> dict[str, str]:
    """The headers the engine would send on this session's request, minus
    `BODY_HEADERS`. The request is built and not sent."""
    sess.tools = [PROBE_TOOL]
    sent: list[Sent] = []
    _ask(llmcore, sess, sent, send=False)
    if not sent:
        raise RuntimeError("the engine built no request")
    return {k: str(v) for k, v in sent[0]["headers"].items() if k.lower() not in BODY_HEADERS}


def run_list(llmcore: Any, sess: Any) -> dict[str, Any]:
    headers = list_headers(llmcore, sess)
    url = models_url(llmcore, sess.api_base)
    timeout = (min(int(sess.connect_timeout), CONNECT_TIMEOUT_SECS), READ_TIMEOUT_SECS)
    try:
        r = llmcore.requests.get(
            url, headers=headers, timeout=timeout, proxies=sess.proxies, verify=sess.verify
        )
        return {"ok": True, "endpoint": url, "status": int(r.status_code), "body": r.text}
    except Exception as e:
        # The engine's own wording for a request that got no answer.
        error = f"!!!Error: {type(e).__name__}: {e}" if str(e) else f"!!!Error: {type(e).__name__}"
        return {"ok": False, "endpoint": url, "failure": "transport", "error": error}


def run(request: Any, ga_path: str) -> dict[str, Any]:
    """One request, `importMs` / `requestMs` included."""
    if ga_path not in sys.path:
        sys.path.insert(0, ga_path)
    import llmcore  # type: ignore[import-not-found]

    imported = time.perf_counter()
    timings = {"importMs": round((imported - _STARTED) * 1000, 1)}
    try:
        mode = request.get("mode") if isinstance(request, dict) else None
        if mode not in ("test", "list"):
            raise ValueError(f"unknown mode {mode!r}")
        sess = build_session(llmcore, request.get("config"))
        result = run_test(llmcore, sess) if mode == "test" else run_list(llmcore, sess)
    except Exception as e:
        result = {"ok": False, "failure": "setup", "error": f"{type(e).__name__}: {e}"}
    timings["requestMs"] = round((time.perf_counter() - imported) * 1000, 1)
    return {**result, **timings}


def _claim_stdout() -> TextIO:
    """The real stdout, for the one JSON line; everything else printed (the
    engine prints usage and warnings) goes to stderr."""
    out = os.fdopen(os.dup(1), "w", encoding="utf-8", buffering=1)
    sys.stdout = sys.stderr
    return out


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0] if __doc__ else None)
    parser.add_argument("--ga-path", required=True)
    args = parser.parse_args(argv)
    out = _claim_stdout()
    try:
        request = json.loads(sys.stdin.read())
    except json.JSONDecodeError as e:
        result: dict[str, Any] = {"ok": False, "failure": "setup", "error": f"bad request: {e}"}
    else:
        result = run(request, args.ga_path)
    out.write(json.dumps(result, ensure_ascii=False) + "\n")
    out.flush()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
