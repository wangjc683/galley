"""Managed patch 0037: a final reply that ends in a Galley tag is final.

GA ``5d17ade`` widened ``do_no_tool``'s retry to any reply without a tool call
that has ``DSML`` near its end or ends in ``>``, and asks the model for prose
instead of the tag. Galley's prompts end final replies in tags Core reads:
``<no-reply/>`` (a wake with nothing to say), ``<subtask ...>...</subtask>``
(the main chat handing work off) and ``<next-suggestion>...</next-suggestion>``
(every final reply in a Galley session). Those do not retry; everything else
does as upstream.
"""

from __future__ import annotations

import importlib.util
import sys
from pathlib import Path
from types import SimpleNamespace
from typing import Any, cast

import pytest

_MANAGED_GA_CODE = Path(__file__).resolve().parents[2] / "managed-ga" / "code"
if str(_MANAGED_GA_CODE) not in sys.path:
    sys.path.insert(0, str(_MANAGED_GA_CODE))

_PREVIOUS_DONT_WRITE_BYTECODE = sys.dont_write_bytecode
sys.dont_write_bytecode = True
_GA_SPEC = importlib.util.spec_from_file_location(
    "managed_ga_code_ga_0037", _MANAGED_GA_CODE / "ga.py"
)
assert _GA_SPEC is not None
assert _GA_SPEC.loader is not None
managed_ga = importlib.util.module_from_spec(_GA_SPEC)
try:
    _GA_SPEC.loader.exec_module(managed_ga)
finally:
    sys.dont_write_bytecode = _PREVIOUS_DONT_WRITE_BYTECODE
ga = cast(Any, managed_ga)

_RETRY_PROMPT = (
    "[ERROR] No tool was called and the response ended with DSML or an XML-like tag. "
    "If action is needed, use proper tool calls; otherwise, finish with a plain-language "
    "explanation rather than a tag."
)


def _no_tool(content: str) -> Any:
    """`do_no_tool` on a reply with this text: its StepOutcome."""
    handler = ga.GenericAgentHandler.__new__(ga.GenericAgentHandler)
    response = SimpleNamespace(content=content, thinking="")
    gen = handler.do_no_tool({}, response)
    try:
        while True:
            next(gen)
    except StopIteration as exc:
        return exc.value


@pytest.mark.parametrize(
    "content",
    [
        "<no-reply/>",
        "<summary>结果对得上，没有要说的。</summary>\n<no-reply/>",
        "<summary>Checked.</summary>\n<no-reply/>\n\n",
        # Core takes any no-reply tag, in any case.
        "<NO-REPLY/>",
        "< no-reply / >",
        "<no-reply>",
        '我派一个子任务去查。\n\n<subtask title="查耳机">查两款耳机的规格，交回一张表。</subtask>',
        "<subtask>一件</subtask>\n<subtask>另一件</subtask>\n",
        "红烧肉这样做……\n\n<next-suggestion>帮我把它改成电饭煲版</next-suggestion>",
        "明早 8 点提醒你。\n<next-suggestion></next-suggestion>",
        '分头去查。\n<subtask title="a">a</subtask>\n<next-suggestion>合成一张表</next-suggestion>',
        '<next-suggestion>先查这个</next-suggestion>\n<subtask title="b">b</subtask>',
    ],
)
def test_a_reply_ending_in_a_galley_tag_is_final(content: str) -> None:
    outcome = _no_tool(content)
    assert outcome.next_prompt is None
    assert not outcome.should_exit
    assert outcome.data.content == content


@pytest.mark.parametrize(
    "content",
    [
        # Any other tag at the end, as upstream.
        "结果如下：<b>完成</b>",
        "<summary>done</summary>\n<foo/>",
        "<thinking>still going</thinking>",
        # A Galley tag that is not at the end does not count.
        "<no-reply/> 其实还有一句 <br>",
        "<next-suggestion>a</next-suggestion> 然后 <tool_use>",
        # An unclosed subtask block is not a handoff Core can read.
        '<subtask title="x">没写完 <br/>',
        # DSML near the end retries whatever the reply ends in.
        "<｜DSML｜function_calls><no-reply/>",
        "DSML\n<subtask>a</subtask>",
    ],
)
def test_other_tag_endings_and_dsml_retry_as_upstream(content: str) -> None:
    outcome = _no_tool(content)
    assert outcome.next_prompt == _RETRY_PROMPT
    assert outcome.data == {}


def test_a_plain_reply_is_final() -> None:
    outcome = _no_tool("好的，已经记下了。")
    assert outcome.next_prompt is None


def test_summary_endings_keep_upstreams_incomplete_and_dsml_checks() -> None:
    summary = "<summary>done</summary>"
    long_reply = "This is a complete answer. " * 4
    assert _no_tool(long_reply + summary).next_prompt is None
    assert _no_tool(long_reply + summary + "\n").next_prompt is None
    assert _no_tool(long_reply + "DSML" + summary).next_prompt == _RETRY_PROMPT
    assert _no_tool(summary).next_prompt == "[ERROR] Incomplete response. Regenerate and tooluse."


def test_the_third_retry_still_ends_the_run() -> None:
    handler = ga.GenericAgentHandler.__new__(ga.GenericAgentHandler)
    response = SimpleNamespace(content="<foo/>", thinking="")
    outcomes = []
    for _ in range(3):
        gen = handler.do_no_tool({}, response)
        try:
            while True:
                next(gen)
        except StopIteration as exc:
            outcomes.append(exc.value)
    assert [o.should_exit for o in outcomes] == [False, False, True]
