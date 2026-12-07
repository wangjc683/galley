# GenericAgent Baseline

> Maintainer-facing document. Contributors touching GenericAgent integration
> should read this; most users do not need it.

Galley integrates with GenericAgent in two different ways:

- **External / attach GA**: user-owned GenericAgent. Galley audits
  compatibility but never upgrades or modifies that checkout.
- **Managed / bundled GA**: Galley-owned GenericAgent runtime. Galley vendors
  the audited upstream commit, minus a named list of upstream demo media
  (`scripts/managed-ga-excluded-paths.txt`, see
  [payload definition](./managed-ga-runtime/code-state-and-patches.md#payload-definition)),
  and reapplies its managed-runtime patch stack.

The baseline records the upstream GenericAgent commit that both paths have been
audited against.

## Current Baseline

Locked commit: `9c63ffa5e7b089287ffde59c21506eddab5217e2`

- Tree hash: `0530adefd91ca7833812f261506fce8baa661d48`
- Source: `lsdefine/GenericAgent` upstream `main`
- Date audited: 2026-12-07
- Shipped in: `v0.7.13` (2026-12-07)
- Note: "current baseline" = latest **audited** commit. What a released
  build actually **ships** can lag one release behind — see
  [project status](./project-status.md) for the shipped baseline.
- Previous baseline: `d66509bf09f6dd356704a257744a1d7ff899f8f9`
  (tree `009430679a2d3587a4b7ffd51fda89df92fa7bbe`, audited 2026-11-03,
  shipped `v0.7.6` … `v0.7.12`)
- Delta (`d66509b..9c63ffa` = 57 commits, two of them merges): 31 files,
  +3062 / −235. Engine core: `llmcore.py` +60 / −23, `ga.py` +3 / −2,
  `agentmain.py` +1 / −1 (reflect mode only). `agent_loop.py`,
  `legacy_llmcore.py` and root `pyproject.toml` had **zero diff**
  (`GA_DEPS` untouched). The rest is upstream's desktop and Hub frontends
  (`frontends/desktop/` chat and sidebar assets plus `remote_hub.py`,
  `hub_host.py`, `hub.py`, `hub_p2p.py`, `p2p_ws_client.py`,
  `conductor.html`, two lines of `desktop_bridge.py`, three test files),
  the opt-in `plugins/shadow_model.py` and `docs/shadow_model.md`, one
  comment line in each `mykey` template, one image and six `memory/` seed
  files. Of the files the patch stack edits, upstream changed only
  `agentmain.py`, `ga.py` and `llmcore.py`; no IM frontend changed.
- Result: **one managed-runtime break, fixed by the new patch `0037`;
  three patch bodies follow upstream; "Test model" follows the engine's new
  OpenAI request.** Upstream `5d17ade` retries a no-tool reply that ends in
  `>`, and Galley asks the model to end replies in its own tags; `0037`
  exempts those (below). `0007`, `0030` and `0033` changed body for
  `c756c46` and `c7defaf` (below); `0001`, `0002`, `0003`, `0008`, `0016`,
  `0017`, `0021`, `0027`, `0031`, `0032` and `0034` moved hunk headers
  only. Core's `managed_model_probe.rs` now builds the Codex user agent the
  way the engine does on this machine and sends the engine's Responses
  fingerprint headers and `store`; the parity test checks the new rules and
  was not loosened. Runner code unchanged; tests added for `0037`, Gemini
  signatures, the tool-call index collision and usage recorded once. The
  rebuilt payload's diff against the previous one covers 31 files under
  `code/` and `state-seed/`; 29 equal upstream's `d66509b..9c63ffa` diff
  line for line (the image byte for byte, the seeds under the build's
  trailing-space rule), and `ga.py` and `llmcore.py`
  differ exactly by the `0037` lines and the three changed patch bodies.
- Standing guard re-run: `grep -rn "hub.connect" managed-ga/code/` adds
  `frontends/hub_host.py` (upstream `2ae8483`, on-demand Hub peer
  supervision, reached only from `hub.py`) and its test to the previous
  hits (`agentmain.py --reflect`, `hub.py` itself, `stapp.py`,
  `frontends/desktop_bridge.py` `make_agent`). None is on Galley's path.
- Devlog: [GA upstream upgrade d66509b -> 9c63ffa](./devlog/2026-12-07-ga-upstream-upgrade-d66509b-to-9c63ffa.md)

New in the `d66509b` -> `9c63ffa` range:

- `ga.py` — **a no-tool reply ending in any tag is retried** (upstream
  `5d17ade`, `do_no_tool`): the condition went from "`DSML` and `｜` in the
  last 50 characters and ends in `>`" to "`DSML` in the last 50 characters,
  or ends in `>`", with a prompt asking for "a plain-language explanation
  rather than a tag"; the third retry ends the run (`_retry_or_exit`).
  Galley asks for three tags at the end of a final reply, and Core reads
  them from it: `<no-reply/>` (a wake with nothing to say;
  `docs/managed-ga-runtime/galley-assistant-manual/wake.md`, Core strips
  any case and spacing, `core/src/turn_persistence/derive.rs:91`),
  `<subtask …>…</subtask>` (the main chat handing work off;
  `SUBTASK_OPEN`, `derive.rs:106`, read by `parse_subtask_tags`,
  `core/src/subtask.rs:162`) and
  `<next-suggestion>…</next-suggestion>` (the composer's suggestion that
  closes every final reply of a workbench session or the main chat,
  `WORKBENCH_SUGGESTION_PROMPT`, `core/src/managed_prompt.rs:211`, read by
  `runner/workbench_bridge.py:129`). Unpatched, a silent wake would be retried
  into a visible explanation, a dispatch rewritten without its tags, and
  every workbench answer asked twice for prose. `0037`
  (`managed-ga/code/ga.py:327-332` and `:537`) skips this one retry when
  the reply ends in one of those tags (`_GALLEY_REPLY_END_TAG`, anchored at
  the end, `no-reply` in any case and spacing as Core reads it); `DSML`
  near the end and any other closing tag retry as upstream.
  `runner/tests/test_managed_ga_no_tool_retry.py` drives the payload's own
  `do_no_tool`. Real-model eval (gpt-6.2-sol, 26 runs with `0037`, 11
  without): with it no run was retried (wake 8/8 passed, dispatch
  criterion 12/12); without it 10 of the 11 were (the eleventh never wrote
  a final reply), three of four silent wakes became visible text, an
  `ask_user` or the tool cap, and all five dispatches lost their tags
  (devlog). The IM channels' prompts carry no such tag.
  External GA: main chat, subtasks, wakes and the suggestion tag are
  managed-only (the runtime prompt and `GALLEY_MAIN_CHAT` are set only in
  `core/src/runner_commands.rs` `managed_runtime_env` /
  `prepare_managed_spawn_args`), so a user's GA at or after `5d17ade` sees
  no Galley tag; it retries its own `>` endings as upstream intends.
- `llmcore.py` — **Codex fingerprint** (upstream `c756c46`):
  `NativeOAISession.native_ua` became
  `codex_exec/0.172.0 ({_CODEX_UA_OS}) unknown (codex_exec; 0.172.0)` with
  `_CODEX_UA_OS = "<platform.system()> <platform.version()>; <arch>"`
  (`amd64` / `x86_64` in any case → `x86_64`, otherwise the lowercased
  machine); a Responses request gets `_codex_client_metadata`: a seven-key
  `client_metadata` (window, installation, session, thread, turn ids and a
  JSON `x-codex-turn-metadata`) and five headers (`x-codex-beta-features`,
  `x-codex-window-id`, `session-id`, `thread-id`, `x-client-request-id`,
  the turn id new on every request); every Responses body sends
  `"store": False`; `service_tier` accepts `fast` / `ultrafast`. Toward
  `api.openai.com` every one of those headers and metadata keys says Codex
  (they are the Codex CLI's), so `0033` now returns `{}` from
  `_codex_client_metadata` there (`_galley_no_codex_identity`,
  `managed-ga/code/llmcore.py:794-805`) besides dropping `originator` and
  the user agent as before; `store` and `prompt_cache_key` are plain
  Responses fields and stay. The ChatGPT sign-in (`0007`) keeps the request
  it was verified with: `_codex_client_metadata` returns its two ids before
  the new fingerprint (`:803`), `session_id` stays as before, and its own
  `store` line went away now that upstream sets it. "Test model" follows
  (coupling point 25).
- `llmcore.py` — **Gemini thought signatures** (upstream `509f518`): on
  Chat Completions with a model named `gemini`, a tool call's
  `extra_content.google.thought_signature` is kept on the history's
  `tool_use` block as `_gemini_signature` and sent back with that call
  (`_msgs_claude2oai`); `NativeClaudeSession.raw_ask` drops the key on its
  copy. In Galley the block stays in `backend.history` as GA keeps it: the
  attach-mode image wrapper only adds blocks to the user message, a model
  switch hands the same list on (`next_llm`), the IM channels' restart
  restore reads the engine log back with the key (`continue_cmd`'s
  `parse_native_log`), and a history Core loads after a runner restart is
  text only, so no tool call is left that would need one.
  `runner/tests/test_managed_ga_llmcore.py` checks the second request's
  body after a first step, through the image wrapper and a model switch,
  and the text-only load. Not checked against a real Gemini endpoint.
- `llmcore.py` — **tool calls sharing an index** (upstream `c7defaf`,
  `_parse_openai_sse`): `tc_buf` keeps a list per index and starts a new
  call on a new id or name. `0030`'s whitespace cut now acts on the
  current call (`cur`), so a runaway in a later call on the same index is
  still cut. Tests cover both streams.
- `llmcore.py` — **chat usage recorded once** (upstream `ea8f75b`): a
  Chat Completions stream calls `_record_usage` once at its end with the
  last usage it carried, instead of once per chunk with usage. The managed
  runner's tracker (`frontends/cost_tracker.py`, wrapping `_record_usage`)
  counts a request and input tokens per call, and output from GA's
  `[Output]` line per call, so a route that repeats usage on several chunks
  is no longer counted more than once; a route that sends it once (the
  usual `include_usage` chunk) counts the same. `0017` is about the
  Anthropic stream and is not involved.
- `llmcore.py` — `NativeClaudeSession` takes an opt-in `show_thinking`
  key (upstream `121a089`), which drops `redact-thinking-2026-02-12` from
  the beta list. Galley never sets it (only a free-form advanced override
  could); "Test model" sends the default list.
- `ga.py` — the memory-distill prompt adds "只允许记忆未来会复用的信息，需要高度概括，
  禁止无脑追加。" (upstream `7395dfd`). No patch touches the prompt; `0001`'s
  L0 path line below it still applies (`managed-ga/code/ga.py:575`).
- `agentmain.py` — reflect mode applies a script's `LLM` once when it
  loads, not on every trigger (upstream `1ef712b`). Galley never runs
  `agentmain.py` as a script (the runner imports it).
- `plugins/shadow_model.py` — an opt-in plugin that mirrors each request to
  another configured model (upstream `2c275ff`, `895a46f`).
  `agentmain`'s `discover_and_load()` imports it in every Galley process,
  as it does `project_mode`; with `MODEL = ''`, as shipped, its
  `llm_before` hook returns at once. Galley does not set it.
- `memory/` — six seed files changed (L0's `memory_management_sop.md`
  rewritten around a future-reuse test, `memory_cleanup_sop.md`,
  `subagent.md`, `vision_sop.md`, `goal_hive_sop.md`, `ui_detect.py`).
  Missing-only seeding gives them to new installs and to a main-chat
  reset, not to existing managed state. Nothing Galley ships quotes the L0
  sections that changed; the main chat prompt names `subagent.md` only to
  prefer Galley's subtasks over it.
- `frontends/desktop_bridge.py` — two lines in `create_app` install the
  remote Hub (`frontends/desktop/remote_hub.py`). Item 12's reference
  `_patch_chat_for_images` (line 1108) and `run()`'s handling of
  `task["images"]` are unchanged, so `0008` and the attach-mode wrapper
  stay.

Carried forward from the `a9a36b4` -> `d66509b` range (2026-11-03):

- Previous-previous baseline: `a9a36b4b219593369de01c3e5973e56ac02e568b`
  (tree `f039f97493294d9bc74f832e5de60b9042230226`, audited 2026-10-26,
  shipped `v0.7.1` … `v0.7.5`)
- `d66509b` shipped in `v0.7.6` (2026-11-04; upstream `main` at `38085e0`, 4 commits past `d66509b`, not followed: reflect mode in `agentmain.py` and `frontends/p2p_ws_client.py`, neither of which Galley loads); `v0.7.7` (2026-11-06; upstream `main` at `68d996a`, 8 commits past `d66509b`, not followed: those four, the hub frontends' FastAPI lifespan fix and an opt-in Claude `show_thinking` key Galley does not set); `v0.7.8` (2026-11-11; upstream `main` still at `68d996a`); `v0.7.9` (2026-11-17; upstream `main` still at `68d996a`); `v0.7.10` (2026-11-19; upstream `main` at `6d44d31`, 19 commits past `d66509b`, not followed: Conductor rendering, `ui_detect` icon labels, an opt-in shadow-model logging plugin, memory and subagent wording, and a wider no-tool retry in `ga.py` — any reply ending in `>` — that Galley's `<no-reply/>` replies would trip; the next bump needs a patch for it first); `v0.7.11` (2026-11-20; upstream `main` at `7395dfd`, 22 commits past `d66509b`, not followed by JC's ruling: the 19 above plus three of 11-20 — `ui_detect` without template icon names, tighter memory-retention rules in `memory/memory_management_sop.md` with one line added to `ga.py`'s distillation prompt, shadow-model tests removed; the no-tool retry patch is still the next bump's prerequisite); `v0.7.12` (2026-11-23; upstream `main` still at `7395dfd`, not followed, the same batch as at `v0.7.11`)
- Delta (`a9a36b4..d66509b` = 29 commits, one of them a merge): 27 files,
  +786 / −307. Engine core: `llmcore.py` +13 / −140 plus the new
  `legacy_llmcore.py` (+145), `ga.py` +4 / −2, `agent_loop.py` +1.
  `agentmain.py` and root `pyproject.toml` had **zero diff** (`GA_DEPS`
  untouched). The rest is frontends no Galley process loads (`conductor`,
  `hub`, `hub_p2p`, `p2p_ws_client`, `slash_cmds`, `tui_v3`, `tuiapp_v2`,
  two comments in `desktop_bridge.py`), `ga_cli/cli.py`, `hub.pyw` renamed
  `service_manager.pyw`, assets and `mykey` templates, `README.md`, and
  seven `memory/` seed files.
- Result: **one managed-runtime break, fixed in patch `0001`; no Galley
  code change** (one runner test added). Upstream `1a44b3f` anchors the
  L0 path in `do_start_long_term_update` to the code dir, and the managed
  code dir ships without `memory/`: unpatched, every managed session's
  memory distillation would get "Memory Management SOP not found. Do not
  update memory." `0001` gains one hunk that points the line at the state
  root, which also closes the older gap where Feishu, Telegram and Discord
  could not read L0. No patch hunk sat in the code upstream moved into
  `legacy_llmcore.py`. The stack was re-exported with
  `rebase-managed-ga-patches.sh` (no conflict; only hunk headers of
  `0001`, `0002`, `0003`, `0008` moved), then `0001`'s new hunk was added
  on its chain commit and the stack exported again; `legacy_llmcore.py`
  joined `scripts/managed-ga-normalize-files.txt` (upstream's trailing
  space moved there from `llmcore.py`). The rebuilt payload's
  diff against the previous one equals upstream's `a9a36b4..d66509b` diff
  line for line in 27 of 28 changed files; `ga.py` differs by that one
  line.
- Standing guard re-run: `grep -rn "hub.connect" managed-ga/code/` shows
  the same hits as the last audit (`agentmain.py --reflect`, `hub.py`
  itself, `stapp.py`, `frontends/desktop_bridge.py` `make_agent`), none on
  Galley's path.
- Devlog: [GA upstream upgrade a9a36b4 -> d66509b](./devlog/2026-11-03-ga-upstream-upgrade-a9a36b4-to-d66509b.md)

New in the `a9a36b4` -> `d66509b` range:

- `ga.py` — **L0 is looked up beside the code** (upstream `1a44b3f`,
  `do_start_long_term_update`): `./memory/memory_management_sop.md`
  (relative to the process cwd) became
  `os.path.join(script_dir, 'memory', …)`. Managed state lives under
  `GALLEY_GA_STATE_ROOT` (`0001`), and `build-managed-ga.sh` excludes
  `memory/` from the code payload. Before, the cwd happened to match on
  the desktop (Core spawns the runner with no cwd, the bridge `chdir`s to
  the state root) and in WeChat, but not in Feishu, Telegram and Discord
  (they `chdir` into `im/<platform>`). `0001` now rewrites the line to
  `state_path('memory', 'memory_management_sop.md')`
  (`managed-ga/code/ga.py:542`). Checked with the bundled Python against
  three trees: the previous payload reads L0 only with the cwd in the
  state root; `d66509b` without the hunk reads it nowhere; the new payload
  reads it from the state root, `im/<platform>` and any other cwd.
  `runner/tests/test_managed_ga_l0_path.py` runs the tool in a child
  process from the state root and from `im/feishu`; both cases fail
  against the tree without the hunk. External GA: upstream's intent (L0
  beside the user's checkout, whatever the cwd); Galley does not touch it.
- `llmcore.py` / `legacy_llmcore.py` — **text-protocol sessions moved
  out** (upstream `4ca9028`): `ClaudeSession`, `LLMSession` and
  `ToolClient` now live in `legacy_llmcore.py`, which imports `llmcore`
  and hangs the three names back on it; `llmcore.py` ends with
  `try: import legacy_llmcore`. The moved code is line for line the old
  code with `llmcore.` prefixes. Every name the moved classes call that a
  patch changes (`_write_llm_log` `0001`, `tryparse` `0002`,
  `_parse_claude_sse` `0016` / `0017` / `0030`, `_stream_with_retry`
  `0021` / `0031`, `auto_make_url` `0027`) stays in `llmcore` and is looked up at
  call time. Probe (bundled Python, three import orders: the runner's
  `llmcore` first, attach mode's `agentmain` first, `legacy_llmcore`
  first): one `llmcore` module, `llmcore.ToolClient` and
  `agentmain.ToolClient` are the `legacy_llmcore` class, native keys still
  build `NativeToolClient`, non-native keys and a non-native mixin build
  `legacy_llmcore.ToolClient`. Managed never takes the legacy path:
  Galley only emits `native_claude_config_<n>` / `native_oai_config_<n>`
  (`runner/managed_runtime.py`). For an external `mykey` with legacy
  entries upstream prints `[Legacy] …` on every client rebuild; the
  runner's stdout forwarder drops it (only `Backend Error` and
  `[LLM Retry]` lines go to stderr) and the Settings GA probe reads only
  its last `{` line.
- `llmcore.py` — **`claude_compat`** (upstream `be17b0a`,
  `NativeClaudeSession`, `_cc_system`): `off` / `simple` / `half`, with
  the old `fake_cc_system_prompt: true` mapped to `simple`. Galley sets
  the old key (Kimi preset, the Settings toggle) and never the new one
  (only a free-form advanced override could). With the key absent, true
  or false, and an empty or non-empty system prompt, the request body
  and headers (minus the random session id and metadata) are byte-equal
  between the previous and new payload. `half` adds
  `assets/cc_system_template.txt`, which ships in the payload.
- `agent_loop.py` — **`Bash` / `PowerShell` calls run as `code_run`**
  (upstream `5ec4b12`, `BaseHandler.dispatch`): the model's `command`
  becomes the script; before, the call was an unknown tool. The recorded
  tool call keeps the name `Bash` and the original arguments, so
  `toolName` reaches Core and the GUI as `Bash`. Core derives nothing
  from it beyond "not `no_tool`"; the GUI draws the name-only pill meant
  for unknown tools (preview from `command`) and the assistant face reads
  it as thinking rather than working. `WorkbenchHandler.dispatch` skips
  its turn_start emit for it (no `do_Bash`), which the bridge's own
  emitters already cover. Neither handler path in Galley overrides the
  mapping.
- `ga.py` — **whole writes of L1 are refused** (upstream `754acfd`,
  `do_file_write`): any path containing `global_mem_insight.txt`, every
  mode. Checked under a managed state root: `../memory/…` and the
  absolute path are refused, `file_patch` still edits L1. Nothing Galley
  ships asks the model for a whole L1 write.
- `ga.py` — the memory-distill prompt drops "不得为缩短而丢失关键事实、
  适用条件和踩坑信息" and adds "非必要不可增加触发词" (upstream `4ca9028`).
  No patch touches it and nothing in Galley reads it.
- `memory/` — seven existing seed files changed (L0's
  `memory_management_sop.md`, `vision_sop.md`, `vision_api.template.py`,
  `L4_raw_sessions/compress_session.py`, and from the `e4d956f` part
  `ljqCtrl_sop.md`, `macljqCtrl.py`, `ocr_utils.py`). Missing-only seeding
  (`copy_missing_tree`) gives them to new installs and to a main-chat
  reset, not to existing managed state. `macljqCtrl.py` and `ocr_utils.py`
  cannot run under the bundled Python before or after (no `numpy`, no
  PyObjC).

Carried forward from the `b70079d` -> `a9a36b4` range (2026-10-26):

- Previous-previous baseline: `b70079dce7d7768338a17c693f67b9d8dac541b5`
  (tree `bf14c4fd4387c65759f534bb972ebff019ac12a1`, audited 2026-10-22,
  shipped `v0.7.0`)
- `a9a36b4` shipped in `v0.7.1` (2026-10-26; audited after `v0.7.0`), `v0.7.2` (2026-10-27; upstream `main` unchanged), `v0.7.3` (2026-10-28; upstream `main` at `e4d956f`, audit skipped: only `frontends/conductor.py` and `memory/` seed files changed), `v0.7.4` (2026-10-30; upstream `main` still at `e4d956f`), `v0.7.5` (2026-11-03; upstream `main` 17 commits past `e4d956f`, audit deferred to its own round: `llmcore.py` split into `legacy_llmcore.py` where patches `0007` and `0030` sit)
- Delta (`b70079d..a9a36b4` = 2 commits): one file, `ga.py` +4 / −2, two
  bug fixes in tool handlers. `agent_loop.py`, `agentmain.py`,
  `llmcore.py` and root `pyproject.toml` had **zero diff** (`GA_DEPS`
  untouched); no frontend, `memory/` seed or packaging change.
- Result: **no break in either mode, and no Galley code change.** Each
  upstream edit replaces one line with two, so the three zero-context
  hunks below them moved down two lines: `0001` (`load_L1`,
  `get_global_memory`) and `0003` (`get_global_memory`). The stack was
  re-exported with `rebase-managed-ga-patches.sh`; only those three hunk
  headers changed, no patch body. The rebuilt payload's diff against the
  previous one equals upstream's `b70079d..a9a36b4` diff line for line.
- Devlog: [GA upstream upgrade b70079d -> a9a36b4](./devlog/2026-10-26-ga-upstream-upgrade-b70079d-to-a9a36b4.md)

New in the `b70079d` -> `a9a36b4` range:

- `ga.py` — **`web_execute_js` no longer crashes on a non-string script**
  (upstream `545017c`, `do_web_execute_js`): a dict or list `script`
  argument is JSON-encoded, any other non-string goes through `str()`, and
  a whitespace-only script returns the "Script missing" error. Before, a
  dict, list or number raised `AttributeError` on `.strip()`, which ends
  the agent loop, and a whitespace script ran as is. Checked with the
  bundled Python against both payloads (the browser call stubbed): the
  previous payload raises for a dict, a list and `42`; the new one runs
  them as the script text and returns "Script missing" for `"   "`. A
  JSON-encoded object is not a working page script, so the model now gets
  a JS error back and can retry instead of the run ending. Galley has no
  coupling: `0006` patches the module-level `web_execute_js` (driver
  recovery), not this `do_` method, and the runner reads none of these
  strings. Positive for browser control.
- `ga.py` — **the DSML retry also catches an unclosed marker** (upstream
  `a9a36b4`, `do_no_tool`): a final reply is regenerated when its last 50
  characters (after `rstrip`) contain both `DSML` and `｜` and it ends in
  `>`, where the previous range required `</｜DSML｜`. Checked with the
  bundled Python against both payloads: a reply ending in an opening
  `<｜DSML｜invoke name="…">` or `<｜DSML｜parameter …>` is now retried
  (the previous payload took it as the answer); a closed
  `</｜DSML｜function_calls>` is retried as before; a managed reply ending
  in `</next-suggestion>`, a plain answer ending in `>` and an answer with
  a full-width `｜` but no `DSML` are not. The gap noted below (a leak
  followed by a long `<next-suggestion>` block) remains. Galley has no
  coupling. Positive for managed DeepSeek presets.

Carried forward from the `5205f40` -> `b70079d` range (2026-10-22):

- Previous-previous baseline: `5205f4080ff234f0ce84d8453f22fe236fc4008e`
  (tree `02d1a54070e237a180e4eb01a7c0df04dc500b8f`, audited 2026-10-18,
  never shipped)
- Delta (`5205f40..b70079d` = 11 commits): 12 files, +702 / −315. Nine
  files are upstream frontends: `desktop_bridge.py` (+180 / −40),
  `desktop_history.py` (+38), `hub.py` (+32 / −3), `hub_p2p.py`
  (+2 / −1) and four test files. Engine core delta is one line of `ga.py`
  (the DSML check); `agent_loop.py`, `agentmain.py`, `llmcore.py` and root
  `pyproject.toml` had **zero diff** (`GA_DEPS` untouched). Patch-touched
  files upstream changed: `ga.py` and `frontends/continue_cmd.py` (+6 / −3).
  The rest is two `memory/` seed files.
- Result: **no break in either mode, and no Galley code or patch change.**
  All 27 patches replayed with no drift: the `ga.py` line is replaced one
  for one, and the `continue_cmd.py` lines land below `0001`'s two hunks.
  The rebuilt payload's diff against the previous one equals upstream's
  diff line for line in all 12 files. Behavior to know (below): a wider
  DeepSeek tool-markup retry, a new `turn_segs` key in a `continue_cmd`
  function Galley does not call, one new L0 memory rule that reaches only
  fresh managed state, and OCR CUDA flags in a seed script the bundle
  cannot import.
- Standing guard re-run: `grep -rn "hub.connect" managed-ga/code/` shows
  one new hit, `frontends/desktop_bridge.py` `make_agent` (upstream
  `5b48e7b`: upstream's desktop now joins its Hub), beside
  `agentmain.py --reflect`, `hub.py` itself and `stapp.py`. Still none on
  Galley's path: Galley never imports `desktop_bridge` (the runner only
  names it in a comment, `runner/ga_session.py`).
- Devlog: [GA upstream upgrade 5205f40 -> b70079d](./devlog/2026-10-22-ga-upstream-upgrade-5205f40-to-b70079d.md)

New in the `5205f40` -> `b70079d` range:

- `ga.py` — **the DSML tool-markup retry is wider** (upstream `7c79515`,
  `do_no_tool`): a final reply is regenerated when its last 50 characters
  (after `rstrip`) contain `</｜DSML｜` and it ends in `>`, instead of
  only when it ends in exactly `</｜DSML｜ calls>`. Checked with the
  bundled Python against both payloads: a malformed close such as
  `</｜DSML｜function_calls>` is now retried (the previous payload took it
  as the answer); a managed reply ending in `</next-suggestion>` and a
  plain answer are not. A leak followed by a `<next-suggestion>` block
  longer than the window still escapes, as before. Retries still go
  through `_retry_or_exit` (exit on the third). Galley has no coupling:
  `WorkbenchHandler` only routes `no_tool` through `dispatch`. Positive
  for managed DeepSeek presets.
- `frontends/continue_cmd.py` — `extract_ui_messages_text` gives each
  assistant message a `turn_segs` list (one entry per LLM turn) next to
  an unchanged `content` (upstream `4f5a928`). Its callers are upstream's
  UIs only (`stapp.py`, `tuiapp_v2.py`, `tui_v3.py`, `desktop_history.py`).
  The item 15 (f) / 16 functions Galley calls (`session_occupant`,
  `_lock_path`, `continue_inplace` / `continue_copy` with `restore_wm`,
  `begin_fresh_session`, `list_sessions`, `reset_conversation`, `restore`,
  `handle_frontend_command`) and the lock files are byte-identical.
- `frontends/desktop_bridge.py` / `desktop_history.py` / `hub.py` /
  `hub_p2p.py` — upstream's desktop restores sessions lazily into GA
  (`restore_agent`, `display_messages`), drops its own `llm_history` copy,
  joins the Hub per session, and treats the scheduler and conductor as
  shared services it never stops; the Hub gains `HubClient.close()`,
  deferred replies and `phone_session()` behind `POST /api/sessions`;
  `hub_p2p` waits for an offline paired phone without a timeout
  (`5b48e7b`, `e92ef58`, `4e8029f`, `84ec7d5`, `eaa2e6f`, `326354b`,
  `e6b1bce`). The payload carries these files but no Galley process
  imports them: the IM supervisor imports only `wechatapp`, `fsapp`,
  `tgapp` and `dcapp` (and their helpers). `phone_session` is reachable
  only from the Hub server (`python hub.py`), which needs `fastapi` /
  `uvicorn`, absent from the bundle. Item 12's reference
  `_patch_chat_for_images` is byte-identical (it moved from line 1034 to
  1108), and `run()` still ignores `task["images"]`, so `0008` and the
  attach-mode wrapper stay.
- `memory/memory_management_sop.md` — one new L0 rule: "绝对禁止写入：非用户
  要求的模型固有臆想规定或限制，如“不准删除，需要备份，需要比对sha”等等"
  (`b70079d`). It rides `managed-ga/state-seed/memory/`, copied
  missing-only (`core/src/managed_runtime.rs` `copy_missing_tree`), so it
  reaches new installs and users who reset the main chat; existing managed
  state keeps its old file. External GA users get it when they pull.
  Found while checking how it arrives (older than this range): the engine
  reads L0 inside `do_start_long_term_update` from
  `./memory/memory_management_sop.md`, relative to the **process cwd**
  (`ga.py`, unpatched by `0001`). Desktop managed sessions (spawned with no
  cwd, so the bridge sits in the state root) and WeChat (the supervisor
  stays in the state root) read the user's L0. Feishu, Telegram and
  Discord `chdir` into the channel's state directory after import
  (`runner/managed_im_supervisor.py`), so there the tool's result is
  "Memory Management SOP not found. Do not update memory." while its next
  prompt still asks for a distillation; the model can still reach L0
  through the L1 pointer (`../memory/…` from `temp/`). Reproduced on the
  rebuilt payload with the bundled Python. Not changed in this upgrade;
  see the devlog for the options. (Closed by the `d66509b` bump, where
  `0001` points the line at the state root.)
- `memory/ui_detect.py` — RapidOCR is built with `det_use_cuda` /
  `rec_use_cuda` / `cls_use_cuda` set (`b70079d`). Seed file, missing-only,
  like the line above. The bundle cannot import `ui_detect` at all, before
  or after: it has no `numpy` (`import numpy` is line 21) and no
  `rapidocr_onnxruntime` / `onnxruntime` (none are in `GA_DEPS`). With
  `rapidocr-onnxruntime` 1.4.4 and `onnxruntime` 1.23.2 installed outside
  the bundle on an Intel Mac, the new constructor works: it logs that
  `CUDAExecutionProvider` is unavailable, falls back to
  `CoreMLExecutionProvider`, and OCR returns text.

Carried forward from the `f308ee7` -> `5205f40` range (2026-10-18):

- Previous-previous baseline: `f308ee7eb079cc402edf5a934fa65f6d71a4c7ad`
  (tree `85f99e16330aa3474a1b034dac41d304a0e52f38`, audited 2026-10-06,
  shipped `v0.6.1`, `v0.6.2`)
- Delta (`f308ee7..5205f40` = 17 commits): 188 files, +1014 / −28492.
  164 of those files and 27.5k of the deleted lines are upstream moving its
  Desktop app out of the repository (`frontends/desktop/` is now a
  placeholder) and dropping the two desktop CI workflows. Engine core delta
  is `agentmain.py` (+84 / −66), `llmcore.py` (+63 / −34) and `ga.py`
  (+16 / −32); `agent_loop.py` and root `pyproject.toml` had **zero diff**
  (`GA_DEPS` untouched).
- Result: **one hard break, in the managed runtime**: upstream moved mykey
  loading into a `MyKeys` store that `agentmain` reads directly, so
  Galley's managed loader, which replaced the old module-level function,
  no longer reached it, and every managed session and IM channel would
  have started with no LLM. Fixed in Galley's runner (no patch), together
  with two bridge adapters for upstream's new model-reload behavior in
  both modes (item 20 below). The rest is behavior to know, not to fix:
  plan mode removed, the turn-end nudges spaced out, a DeepSeek
  tool-markup retry. Patch-stack rebase stopped three times on four real
  conflicts (`0001` ×2, `0003`, `0008`), all upstream reshaping lines a
  patch edits; see the [patch manifest](../managed-ga/patches/manifest.md).
- Standing guard re-run: `grep -rn "hub.connect" managed-ga/code/` still
  shows only `agentmain.py --reflect`, `hub.py` itself and `stapp.py` —
  none on Galley's path.
- Devlog: [GA upstream upgrade f308ee7 -> 5205f40](./devlog/2026-10-18-ga-upstream-upgrade-f308ee7-to-5205f40.md)

New in the `f308ee7` -> `5205f40` range:

- `llmcore.py` + `agentmain.py` — **mykey loading moved into a store**
  (upstream `a5979ea`): `llmcore.mykeys_store` (`MyKeys`: data, path,
  mtime and an `updated_at` stamp under a lock; `_load()` compiles
  `mykey.py` from source or falls back to `mykey.json`).
  `reload_mykeys()` and the module-level `_load_mykeys()` are now thin
  wrappers over it, and `agentmain.load_llm_sessions` reads
  `mykeys_store.snapshot()` itself, rebuilding when the store's
  `updated_at` differs from the agent's `_mykeys_updated_at`.
  `resolve_session(name, cfg=None)` takes the snapshot's cfg and copies it
  before stamping `_mykey_name`. **Hard break for the managed runtime**:
  `install_managed_mykey_loader` replaced `llmcore._load_mykeys`, which
  nothing on agentmain's path calls any more; the store then found no
  `mykey.py`, failed to stat `mykey.json`, and `reload()` swallowed the
  error, leaving `llmclient = None` (reproduced with the bundled Python
  against the rebuilt payload). Fixed in the runner: the loader now
  replaces `mykeys_store._load` with one that returns
  `(env config, None, None)` and resets the store. No path and no mtime
  mean nothing to watch, so `MyKeys.reload` keeps the first load for the
  life of the process. That is on purpose. The config is the env JSON
  Core spawned the process with and cannot change in-process, while Core
  rewrites `managed-models.json` (the file the old loader stat'ed) after
  every Settings model edit; with the rebuild points below, reloading on
  that would rebuild every client from the same config at the next task
  start and drop `extra_sys_prompt` (Galley's managed prompt) and the
  reasoning-effort override. The runner no longer reads
  `GALLEY_MANAGED_MODEL_CONFIG_PATH` (the file is still Core's non-secret
  config). This also closes a latent v0.6.x bug:
  the old loader reloaded on that file's mtime, old upstream rebuilt on
  `next_llm`, and the bridge installs the managed prompt once at startup,
  so a model switch in an open managed session after a Settings edit
  (or `/llm` in a channel) dropped the prompt until the runner restarted
  (reproduced on the previous payload). Test:
  `test_managed_mykey_loader_serves_env_config_and_never_reloads` (fails
  on the old loader). External GA users get the store when they pull;
  Galley does not touch their loader.
- `agentmain.py` — **model reload synchronized with runs** (upstream
  `2ba5529`): a `_model_lock`; `load_llm_sessions` and `next_llm` return
  without doing anything while `is_running`; `run()` calls
  `load_llm_sessions()` at every task start (before `is_running = True`)
  and again in `finally` (after it clears); the selection sticks by config
  key (`_llm_config_keys`) instead of backend name; an empty config sets
  `llmclient = None`. Two Galley adapters, both modes (item 20):
  - A new rebuild point (item 13 (c)). In attach mode a user who saves
    `mykey.py` mid-session now gets a rebuild at the next task start,
    after Galley armed the image wrapper and applied the reasoning-effort
    override on the old backend: the images would silently not go out
    and the run would use the model's own effort. `_settle_llm_clients`
    calls `list_llms()` and re-applies the override right before each
    `put_task` (user message and ask_user answer), which makes GA's own
    task-start call a no-op. Managed mode never rebuilds (above), so
    there it is a cheap re-check. Test:
    `test_user_message_settles_a_client_rebuild_before_put_task`.
  - `next_llm` silently does nothing while GA's `is_running` is set.
    Galley gates `set_llm` on its own `run_in_progress`, which clears on
    the run's `done` or the ask_user turn end, a moment before GA's
    `finally` clears `is_running`. `_handle_set_llm` now checks
    `agent.llm_no` after the call and reports a business error instead
    of an `llm_changed` for a switch that did not happen. Test:
    `test_set_llm_reports_a_switch_ga_did_not_make`. WeChat's `/llm`
    replies with `agent.llm_no`, so it stays truthful as it is.

  Also in `run()`: slash commands are handled after `is_running = True`
  and `_current_queue = display_queue`, inside the `try` (one that
  returns `None` leaves through `finally`), and the whole task setup
  moved inside the `try`, so a setup exception (no LLM, a bad slash
  command) now ends the task with an error `done` instead of killing the
  run thread. Items 15 (a) / (c) and 17 (b) / (c) still hold: a slash
  command's own `done` is still `source: 'system'`, a task still gets
  exactly one other `done`, and the exception branch still appends the
  error fence.
- `ga.py` — **plan mode removed** (upstream `5205f40`): `enter_plan_mode`,
  the completion-claim intercept, the `📌` step hint and the plan turn cap
  are gone, so `handler.max_turns` is 180 for every run (`agent_loop`
  still sets it; item 17 (a) holds). Galley removed its plan-visibility
  chain on 2026-07-22. `memory/plan_sop.md` (deprecated since then) still
  ships and stays in existing managed state; a model that follows it into
  `handler.enter_plan_mode` now gets an `AttributeError` in its tool
  output, nothing worse. The step-limit comments in the GUI
  (`gui/src/lib/step-limit.ts`, `StepLimitTail.tsx`) and the runner
  (`_on_turn_end`) give 180 for the bundled engine and leave an external
  GA's cap to its own version.
- `ga.py` — turn-end cadence (`5205f40`): the checkpoint nudge every 17
  turns (was 13), the write-to-a-file nudge every 41 (was 31), and the
  periodic global-memory re-injection every 15 (was 10), now wrapped in
  `<global_memory>…</global_memory>`, which `compress_history_tags` folds
  like `<history>` (upstream `67817cc`, community PR #834). Galley reads
  none of these strings; long runs carry fewer nudges and less re-injected
  memory.
- `ga.py` — `start_long_term_update` appends an "L1 … is too large" line
  when `global_mem_insight.txt` passes 6000 characters, read through the
  new `load_L1()` (`5205f40`). `0001` redirects `load_L1` to the managed
  state root, so both of its callers read the user's L1, not the code
  root's.
- `ga.py` — `code_run` with an empty `type` defaults to python, and a
  script that starts with `ls` / `cd` / `pwd` / `dir` / `echo` / `cat` /
  `git` / `pip` / `npm` / `curl` / `ssh` runs as shell (`f7cadb6`).
  Galley's callout shows the script's first line, not the type. Inert.
- `ga.py` — a reply ending in `</｜DSML｜ calls>` (DeepSeek's tool-call
  markup arriving as text) is regenerated instead of being taken as the
  final answer (`f7e4cc5`). Positive for managed DeepSeek presets.
- `frontends/continue_cmd.py` — `extract_ui_messages` split out
  `extract_ui_messages_text` and gained per-message `ts` (`a2eb541`).
  Galley calls neither; the item 15 (f) / 16 functions are unchanged.
- `frontends/desktop/` + `.github/workflows/desktop-*` — **upstream's
  Desktop app left the repository** (`5a4b6fa`, `250a7c2`): the directory
  keeps a README ("maintained independently in a private repository") and
  a `.gitignore` that ignores everything else. `desktop_bridge.py`,
  `conductor.py`, `data_backup.py` and the new `desktop_history.py` drop
  the global default model and store session metadata only. Not on
  Galley's path; `_patch_chat_for_images` (item 12's reference) is
  byte-identical. Product signal: upstream's desktop GUI is no longer
  developed in the open.
- `frontends/stapp.py` / `tuiapp_v2.py` — the LLM selectbox follows an
  external switch; the TUI's key reload uses
  `mykeys_store.reload(force=True)`. Inert.
- `memory/memory_management_sop.md` / `memory_cleanup_sop.md` — L3 SOPs
  should get shorter as they are updated, L1 indexes SOPs by
  self-explaining names without trigger words, a long-term-memory
  admission rule, and the `file_patch` dirty-character pitfall removed.
  Seeded missing-only: existing managed state keeps the old files.
- `mykey_template*.py` — rewritten with quick-start configs first. Inert:
  managed mode never reads it.
- Carried watch item from `f308ee7`: the memory-distill prompt may merge
  and compress existing entries (one distillation seen at `v0.6.1`, no
  entry changed). Still watching.

Carried forward from the `1b6442f` -> `f308ee7` range (2026-10-06):

- Previous-previous baseline: `1b6442fe4f97d87a3d9d52d76569f69d156af853`
  (tree `d865e30e6a16197c30f254fbf601bbcd06c22eb3`, audited 2026-09-18,
  shipped `v0.5.1` … `v0.6.0`)
- Delta (`1b6442f..f308ee7` = 8 commits): 10 files, +401 / −50. Engine
  core delta is `ga.py` (+4 / −10, the memory-distill prompt),
  `llmcore.py` (two UA strings) and `agentmain.py` (+1, reflect only);
  `agent_loop.py` and root `pyproject.toml` had **zero diff**
  (`GA_DEPS` untouched). The rest is upstream frontends
  (`tuiapp_v2.py` +296 / −22, `stapp.py`, `hub.py`), two `memory/` seed
  files, and the README / WeChat QR refresh.
- Result: no bridge protocol or dependency break. One behavior change to
  watch in dogfood, the memory-distill prompt (below). Patch-stack rebase
  had **zero conflicts**: `0001` and `0003` drifted positionally (`ga.py`
  −6 lines below the distill prompt, `agentmain.py` +1 in the reflect
  branch), bodies identical; `0024` re-exported without its two text
  `index` lines (the rebase script's normalization; `0024` had been
  exported by hand). The rebuilt payload's diff against the previous one
  equals upstream's diff line for line in every changed file, so no patch
  body moved.
- History: upstream had sat at `f308ee7` since 2026-09-30. The audit was
  skipped at `v0.5.5`, `v0.5.6` and `v0.6.0` and run on its own here, as
  the `v0.5.6` devlog recommended, because the memory-distill prompt
  changes what the engine writes into user state.
- Standing guard re-run: `grep -rn "hub.connect" managed-ga/code/` still
  shows only `agentmain.py --reflect`, `hub.py` itself and `stapp.py` —
  none on Galley's path.
- Devlog: [GA upstream upgrade 1b6442f -> f308ee7](./devlog/2026-10-06-ga-upstream-upgrade-1b6442f-to-f308ee7.md)

New in the `1b6442f` -> `f308ee7` range:

- `ga.py` — **memory-distill prompt rewritten** (upstream `f308ee7`,
  `do_start_long_term_update`). The old prompt ended on "先 `file_read`
  看现有 → 判断类型 → 最小化更新 → 无新内容跳过，保证对记忆库最小局部
  修改". The new one says "先读后patch，将已验证、长期有用且难以重建的新
  知识融入旧条目，合并重复、压缩冗述，不堆叠流水账", bounded by "不得为
  缩短而丢失关键事实、适用条件和踩坑信息". So one distillation may now
  rewrite existing entries (merge, compress), not only add the new fact.
  Also new: "不得将模型推测或建议记作用户要求", "记忆整理仅是内部收尾；
  完成或跳过后，仍须向用户报告原任务结果", and `get_global_memory()` now
  comes before the instructions instead of after. Galley coupling: none
  in code. The GUI callout reads the call's arguments only
  (`gui/src/components/conversation/ToolCallout.tsx`), and the tool's
  `[Info] Start distilling…` line is unchanged. Rule 1 reading: the
  writes are still the engine's own `file_patch` calls into the managed
  state root's `memory/`, and the upgrade itself overwrites no memory
  (the seed copies missing files only); what changes is how much of an
  existing entry one distillation may touch. Size (workbench.db,
  2026-10-06): 3 calls in 140 sessions, all under the old prompt, each a
  "read L1 / L2, then a minimal patch". External GA picks this up only
  when the user pulls upstream. **Watch item**: diff the managed state's
  `memory/` around the first few distillations on this baseline; if one
  drops a fact or a condition, the cheap exit is a one-line managed patch
  restoring "最小局部修改". Not taken now: upstream behavior is the
  default, and no loss has been seen.
- `llmcore.py` — Claude-CLI `default_ua` / `native_ua` `2.1.251 →
  2.1.280` (`f308ee7`). Galley's managed model config does not set
  `user_agent`, so managed native-Claude sessions send the new string.
  Core's connection probe (`core/src/managed_model_probe.rs`) sends its own
  `claude-cli/2.1.113`, unchanged since 2026-05-25 through three upstream
  version bumps (`2.1.152`, `2.1.251`, `2.1.280`); it is not a baseline
  sync surface, noted only. Superseded on 2026-11-17 by coupling point 25.
- `agentmain.py` — reflect mode: a reflect script's module-level `LLM`
  name picks the backend before each trigger (`c913871`). Inside
  `if __name__ == '__main__':`, and Galley starts `--reflect` in neither
  mode (see the 2026-10-01 GA-scheduler devlog). Inert.
- `frontends/hub.py` — `inject` op (`intervene` / `keyinfo` mid-run
  steering, written to `agent.intervene` / `agent.extrakeyinfo`, which
  `ga.py` turn-end already reads), HTTP `/api/{name}/intervene` and
  `/keyinfo`, a `hub.call()` / `hub.peers()` client, and the token persisted
  to `temp/.hub_token` (`9dcbf5a`). That file sits under the **code root's**
  `temp/`, a write that bypasses `GALLEY_GA_STATE_ROOT`, but only the hub
  server (`python hub.py`) writes it, and that server needs `fastapi` /
  `uvicorn`, which the bundle does not ship (checked against the rebuilt
  bundle), so it cannot run on the managed runtime. Not patched.
- `memory/subagent.md` — new "Hub：向已有 agent 投递消息" note pointing at
  `frontends/hub.py`; `memory/memory_cleanup_sop.md` — new "L3 内容审计"
  section (delete misleading rather than merely long content). Both ride
  `managed-ga/state-seed/memory/`, missing-only: existing managed state
  keeps the old files, new installs get these. On the managed runtime the
  Hub note leads nowhere (no hub server, see above); an agent that follows
  it gets a failed call, not a side effect.
- `frontends/stapp.py` (unbounded Streamlit WS send queue, long-answer
  folding), `frontends/tuiapp_v2.py` (upstream TUI rendering / history
  preview, `e86ca72`), README + `assets/images/wechat_group22.jpg`
  (WeChat group 23 QR). Inert on Galley's path.

Carried forward from the `efb3bc6` -> `1b6442f` range (2026-09-18):

- Previous-previous baseline: `efb3bc6ad1db0d7a82dce9eb38aacdf954286513`
  (tree `84e56c2297b6d1ad4d53ecc576fac1ffc6ed3656`, audited 2026-08-31,
  shipped `v0.4.11` … `v0.5.0`)
- Delta (`efb3bc6..1b6442f` = 10 commits): 15 files, +119 / −76. Engine
  core delta is `llmcore.py` (+16 / −3), `agentmain.py` (+3 / −5), `ga.py`
  (+3 / −2), `TMWebDriver.py` (1 line); `agent_loop.py` and root
  `pyproject.toml` had **zero diff** (`[project.dependencies]` unchanged →
  `GA_DEPS` untouched). The rest is upstream's hub / p2p relay line
  (`frontends/hub*.py`, `p2p_ws_client.py`, `conductor.py`) and three
  `memory/` seed files — none on Galley's path.
- Result: no bridge protocol or dependency break. Engine delta is
  Galley-positive again (abort now wakes a `recv()` that is still waiting
  for response headers) plus one default-constant nudge (`context_win`
  35000 → 38000) whose only observable effect is a ~8% tool-output-limit
  shrink, same inversion as last time (details below). Patch-stack rebase
  had **two trivial conflicts** (`0006` / `ga.py` and `0007` /
  `llmcore.py`, each an upstream one-line edit adjacent to a Galley
  insertion — composed both sides, see
  [patch manifest](../managed-ga/patches/manifest.md)); seven more patches
  (`0001`, `0002`, `0003`, `0008`, `0016`, `0017`, `0021`, `0022`) drifted
  purely positionally.
- Standing guard re-run: `grep -rn "hub.connect" managed-ga/code/` still
  shows only `agentmain.py --reflect`, `hub.py` itself and `stapp.py` —
  none on Galley's path.
- Devlog: [GA upstream upgrade efb3bc6 -> 1b6442f](./devlog/2026-09-18-ga-upstream-upgrade-efb3bc6-to-1b6442f.md)

New in the `efb3bc6` -> `1b6442f` range:

- `llmcore.py` + `agentmain.py` — **abort wakes a `recv()` blocked on
  response headers** (upstream `f07bfc5`): `llmcore` now monkey-patches
  `urllib3.connection.HTTPConnection.request` **at import time,
  process-wide**, recording `conn.sock` per thread ident in a module-level
  `_INFLIGHT` dict; `_stream_with_retry` stamps `sess._tid`, and
  `agentmain.abort()` looks the socket up there instead of walking
  `active_response.raw` (which only exists once headers have arrived).
  Still wrapped in the broad `try/except`, so a session with no in-flight
  request is a no-op. **Galley-positive**: Force Stop during a slow
  prefill / a relay that has not answered yet now tears the connection
  down instead of waiting for the read timeout. **Correction
  (2026-09-30)**: on macOS that held only some of the time — the
  `_real_close()` right after `shutdown()` (upstream `3d62523`, below)
  races the shutdown's wake-up, and a `recv()` still waiting for headers
  then stays blocked until `read_timeout` (repro: 6 of 13 trials hung);
  managed patch `0025` keeps the close on Windows only (22 of 22 woke).
  External GA keeps upstream's behavior. Coupling notes: (a) the
  hook is global to the runner child process — every `requests` call in
  that process (the auto-title `side_ask`, IM frontends) goes through it;
  it only stores a reference, so this is inert. (b) `_INFLIGHT` never
  evicts; it holds one closed-socket reference per thread ident, and
  idents are reused, so growth is bounded by live thread count. (c) The
  runner unit test that imports `llmcore` against a stub `urllib3` had to
  grow a `connection.HTTPConnection.request` attribute
  (`runner/tests/test_managed_ga_llmcore.py`).
- `llmcore.py` — **TTFT counts hidden thinking** (upstream `0fd024b`):
  `r.iter_lines` is wrapped so `STATS['t_ttft']` is stamped on the first
  SSE line rather than the first visible chunk. Upstream's own metric,
  Galley does not read `STATS`. Inert.
- `llmcore.py` — **context defaults nudged** (`0fd024b`):
  `default_context_win` `35000 → 38000`, `default_cut_msg_interval`
  `7 → 8`. This is the line `0007` conflicted on, again. Same analysis as
  the `30000 → 35000` bump below: Galley pins `context_win = 90000`, so
  the trim cap stays 270000 chars; what moves is `maxlen_multiplier`
  (`90000/35000*0.75 = 1.93` → `90000/38000*0.75 = 1.78`, −8%), so the
  tool-output limits shrink again: `code_run` 19285 → 17763, `file_read`
  28928 → 26645, `web_execute_js` 15428 → 14211, `web_scan` 51250 →
  48579 (all before the `/_tool_num` divisor); `cut_msg_interval`
  `int(7*1.93)=13` → `int(8*1.78)=14`. Watch for `...[Truncated]...`
  slightly sooner; nothing else changes.
- `llmcore.py` — Claude-CLI `default_ua` / `native_ua` bumped `2.1.152 →
  2.1.251` (`71cf559`). Galley's managed model config does not set
  `user_agent`, so managed native-Claude sessions pick the new string up.
- `ga.py` + `TMWebDriver.py` — `switch_tab_id` / `default_session_id`
  coerced with `str()` (`71cf559`), fixing a numeric tab id from the
  model failing the extension's session lookup. `0006`'s
  `browser_control_empty_msg()` line sits directly above the `ga.py`
  edit (the trivial conflict). Galley-positive for the browser-control
  path.
- `ga.py` — `remember` tool prompt now also says "only after the task
  succeeded or reached a checkpoint" (`1b6442f`); `assets/insight_fixed_
  structure*.txt` constitution rule 3 drops "3 failures → ask for help"
  as duplicated in RULES. Prompt-only; Galley does not patch either.
- `memory/` seed: `subagent.md` loses its 26-line "subagent 内部
  plan_mode" section (`71cf559`); `vision_sop.md` flips the documented
  default backend to `openai` (`96be945`); `ganet_pc_setup_sop.md` adds
  macOS. All three ride `managed-ga/state-seed/memory/`, which is
  missing-only seeded — existing managed state keeps the old files, new
  installs get these.
- `frontends/wechatapp.py` — conductor poll passes `mark_read=false`
  (`7fa5fa4`, the WeChat polling fix flagged at `v0.5.0`). Only reachable
  in upstream's `conductor` mode; Galley pins `WECHAT_MANAGED_MODE =
  "agent"` (`runner/managed_im_supervisor.py`), so inert. `0004` did not
  drift.
- `frontends/hub.py` / `hub.html` / `hub_p2p.py` / `p2p_ws_client.py` /
  `conductor.py` — relay LLM-switch op, reconnect backoff with jitter,
  fast-fail ping. No new writes under `memory/`, `sop/`, `skills/`,
  `temp/` or `model_responses/` (grepped). Not on Galley's path.

New in the `30b24ad` -> `efb3bc6` range:

- `llmcore.py` — **interruptible retry backoff + stop checks in
  `_stream_with_retry`** (upstream `3d62523`): the retry sleep is now a
  0.2s-granularity loop polling `sess.should_stop()`, each attempt starts
  with a stop check, and the chunk loop checks stop before every `next()`.
  Previously a user stop during a retry-backoff window (up to 30s, or a
  server `Retry-After`) waited the sleep out. **Galley-positive**: managed
  sessions abort faster during provider flakiness; directly relevant to
  the deferred "Goal 停止立即 abort" item's responsiveness half. `0007`'s
  codex insertions in the same function rebased clean.
- `llmcore.py` — **runtime stream metrics** (upstream `13eef20` /
  `3327a6c`): `STATS` gains `t_start` / `t_ttft` / `t_end` / `tps`
  (decode TPS computed at stream end). Additive to upstream's `STATS`
  dict, which Galley does not read. Inert.
- `llmcore.py` — **`trim_messages_history` made linear** (upstream
  `0c235a8`): the drop-from-front loop precomputes per-message costs
  instead of re-serializing the whole tail per iteration. Same trim
  semantics and history shape (drops to the same target, still sanitizes
  the leading user message), so Galley's restore-time history injection is
  unaffected; long-session trim just stops being quadratic.
- `agentmain.py` — **`abort()` force-wakes a blocked stream `recv()`**
  (upstream `3d62523`): reaches through the live response to the
  underlying socket and calls `shutdown()` + CPython-internal
  `_real_close()` (upstream verified `shutdown`/`close` alone do not wake
  a blocked `recv` on Windows). Wrapped in a broad `try/except`.
  **Galley-positive**: abort during a hung stream actually tears it down;
  pairs with the `_stream_with_retry` stop checks above. Patch `0001`'s
  `agentmain.py` hunks sit elsewhere and drifted +11 lines.
- `frontends/cost_tracker.py` — **per-call token ledger**
  (`temp/token_ledger.jsonl`, 10MB compaction, legacy-JSON migration) for
  upstream's Desktop 2.0 `/token-history`. **Inert on Galley's path by
  construction**: `_append_ledger` no-ops while `init_ledger` has not been
  called, and only upstream's desktop bridge calls it — Galley's
  `workbench_bridge` installs the in-memory tracker only. Rule-4 note:
  were it ever activated, the ledger writes under the state root's `temp/`
  (engine-internal runtime state per the 2026-08-13 interpretation). This
  is the file where `0017` had its real conflict.
- `frontends/wechatapp.py` — Windows-only `creationflags` no longer
  evaluated on Linux (upstream `17d9f4d`). Adjacent to `0020`'s territory
  but a different spawn site (`_start_conductor`); `0020`'s removal
  condition is unmet and `0004` rebased with +4 positional drift.
  Correction (2026-09-08): this audit and the 2026-08-03 one both claimed
  Galley never reaches `_start_conductor`. Wrong — upstream `a1f7368`
  (2026-07-25, in the baseline since 08-03) defaults `wechatapp._MODE` to
  `"conductor"`, so every managed WeChat message was forwarded into a
  detached `conductor.py` child that has no managed mykey loader and no
  Galley prompt, and never replied. The supervisor now pins `_MODE = "agent"`
  and refuses `/switch`; see
  [the devlog](./devlog/2026-09-08-wechat-conductor-mode-dead-path.md).
  Audit rule going forward: a frontend's module-level defaults are part of
  Galley's path whenever the supervisor imports that module.
- `frontends/desktop*` / `frontends/tests/` / release-qualification
  tooling — upstream Desktop 2.0 v0.2.x line: compiled React dist,
  Tauri shell (`src-tauri/lib.rs` +3.8k), bridge growth
  (`desktop_bridge.py` +1411), `desktop_settings.py`, ~5k lines of
  upstream tests and platform qualification scripts. Vendored into the
  payload as inert upstream code; not on any Galley path.
- `memory/ganet_pc_setup_sop.md` — new PC device-link SOP for upstream's
  ganet/hub line (+207). Seeded missing-only into managed state like every
  `memory/` doc; the hub product-direction signal from earlier ranges
  continues, and the `hub.connect` guard above stays the cheap defense.
- `frontends/stapp.py` — model-selection restore fix (`ffe9734`) and
  related tweaks. Inert.
- `assets/sys_prompt.txt` / `sys_prompt_en.txt` — the `<summary>` mandate
  tightened: now asked for at the **head** of the reply text and under
  ~30 words/tokens. Galley's couplings (`ga.py` summary extraction, the
  bridge's tag strip) are position- and length-agnostic; net effect is
  shorter sidebar recaps. Prompt tuning, benign.

Carried forward from the `f06d550` -> `30b24ad` range (2026-08-21):

- Previous-previous baseline: `f06d5503808ba9d164fb583e4c500d5ce01efd4c`
  (tree `f37171dd32b8f73d653df0fe9dfb5c253148c435`)
- Delta (`f06d550..30b24ad` = 8 commits): 7 files, ~52 insertions /
  ~31 deletions — the smallest range since the baseline was introduced.
  Engine-core delta was `ga.py` (1 line) and `llmcore.py` (5 / 2);
  `agent_loop.py` and `agentmain.py` had **zero diff**, and
  `pyproject.toml` moved only its `ui` extra. The rest was upstream's
  Streamlit frontend (`stapp.py` 46, `hub.py` 6), `mykey_template.py`
  (+20, comments only), and a WeChat group QR image.
- Result: no bridge protocol or dependency break. Patch-stack rebase had
  **zero conflicts** — the first conflict-free one in this document's
  recorded history. Three patches (`0001`, `0002`, `0008`) drifted purely
  positionally, all by the same +3 lines upstream added above their
  `llmcore.py` hunks. `0002`'s is a zero-context **pure insertion**
  (`@@ -1011,0 +1012,47 @@`) with no deleted line for `git apply` to
  verify against — the silent-mis-drop class — which is why a range that
  small still went through the commit-chain rebase script instead of a
  hand-edited line number.
- Shipped in `v0.4.10` (2026-08-24).
- Devlog: [GA upstream upgrade f06d550 -> 30b24ad](./devlog/2026-08-21-ga-upstream-upgrade-f06d550-to-30b24ad.md)

New in the `f06d550` -> `30b24ad` range:

- `llmcore.py` — **`payload["context_management"]` is now commented out**
  (upstream `3f39e2b`). Every `NativeClaudeSession.raw_ask` used to send
  `{"edits": [{"type": "clear_thinking_20251015", "keep": "all"}]}`; that
  line is disabled, while `context-management-2025-06-27` stays in the
  `anthropic-beta` header. Upstream gave no reason in the commit message.
  Payload-only change with no Galley coupling: patches `0016` (native
  thinking tags) and `0017` (usage accounting) both read the SSE stream in
  `_parse_claude_sse`, not the request body. **The one item in this range
  worth watching in dogfood** — native-Claude sessions no longer ask the
  server for that edit, so long conversations may report different input
  token counts.
- `llmcore.py` — **`api_key_header` override for `NativeClaudeSession`**
  (upstream `c9cb4b5`, community PR #751). New optional cfg key:
  `auto` (default, the old `sk-ant-` prefix heuristic, byte-identical
  behavior) / `x-api-key` / `bearer`. It exists for relays that speak the
  Anthropic `/v1/messages` shape but issue non-`sk-ant-` keys and only
  accept `x-api-key`, where `auto` sends `Bearer` and gets a 401.
  **Already reachable from Galley with no runner change**:
  `managed_runtime.managed_model_config_from_env` does `cfg.update(advanced)`,
  so anything in a model's `advancedOptions` passes through verbatim. The
  Settings -> Models advanced panel edits a curated field set that does not
  include it, so it is not yet typeable in the GUI — see
  [deferred](./devlog/deferred.md).
- `ga.py` — the `!!!Error:` half of `do_no_tool`'s incomplete-response
  check moved from `content[-100:]` to `content[50:][-100:]`, so an error
  marker sitting in the first 50 characters no longer reads as a broken
  tail. This only changes short contents: for anything past ~150
  characters the two expressions are the same slice, which is why a *long*
  `!!!Error: HTTP 4xx: {body}` already fell through before this commit.
  Net effect is consistency — a short hard failure now surfaces its error
  text on the first try instead of burning `_retry_or_exit`'s three
  regenerations first. Galley's model probe is unaffected: `probe.rs`
  calls `backend.raw_ask` directly and never enters `do_no_tool`.
- `frontends/hub.py` — `put` / `api_put` reject non-string `text` with
  `{'code': 'badop'}` (upstream `3f39e2b`). Inert on Galley's path; the
  standing `grep -rn "hub.connect" managed-ga/code/` guard still shows
  only `agentmain.py --reflect` and `stapp.py`, neither of which Galley
  runs.
- `frontends/stapp.py` + `pyproject.toml` — Streamlit fragment / rerun
  fixes, with the `ui` extra's floor raised `streamlit>=1.28` ->
  `>=1.62` to match. **`[project.dependencies]` did not change**, and
  `bundle-python.sh`'s `GA_DEPS` mirrors only that core list, so the
  bundled runtime is untouched. Inert.
- `mykey_template.py` — comment-only block documenting `api_key_header`
  with an opencode.ai example. Inert: managed mode installs its own
  mykey loader (`managed_runtime.install_managed_mykey_loader`) and never
  reads this template.
- `assets/images/wechat_group22.jpg` — upstream community QR refresh.
  Inert.

Carried forward from the `308153b` -> `f06d550` range (2026-08-14):

- Previous-previous baseline: `308153b1c91401a892401dd896e548e587506cc9`
  (tree `6533522b7858869ef93590521466cf3ffdf4aeb7`)
- Delta (`308153b..f06d550` = 7 commits): 11 files, ~138 insertions /
  ~88 deletions. Engine-core delta is only `ga.py` (13) and
  `llmcore.py` (11); `agent_loop.py`, `agentmain.py`, and
  `pyproject.toml` had **zero diff**. The rest is upstream frontends
  (`p2p_ws_client.py` 127, `worldline.py`, `continue_cmd.py`,
  `hub_p2p.py`, `conductor.html`) and the two `global_mem_insight`
  templates.
- Result: no bridge protocol or dependency break; shipped in `v0.4.8`.
  Patch-stack rebase had two real conflicts, both in the browser
  extension and both caused by the same upstream commit (`e519734`)
  landing on the exact lines patches `0006` / `0015` own — see
  [patch manifest](../managed-ga/patches/manifest.md) for the resolutions.
- Devlog: [GA upstream upgrade 308153b -> f06d550](./devlog/2026-08-14-ga-upstream-upgrade-308153b-to-f06d550.md)

New in the `308153b` -> `f06d550` range:

- `ga.py` — **the `</summary>` incomplete-response check gained a length
  guard**: `content.endswith('</summary>')` →
  `(content.endswith('</summary>') and len(content) < 100)`. Upstream's
  own `sys_prompt` asks the model to emit `<summary>`, so any final
  answer that legitimately *ended* with its summary block was being
  classified as a truncated stream and force-regenerated. Galley-positive
  and observable in managed mode: fewer spurious regenerations on final
  answers. This supersedes the carried-forward `do_no_tool` note below.
- `ga.py` — `turn_end_callback` unified its summary extraction:
  `raw = (<summary> group if present else the stripped body)`, appended to
  `history_info` **only when non-empty**, and the `[TIPS] 必须包含
  <summary>` nudge is now conditional on a real tool call
  (`tool_calls and tool_calls[0]['tool_name'] != 'no_tool'`) instead of
  firing on every summary-less turn.

  **Coupling point, benign but worth knowing.** `ga.py:599` dispatches
  turn-end hooks as `hook(locals())`, so Galley's
  `workbench_bridge._on_turn_end` reads the callback's *local variable
  table* — and `summary` is now bound inside `if raw:`. When a turn's
  reply carries no text outside code fences / thinking (common on native
  tool-use backends, where the model goes straight to a `tool_use`
  block), the name never exists and `ctx.get("summary")` returns `None`
  where it used to return a synthesized `"code_run, args: {...}"` recap.
  Galley already absorbs this: `bump_session_after_turn_db` skips the
  `summary` column on an empty value specifically so the sidebar row does
  not blank out mid-conversation, and `session.summary` is the only
  consumer. Net effect is a *better* row (the previous real recap is kept
  instead of being overwritten by machine-y tool-args text). Re-verify
  this if that Rust guard is ever removed.
- `llmcore.py` — the Claude-SSE overload heuristic was extracted into
  `_raise_if_retryable_overload()` and **wired into the three OpenAI
  paths** (`_parse_openai_sse`'s `error` and `response.failed` branches,
  and `_parse_openai_json`'s `failed` status). Overload / rate-limit
  bodies arriving as HTTP 200 now raise `requests.ConnectionError` into
  `_stream_with_retry`'s network backoff on OpenAI-protocol models too,
  instead of surfacing as an application-layer `!!!Error:` string in the
  reply. Managed OpenAI-protocol presets get the retry behavior Anthropic
  ones have had since `308153b`. Not a contract change; the codex path
  (`0007`) is unaffected because it forces streaming and its 429
  enrichment lives on the HTTP-status side, not the SSE-body side.
- `assets/tmwd_cdp_bridge/` — **upstream independently converged on patch
  `0015`'s complaint.** `e519734` (Liang Jiaqing, 2026-08-13) made the
  in-page `ljq_driver` badge click-through (`pointer-events:none`,
  opacity 0.5 → 0.2) and truthful (a 3-state `connected` / `connecting` /
  `disconnected` broadcast from a new `setStatus`). Those are two of the
  three defects `0015` cited on 2026-07-20 when it removed the badge
  outright. Direction verified by `git log -S`: upstream-authored, ~3.5
  weeks after Galley's patch, with no shared code — convergence, not
  adoption in either direction. `0015`'s removal condition ("upstream
  drops its in-page indicator and ships an equivalent truthful toolbar
  status") is still **not** met — the badge is in-page, and `0015` also
  carries branding, icons, and the popup cookie-auto-copy fix — so the
  patch stays and keeps deleting the badge. Worth re-reading at the next
  upgrade if upstream keeps investing here.
- `frontends/continue_cmd.py` — `_derive_hist_info` mirrored the same
  `ga.py` summary rule (skip empty, `<summary>` first else full text).
  Patch-stack file (`0019` territory is `chatapp_common.py` / `fsapp.py`,
  not this), inert on Galley's path — Galley does not run `continue_cmd`.
- `frontends/p2p_ws_client.py` / `hub_p2p.py` — P2P transport hardening
  (rebuild the socket after signaling loss, keep the relay available
  during a direct upgrade). Still inert on Galley's path and still the
  standing product-direction signal recorded in the `308153b` range
  below; the `grep -rn "hub.connect" managed-ga/code/` guard remains the
  cheap defense.
- `frontends/conductor.py` (`conductor.html`) — raw HTML is escaped
  before `marked` renders it, closing a stored-XSS hole in upstream's own
  frontend. Inert on Galley's path.
- `assets/global_mem_insight_template*.txt` — RULES text softened
  (drops the `es`-mandatory file search, the duckduckgo ban, the `win32gui`
  specificity, and the "Git 完整闭环" clause). Regenerated into the state
  seed, missing-only, so existing user memory is untouched.

Carried forward from the `d8d90ee` -> `308153b` range (2026-08-10):

- Previous-previous baseline: `d8d90eef8c37cb1ea9aae078a3d099a7d7a759df`
  (tree `d457b6e8b02c7895504c888da5e7ee064fb43f1a`)
- Delta (`d8d90ee..308153b` = 15 commits): 20 files, ~1661 insertions /
  ~305 deletions. Roughly 90% of the diff is upstream's own frontends and is
  inert on Galley's path: the new P2P stack (`frontends/p2p_ws_client.py`
  +1045, `hub_p2p.py` +103), hub iteration (`hub.py` +103, `hub.html`),
  `stapp.py` (297), `desktop_pet_v2.pyw` (since 2026-10-23 Galley no longer
  launches it), the community desktop app (`frontends/desktop/**`), and the
  TUI trio. Engine-core delta is only `llmcore.py` (28), `ga.py` (12),
  `agentmain.py` (+7), and `assets/tools_schema.json` (2).
- Result: no bridge protocol or dependency break; `pyproject.toml` did not
  change at all, and `agent_loop.py` had zero diff. Patch-stack rebase had
  one real conflict (`0007` `llmcore.py`: upstream raised the
  `BaseSession.__init__` context defaults on the same line the codex
  credential block is inserted before — resolved by keeping the codex lines
  and adopting upstream's new defaults, since `0007` has no stake in
  `context_win`).
- Devlog: [GA upstream upgrade d8d90ee -> 308153b](./devlog/2026-08-10-ga-upstream-upgrade-d8d90ee-to-308153b.md)

New in the `d8d90ee` -> `308153b` range:

- `llmcore.py` — **rate-limit errors now raise `requests.ConnectionError`**
  from `_parse_claude_sse`'s `error` branch when the SSE error message matches
  `concurrency|retry later|overloaded|rate.?limit`, routing them into
  `_stream_with_retry`'s network retry instead of surfacing as an application
  -layer `!!!Error:` string. Lands two lines above patch `0017`'s
  `message_delta` hunk; no semantic interaction, but it is why the zero-context
  hunks had to be re-derived rather than hand-shifted.
- `llmcore.py` — retry backoff slowed: `_stream_with_retry`'s `_delay` base
  factor `1.5 → 3.0`, and `MixinSession._base_delay` default `1.5 → 3.0`.
  Longer waits between retries on a flaky provider.
- `llmcore.py` — context defaults raised: `default_context_win` `30000 →
  35000`, `default_cut_msg_interval` `5 → 7` (deepseek `70000 → 80000`), and
  `trim_messages_history`'s `cut_msg_interval` fallback `5 → 7`. This is the
  line `0007` conflicted on.

  **Trimming does not change for Galley, and the real effect runs the other
  way.** The trim budget is `cap = sess.context_win * 3`, and Galley sets
  `context_win` explicitly (`MANAGED_MODEL_DEFAULT_CONTEXT_WIN = 90_000`), so
  the cap stays 270000 chars regardless of what upstream's default is. What
  moves is `maxlen_multiplier`, which takes `default_context_win` as its
  **denominator**: `90000/30000*0.75 = 2.25` → `90000/35000*0.75 = 1.93`, a
  14% drop. Its two consumers:

  - **Tool output limits shrink ~14%.** Via `agentmain.get_ctx_multiplier()`
    → `ga.py::_get_tool_maxlen`: `code_run` 22500 → 19285, `file_read` 33750
    → 28928, `web_execute_js` 18000 → 15428, `web_scan` (growth_rate 0.5)
    56875 → 51250 — all before the `/_tool_num` divisor. **This is the one
    observable change; dogfood should watch for tool results hitting
    `...[Truncated]...` sooner, not for trimming behavior.**
  - `cut_msg_interval` `int(5*2.25)=11` → `int(7*1.929)=13`, so history tag
    compression runs slightly less often.

  Note the inversion: upstream raised the default to be more generous, but
  for any downstream that sets a LARGER explicit `context_win`, that constant
  is a denominator, so raising it tightens rather than loosens. deepseek is
  unaffected (both sides clamp to 1.0).
- `llmcore.py` — `_record_usage` gained an `_i()` null-coercion helper
  (`None → 0`) for every usage field across all three API modes. From
  `a1e470b` ("llmcore: null-safe usage"), fixing a `TypeError` when a provider
  sends explicit `null`. **Does not supersede patch `0017`**: `_i` is type
  safety on values that arrive, while `0017` covers the compat-provider case
  where the input side never arrives at `message_start` at all. Verified by
  reading `a1e470b`; `0017` stays.
- `agentmain.py` — `hub.connect()` wired into the `--reflect` branch, so a
  reflect script becomes an addressable hub peer accepting `put_task`. **Inert
  on Galley's path and structurally unreachable**: the call sits inside
  `if __name__ == '__main__':`, and Galley imports `agentmain` as a module
  (`runner/workbench_bridge.py:638`) rather than executing it. Worth a guard at
  the next upgrade — see the hub note below.
- `ga.py` — prompt-tag renames only: `[System]` → `[ERROR]` on the three
  `_retry_or_exit` strings, `[SYSTEM]` → `[TIPS]` on the summary reminder, and
  the turn-13 / turn-31 checkpoint nudges → `[DANGER]`. Galley greps none of
  these strings (verified); pure prompt tuning.
- `assets/tools_schema.json` — `code_run`'s `script` description simplified to
  `"script"`. Inert: Galley read `assets/tool_usable_history.json`, not this
  file (and since 2026-10-23 no longer reads that one either).
- `memory/memory_management_sop.md` — L3 guidance now says not to store
  project-specific facts. Regenerated into the state seed, missing-only, so
  existing user memory is untouched.
- `frontends/hub.py` + new `hub_p2p.py` / `p2p_ws_client.py` — upstream's WS
  peer hub grew a **P2P phone-pairing sidecar**: bus/panel ports split with a
  token-authed panel, a 9-digit 2-minute pairing code exchanged for a durable
  room UUID, and the panel's `/api/` prefix exported to a phone over WebRTC
  (falling back to an encrypted relay at a hard-coded third-party signal
  server). Plus incremental polling (`since=` skeleton delta, `nt` rewind
  marker, `seg ?off` tail fetch, `psig` peer-list delta) to cut relay traffic.
  All inert on Galley's path — TCP/HTTP/outbound tunnels are outside Rule 2 —
  but this is now a standing product-direction signal, not a curiosity: hub is
  a federated peer bus with `put`/`abort` on any attached agent, which would
  bypass Core's audit and confirmation gates if a Galley session ever attached
  to it. The isolation today is structural but incidental; a `grep -rn
  "hub.connect" managed-ga/code/` guard at each upgrade is the cheap defense.

Carried forward from the `4086d5c` -> `d8d90ee` range (2026-08-03):

- Previous-previous baseline: `4086d5c858b90e10eb24a106ea3c41ac729bc00e`
  (tree `3ce40434f799347e2ba6a9d07616bc29739a8162`)
- Delta (20 commits): 20 files, ~971 insertions / ~137 deletions. Two thirds
  upstream frontends (`stapp.py` +299, the brand-new `frontends/hub.py` +
  `hub.html` WS peer hub, `conductor.*`, `desktop/static/app.js`,
  `wechatapp.py`, `model_cmd.py`) plus WeChat QR asset churn — all inert.
  Engine-core delta was `llmcore.py` (+78), `agentmain.py`, `ga.py`,
  `agent_loop.py`.
- Result: no bridge protocol or dependency break. Patch-stack rebase had one
  real conflict (`0007` `llmcore.py`: upstream's `retry-after` cap rewrote the
  same `_stream_with_retry` `err =` line as the codex 429 quota enrichment —
  both kept, enrichment first so it mutates `body` before upstream's format
  consumes it).
- Devlog: [GA upstream upgrade 4086d5c -> d8d90ee](./devlog/2026-08-03-ga-upstream-upgrade-4086d5c-to-d8d90ee.md)

Detail for that range:

- `llmcore.py` — abort responsiveness: `_stream_with_retry` stores the live
  response on `sess.active_response` and skips retrying when
  `sess.should_stop()` is set, so a user stop actually tears the stream down
  instead of letting it run to completion. Pairs with the `agentmain.abort()`
  change below.
- `llmcore.py` — `retry-after` capped by a new `max_retry_after` session
  option (default 60s); an oversized server `Retry-After` used to hang the
  session. This is the line `0007` conflicted on.
- `llmcore.py` — Responses API robustness: `response.incomplete` and
  `response.failed` are now handled as valid terminal events (that stream
  never sends `[DONE]`, which previously triggered an empty-response retry
  storm), and `reasoning_text` is captured into a thinking block.
- `llmcore.py` — **`thinking_delta` now yields into the output stream**
  (`_parse_claude_sse`), emitting *untagged* reasoning text. This was a
  coupling break, **default-on for managed Anthropic models**, closed in this
  same upgrade by patch `0016-managed-native-thinking-tags.patch` (then:
  accumulate the block, emit it once wrapped in `<thinking>` at
  `content_block_stop`; since 2026-09-23 it streams the reasoning live inside
  the tag and also tags chat_completions `reasoning_content`). See
  [the devlog](./devlog/2026-08-03-ga-upstream-upgrade-4086d5c-to-d8d90ee.md)
  for the full chain. Short version: the `<thinking>` tags Galley strips are a
  *prompted convention* (GA's system prompt at `llmcore.py:894` asks the model
  to wrap its reasoning in them, and it arrives as ordinary `text_delta`),
  which is a different channel from the Anthropic API's native thinking blocks
  that arrive as `thinking_delta`. Galley's
  `core/src/commands/managed_model.rs` ships `"thinking_type": "adaptive"` as
  the Anthropic-protocol default; GA's `_apply_claude_thinking` sends any
  non-`enabled` value straight through, so thinking is requested on every
  managed Anthropic session. The resulting untagged deltas defeat
  `runner/workbench_bridge.py`'s `_TAG_PATS` strip and render as normal
  assistant text, breaking the "GA-raw, with tags" contract documented on
  `TurnProgressEvent` in `runner/ipc.py`. `omit_thinking` is not a mitigation
  (it only controls history inclusion, not the stream).
- `llmcore.py` — `_fix_messages` no longer inserts a `{"type":"text","text":"\n"}`
  separator when merging same-role messages, and now drops empty text blocks
  (substituting `"."` when a message would end up empty) to avoid HTTP 400.
  Relevant to Galley's history injection on restore.
- `llmcore.py` — new module-level `STATS` dict feeding upstream `stapp`
  runtime stats; additive, unused by Galley. `reasoning_effort: 'max'` now
  maps to Claude `output_config.effort` alongside `xhigh`.
- `agentmain.py` — `abort()` reaches into `llmclient.backend._sessions` to set
  `should_stop` and close the live response. Guarded by
  `if not self.is_running: return`, so patch `0001`'s `llmclient = None`
  initial state is not reachable here. New `all_outputs` accumulator (input +
  outputs per turn, capped 10000 → trimmed to 5000) and `_current_queue` let a
  refreshed upstream UI re-attach to a live task; both are memory growth in
  Galley's long-lived per-session child processes.
- `ga.py` — `code_run` refuses `timeout > 600` with a message telling the model
  to background long work; `file_patch` error strings changed from Chinese to
  English.
- `agent_loop.py` — the `proxy()` generator wrapper around the first dispatch
  chunk is gone; in verbose mode that chunk is now concatenated onto the
  opening fence marker. Content-equivalent, but a stream chunk-boundary change.
  (First change to this file since the `5257dec` baseline.)
- `frontends/hub.py` + `hub.html` (new) — upstream WS peer hub: multiple
  frontends attach to one agent with a shared composer, busy-reject and abort;
  `stapp` adopts hub tasks as real bubbles. Inert on Galley's path (WS/TCP is
  outside Rule 2) but a product-direction signal worth tracking.

Carried forward from the `8a75b39` -> `4086d5c` range (2026-07-23):

- Baseline before that: `1d3c1a09dfdaa76ba5dee82725fa599df7c16be4` — **no longer
  reachable on upstream `main`**: upstream force-pushed a rewritten history
  (commit messages anglicized to conventional commits; code content
  untouched). The old baseline's tree is byte-identical to new-history
  `8a75b39` (tree `3817cec4be64604501cd97dc5798b295db050cad`), which is the
  equivalence anchor this delta was computed against. The pre-rewrite objects
  survive only in clones that fetched them (e.g. the maintainer's
  `~/Documents/GenericAgent`).
- Delta (content, `8a75b39..4086d5c` = 5 new commits): 11 files,
  ~109 insertions / ~64 deletions. Engine-core delta is LLM-session reload
  robustness in `agentmain.py` (sticky `llm_no` by backend name, empty/BADMIXIN
  guards, display-name format change, CN tool-schema switch removed),
  `reload_mykeys` thread lock + `resolve_session` `_mykey_name` stamp in
  `llmcore.py`, and working-memory tool tightening in `ga.py` +
  `assets/tools_schema.json` (`related_sop` param removed,
  `start_long_term_update` refused before turn 10). The rest is upstream
  frontends (`stapp.py`, `conductor.*`, `desktop/`) and `ga_install.ps1`,
  all inert on Galley's path, plus a one-line `tmwebdriver_sop.md` login-flow
  edit.
- Result: no bridge protocol or dependency break; `agent_loop.py` and
  `pyproject.toml` did not change at all. One real compat point:
  `get_llm_name()` dropped the `Session` suffix from the class segment
  (`NativeClaudeSession/x` → `NativeClaude/x`), which broke
  `_initial_llm_index`'s exact-match restore of persisted LLM names —
  Galley now normalizes both sides (strip `Session`) so names persisted by
  either GA generation keep resolving in both managed and attach modes.
  Patch-stack rebase had one real conflict (`0001` `agentmain.py`: upstream's
  `self.llmclient = None` on the patched `log_path` line — both kept).
- Devlog: [GA upstream upgrade 1d3c1a09 -> 4086d5c](./devlog/2026-07-23-ga-upstream-upgrade-1d3c1a09-to-4086d5c.md)

Detail for that range:

- `agentmain.py`: `load_llm_sessions` keeps the previously selected backend
  across mykey reloads by re-matching `backend.name` (sticky `llm_no`),
  guards empty `llmclients`, and renders bad mixin configs as `BADMIXIN_i`
  placeholders instead of crashing. `next_llm` no longer switches to a CN
  tool schema for glm/minimax/kimi. `get_llm_name` display format lost the
  `Session` suffix (see compat point above).
- `llmcore.py`: `reload_mykeys` is now thread-locked and uses
  `sys.modules.pop` instead of `importlib.reload`; `resolve_session` stamps
  `cfg['_mykey_name']` (additive). History shape and
  `NativeClaudeSession.ask()` untouched.
- `ga.py` + `assets/tools_schema.json`: working-memory tool guidance
  tightened — `update_working_checkpoint` lost its `related_sop` parameter,
  `start_long_term_update` refuses before turn 10, first-turn checkpoint
  calls get a "don't call again" tip. Behavior tuning at the handler level;
  dispatch signature unchanged.
- `memory/tmwebdriver_sop.md`: autofill login flow now prefers a direct CDP
  click on the login button (ignoring `disabled`), with the old
  field-release sequence as fallback. The extension itself
  (`assets/tmwd_cdp_bridge/`) did not change in this range.
- `frontends/stapp.py` / `conductor.*` / `desktop/`, `assets/ga_install.ps1`:
  portal/desktop UX and mainland-China no-Git install — all inert on
  Galley's path.

Baseline history note (2026-07-23): upstream rewrote `main` history once
(force push). If a recorded SHA stops resolving, diff by tree equivalence
from a clone that still has the old objects, and record the new-history
anchor here. `git log -S` archaeology against pre-rewrite history must also
use such a clone.

Carried forward from the `5257dec` -> `1d3c1a09` range (2026-07-22, audited
against pre-rewrite SHAs; equivalent new-history tip `8a75b39`):

- Previous-previous baseline: `5257decc8c7ac2484278c977b91d15cb09990fef`
- Delta: 8 commits, 18 files, ~90 insertions / ~63 deletions. Engine-core
  delta is two one-line changes (`agentmain.py` temp-file naming,
  `llmcore.py` trim factor) plus the legacy CDP DOM bridge removal; the rest
  is `memory/` + insight templates (plan-mode deprecation), the tmwebdriver
  extension, and upstream frontends (`conductor.py`, `stapp.py`,
  `frontends/desktop*`) that are inert on Galley's path.
- Result: no external bridge protocol or dependency break; `agent_loop.py`,
  `ga.py`, and `pyproject.toml` did not change at all. Headline change is
  **upstream formally deprecating plan mode** (`plan_sop.md` gains a
  deprecation banner: do not enter plan mode, file will be deleted; replacement
  routing is ultraplan / project_mode / direct execution) — Galley removed its
  plan-mode visibility chain in the same change set. Managed runtime also
  picked up: unique long-prompt temp filenames under concurrency
  (`pid`+`nanos` — directly relevant to Galley's multi-session use),
  tmwebdriver HTTP-origin guard + legacy DOM bridge removal, a more
  aggressive context-trim factor (`maxlen_multiplier` 0.85 → 0.75), and
  `project_mode_sop` indexed in the L1 templates. Patch-stack rebase had two
  real conflicts (`0001` temp-file line, `0003` dead `cdp_cfg` hunk) and
  repaired one pre-existing drift (`0015` regenerated from the shipped
  payload; see `managed-ga/patches/manifest.md`).
- Devlog: [GA upstream upgrade 5257dec -> 1d3c1a09](./devlog/2026-07-22-ga-upstream-upgrade-5257dec-to-1d3c1a09.md)

New in the `5257dec` -> `1d3c1a09` range:

- `memory/plan_sop.md` + insight templates: plan mode formally deprecated.
  The SOP text now forbids entering plan mode and routes to `ultraplan_sop`
  (explicit user opt-in only) / `project_mode_sop` / direct execution;
  `project_mode_sop` joined the L1 template index. The `ga.py` plan-mode
  machinery (`enter_plan_mode`, `in_plan_mode` stash, 📌 step injection,
  `frontends/plan_state.py`) is still present upstream but has lost its only
  trigger source for newly seeded state. Galley's plan-visibility chain
  (`plan_watch.py` → `plan_update` IPC → PlanContextBar) was removed with
  this upgrade; no Galley code couples to plan state anymore, so upstream
  deleting the machinery later requires no Galley action. Existing seeded
  user state keeps the old SOP (missing-only seed copy) — residual triggers
  are possible but rare, and now simply render as ordinary turns.
- `agentmain.py`: long-prompt temp filename is now
  `user_prompt_{pid}_{time_ns}.md` (concurrency-safe); the legacy CDP config
  seeding block is gone. `0001` combines the new naming with the managed
  state root; `0003` dropped its dead `cdp_cfg` hunk.
- `llmcore.py`: `maxlen_multiplier` factor 0.85 → 0.75 — context trimming
  kicks in earlier. Not a contract change (history shape untouched), but
  long-session behavior may be observably different; watch during dogfood.
- `TMWebDriver.py` + `assets/tmwd_cdp_bridge/`: local bottle server now
  rejects requests carrying an `Origin` header (blocks web-page CSRF against
  the localhost driver), and the legacy in-page DOM bridge
  (MutationObserver + `config.js`) is fully removed — CDP is the only path.
  `0006`/`0015` rebased over it (both deletions kept in `content.js`).
- `frontends/conductor.py` / `stapp.py` / `frontends/desktop*`: conductor now
  notifies on user chat messages; stapp/desktop UX tweaks. All inert on
  Galley's path (Galley does not bridge these frontends).

Carried forward from earlier ranges (unchanged this range, still describes
the current surface — `ga.py` items below were last touched in `1e89c3e` ->
`5257dec`):

- `agent_loop.py`: still zero diff — dispatch protocol, hooks, and the
  structured `{'turn': turn}` yield are byte-identical.
- `ga.py`: `GenericAgentHandler`'s blank-response check in `do_no_tool` stays
  the permissive form (`not content.strip() and not thinking.strip()`); the
  incomplete-response check catches `content.endswith('</summary>')` — as of
  `f06d550` only when the whole reply is under 100 chars, see the current
  range above. Internal to the handler's response handling, not the dispatch
  signature or Galley's approval gate. Init signature and import path
  unchanged.
- `llmcore.py`: `NativeClaudeSession.ask()` carries the three Anthropic beta
  headers (`thinking-token-count-2026-05-13`, `mid-conversation-system-2026-04-07`,
  `fallback-credit-2026-06-01`); method signature and history block shape
  unchanged, so `runner/ga_session.py::_VALIDATED_HISTORY_BACKENDS` still holds.
- `assets/sys_prompt.txt`: the four execution principles from `5257dec`
  (action-as-cognition, autonomous-closure, completion-in-reality,
  deliver-on-block) are unchanged.

- `ga.py`: upstream sets `stdin=subprocess.DEVNULL` in `code_run` (Galley's
  `0005` patch verbatim → removed). `file_write` / `file_patch` preserve the
  target file's existing newline style. Tool handlers use `_arg` type coercion
  and scale output limits via the additive `GenericAgent.get_ctx_multiplier()`.
- `llmcore.py`: `BaseSession` has `trim_keep_prefix` (default 0, off) and a
  `maxlen_multiplier` derived from `context_win`. `MixinSession` is a routed
  facade: `history` is facade-owned state (still plain get/set — GaSession
  semantics preserved; the class stays outside the validated restore set), but
  its `__setattr__` **raises** on node-specific attributes. Galley's managed
  model config never emits mixin configs, so `install_managed_prompt_profile`'s
  `extra_sys_prompt` write is unaffected; revisit if managed mode ever grows
  channel-group models.
- `plugins/project_mode.py` + `memory/project_mode_sop.md`: upstream replaced
  the pid-anchor files with the `_ga_project_mode_name` agent attribute — the
  seam its TUI introduced in June (PR #607) and Galley already sets in
  `runner/ga_session.py::set_project_mode` (`ga.py` gained
  `handler.enter_project_mode()` writing the same attribute).
  `_ga_project_mode_workspace_path` remains Galley-only. `0001`'s project-mode
  hunk shrank to the `GALLEY_GA_STATE_ROOT` temp redirect.
- `memory/`: `verify_sop.md` renamed to `deliverable_audit_sop.md` (plus
  `plan_sop.md` reference updates). The state seed regenerates from upstream,
  and `scripts/check-managed-ga-payload.mjs`'s critical-file list now names
  `deliverable_audit_sop.md`.
- `TMWebDriver.py`: prints wrapped in `safe_print` (survives stdout revoke);
  `0006` rebased over it cleanly.
- `mykey_template.py`: comment/doc updates only — no key renames; the managed
  model config generator is unaffected.
- `frontends/desktop/` and packaging CI: upstream community desktop app,
  vendored into the payload as inert upstream code; not on any Galley path.
- `pyproject.toml`: no dependency diff in this range; bundled Python
  dependencies did not need changes.

## Contract Surface

When auditing a GenericAgent upgrade, focus on these surfaces:

1. `BaseHandler.dispatch` signature and generator protocol
2. Whether `BaseHandler.dispatch` calls callbacks or `plugins.hooks`
3. Galley's `WorkbenchHandler.dispatch` wrapper around `super()`: turn-signal
   synthesis and `tool_num` forwarding only (the pre-dispatch approval gate
   was removed 2026-10-05; tools always run directly), except the managed
   main chat's own `tell_user` (item 22): that call gets a `StepOutcome`
   back without `super()` being called, so `StepOutcome(data, next_prompt)`
   is part of this surface. The main chat's browser guard (ticket 135),
   which answered a `web_*` call the same way, was removed 2026-11-03
   (main chat PRD ruling 186, ticket 139): the `web_` prefix is no longer
   a coupling
4. `BaseHandler.turn_end_callback`
5. `agent._turn_end_hooks`
6. `agentmain.GenericAgentHandler` import path
7. `llmclient.backend.history` read/write semantics
8. `agent.list_llms()` behavior
9. Retired 2026-10-23: `llmclient.last_tools` attribute. Galley no longer
   resets it; the title-menu item that did was removed
   ([devlog](./devlog/2026-10-23-remove-desktop-pet-and-reinject-tools.md)).
   The number stays so references to later items hold.
10. Retired 2026-10-23: `assets/tool_usable_history.json` path + block
    schema. Galley no longer reads this file (same devlog).
11. `backend.raw_ask` generator *return value* is `list[content_block]`
    with typed `thinking` / `text` blocks on every Native* session
    (`_parse_claude_sse` / `_parse_claude_json` / the OAI parsers), while
    the streamed chunks carry native reasoning untagged in unpatched
    upstream (`thinking_delta` is yielded raw; managed patch `0016` tags
    it). `GaSession.side_ask` reads the return value so the auto-title
    never contains reasoning (attach-mode bug seen 2026-09-18 with
    glm-5.3-flash: sidebar title "The user wants a short conversation
    title…").
12. `llmcore.NativeToolClient.chat` → `self.backend.ask(merged)` with
    `merged["content"]` a block list, and `NativeClaudeSession.ask(msg)`
    appending that same dict to `backend.history` (attach-mode image
    input: `GaSession.arm_image_delivery` wraps `backend.ask` for one
    call and appends image blocks in place; mirrors upstream
    `frontends/desktop_bridge.py::_patch_chat_for_images`, upstream
    `f0d5bc7`, 2026-08-23). Also re-check that upstream `run()` still
    ignores `task["images"]` — the day it consumes them, drop managed
    patch `0008` and this wrapper together (the wrapper already skips a
    message that carries an image block, so the transition is safe).
13. `llmclient.backend.reasoning_effort` as a runtime-settable attribute
    (per-session reasoning effort, 2026-09-22): `GaSession.set_reasoning_effort`
    assigns `agent.llmclient.backend.reasoning_effort = v`, which is
    the exact write upstream's slash command `/session.<k>=<v>` runs in
    `agentmain._handle_slash_cmd`, and `llmcore` reads the attribute at
    request time (`payload["reasoning_effort"]` / `reasoning.effort` on
    OpenAI, `output_config.effort` on Claude, `MixinSession.__setattr__`
    fan-out). The bridge memoizes the pre-override value per backend
    object and re-applies after every client rebuild point:
    `GenericAgent.__init__`, `next_llm`, `list_llms` (all via
    `load_llm_sessions`). Re-check on upgrade that (a) the slash command
    still sets the attribute the same way, (b) `_enum('reasoning_effort',
    …)` still accepts `none / minimal / low / medium / high / xhigh / max`,
    (c) no new rebuild point appeared outside those three. Since upstream
    `2ba5529` `run()` is a fourth (task start and end); see item 20 for
    how the bridge settles it.
14. `response.thinking` on the `response` object GA hands its turn-end hooks
    (2026-09-23): `runner/workbench_bridge.py::_on_turn_end` reads it
    read-only (both runtime modes, next to the existing `response.content`
    read) into `TurnEndEvent.responseThinking`. Re-check on upgrade that
    Native* `ask` still fills it from thinking blocks, falling back to a
    prompted `<think(ing)>` block it moves out of `content`, and that
    `ToolClient._parse_mixed_response` still sets it (in `legacy_llmcore.py`
    since `d66509b`, hung back on `llmcore`).
15. The display queue and ask_user payload the managed Discord,
    Telegram and Feishu frontends read (Discord: patches `0023` and `0026`;
    Telegram: patch `0024`; all 2026-09-30; Feishu: patch `0029`,
    2026-10-21; see their rows in the
    [patch ledger](../managed-ga/patches/manifest.md)), and Galley's WeChat
    conversation reads the same way (`runner/im_wechat.py`, 2026-10-10, no
    patch; item 19). A drift here still applies cleanly and compiles, and
    the dcapp / tgapp / fsapp / WeChat tests run on hand-written fake
    agents, so nothing but a real run catches it.
    Re-check on upgrade: (a) `agentmain.GenericAgent.run()` items: `next` /
    `done` carrying `turn` and `outputs` (`turn_resps[-2:]` on `next`,
    every step on `done`; `outputs` holds whole step texts either way), a
    step opening with the `LLM Running (Turn N)` marker, and the
    backend-error block appended to `done` only. The two frontends differ
    in `next`'s text alone: dcapp's channel agents run with `inc_out` off
    (cumulative text), tgapp's agent with `inc_out = True` (only the new
    text since the last item); both read steps from `outputs`, never from
    `next`, and so do fsapp and the WeChat conversation (upstream's
    `inc_out` default). (b) the ask_user exit reaching `_turn_end_hooks` as
    `exit_reason = {"result": "EXITED", "data": {"status": "INTERRUPT",
    "intent": "HUMAN_INTERVENTION", "data": {question, candidates}}}` with
    `tool_calls` alongside (`ga.py` `ask_user` / `turn_end_callback`,
    `agent_loop.py` EXITED branch); (c) `agent._current_queue` pointing at
    the running task's display queue when the hook fires, and staying on it
    while `agent.is_running` (tgapp, fsapp and the WeChat conversation also
    read the pair to tell a completion-reporter turn from their own task:
    `·· 排队中`, `/stop`); (d)
    `review_cmd` still intercepting `/review` through `_handle_slash_cmd`
    only when the query starts with it (dcapp sends `/review` raw), and
    `review_cmd.handle(agent, body, display_queue)` still returning the
    prompt or putting a `done` itself (tgapp calls it directly); (e)
    `continue_cmd.reset_conversation` still aborting through
    `agent.abort()`, which tgapp's, fsapp's and the WeChat conversation's
    `/continue n` wrap for one call to learn whether the running task was
    aborted. (f) the engine log a Discord
    channel is picked back up from after a restart or an eviction (`0026`):
    `agent.log_path` minted in `GenericAgent.__init__` as
    `temp/model_responses/model_responses_<logid>.txt` and pushed onto
    `llmclient.log_path` at every task start in `run()` (dcapp maps a
    channel to that basename); `llmcore._write_llm_log`'s
    `=== Prompt === <ts>` / `=== Response === <ts> model=…` framing and the
    native clients' bodies (Prompt: one JSON user message; Response: the
    repr'd content blocks), which `continue_cmd` parses back into
    `backend.history`; `continue_cmd.continue_inplace` / `continue_copy`
    (with `restore_wm`) / `begin_fresh_session` / `session_occupant` /
    `restore` / `list_sessions`, and the lock files under
    `model_responses/.locks/` (the private `_lock_path`, JSON `pid` /
    `agent_id`, fresh while the mtime is under `_STALE_AFTER` = 30 s),
    which dcapp takes over when they carry its `galley-discord:` agent_id
    and another pid. The dcapp tests run the real `continue_cmd` against
    hand-written native-format logs, so an upstream log-format change still
    passes them; only the restart check in Step 8 catches it. The
    completion reporter (`runner/im_reporter.py` `_deliver`) also reads
    `done` off `put_task`'s queue.
16. The single-agent IM channels' restart continuity (Feishu, Telegram,
    WeChat; 2026-09-30, `.scratch/im-restart-continuity/`): Galley-owned
    code in `runner/im_resume.py`, wired by
    `runner/managed_im_supervisor.py`, no managed patch. It rests on the
    same engine-log contract as 15 (f) (`agent.log_path` and its
    `model_responses_<logid>.txt` naming, `_write_llm_log`'s framing and
    the native bodies, `continue_cmd`'s `continue_inplace` / `continue_copy`
    with `restore_wm` / `begin_fresh_session` / `session_occupant` /
    `restore` / `list_sessions` / `reset_conversation` and the private
    `_lock_path`); the channel's state dir keeps the log's basename in
    `context_log.json`, and a fresh lock carrying the channel's
    `galley-<platform>` agent_id with another pid is taken over. Re-check
    on upgrade: (a) the module-level agent each frontend exposes:
    `tgapp.agent` and `wechatapp.agent` built at import (picked back up
    before the reporter, `tgapp.main()` and `wechatapp.agent.run` start),
    and fsapp's lazily built one behind the module global `get_agent`
    (picked back up inside the launcher's `_managed_get_agent` on the
    first call, before any caller gets it; `get_app` and the reporter's
    `FeishuChannel.agent()` both go through it); (b) `agent._turn_end_hooks`
    (key `galley_im_resume`) firing after the turn is on disk:
    `agent_loop.py` runs `client.chat` (llmcore writes the Prompt and
    Response to `client.log_path`) before `turn_end_callback`, whose last
    step calls the hooks (`ga.py`); the mapping is written from there; (c)
    the frontend module globals replaced at startup, which the frontends
    look up at call time: tgapp's `reset_conversation` and
    `handle_frontend_command` (imported from `continue_cmd`; the second is
    also what `_call_noting_abort` receives) and `0024`'s `_send_answer` /
    `_post_ask` (answer and question) and `_reply_markdown` / `_reply`
    (their sends; the notice goes on the first); fsapp's
    `_take_lead_notice` / `_restore_lead_notice` (`0029`: the answer or
    question card asks for the notice as it is posted and gives it back
    when nothing went out) and `_reset_conversation` /
    `_handle_continue_frontend` on the module that defines
    `AgentChatMixin` (the top-level `chatapp_common` since `0029`, looked
    up by fsapp's `/new` and `/continue N` and by
    `AgentChatMixin.handle_command`; dcapp binds the same names at import,
    so Discord is unaffected). WeChat
    replaces no upstream global: since 2026-10-10 its conversation is
    Galley's (`runner/im_wechat.py`, item 19), which calls
    `ChannelResume.take_notice` / `fresh` / `continue_session` itself. A
    renamed global is logged as `missing; not wrapped` and the channel runs
    without that piece, so nothing but the restart checks in Step 8 catch
    it; (d) upstream's IM `/new` (`reset_conversation`) and `/continue N`
    (`handle_frontend_command`) still not retargeting `agent.log_path`:
    Galley moves the log after them (`begin_fresh_session` /
    `continue_copy`, as `0026` does); drop those two wrappers once
    upstream retargets.
17. How a run ends when nothing reports an exit (2026-10-01, galley#29;
    both runtime modes, no managed patch). `agent_runner_loop` leaves
    `while turn < handler.max_turns` with an empty `exit_reason`, so the
    in-loop `turn_end_callback` is the last one: the post-loop callback
    is guarded by `if exit_reason:` (right after the loop in `agent_loop.py`) and the
    `MAX_TURNS_EXCEEDED` the generator returns is dropped by
    `agentmain.run()`'s `for chunk in gen:`. Galley relies on two things:
    (a) `runner/workbench_bridge.py::_on_turn_end` reads
    `ctx["self"].max_turns` read-only (the handler attribute
    `agent_runner_loop` sets; until upstream `5205f40` removed plan mode,
    `enter_plan_mode` changed it mid-run) and
    treats an exit-less turn with `turn >= max_turns` as the last
    iteration, synthesizing `MAX_TURNS_EXCEEDED`; (b) `run()` puts exactly
    one non-`system` `done` per task, after the loop has ended (normal
    return, cap, `_stop` / `stop_sig` break, or the exception branch that
    appends the backend error fence), which the drain uses as the
    `DONE_WITHOUT_EXIT` safety net, guarded by a per-run generation.
    Re-check on upgrade: (a) the loop still sets and re-reads
    `handler.max_turns` and still skips the post-loop callback on the
    cap. If upstream starts calling `turn_end_callback` after the loop
    for the cap, the bridge sees a second `turn_end` for the same step
    and (a) must be dropped in the same upgrade; (b) `done` is still
    task-terminal and slash commands still mark theirs
    `source: 'system'`; (c) the exception branch still appends
    `` ```\n{format_error(e)}\n``` `` to `done`, which the safety net
    lifts into its runtime error.
18. `llmcore.auto_make_url` (2026-10-01, galley#32; managed patch `0027`).
    Core's connection / model-list probe (`core/src/managed_model_probe.rs`,
    `has_version_segment`) builds endpoints by the same rule the engine uses,
    so "test connection passes" means the engine will hit the same URL.
    `0027` widens the engine's version-segment regex to
    `/v\d+[a-z0-9]*(/|$)` (Gemini's `/v1beta/openai/`); the Rust side matches.
    `runner/tests/test_managed_ga_url.py` parses the Rust case table and runs
    it against the payload's `auto_make_url`, so the two sides cannot drift
    silently. Re-check on upgrade: whether upstream changed `auto_make_url`
    (if it fixed version qualifiers, drop `0027` and keep the shared test
    green); known gap outside this item: Core strips a trailing `/models` /
    `/responses` / `/messages` before joining, the engine does not.
19. Galley's WeChat conversation over upstream's transport (2026-10-10,
    `.scratch/wechat-ux/`, [devlog](./devlog/2026-10-10-wechat-conversation-ux.md);
    managed runtime only, no managed patch). `runner/im_wechat.py`
    replaces `wechatapp.on_message` / `_handle` and keeps the rest of the
    module: `_run_wechat` hands `WechatConversation.on_message` to
    `WxBotClient.run_loop`, whose callback is still `(bot, msg)` on the
    polling thread. Upstream changes `wechatapp.py` more than any other IM
    frontend, which is why this is not a patch; the price is that upstream
    fixes to its conversation no longer reach Galley. Re-check on upgrade:
    (a) `WxBotClient`'s `send_text(to, text, context_token=)` minting a new
    `client_id` per call (iLink drops a second message reusing one,
    2026-10-10 device probe), `get_typing_ticket(uid, ctx)`,
    `send_typing(uid, ticket, cancel=)`, `send_image` / `send_video` /
    `send_file(uid, path, context_token=)`, all returning iLink's JSON
    body (HTTP 200 with a non-zero `ret` or an `errcode` is a refusal);
    (b) `_dl_media(items)` returning local paths, `_TEMP_DIR`,
    `ITEM_TEXT`, and the message shape (`item_list`, `text_item.text`,
    `voice_item.text` as iLink's own transcription); (c) upstream's
    `on_message` gaining behavior Galley should mirror (a new item type, a
    new command) — read its diff even though it no longer runs; (d) the
    display-queue and ask_user contract of item 15. Importing
    `galley_im_display` pulls in `chatapp_common`, which installs
    `/continue` / `/btw` / `/review` on the GA class in the WeChat process,
    as on the other channels.
20. Model config loading and client rebuilds (2026-10-18, upstream
    `a5979ea` / `2ba5529`; no managed patch). Managed:
    `runner/managed_runtime.py::install_managed_mykey_loader` replaces
    `llmcore.mykeys_store._load` with one returning `(config, None, None)`
    and resets the store. It relies on `MyKeys.reload` skipping the load
    when the stat of `self.path` (`None` when there is no path) equals
    `self.mtime`, so a load that reports no file is never repeated in the
    process, and on `agentmain.load_llm_sessions` reading
    `mykeys_store.snapshot()` rather than a module-level function (the old
    seam, `llmcore._load_mykeys`, stopped being on that path in
    `a5979ea`). Both modes: GA rebuilds every client in
    `load_llm_sessions` (`__init__`, `next_llm`, `list_llms`, and `run()`'s
    task start and end), only when the store's `updated_at` moved past the
    agent's `_mykeys_updated_at`. The bridge settles the task-start
    rebuild through `list_llms()` and re-applies the reasoning effort
    right before each `put_task` (`_settle_llm_clients`), so the override
    and the attach-mode image wrapper are on the backend the run uses.
    `next_llm` returns without switching while `is_running`, so
    `_handle_set_llm` checks `agent.llm_no` afterwards. Re-check on
    upgrade: (a) `mykeys_store` is still what `load_llm_sessions` reads,
    and `_load` is still its only source hook, returning
    `(data, path, mtime)`; (b) no `load_llm_sessions` call appeared
    between `put_task` and the first LLM request other than `run()`'s
    task start; (c) `next_llm`'s `is_running` guard and `llm_no`
    semantics.
21. `agent.intervene` and the turn-end hook locals `injprompt` /
    `exit_reason` (2026-11-03, main chat ticket 136; managed main chat
    only, no managed patch). Galley writes the user's mid-run words to
    `agent.intervene` (`GaSession.set_intervene`, from
    `runner/interject.py`); `GenericAgentHandler.turn_end_callback` reads
    it (`self.parent.intervene or consume_file(task_dir, '_intervene')`),
    appends `[MASTER] …` to the next step's prompt, sets it to `None`, then
    calls `_turn_end_hooks` with its locals, where `injprompt` is what it
    took (`GaSession.injected_intervene`). The loop's last call
    (`agent_loop.py`: after the loop, `turn_end_callback(..., '',
    exit_reason)`) reads it too and its prompt is discarded: Galley counts
    a read as delivered only when the run goes on (no `exit_reason`, and
    below `handler.max_turns`, item 17). Upstream's own TUI judges it the
    same way (`frontends/tuiapp_v2.py` `_install_intervene_replay_hook`).
    Assumes `_done_hooks` stays empty (nothing in GA or Galley adds one):
    a done hook would make an in-loop call with `exit_reason` set whose
    prompt is used. Re-check on upgrade: (a) the read-append-clear order
    and the hook call after it; (b) the local is still named `injprompt`;
    (c) the post-loop call still reads `intervene`; (d) `_done_hooks`
    still unused.
22. `agentmain.TOOLS_SCHEMA` and tool dispatch for a tool GA does not have
    (2026-11-03, main chat ticket 137; managed main chat only, no managed
    patch). The main chat's runner offers `tell_user` by appending its entry
    to `agentmain.TOOLS_SCHEMA` before every `put_task`
    (`GaSession.offer_tool`, from `runner/workbench_bridge.py`
    `_offer_tell_user`), and `WorkbenchHandler.dispatch` answers the call
    without calling GA's dispatch (`runner/handlers.py`; GA has no
    `do_tell_user`). It relies on `GenericAgent.run()` reading the module
    global `TOOLS_SCHEMA` when each task starts (`agent_runner_loop(...,
    TOOLS_SCHEMA, ...)`), on `load_tool_schema()` rebinding that global
    (GA calls it in `next_llm`; hence the offer before every run, not
    once), on the entries being OpenAI function entries whose `function.name`
    is the dispatched tool name, and on `NativeToolClient.chat` sending the
    list it is handed on every request. GA's `tool_before` / `tool_after`
    plugin hooks do not fire for it. Re-check on upgrade: (a) `run()` still
    hands the loop the module global, read at task start; (b) the schema
    format; (c) no upstream tool named `tell_user` (it would be shadowed in
    the main chat); (d) the handler subclass still sees every dispatch
    first. **Run first on an upgrade**: `runner/tests/test_tell_user.py`'s
    `test_tell_user_survives_gas_tool_list_reload` (the payload's own
    `run()` / `agent_runner_loop` / `NativeToolClient` in a child process:
    every request of two main chat runs, the second after GA's `next_llm`
    reloaded the list, carries `tell_user`) and
    `test_tell_user_never_reaches_a_request_elsewhere` (a workbench
    session's and attach mode's requests do not). JC chose on 2026-11-03 to
    keep the tool out of the patch stack on this condition.
23. The reply GA hands `dispatch`, and when (2026-11-03, main chat ticket
    142; managed main chat only, no managed patch). `agent_runner_loop`
    takes the model's whole reply, then calls `handler.dispatch(tool_name,
    args, response, index=ii, tool_num=...)` once per tool call in order;
    Galley reads `response.content` and each `response.tool_calls[].function.name`
    on the `index == 0` call (`WorkbenchHandler.dispatch` →
    `Bridge._tell_step_text`, `runner/step_text.py`) and sends the reply's
    words before that call reaches GA's tool. Read-only; dispatch and
    results unchanged. Re-check on upgrade: (a) dispatch still runs after
    the whole reply is in and before any of its tools, with `index` 0 for
    the first call; (b) `response.content` still holds the reply's text with
    its `<summary>` and `response.tool_calls` the calls with
    `function.name`; (c) a reply without tool calls still dispatches only
    `no_tool`. **Run first on an upgrade**: `runner/tests/test_step_text.py`'s
    `test_the_engine_sends_the_words_before_the_first_tool_runs` (the
    payload's own `run()` / `agent_runner_loop` in a child process: the words
    are out when GA's `file_read` starts, the answer is not sent, a woken run
    sends nothing).
24. A long task saved to a file, and the `agent_before` plugin hook
    (2026-11-04, main chat ticket 147; managed main chat only, no managed
    patch). Upstream `GenericAgent.run()` saves a task over 2,000 characters
    to `temp/user_prompt_<pid>_<ns>.md`, starts the loop on "Long user
    prompt saved to <path>. Read and execute." and appends `[USER]:
    smart_format(<that line>, 200)` to the history the handler holds. For a
    run Core woke the main chat for (`user_message` with `wake`), the bridge
    arms the note (`GaSession.arm_inline_prompt`); a callback Galley
    registers once on `plugins.hooks` `agent_before` (the hook upstream's
    `plugins/project_mode.py` uses to add to a round's user message) puts
    the note back in place of that line in the loop's user message and
    turns the history line into `[USER]: smart_format(<note>, 200)`; it
    leaves anything a plugin appended after the line, and does nothing
    unless the line matches, the message is a string, and this run's agent
    was armed (it disarms it). The user's own long messages keep upstream's
    file. Re-check on upgrade: (a) the line's wording and the 2,000
    threshold; (b) `agent_runner_loop` still triggers `agent_before` with
    its locals (`messages`, `user_input`, `handler`) before its first model
    call, through the `plugins.hooks` module `agentmain` loads; (c) `run()`
    still appends the `[USER]:` line to the list the handler gets as
    `history_info`. **Run first on an upgrade**:
    `runner/tests/test_inline_prompt.py`'s
    `test_the_engine_hands_a_woken_main_chat_its_note_in_full` (the
    payload's own `run()` / `agent_runner_loop` / `plugins.hooks` in a child
    process). If it fails, the note goes upstream's way again (the merge
    round reads the file first), nothing breaks.
25. What "Test model" sends (2026-11-17, devlog
    `2026-11-17-official-apis-no-impersonation.md`;
    managed runtime, both protocols; managed patches `0032`, `0033` and
    `0007`). Headers alone can decide whether a request succeeds: on
    2026-11-17 the official Anthropic API refused a subscription's API credit
    to a request that said it was Claude Code, and the official OpenAI API
    refused an organization enrolled in a ChatGPT subscription's API credit
    to a request that said it was Codex. So Core's "Test model" and model-list
    probe (`core/src/managed_model_probe.rs`), which cannot run the engine,
    sends the headers the engine sends for the same provider and model, from
    one block of `ENGINE_*` constants. Anthropic protocol:
    `NativeClaudeSession.native_ua`; `raw_ask`'s `beta_parts` in order and
    its `[1m]` handling (the suffix stripped from the model id,
    `context-1m-2025-08-07` inserted at index 1); the fixed headers
    (`anthropic-version`, `anthropic-dangerous-direct-browser-access`,
    `Accept`); and where the request says it is Claude Code (every host but
    `api.anthropic.com`, `0032`) `x-app`, the `X-Stainless-*` set, a fresh
    `X-Claude-Code-Session-Id` and the body's `metadata.user_id` in the
    engine's format. Toward the official host both sides send Galley's own
    user agent (the engine's `_chatgpt_plan_user_agent()` from `0007`,
    Core's `chatgpt_siwc::galley_user_agent()`). OpenAI protocol:
    `NativeOAISession.native_ua` and `_openai_stream`'s `originator`. Since
    `9c63ffa` (upstream `c756c46`) `native_ua` is a template filled per
    machine, `codex_exec/0.172.0 ({_CODEX_UA_OS}) …`; Core keeps the template
    (`ENGINE_OPENAI_USER_AGENT`, `{os}` in place of the f-string field) and
    fills it the way the bundled Python 3.11 does (`engine_codex_ua_os`:
    `uname`'s sysname, version and machine on macOS and Linux; on Windows
    `RtlGetVersion`'s `major.minor.build`, which is what `ver` gives
    `platform.version()`, and `PROCESSOR_ARCHITEW6432` /
    `PROCESSOR_ARCHITECTURE` for the machine; the architecture normalized as
    upstream: `amd64` / `x86_64` in any case → `x86_64`, else lowercased).
    A Responses request also carries the five headers
    `_codex_client_metadata` adds (`x-codex-beta-features` fixed;
    `session-id` and `thread-id` the cache key, `x-codex-window-id` the key
    with `:0`, `x-client-request-id` a fresh UUID; Core draws a fresh key
    per probe, `apply_codex_responses_headers`) and `"store": false`
    (`ENGINE_RESPONSES_STORE`). Toward `api.openai.com` for a provider other
    than the ChatGPT one (`0033`) both sides send Galley's own user agent and
    none of `originator`, the five headers or `client_metadata` (the probe's
    never had it). The host test is the Anthropic rule's, shared
    in Core (`is_official_host`); the ChatGPT provider (the engine's
    `codex_backend`, Core's `chatgpt_siwc`) is left out by name. The
    engine sends each class's `native_ua` because Galley never sets
    `user_agent` and `NativeClaudeSession.__init__` swaps `default_ua` for
    it; `default_ua` itself never goes out.
    `runner/tests/test_managed_ga_probe_parity.py` reads the Rust constants
    with regular expressions and the payload's `llmcore.py` with `ast`
    (without importing it) and compares them item by item. Re-check on
    upgrade: run that test. When it fails, its message names the Rust
    constant to update, and updating it is the whole fix; a header upstream
    adds fails it too, and is then mirrored in `apply_probe_headers` (a
    Responses fingerprint header in `apply_codex_responses_headers`). Since
    `9c63ffa` it also compares `_CODEX_UA_OS`'s expression with the formula
    Core implements, the headers `_codex_client_metadata` writes (by value
    kind: literal, cache key, key with `:0`, fresh UUID), its two early
    returns (the ChatGPT sign-in, `0033`'s host test) and the Responses
    `store`; the Rust tests check that the user agent's OS part is what
    `uname` (or `RtlGetVersion`) says on the machine running them. The
    OpenAI protocol's API follows the engine too: when a model's effective
    `api_mode` is `responses` (the engine's `_openai_stream` then posts to
    `auto_make_url(api_base, "responses")`), "Test model" posts a minimal
    Responses body to the `responses` endpoint: `input` as
    `_to_responses_input` writes one user message, the tool as
    `_prepare_oai_tools(tools, "responses")` writes it, `stream: false`,
    `max_output_tokens: 16`; any other value keeps Chat Completions. Rust unit
    tests hold that shape, not the parity test: on upgrade, check that the
    engine still picks the endpoint by `api_mode` and that those two
    functions still write those shapes. Not covered, on purpose: OpenAI's
    `Accept: text/event-stream` (the engine streams, the probe does not);
    the rest of the request body (system prompt, thinking and effort,
    `cache_control`, passthrough's Claude Code system prompt; a Responses
    body leaves out `reasoning`, `instructions`, `prompt_cache_key`,
    `client_metadata` and `include`; `client_metadata` only repeats the
    header ids plus a turn-metadata JSON, and was left out before
    `9c63ffa` too); `show_thinking`'s shorter beta list (Galley never sets
    the key); the URL rule (item 18) and the choice
    of auth header; a `user_agent` in a model's config (Settings cannot set
    one). The ChatGPT provider has its own probe (`core/src/chatgpt_siwc/`).
26. What the engine sends back of a conversation toward the official
    Anthropic API (2026-11-17, `.scratch/opus-5-5-thinking-history-check/`;
    managed runtime, Anthropic protocol; managed patch `0034`). The official
    API ties each thinking block's signature to the conversation before it
    and answers 400 ("bound to a different conversation") once an earlier
    message changed. Toward `api.anthropic.com` (`0032`'s `cc_identity`
    host rule) `0034` sends a `thinking` / `redacted_thinking` block back
    only while the request before it is what it was when the block was
    produced. Two methods on `NativeClaudeSession` do it.
    `_galley_valid_thinking`, called in `raw_ask` right after `0032`'s
    `cc_identity` lines (so after `_fix_messages`,
    `_drop_unsigned_thinking` and `_ensure_thinking_blocks`, and before
    `beta_parts` and the `cache_control` marks), walks `messages` with a
    running sha256 seeded with `self.system`, `self.claude_compat` and
    `self.tools`, keeps a block only when its signature (`data` for a
    redacted one) maps to the running digest in
    `_galley_thinking_prefix`, puts a `...` text block in a message left
    empty, and leaves the running state in `_galley_thinking_h`. It rebinds
    `content` on the copies `ask` and `_fix_messages` made, never on
    `self.history`. `_galley_note_thinking`, called in `ask` right after the
    `_ensure_text_block` line, continues that state over the reply and
    records each of its thinking blocks against the digest before it; a
    one-block reply whose text says "bound to a different conversation"
    clears the record instead. Re-check by hand on upgrade: (a) whether
    `compress_history_tags` / `trim_messages_history` still rewrite history
    in place (if upstream makes Anthropic-protocol history append-only, or
    handles this check itself, `0034` can go; see its removal condition in
    the patch ledger); (b) whether `frontends/continue_cmd.py`'s
    `_parse_native_history` still loads the logged thinking blocks back
    into history; (c) whether the way `raw_ask` builds `messages` (after
    `_fix_messages`, `_drop_unsigned_thinking` and `_ensure_thinking_blocks`,
    before `cache_control` is added) or the lines in `ask` that put the
    reply into history changed: `0034`'s two insertion points have to
    follow them, and so do the hash inputs (`self.system`,
    `self.claude_compat`, `self.tools`) if upstream sends the system prompt
    or the tools from anything else. `runner/tests/test_managed_ga_llmcore.py`
    (the `0034` group) checks the request on the official host and
    elsewhere, and that `session.history` keeps the blocks.
27. What project mode tells the model about a project's folder
    (2026-11-23, galley#34, `.scratch/project-folder-path/`; managed
    runtime; managed patch `0036`). `frontends/workspace_cmd.py`'s
    `prepare` links `temp/projects/<name>-<hash>` in the state root to the
    folder the user chose, and `plugins/project_mode.py`'s
    `_build_injection` names that link in every round's user message.
    `0036` makes `inject_project_context` read
    `_ga_project_mode_workspace_path` from `handler.parent` (set by
    `runner/ga_session.py::set_project_mode`; upstream's TUIs set the same
    attribute) and, when `os.path.samefile(_project_dir(name), <value>)`
    holds, name the real folder instead and say the link is not a copy.
    Re-check by hand on upgrade: (a) whether the attribute still has that
    name and `prepare` still links at `_project_dir(name)` (a rename makes
    the injection fall back to upstream's text without an error); (b)
    whether upstream rewrote `_build_injection`'s rule or memory-path lines
    (redo `0036`'s hunks on the new text); (c) whether upstream's injection
    now names the bound folder itself (then `0036` can go; see its removal
    condition in the patch ledger).
    `runner/tests/test_managed_ga_project_mode.py` pins both texts in full.
28. How a reply with no tool call ends (2026-12-07, GA baseline
    `9c63ffa`; managed runtime; managed patch `0037`). Upstream `5d17ade`
    makes `GenericAgentHandler.do_no_tool` retry a final reply whose last 50
    characters contain `DSML` or that ends in `>`, and Galley asks the model
    to end a final reply in its own tags, which Core then reads:
    `<no-reply/>` (`core/src/turn_persistence/derive.rs`), a `<subtask>`
    block (`core/src/subtask.rs`) and a `<next-suggestion>` block
    (`WORKBENCH_SUGGESTION_PROMPT`, `core/src/managed_prompt.rs`). `0037` exempts a reply ending in one of
    them from that one retry (`_GALLEY_REPLY_END_TAG` in `ga.py`). Re-check
    on upgrade: (a) the retry's condition and where it sits in `do_no_tool`
    (redo `0037`'s check line on the new text); (b) any tag Galley newly
    asks a reply to end with joins the pattern; (c) whether upstream exempts such tags itself or drops the
    retry (then `0037` can go; see its removal condition in the patch
    ledger). `runner/tests/test_managed_ga_no_tool_retry.py` drives the
    payload's `do_no_tool` with each tag, other endings and `DSML`.

Galley may read GenericAgent public APIs and stable in-memory objects. Galley
must not write GenericAgent source, memory, venv, PATH, or runtime state.

### Where each coupling lives in Galley (audit entry points)

Since 2026-07-11 the agent-object couplings have a single code home —
start the audit there instead of grepping the bridge:

- **[`runner/ga_session.py`](../runner/ga_session.py)** — items 5, 6, 7,
  11, 12, 21, 22, 24: every internal/underscore/backend touch (`_turn_end_hooks`,
  `backend.history` set + context estimation, the `GenericAgentHandler`
  module rebinding, the one-shot `backend.ask` image wrapper, the main
  chat's `intervene` write and `injprompt` read, the main chat's
  `TOOLS_SCHEMA` entry, the main chat's `agent_before` hook for a wake
  note). Read the
  file top to bottom against the new baseline.
- **[`runner/tell_user.py`](../runner/tell_user.py)** and
  **`runner/handlers.py::WorkbenchHandler.dispatch`** — item 22: the main
  chat's own tool and the call GA never sees.
- **[`runner/step_text.py`](../runner/step_text.py)** and the `index == 0`
  hand-over in **`runner/handlers.py::WorkbenchHandler.dispatch`** — item
  23: what a step's reply sends before its tools run.
- **[`runner/interject.py`](../runner/interject.py)** and
  **`runner/workbench_bridge.py::_on_turn_end`** — item 21: what counts
  as delivered.
- **[`runner/handlers.py`](../runner/handlers.py)** — items 1–4: the
  `WorkbenchHandler` subclass and its dispatch assumptions (turn-signal
  synthesis, `tool_num` detection, the managed main chat's `tell_user`).
- **`runner/workbench_bridge.py::_on_turn_end`** — items 14 and 17: the
  `response.thinking` read and the `handler.max_turns` read.
- **`runner/workbench_bridge.py::_close_run_without_exit`** — item 17:
  the `done`-is-task-terminal safety net and its backend-error lift.
- **`runner/managed_runtime.py::install_managed_mykey_loader`** — item
  20: the `llmcore.mykeys_store._load` replacement (managed only).
- **`runner/workbench_bridge.py::_settle_llm_clients`** and
  **`_handle_set_llm`** — item 20: the pre-`put_task` settle and the
  post-`next_llm` `llm_no` check (both modes).
- **`runner/managed_runtime.py::install_managed_prompt_profile`** — the
  one backend write outside GaSession (`extra_sys_prompt`); shared with
  the Bridge-less `managed_im_supervisor` path.
- **`managed-ga/code/frontends/dcapp.py`** (patches `0023`, `0026`) —
  item 15: `_DiscordRun.observe` (item shape), `_extract_ask_user_event`
  and `_install_ask_hook` (ask payload, `_current_queue`), and the
  `/review` branch of `handle_command`; for (f), `_resume_channel`
  (`continue_cmd`'s loader and locks), `_record_channel_log` (the
  `agent.log_path` file), and the `/new` and `/continue` branches of
  `handle_command` (`begin_fresh_session`; `list_sessions` / `restore` /
  `continue_copy`).
- **`managed-ga/code/frontends/tgapp.py`** (patch `0024`) — item 15:
  `_TgRun.observe` (item shape), `_register_ask_user_hook` and
  `_take_ask_event` (ask payload, `_current_queue`), `_is_waiting` and
  `_running_run` (`_current_queue` / `is_running`), `_handle_review_command`,
  and `_call_noting_abort` (the `/continue n` abort probe). The shared
  helpers it calls live in `frontends/galley_im_display.py` (same patch):
  `extract_ask_user_event` (ask payload, sibling-candidate merge),
  `final_step_text` (the `done` / `outputs` relation), and
  `strip_transcript` / `step_summary` (the Turn marker and the 🛠️ echo
  format of `agent_loop.py`).
- **`managed-ga/code/frontends/fsapp.py`** (patch `0029`) — item 15:
  `_FsRun.observe` (item shape), `_install_ask_hook` and `_take_ask_event`
  (ask payload, `_current_queue`), `_running_run` (`_current_queue` /
  `is_running`) and `_continue_command` (the `/continue N` abort probe);
  item 16: `_take_lead_notice` / `_restore_lead_notice`. It calls the same
  `galley_im_display` helpers as tgapp. The completion reporter's
  `FeishuChannel` (`runner/im_reporter.py`) renders through its
  `answer_text` and sends through `report_cards` / `deliver_card` /
  `deliver_text`.
- **[`runner/im_resume.py`](../runner/im_resume.py)** — item 16:
  `ChannelResume.resume` / `record` / `fresh` / `continue_session`
  (`continue_cmd`'s loader and locks, `agent.log_path`,
  `_turn_end_hooks`; one to one with `0026`'s `_resume_channel` /
  `_record_channel_log` / `/new` branch / `_continue_session`), and the
  per-frontend seams: `install_feishu`, `install_telegram` (WeChat's
  conversation calls `ChannelResume` directly). The call sites (the
  module-level agents, fsapp's `get_agent` wrapper) are in `_run_feishu` /
  `_run_telegram` / `_run_wechat` of `runner/managed_im_supervisor.py`.
- **[`runner/im_wechat.py`](../runner/im_wechat.py)** — items 15 and 19:
  `WechatConversation` (`_Run.observe` for the item shape,
  `_on_turn_end` / `_take_ask_event` for the ask payload and
  `_current_queue`, `_running_run` and `_stopping_on_abort`), the
  transport calls listed in its module docstring, and `_check_sent`
  (iLink's `ret` / `errcode`). The completion reporter's `WechatChannel`
  (`runner/im_reporter.py`) renders through its `answer_text`.

- **`core/src/turn_persistence/derive.rs`, `core/src/subtask.rs`,
  `core/src/managed_prompt.rs`** — item 28: the tags Core reads from a
  final reply and the prompts that ask for them at its end; a new one
  joins `0037`'s pattern.

GA *public* API usage (items 8, plus `next_llm` / `verbose` / `inc_out`
/ `put_task`) is deliberately not wrapped — verify against upstream
changelog, not a Galley file.

## Upgrade Triggers

Upgrade is event-driven, not calendar-driven.

- Before a Galley minor or patch release, normally audit and bump the baseline.
- If users report that a new GenericAgent behavior does not work in Galley,
  audit immediately.
- If upstream ships a critical stability or security fix, audit immediately.
- If upstream rewrites published history so the recorded baseline SHA is no
  longer reachable on `main` (observed 2026-07-23), re-anchor promptly while
  a clone with the pre-rewrite objects still exists: prove code identity via
  tree hashes, then bump to a commit on the new history.
- Do not upgrade just because time has passed.

## Upgrade Procedure

1. Lock the official upstream target SHA. Do not use floating `upstream/main`
   after this point:

```bash
git ls-remote https://github.com/lsdefine/GenericAgent.git refs/heads/main
```

2. Prepare a fresh clone of upstream at the target SHA. Do not use, or write
   into, a GenericAgent checkout someone works in (AGENTS.md Rule 1):

```bash
git clone https://github.com/lsdefine/GenericAgent.git /tmp/galley-ga-upgrade
git -C /tmp/galley-ga-upgrade checkout <target_sha>
git -C /tmp/galley-ga-upgrade status --short
```

   `build-managed-ga.sh` takes this clone as a required argument and reads
   the commit named in `managed-ga/manifest.json` with `git archive`, never
   the working tree. The compatibility matrix (step 6) runs against the
   working tree (`GA_PATH`), so keep it checked out at the target SHA.

3. Triage the delta shape BEFORE reading any diff. Raw commit counts
   mislead (the 2026-07-15 range was "362 commits" of which ~350 were an
   upstream frontend merge Galley never touches):

```bash
git -C /tmp/galley-ga-upgrade diff <current_baseline>..<target_sha> --stat
```

   Classify the touched files into: engine core / `frontends/` /
   `memory/`+`assets/` / packaging-CI. Then build the must-read set as
   the **union** of:

   - the fixed contract files: `agent_loop.py`, `ga.py`, `agentmain.py`,
     `llmcore.py`, `pyproject.toml`;
   - every file the managed patch stack touches
     (`grep '^diff --git' managed-ga/patches/*.patch`). A hard-coded
     file list rots — in the 2026-07-15 range the files that mattered
     most (`TMWebDriver.py`, `plugins/project_mode.py`, `memory/`
     renames) were all outside the old fixed five.

```bash
git -C /tmp/galley-ga-upgrade log <current_baseline>..<target_sha> --oneline
git -C /tmp/galley-ga-upgrade diff <current_baseline>..<target_sha> -- <must-read set>
```

   For each patch in the stack, read upstream's changes to that patch's
   target files specifically. This predicts, before any replay: patches
   upstream absorbed (delete them — the `code_run` stdin case), patches
   whose mechanism upstream replaced (rework them — the project-mode
   anchor case), and patches that will drift positionally (rebase them).

4. If an interface changed, prefer runtime feature detection over hard-binding
   to a single GenericAgent version. `inspect.signature` is the preferred
   pattern for Python callback signature drift.

5. Rebase the managed runtime only after the external audit is understood:

```bash
cd ~/Documents/genericagent-webui
# managed-ga/manifest.json still names the OLD baseline here. When the audit
# predicts more than trivial line drift, rebase the patch stack now (the
# script reads the old baseline from the manifest; see below):
./scripts/rebase-managed-ga-patches.sh <target_sha> /tmp/galley-ga-upgrade
# then update all four managed-ga/manifest.json upstream fields (step 9)
./scripts/build-managed-ga.sh /tmp/galley-ga-upgrade
node scripts/check-managed-ga-payload.mjs
```

Then inspect the managed patch stack semantically, not just mechanically:

- Did every patch apply?
- Did every patch land where it was supposed to? Zero-context hunks are
  purely positional and mis-drop **silently** on shifted files.
  `build-managed-ga.sh` runs a full `py_compile` sweep after replay as a
  hard gate (added after the 2026-07-15 upgrade caught two such
  mis-drops only via compilation) — do not bypass it.
- When the audit predicts more than trivial line drift, do not hand-fix
  hunks — regenerate the stack with the commit-chain rebase script
  (replay current stack as commits, byte-verify against the checked-in
  payload, rebase onto the new baseline, re-export as `-U0` patches;
  real conflicts stop for manual resolution). It must run while the
  manifest still names the old baseline, so if the build above shows
  drift, put the manifest back on the old baseline first:

```bash
./scripts/rebase-managed-ga-patches.sh <target_sha> /tmp/galley-ga-upgrade
```
- Did upstream add new writes to `memory/`, `sop/`, `skills/`, `temp/`, or
  `model_responses/` that bypass `GALLEY_GA_STATE_ROOT`?
- Did upstream add an official state-root/profile option that should replace a
  Galley patch?
- Did upstream rename a key that Galley's managed model config emits?
- Does the excluded-media list still match upstream? The build removes each
  path in `scripts/managed-ga-excluded-paths.txt` before replay and stops
  when the new baseline no longer has one (upstream deleted or moved it):
  drop or rename that entry, here and in the
  [payload definition](./managed-ga-runtime/code-state-and-patches.md#payload-definition).
  When the delta adds large media under `assets/` that only upstream's
  README uses, decide whether to list it too; a new entry is a decision
  recorded with its reason, like a patch.

6. Run the compatibility matrix:

```bash
GA_PATH=/tmp/galley-ga-upgrade \
  .venv/bin/python -m pytest runner/tests/ -m 'not e2e'

# Optional when spending model quota is acceptable:
GA_PATH=/tmp/galley-ga-upgrade \
  BRIDGE_PYTHON=<python-with-ga-deps> \
  .venv/bin/python -m pytest runner/tests/ -m e2e
```

7. Audit bundled Python dependencies and run the bundled runtime smoke:

```bash
./scripts/bundle-python.sh mac-x64
./scripts/check-bundled-python-managed-ga.sh
```

If `[project.dependencies]` changed, update `scripts/bundle-python.sh` before
running the bundle script. `bundle-python.sh` already invokes the bundled
managed-GA smoke; run `check-bundled-python-managed-ga.sh` again when checking an
already-generated bundle without rebuilding it. The smoke must verify
`managed-ga/code`, not `~/Documents/GenericAgent`.

8. Start Galley dev mode and run a real multi-step task in both runtime modes
   when possible:

- External GA: streaming, thinking state, tool dispatch, LLM display.
- Managed GA: model config injection, streaming, tools, state under app data,
  restart / restore behavior.
- Managed Discord channel (item 15; quit any installed Galley first, or both
  bots answer on the same token): a multi-step request (status message
  edits in place, then only the answer remains, with nothing under it), an
  ask_user question
  answered by a button, and `/stop` during a long run (the status message
  freezes into `⏹ 已停止 · …`, and no other
  message follows). Then restart Channels (「重启 Channels」) and talk in
  the already-active channel without `@`: it answers with no activation
  notice and picks up what was said before the restart (item 15 (f)).
- Managed Telegram channel (item 15; same caveat about an installed
  Galley): a multi-step request in the private chat (the silent status
  message edits in place, then only the answer remains, with no button
  under it), an ask_user question answered by a button, and `/stop` during
  a long step
  (the status message freezes into `⏹ 已停止 · …`, and no other
  message follows). Then restart Channels (「重启 Channels」) and ask about
  what was said before: the answer picks it up (item 16).
- Managed Feishu channel (items 15, 16; same caveat about an installed
  Galley): a multi-step request in the private chat (only a `Typing`
  reaction on your message while it runs, then one card: the answer alone,
  no 「过程」 panel, the reaction gone with it), a second message while
  it runs (queued, not refused; it gets `Typing` when its turn comes, and
  each answer replies to its own message, the other one having landed in
  between), an
  ask_user question answered with a number (the question card turns into
  its echo), and `/stop` during a long step (one `⏹ 已停止 · …`, no answer
  after it). Say something to remember, restart Channels
  (「重启 Channels」), then ask about it: the answer picks it up.
- Managed WeChat channel (items 15, 16, 19; same caveat about an installed
  Galley): a multi-step request (only 「对方正在输入」 while it runs, then
  one message: the answer alone, no `N 步 · 用时 X` last line, the
  indicator gone with it), an ask_user question answered with a number,
  and `/stop` during a long step (one `⏹ 已停止 · …`, no answer after it). Say
  something to remember, restart Channels (「重启 Channels」), then ask
  about it: the answer picks it up.
  Then send `/new`: the reply is `🆕 已开启新对话，当前上下文已清空`, the
  next answer no longer knows it, and neither does one after another
  restart.

9. Sync the baseline metadata. `managed-ga/manifest.json`'s `upstream`
   block is the single source of truth — update all four fields there:
   `commit`, `commitDate`
   (`git -C /tmp/galley-ga-upgrade log -1 --format=%cI <sha>`), `treeHash`
   (`git rev-parse '<sha>^{tree}'`), and `auditedAt`. Then regenerate the
   GUI constants and run the drift gate (also enforced in CI):

```bash
node scripts/check-ga-baseline-drift.mjs --write   # regenerates gui/src/lib/ga-baseline.gen.ts
node scripts/check-ga-baseline-drift.mjs           # verifies the doc surfaces below
```

   Hand-edited prose the gate still checks: this document's "Current
   Baseline" block (locked commit, tree hash, audited date),
   `managed-ga/patches/manifest.md`'s "Last replay verified" header, and
   the shipped-baseline short SHA in `docs/project-status.md`.
   (`defaults.ts` and the diagnostics test fixture are no longer sync
   surfaces: the GUI imports the generated constants, and the fixture
   uses synthetic values on purpose.)

10. Update this document with the new hash, tree hash
    (`git rev-parse '<sha>^{tree}'` — the durable anchor if upstream ever
    rewrites history again), date, delta summary, and devlog link.

11. Write a devlog entry:

```text
docs/devlog/YYYY-MM-DD-ga-upstream-upgrade-<old>-to-<new>.md
```

    Origin discipline: any "upstream absorbed / adopted / converged with a
    Galley capability" claim must be backed by git archaeology first
    (`git log -S '<code>' --format='%h %an %ad %s'` in the upstream
    checkout) and the devlog must name the source commit/PR. The
    2026-07-15 upgrade initially recorded the `_ga_project_mode_name`
    seam's direction of adoption backwards; two minutes of `log -S`
    corrected it.

12. Keep the upstream upgrade as an independent commit when possible. If the
    upgrade forces a Galley adapter or packaging guard, include that adapter in
    the same branch and document the product impact.

## Bundled Python Dependency Audit

Galley releases bundle CPython plus the GenericAgent core runtime dependencies.
Every baseline upgrade must check GenericAgent `pyproject.toml`:

- If `[project.dependencies]` changes, update `scripts/bundle-python.sh`.
- Rebuild bundled Python for release targets.
- Run `scripts/check-bundled-python-managed-ga.sh` against the generated
  bundle. Managed GA must not depend on the maintainer's `.venv` or external
  `~/Documents/GenericAgent` checkout.
- `optional-dependencies` for GenericAgent UI/frontends are not automatically in
  Galley scope. Galley only bundles frontend deps when a managed product
  surface owns that frontend.

Current bundled GenericAgent core deps:

- `requests`
- `beautifulsoup4`
- `bottle`
- `simple-websocket-server`
- `aiohttp`
- `qrcode[pil]` (managed WeChat IM Supervisor)
- `pycryptodome` (managed WeChat IM Supervisor)
- `python-dotenv` (common external-GA `mykey.py` compatibility)
- `lark-oapi` (managed Feishu channel)
- `python-telegram-bot` (managed Telegram channel)
- `discord.py` (managed Discord channel)

Runtime packaging details live in [desktop runtime](./desktop-runtime.md).

## Things Galley Does Not Do

- Galley does not automatically upgrade a user's GenericAgent checkout.
- Galley does not prompt users to pull GenericAgent just because upstream moved.
- Galley does not policy-manage GenericAgent's release cadence.
- The Settings GA Version state is informational: aligned / user has upgraded /
  user has older checkout.
