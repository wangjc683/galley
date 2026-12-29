"""Image delivery from the desktop command through GenericAgent to the wire.

Exercise the pinned GA in both modes, always in an isolated state root.
The child keeps GA's import-time paths and HTTP hooks out of other tests.
"""

from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

import pytest
from PIL import Image

_REPO = Path(__file__).resolve().parents[2]
_GA = _REPO / "managed-ga" / "code"

_CHILD = """
import base64, io, json, os, sys
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

sys.path[:0] = sys.argv[1:3]
sys.modules["requests"] = SimpleNamespace()
sys.modules["urllib3"] = SimpleNamespace(
    disable_warnings=lambda *_: None,
    exceptions=SimpleNamespace(InsecureRequestWarning=Warning),
    connection=SimpleNamespace(HTTPConnection=SimpleNamespace(request=None)),
)
sys.modules["plugins.hooks"] = SimpleNamespace(discover_and_load=lambda: None)
import agentmain, ga_media, llmcore
from runner.ipc import UserMessageCommand
from runner.workbench_bridge import Bridge

cache = Path(os.environ["GALLEY_GA_STATE_ROOT"]) / "temp" / ".ga_images"
assert ga_media.CACHE == cache, ga_media.CACHE
cfg = {"native_oai_config": {"apikey": "test", "apibase": "https://example.invalid",
                             "model": "test"}}
if sys.argv[3] == "attach-mixin":
    cfg["mixin_config"] = {"llm_nos": [0]}
llmcore.mykeys_store.snapshot = lambda: (cfg, 1)
requests = []
def capture(session, messages, *args, **kwargs):
    requests.append(messages)
    yield "ok"
    return [{"type": "text", "text": "ok"}]
llmcore._openai_stream = capture

bridge = Bridge(sys.argv[1], "images", None, 0, None, io.StringIO(), io.StringIO())
agent = bridge.agent = agentmain.GenericAgent()
agent.next_llm(len(cfg) - 1)
bridge._start_progress_drain = lambda *_: None
image = Path("shot.png").resolve()
bridge.dispatch_command(UserMessageCommand(text="look", images=[str(image)]))
agent.task_queue.put("stop")
agent.run()
assert "error" not in agent.all_outputs[0], agent.all_outputs
assert len(requests) == 1
user, = [m for m in requests[0] if m["role"] == "user"]
text, block = user["content"]
assert text["text"] == "look"
assert block["type"] == "image_url"
url = block["image_url"]["url"]
assert url.startswith("data:image/png;base64,")
sent = base64.b64decode(url.split(",", 1)[1], validate=True)
backend = agent.llmclient.backend
assert "ask" not in vars(backend)
_, stored = backend.history[0]["content"]
if sys.argv[3] == "managed":
    assert stored["type"] == "image_ref"
    assert (cache / stored["sha256"]).read_bytes() == sent
else:
    assert stored["type"] == "image"
    assert sent == image.read_bytes()
    assert not cache.exists()

# Replay the same attachment twice. Managed history keeps the compact
# reference and runs the codec once. Attach history stays in memory.
row = {"role": "user", "content": "look", "images": [str(image)]}
with patch.object(ga_media, "snapshot", wraps=ga_media.snapshot) as snapshot:
    bridge.ga.set_history([row, row])
    assert snapshot.call_count == (1 if sys.argv[3] == "managed" else 0)
assert [m["content"][1] for m in backend.history] == [stored, stored]
expected = sum(len(json.dumps(m)) + ga_media.cost(m) for m in backend.history)
assert bridge.ga.context_usage()["contextUsedChars"] == expected
"""


@pytest.mark.parametrize("mode", ["managed", "attach", "attach-mixin"])
def test_image_reaches_model_once_with_snapshots_only_in_managed_mode(
    mode: str, tmp_path: Path
) -> None:
    Image.new("RGB", (8, 8), "red").save(tmp_path / "shot.png")
    proc = subprocess.run(
        [sys.executable, "-B", "-c", _CHILD, str(_GA), str(_REPO), mode],
        cwd=tmp_path,
        env={
            **os.environ,
            "GALLEY_GA_STATE_ROOT": str(tmp_path / "state"),
            "GALLEY_RUNTIME_KIND": "managed" if mode == "managed" else "attach",
        },
        capture_output=True,
        text=True,
        timeout=30,
        check=False,
    )
    assert proc.returncode == 0, proc.stdout + proc.stderr
