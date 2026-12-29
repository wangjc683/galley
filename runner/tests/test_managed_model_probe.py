"""The managed runtime's one-shot "Test model" / "List models" process
(`runner/managed_model_probe.py`).

The test request is held to the request the engine sends for the same
model config on a conversation's first step (`NativeToolClient.chat` →
`ask` → `raw_ask`): the same URL, the same headers, and a body that differs
only in what the probe changes on purpose (the output cap, the tool list,
the system prompt). The list's headers are held to that request's headers
less the body ones. Both sides run the payload's own `llmcore.py`, so when
a baseline upgrade changes the engine's request these tests follow it
instead of going red; they go red only when the probe stops sending what
the engine sends. This replaces the parity test that held Core's copy of
the engine's headers (`test_managed_ga_probe_parity.py`, deleted with that
copy).

Only `requests`, the clock and `uuid.uuid4` are fakes (the network as in
`test_managed_ga_llmcore.py`; uuids from a counter, so two sessions built
in the same order draw the same ids).
"""

from __future__ import annotations

import copy
import io
import itertools
import json
import sys
import uuid
from pathlib import Path
from typing import Any

import pytest

from runner import managed_model_probe as probe
from runner import managed_runtime

# Imported after the llmcore tests, which put the payload on `sys.path` and
# stub `requests` / `urllib3` for it.
from runner.tests.test_managed_ga_llmcore import (
    _CLAUDE_OK,
    _OAI_OK,
    _OK_STREAM,
    _FakeHTTPResponse,
    _FakeNetwork,
    _install_network,
    _sse,
)

import llmcore  # type: ignore[import-not-found]  # noqa: E402  isort: skip

# What a conversation sends that the probe does not: GA's tools and a
# system prompt (GA's and Galley's, before the engine's own protocol).
_CONVERSATION_TOOLS: list[dict[str, Any]] = [
    {
        "type": "function",
        "function": {
            "name": "file_read",
            "description": "Read a file.",
            "parameters": {
                "type": "object",
                "properties": {"path": {"type": "string"}},
                "required": ["path"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "code_run",
            "description": "Run code.",
            "parameters": {"type": "object", "properties": {"code": {"type": "string"}}},
        },
    },
]
_CONVERSATION_SYSTEM = "GA's system prompt and Galley's runtime prompt."


def _model(protocol: str, api_base: str, model: str, **options: Any) -> dict[str, Any]:
    """One model as Core hands it to the probe (`probe_config`): the
    effective options a Galley preset gives, plus `options`."""
    defaults: dict[str, Any] = {
        "context_win": 90000,
        "temperature": 1,
        "max_retries": 3,
        "connect_timeout": 10,
        "read_timeout": 180,
        "stream": True,
    }
    if protocol == "anthropic":
        defaults.update(thinking_type="adaptive", reasoning_effort="high")
    else:
        defaults.update(api_mode="chat_completions", reasoning_effort="high")
    return {
        "schemaVersion": 1,
        "models": [
            {
                "displayName": model,
                "protocol": protocol,
                "authKind": "api_key",
                "apiBase": api_base,
                "model": model,
                "apiKey": "sk-ant-api03-test" if protocol == "anthropic" else "relay-key",
                "apiKeyRef": "",
                "advancedOptions": {**defaults, **options},
            }
        ],
    }


# (id, config, the OK reply for its API, the cap field the engine sends)
_CASES = [
    (
        "anthropic-relay",
        _model("anthropic", "https://relay.example/anthropic", "claude-test"),
        _CLAUDE_OK,
        "max_tokens",
    ),
    (
        "anthropic-relay-1m",
        _model("anthropic", "https://relay.example", "claude-test[1m]"),
        _CLAUDE_OK,
        "max_tokens",
    ),
    (
        "anthropic-official",
        _model("anthropic", "https://api.anthropic.com", "claude-test"),
        _CLAUDE_OK,
        "max_tokens",
    ),
    (
        "anthropic-passthrough",
        _model("anthropic", "https://relay.example", "claude-test", fake_cc_system_prompt=True),
        _CLAUDE_OK,
        "max_tokens",
    ),
    (
        "openai-chat-relay",
        _model("openai", "https://relay.example/v1", "gpt-test"),
        _OAI_OK,
        "max_tokens",
    ),
    (
        "openai-chat-gpt5",
        _model("openai", "https://relay.example/v1", "gpt-5-test"),
        _OAI_OK,
        "max_completion_tokens",
    ),
    (
        "openai-responses-relay",
        _model("openai", "https://relay.example/v1", "gpt-test", api_mode="responses"),
        _OK_STREAM,
        "max_output_tokens",
    ),
    (
        "openai-responses-official",
        _model("openai", "https://api.openai.com/v1", "gpt-test", api_mode="responses"),
        _OK_STREAM,
        "max_output_tokens",
    ),
]
_IDS = [case[0] for case in _CASES]


@pytest.fixture
def same_uuids(monkeypatch: pytest.MonkeyPatch) -> Any:
    """`reset()` restarts `uuid.uuid4` at the same sequence."""
    state: dict[str, Any] = {}

    def reset() -> None:
        state["n"] = itertools.count(1)

    def fake_uuid4() -> uuid.UUID:
        return uuid.UUID(int=next(state["n"]), version=4)

    reset()
    monkeypatch.setattr(llmcore.uuid, "uuid4", fake_uuid4)
    return reset


@pytest.fixture(autouse=True)
def no_engine_log(monkeypatch: pytest.MonkeyPatch) -> None:
    """The probe writes nothing; a conversation's client is told not to."""

    def refuse(_label: str, _text: str, log_path: Any = None, model: str = "") -> None:
        if log_path is not False:
            raise AssertionError("the engine's model log was written")

    monkeypatch.setattr(llmcore, "_write_llm_log", refuse)
    monkeypatch.delenv("GALLEY_GA_STATE_ROOT", raising=False)


def _conversation_request(config: dict[str, Any], net: _FakeNetwork) -> dict[str, Any]:
    """The request a conversation's first step sends for `config`."""
    name, cfg = next(iter(managed_runtime.managed_model_config_from_dict(config).items()))
    client = llmcore.resolve_client(name, cfg)
    client.log_path = False
    client.set_system(_CONVERSATION_SYSTEM)
    list(client.chat([{"role": "user", "content": probe.PROBE_MESSAGE}], tools=_CONVERSATION_TOOLS))
    return net.posts[-1]


def _probe_request(config: dict[str, Any], net: _FakeNetwork) -> tuple[dict[str, Any], Any]:
    result = probe.run_test(llmcore, probe.build_session(llmcore, config))
    return net.posts[-1], result


def _strings(value: Any) -> Any:
    """Every string in a request body."""
    if isinstance(value, str):
        yield value
    elif isinstance(value, dict):
        for item in value.values():
            yield from _strings(item)
    elif isinstance(value, list):
        for item in value:
            yield from _strings(item)


def _without_deliberate_changes(payload: dict[str, Any], cap_field: str) -> dict[str, Any]:
    """The body less what the probe changes on purpose: the cap, the tools,
    the system prompt (Messages `system`, Chat's system message, Responses
    `instructions`)."""
    body = copy.deepcopy(payload)
    body.pop(cap_field, None)
    body.pop("tools", None)
    body.pop("system", None)
    body.pop("instructions", None)
    if "messages" in body:
        body["messages"] = [m for m in body["messages"] if m.get("role") != "system"]
    return body


@pytest.mark.parametrize(("case", "config", "reply", "cap_field"), _CASES, ids=_IDS)
def test_the_test_request_is_the_conversations_less_cap_tools_and_system(
    monkeypatch: pytest.MonkeyPatch,
    same_uuids: Any,
    case: str,
    config: dict[str, Any],
    reply: _FakeHTTPResponse,
    cap_field: str,
) -> None:
    net = _install_network(monkeypatch, reply)
    same_uuids()
    conversation = _conversation_request(config, net)
    same_uuids()
    sent, result = _probe_request(config, net)

    assert result["ok"] is True, result
    assert sent["url"] == conversation["url"]
    assert result["endpoint"] == conversation["url"]
    assert sent["headers"] == conversation["headers"]
    assert _without_deliberate_changes(sent["payload"], cap_field) == _without_deliberate_changes(
        conversation["payload"], cap_field
    )
    # What it changes: the least cap, one minimal tool in the protocol's
    # shape, and the engine's own action protocol as the only system text.
    assert sent["payload"][cap_field] == result["outputCap"]
    assert result["outputCap"] == (16 if cap_field == "max_output_tokens" else 1)
    tools = sent["payload"]["tools"]
    assert len(tools) == 1
    if "messages" in sent["payload"] and case.startswith("anthropic"):
        assert tools[0]["name"] == "ping" and "input_schema" in tools[0]
    elif cap_field == "max_output_tokens":
        assert tools[0]["type"] == "function" and tools[0]["name"] == "ping"
    else:
        assert tools[0]["function"]["name"] == "ping"
    texts = list(_strings(sent["payload"]))
    assert llmcore.NativeToolClient._thinking_prompt() in "\n".join(texts)
    assert not any(_CONVERSATION_SYSTEM in text for text in texts)
    assert any(_CONVERSATION_SYSTEM in text for text in _strings(conversation["payload"]))


@pytest.mark.parametrize(("case", "config", "reply", "cap_field"), _CASES, ids=_IDS)
def test_the_list_sends_the_conversations_headers_less_the_body_ones(
    monkeypatch: pytest.MonkeyPatch,
    same_uuids: Any,
    case: str,
    config: dict[str, Any],
    reply: _FakeHTTPResponse,
    cap_field: str,
) -> None:
    # Core lists with a model id of its own; the request's headers do not
    # depend on it except for `[1m]`, which the list leaves out.
    config = copy.deepcopy(config)
    config["models"][0]["model"] = "galley-model-list"
    net = _install_network(monkeypatch, reply)
    same_uuids()
    conversation = _conversation_request(config, net)
    gets: list[dict[str, Any]] = []

    def get(url: str, headers: Any = None, **kwargs: Any) -> Any:
        gets.append({"url": url, "headers": dict(headers or {}), **kwargs})
        return _FakeHTTPResponse(200, {"data": [{"id": "b"}, {"id": "a"}]})

    monkeypatch.setattr(llmcore.requests, "get", get, raising=False)
    posts_before = len(net.posts)
    same_uuids()
    result = probe.run_list(llmcore, probe.build_session(llmcore, config))

    assert len(net.posts) == posts_before, "the list built the request and sent it"
    assert result == {
        "ok": True,
        "endpoint": llmcore.auto_make_url(config["models"][0]["apiBase"], "models"),
        "status": 200,
        "body": '{"data": [{"id": "b"}, {"id": "a"}]}',
    }
    assert gets[0]["url"] == result["endpoint"]
    expected = {
        k: v
        for k, v in conversation["headers"].items()
        if k.lower() not in ("content-type", "accept")
    }
    assert gets[0]["headers"] == expected
    assert "context-1m-2025-08-07" not in str(gets[0]["headers"])


def test_the_list_url_is_the_engines_rule_on_the_base_without_an_inference_path() -> None:
    for base, expected in [
        ("https://relay.example", "https://relay.example/v1/models"),
        ("https://relay.example/v1/", "https://relay.example/v1/models"),
        ("https://relay.example/v1/chat/completions", "https://relay.example/v1/models"),
        ("https://relay.example/v1/responses", "https://relay.example/v1/models"),
        ("https://relay.example/v1/messages", "https://relay.example/v1/models"),
        ("https://relay.example/v1/models", "https://relay.example/v1/models"),
        ("https://relay.example/anthropic", "https://relay.example/anthropic/v1/models"),
        (
            "https://generativelanguage.googleapis.com/v1beta/openai/",
            "https://generativelanguage.googleapis.com/v1beta/openai/models",
        ),
        ("https://relay.example/custom/endpoint/$", "https://relay.example/custom/endpoint"),
    ]:
        assert probe.models_url(llmcore, base) == expected, base


def test_the_output_cap_is_the_least_each_api_takes() -> None:
    def cap(protocol: str, **options: Any) -> int:
        config = _model(protocol, "https://relay.example", "m", **options)
        return probe.output_cap(llmcore, probe.build_session(llmcore, config))

    assert cap("anthropic") == 1
    assert cap("anthropic", thinking_type="disabled") == 1
    assert cap("anthropic", thinking_type="enabled", thinking_budget_tokens=1024) == 1025
    assert cap("openai") == 1
    assert cap("openai", api_mode="responses") == 16


def test_a_test_never_retries_and_bounds_its_timeouts(monkeypatch: pytest.MonkeyPatch) -> None:
    net = _install_network(monkeypatch, _FakeHTTPResponse(503, "busy"))
    sess = probe.build_session(llmcore, _model("anthropic", "https://relay.example", "m"))

    result = probe.run_test(llmcore, sess)

    assert len(net.posts) == 1
    assert (sess.max_retries, sess.connect_timeout, sess.read_timeout) == (0, 10, 20)
    assert result == {
        "endpoint": "https://relay.example/v1/messages?beta=true",
        "outputCap": 1,
        "ok": False,
        "failure": "http",
        "status": 503,
        "error": "!!!Error: HTTP 503: busy",
    }


def test_a_refused_cap_goes_once_more_as_a_conversation_sends_it(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    refused = _FakeHTTPResponse(
        400,
        {
            "error": {
                "message": "Invalid 'max_output_tokens': integer below minimum value.",
                "param": "max_output_tokens",
            }
        },
    )
    net = _install_network(monkeypatch, refused, _OK_STREAM)
    config = _model("openai", "https://relay.example/v1", "m", api_mode="responses")

    result = probe.run_test(llmcore, probe.build_session(llmcore, config))

    assert result["ok"] is True, result
    assert result["outputCap"] is None
    assert [p["payload"].get("max_output_tokens") for p in net.posts] == [16, None]


def test_a_400_about_something_else_is_not_retried(monkeypatch: pytest.MonkeyPatch) -> None:
    net = _install_network(
        monkeypatch, _FakeHTTPResponse(400, {"error": {"message": "unknown model"}})
    )
    config = _model("openai", "https://relay.example/v1", "m")

    result = probe.run_test(llmcore, probe.build_session(llmcore, config))

    assert len(net.posts) == 1
    assert (result["failure"], result["status"]) == ("http", 400)


def test_an_empty_2xx_reply_passes(monkeypatch: pytest.MonkeyPatch) -> None:
    """With a one-token cap a reasoning model can spend the token on
    reasoning: the provider took the request, the reply has nothing to show,
    and the engine calls that an empty response."""
    _install_network(monkeypatch, _FakeHTTPResponse(200, lines=("data: [DONE]",)))
    config = _model("openai", "https://relay.example/v1", "m")

    result = probe.run_test(llmcore, probe.build_session(llmcore, config))

    assert result["ok"] is True, result
    assert result["usage"] == {"input": 0, "output": 0}


@pytest.mark.parametrize("stream", [False, True], ids=["json", "sse"])
def test_probe_uses_the_sessions_responses_usage(
    monkeypatch: pytest.MonkeyPatch, stream: bool
) -> None:
    """GA 8e033ef passes the API mode to the parser through the stream
    callback. Only the Responses parser sees this usage event."""
    legacy = {"inp": 555, "out": 333}
    monkeypatch.setattr(llmcore, "STATS", legacy, raising=False)
    response = {
        "output": [{"type": "message", "content": [{"type": "output_text", "text": "ok"}]}],
        "usage": {"input_tokens": 12, "output_tokens": 3},
    }
    reply = _FakeHTTPResponse(
        200,
        body=response,
        lines=tuple(
            _sse(
                {"type": "response.output_text.delta", "delta": "ok"},
                {"type": "response.completed", "response": response},
            )
        ),
    )
    network = _install_network(monkeypatch, reply)
    config = _model("openai", "https://relay.example/v1", "m", api_mode="responses", stream=stream)

    result = probe.run_test(llmcore, probe.build_session(llmcore, config))

    assert result["ok"] is True, result
    assert network.posts[0]["payload"]["stream"] is stream
    assert result["usage"] == {"input": 12, "output": 3}
    assert legacy == {"inp": 555, "out": 333}


def test_probe_counts_usage_delayed_until_the_final_messages_delta(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Patch 0017 fills in missing input without losing the final output count."""
    reply = _FakeHTTPResponse(
        200,
        lines=tuple(
            _sse(
                {"type": "message_start", "message": {"usage": {"input_tokens": 0}}},
                {"type": "content_block_delta", "delta": {"type": "text_delta", "text": "ok"}},
                {
                    "type": "message_delta",
                    "delta": {"stop_reason": "end_turn"},
                    "usage": {"input_tokens": 9, "cache_read_input_tokens": 2, "output_tokens": 1},
                },
                {"type": "message_stop"},
            )
        ),
    )
    _install_network(monkeypatch, reply)
    config = _model("anthropic", "https://relay.example", "m")

    result = probe.run_test(llmcore, probe.build_session(llmcore, config))

    assert result["ok"] is True, result
    assert result["usage"] == {"input": 11, "output": 1}


def test_no_answer_is_a_transport_failure(monkeypatch: pytest.MonkeyPatch) -> None:
    _install_network(monkeypatch, _CLAUDE_OK)

    def refuse(*_args: Any, **_kwargs: Any) -> Any:
        raise llmcore.requests.ConnectionError("[Errno 61] Connection refused")

    monkeypatch.setattr(llmcore.requests, "post", refuse, raising=False)
    config = _model("anthropic", "http://127.0.0.1:9", "m")

    result = probe.run_test(llmcore, probe.build_session(llmcore, config))

    assert result["ok"] is False
    assert result["failure"] == "transport"
    assert result["status"] is None
    assert result["error"] == "!!!Error: ConnectionError: [Errno 61] Connection refused"


def test_an_error_in_a_2xx_stream_is_a_reply_failure(monkeypatch: pytest.MonkeyPatch) -> None:
    stream = _FakeHTTPResponse(
        200, lines=('data: {"type": "error", "error": {"message": "bad tool schema"}}',)
    )
    _install_network(monkeypatch, stream)
    config = _model("anthropic", "https://relay.example", "m")

    result = probe.run_test(llmcore, probe.build_session(llmcore, config))

    assert (result["ok"], result["failure"], result["status"]) == (False, "reply", 200)
    assert result["error"] == "!!!Error: SSE bad tool schema"


def test_a_list_that_gets_no_answer_is_a_transport_failure(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    _install_network(monkeypatch, _OAI_OK)

    def refuse(*_args: Any, **_kwargs: Any) -> Any:
        raise llmcore.requests.ConnectionError("[Errno 61] Connection refused")

    monkeypatch.setattr(llmcore.requests, "get", refuse, raising=False)
    config = _model("openai", "http://127.0.0.1:9/v1", "galley-model-list")

    result = probe.run_list(llmcore, probe.build_session(llmcore, config))

    assert result == {
        "ok": False,
        "endpoint": "http://127.0.0.1:9/v1/models",
        "failure": "transport",
        "error": "!!!Error: ConnectionError: [Errno 61] Connection refused",
    }


def test_run_reports_setup_failures_and_timings(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(sys, "path", list(sys.path))
    ga_path = str(Path(llmcore.__file__).parent)

    bad_mode = probe.run({"mode": "chat", "config": {}}, ga_path)
    assert bad_mode["ok"] is False and bad_mode["failure"] == "setup"
    assert "unknown mode" in bad_mode["error"]

    no_model = probe.run({"mode": "test", "config": {"schemaVersion": 1, "models": []}}, ga_path)
    assert no_model["failure"] == "setup"
    assert "no usable models" in no_model["error"]
    assert {"importMs", "requestMs"} <= set(no_model)


def test_main_reads_one_request_and_writes_one_json_line(
    monkeypatch: pytest.MonkeyPatch, capfd: pytest.CaptureFixture[str]
) -> None:
    """The request comes on stdin; stdout carries the answer and nothing
    else (what the engine prints goes to stderr)."""
    _install_network(monkeypatch, _CLAUDE_OK)
    monkeypatch.setattr(sys, "path", list(sys.path))
    monkeypatch.setattr(sys, "stdout", sys.stdout)
    request = {"mode": "test", "config": _model("anthropic", "https://relay.example", "m")}
    monkeypatch.setattr(sys, "stdin", io.StringIO(json.dumps(request)))

    assert probe.main(["--ga-path", str(Path(llmcore.__file__).parent)]) == 0

    out, _err = capfd.readouterr()
    lines = out.splitlines()
    assert len(lines) == 1, out
    answer = json.loads(lines[0])
    assert answer["ok"] is True
    assert answer["endpoint"] == "https://relay.example/v1/messages?beta=true"
    assert answer["usage"] == {"input": 10, "output": 1}


def test_main_answers_a_request_that_is_not_json(
    monkeypatch: pytest.MonkeyPatch, capfd: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.setattr(sys, "stdout", sys.stdout)
    monkeypatch.setattr(sys, "stdin", io.StringIO("not json"))

    assert probe.main(["--ga-path", str(Path(llmcore.__file__).parent)]) == 0

    answer = json.loads(capfd.readouterr().out)
    assert (answer["ok"], answer["failure"]) == (False, "setup")
    assert answer["error"].startswith("bad request:")
