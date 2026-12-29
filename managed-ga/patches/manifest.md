# Managed GA Patch Stack

Patch stack id: `galley-managed-ga-patches-v1`

Payload: `managed-ga/code` is upstream at the baseline commit below, minus
the upstream paths named in `scripts/managed-ga-excluded-paths.txt`
(`assets/demo/` and `assets/GenericAgent_Technical_Report.pdf`, demo media
only upstream's README uses, about 22 MB; left out since 2026-11-10), minus
user state and secrets, plus the patches below in order. No patch touches
an excluded path. Reasons and rules:
[payload definition](../../docs/managed-ga-runtime/code-state-and-patches.md#payload-definition).

Last replay verified: `2026-12-29` against upstream
`8e033ef269b2adc33a76081fc7d9ee60e124b88f` (35 patches through `0038`,
[upgrade notes](../../docs/devlog/2026-12-29-ga-upstream-upgrade-9c63ffa-to-8e033ef.md)).
The commit-chain replay reproduced the old payload before rebasing.
All 31 files touched by the new chain match the regenerated payload byte
for byte. Eleven patches needed conflict resolution on the new base.

- `0001` and `0003` retain the L1 limit, state paths and portable asset
  joins. Upstream dropped the peer hint. Media and the opt-in Live panel
  now use the managed state root.
- `0008` retired. Upstream `a40bac4` supplies native image input and
  `45173fb` adds media snapshots. Attach continues to avoid disk writes.
- `0002`, `0007`, `0016`, `0017`, `0030`, `0031` and `0034` were rebased
  around session statistics, parser arguments and the streamed summary
  fallback. The deadline and usage fallback update the current session.
- `0037` retains upstream's new `</summary>` exception. New `0038`
  restores the queue identity removed by `7070a5d` for the IM adapters.

Previous replay: `2026-12-07` against upstream
`9c63ffa5e7b089287ffde59c21506eddab5217e2` (35-patch stack through `0037`;
GA baseline bump from `d66509b`,
[devlog](../../docs/devlog/2026-12-07-ga-upstream-upgrade-d66509b-to-9c63ffa.md)).
`rebase-managed-ga-patches.sh` replayed the 34-patch stack on `d66509b`,
byte-verified it against the checked-in payload and rebased it onto
`9c63ffa`. Four commits stopped on `llmcore.py` conflicts, resolved in the
script's work repo:
`0007`, five, all beside upstream `c756c46` lines (the import line, which
now carries `platform`; `_codex_client_metadata` next to `0007`'s helper
block; the `gemini` `Accept` line next to `0007`'s header line and
Responses URL; `parse_fn`; `BaseSession.__init__`): both sides kept, with three
content changes, `socket` after upstream's `platform` in the import line,
`0007`'s own `store` line dropped (upstream's body now has `"store":
False`), and an early return in `_codex_client_metadata` so the ChatGPT
sign-in sends its two ids and none of the new fingerprint;
`0016`, one, beside `ea8f75b`'s `_record_usage(last_usage, …)` line at the
end of the chat stream, both kept, body unchanged;
`0030`, one, `c7defaf` keeps a list of calls per index, so the chat
completions cut acts on the current call `cur`;
`0034`, one, beside upstream's new `show_thinking` line in
`NativeClaudeSession.__init__`, both kept, body unchanged.
Then `0033`'s chain commit was amended for `c756c46`'s fingerprint (the
host test moved into `_galley_no_codex_identity`, called by an early return
in `_codex_client_metadata` and by the `_openai_stream` lines), the three
later commits cherry-picked onto it, `0037` committed on top, and the stack
exported with `--export-only` (twice, byte-identical). Hunk headers moved
in `0001`, `0002`, `0003`, `0008`, `0016`, `0017`, `0021`, `0027`, `0031`,
`0032` and `0034`; the other 20 patches are byte-identical.
`build-managed-ga.sh` applied all 35 from a clean clone of `9c63ffa` (clean
`git status`) and its `py_compile` sweep passed. Re-running
`rebase-managed-ga-patches.sh` with the manifest at `9c63ffa` replayed the
new stack, matched the payload byte for byte and exported all 35 patches
byte-identical to the checked-in ones, and a second `build-managed-ga.sh`
left `code/` and `state-seed/` byte-identical. The rebuilt payload's diff
against the previous one covers 31 files under `code/` and `state-seed/`;
29 equal upstream's `d66509b..9c63ffa` diff line for line (the image byte
for byte, the six seed files under the build's trailing-space rule),
`ga.py` differs by `0037`'s lines and `llmcore.py` by the `0007`, `0030`
and `0033` changes above. `check-managed-ga-payload.mjs` and
`check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-11-23`, `d66509b`, 34-patch stack through `0036`;
same baseline, `0036` appended on top for project folder path ticket 01,
`.scratch/project-folder-path/issues/01-injection-uses-real-folder-path.md`).
First the committed 33-patch stack was replayed by `build-managed-ga.sh` from
a fresh clone of upstream: `git status` stayed clean. `0036` touches only
`plugins/project_mode.py`, which only `0001` touched before (the state-root
lines 19–20, above every `0036` hunk); no earlier patch changed for it. It
was exported as the zero-context diff from the post-`0035`
`plugins/project_mode.py` (the committed one, 95 lines, sha256 `4b5472b0…`)
to the new one: eight hunks: the two helpers after `_active_project`; in
`_build_injection` the signature, the `mem_path` line, the `dir_rule` block
and the rule line it replaces; in `inject_project_context` the `workspace`
line and the two calls. `build-managed-ga.sh` then applied all 34 from the
same clone, its `py_compile` sweep passed, the rebuilt file matches the
edited one byte for byte (124 lines, sha256 `9f287e25…`), nothing else under
`managed-ga/code` or `state-seed` changed, and `check-managed-ga-payload.mjs`
/ `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-11-20`, `d66509b`, 33-patch stack through `0035`;
same baseline, `0035` re-exported for browser auto-open ticket 02,
`.scratch/browser-auto-open/issues/02-open-a-page-when-there-is-none.md`).
First the committed 33-patch stack was replayed by `build-managed-ga.sh` from
a fresh clone of upstream: `git status` stayed clean. Only `0035`'s `ga.py`
part changed: `galley_wait_for_browser` lost its "extension connected →
`NO_BROWSER_TABS_MSG`" early return and answers a no with
`browser_control_empty_msg()`, so the first `ga.py` hunk shrinks from 25 to
21 added lines and the three later hunks' new-side line numbers move up by
4; the `TMWebDriver.py` part is unchanged. It was re-exported as the
zero-context diff from the same post-`0034` files (sha256 `ebffe2a7…` and
`1ff260a3…`) to the new ones. `build-managed-ga.sh` then applied all 33 from
the same clone, its `py_compile` sweep passed, the rebuilt files match the
edited ones byte for byte (`TMWebDriver.py` 326 lines, sha256 `d4e83f67…`,
unchanged; `ga.py` 643 lines, sha256 `ab2c44bd…`), nothing else under
`managed-ga/code` or `state-seed` changed, and
`check-managed-ga-payload.mjs` / `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-11-20`, `d66509b`, 33-patch stack through `0035`;
same baseline, `0035` appended on top for browser auto-open,
`.scratch/browser-auto-open/issues/01-open-the-browser-when-needed.md`).
First the committed 32-patch stack was replayed by `build-managed-ga.sh` from
a fresh clone of upstream: `git status` stayed clean. `0035` touches
`TMWebDriver.py` and `ga.py`; no earlier patch changed for it. It was exported
as the zero-context diff from the post-`0034` files (the committed ones,
sha256 `ebffe2a7…` and `1ff260a3…`) to the new ones: two hunks in
`TMWebDriver.py` (one `/link` line after `0006`'s `get_status` line, one
method after `get_status`), four in `ga.py` (two functions after `0006`'s
`browser_control_empty_msg`, the remote early return in `first_init_driver`,
and the no-tab line in `web_scan` and in `web_execute_js`).
`build-managed-ga.sh` then applied all 33 from the same clone, its
`py_compile` sweep passed, the rebuilt files match the edited ones byte for
byte (`TMWebDriver.py` 326 lines, sha256 `d4e83f67…`; `ga.py` 647 lines,
sha256 `3c1fad2f…`), nothing else under `managed-ga/code` or `state-seed`
changed, and `check-managed-ga-payload.mjs` / `check-ga-baseline-drift.mjs`
passed.

Previous replay (`2026-11-17`, `d66509b`, 32-patch stack through `0034`;
same baseline, `0034` appended on top for the Opus 5.5 thinking check, in
the precise version JC ruled the same day,
`.scratch/opus-5-5-thinking-history-check/issues/02-official-host-sends-no-thinking-block-back.md`).
First the committed 31-patch stack was replayed by `build-managed-ga.sh` from
a fresh clone of upstream: `git status` stayed clean. `0034` touches only
`llmcore.py` and no earlier patch changed for it; it was exported as the
zero-context diff from the post-`0033` `llmcore.py` (the committed one, sha256
`bff007f0…`) to the new one: three hunks, additions only (two methods on
`NativeClaudeSession` above `raw_ask`, one call in `raw_ask` right after
`0032`'s `cc_identity` lines, one call in `ask` right after the
`_ensure_text_block` line). `build-managed-ga.sh` then applied all 32 from
the same clone, its `py_compile` sweep passed, the rebuilt `llmcore.py`
matches the edited one byte for byte (1,486 lines, sha256 `1998215c…`),
nothing else under `managed-ga/code` or `state-seed` changed, and
`check-managed-ga-payload.mjs` / `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-11-17`, `d66509b`, 31-patch stack through `0033`;
same baseline, `0033` appended on top for part five of the model test parity
ticket,
`.scratch/model-test-parity/issues/01-model-test-sends-what-the-engine-sends.md`).
First the committed 30-patch stack was replayed by `build-managed-ga.sh` from
a fresh clone of upstream: `git status` stayed clean. `0033` touches only
`llmcore.py` and no earlier patch changed for it; it was exported as the
zero-context diff from the post-`0032` `llmcore.py` (the committed one, sha256
`f42cee8b…`) to the new one, nine lines inserted in `_openai_stream`.
`build-managed-ga.sh` then applied all 31 from the same clone, its
`py_compile` sweep passed, the rebuilt `llmcore.py` matches the edited one
byte for byte (1,454 lines, sha256 `bff007f0…`), nothing else under
`managed-ga/code` or `state-seed` changed, and `check-managed-ga-payload.mjs`
/ `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-11-17`, `d66509b`, 30-patch stack through `0032`;
same baseline, `0032` amended in place for the model test parity ticket,
`.scratch/model-test-parity/issues/01-model-test-sends-what-the-engine-sends.md`,
and JC's ruling of the same day that the official host never carries Claude
Code identity, passthrough on or off). First the committed stack was
replayed by `build-managed-ga.sh` from a fresh clone of upstream: `git
status` stayed clean. `0032` was then edited in place, `+` lines only: the
comment, the `cc_identity` line (the host alone decides, no
`self.fake_cc_system_prompt or`) and the user agent line
(`_chatgpt_plan_user_agent()` from `0007` in place of `"Galley"`). Hunk
headers and line counts did not change, so no other patch needed
re-exporting. `build-managed-ga.sh` applied all 30 from the same clone, its
`py_compile` sweep passed, and only `llmcore.py` changed under
`managed-ga/code` and `state-seed`, in exactly those three lines (still
1,445 lines, sha256 `f42cee8b…`). Applying the new `0032` alone to the
post-`0031` `llmcore.py` (sha256 `dfb4c83e…`) gives the same file byte for
byte. `check-managed-ga-payload.mjs` / `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-11-17`, `d66509b`, 30-patch stack through `0032`;
same baseline, `0032` appended on top for the official Anthropic API
ticket,
`.scratch/anthropic-official-identity/issues/01-no-claude-code-identity-on-official-api.md`).
First the committed 29-patch stack was replayed by `build-managed-ga.sh`
from a fresh clone of upstream: `git status` stayed clean, so payload and
stack agreed before the change. `0032` touches only `llmcore.py` and no
earlier patch changed for it; it was exported as the zero-context diff from
the post-`0031` `llmcore.py` (the committed one, sha256 `dfb4c83e…`) to the
new one. `build-managed-ga.sh` then applied all 30 from the same clone, its
`py_compile` sweep passed, the rebuilt `llmcore.py` matches the edited one
byte for byte (sha256 `eed0fdbc…`), nothing else under `managed-ga/code` or
`state-seed` changed, and `check-managed-ga-payload.mjs` /
`check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-11-11`, `d66509b`, 29-patch stack through `0031`;
same baseline, `0023`, `0024` and `0029` amended in place and `0026`
re-exported on the new `0023`, for IM answer only ticket 01, the 过程
entry removed from the answers,
`.scratch/im-answer-only/issues/01-remove-process-entry.md`). The
commit-chain replay of the committed stack (the steps of
`rebase-managed-ga-patches.sh`, in a scratch clone of `d66509b`) matched
the committed payload byte for byte, and exporting it reproduced all 29
patch files byte for byte. `0023` was amended on its chain commit
(dcapp), `0024` too (tgapp and `galley_im_display.py`, which no other
patch touches) and `0029` too (fsapp, touched by no later patch); the
other commits were cherry-picked on top. One real conflict, `0026` on the
new `0023`, in the same two places as on 2026-10-21: `DiscordApp.__init__`
(`0026` deletes the `_stale_channels` block right below the `_processes`
line `0023` no longer adds; both deletions kept) and `_send_answer`
(`0023` drops its `steps` / `elapsed` parameters and the 过程 sentence,
`0026` adds `notice`; both kept). The new `0026` differs from the old only
in those two hunks' bodies (still 34 hunks) and in hunk headers moved by
the lines `0023` dropped. `build-managed-ga.sh` applied all 29 from a
fresh clone, its `py_compile` sweep passed, the rebuilt `dcapp.py`,
`tgapp.py`, `fsapp.py` and `galley_im_display.py` match the payload the
tests ran against byte for byte, nothing else under `managed-ga/code` or
`state-seed` changed, a second chain replay of the new stack exported all
29 patches byte-identical to the checked-in ones, and
`check-managed-ga-payload.mjs` / `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-11-10`, `d66509b`, 29-patch stack through `0031`;
same baseline and stack, no patch changed; the payload drops the excluded
media, audit 2026-11-10 ticket 07,
`.scratch/audit-1110/issues/07-payload-slimming.md`). The source was a
fresh clone of upstream. First the old `build-managed-ga.sh` replayed the
committed stack from it, checked out clean at `d66509b`: `git status`
stayed clean. The clone was then put back on upstream `main` (`68d996a`)
and given ignored, untracked and edited files on purpose; the new script,
which reads the commit with `git archive` and takes the clone as a
required argument, rebuilt the payload and memory seed from it byte for
byte. With the exclusion list it applied all 29 patches, its `py_compile`
sweep passed,
and the rebuilt `managed-ga/code` differs from the previous one by eight
deletions only (the seven files of `assets/demo/` and the PDF, 23,045,826
bytes; 178 files → 170); `state-seed` did not change.
`check-managed-ga-payload.mjs` / `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-11-03`, `d66509b`, 29-patch stack through `0031`;
same baseline, `0031` appended on top for main chat ticket 140, the request
deadline,
`.scratch/main-chat/issues/140-cap-each-model-request-at-five-minutes.md`).
First the committed 28-patch stack was replayed by `build-managed-ga.sh`
from a clean clone of `d66509b`: `git status` stayed clean, so payload and
stack agreed before the change. `0031` touches only `llmcore.py` and no
earlier patch changed for it; it was exported as the zero-context diff from
the post-`0030` `llmcore.py` (the committed one) to the new one.
`build-managed-ga.sh` then applied all 29 from the same clean clone, its
`py_compile` sweep passed, the rebuilt `llmcore.py` matches the edited one
byte for byte (sha256 `dfb4c83e…`), nothing else under `managed-ga/code` or
`state-seed` changed, and `check-managed-ga-payload.mjs` /
`check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-11-03`, `d66509b`, 28-patch stack through `0030`;
GA baseline bump from `a9a36b4`,
[devlog](../../docs/devlog/2026-11-03-ga-upstream-upgrade-a9a36b4-to-d66509b.md)).
Upstream split `llmcore.py`'s text-protocol sessions into
`legacy_llmcore.py`; no hunk of the nine `llmcore.py` patches sat in the
moved code. `rebase-managed-ga-patches.sh` replayed the stack on `a9a36b4`,
byte-verified it against the checked-in payload, rebased it onto `d66509b`
with no conflict and re-exported it: only hunk headers of `0001`
(`load_L1`, `get_global_memory`, `_write_llm_log`), `0002` (`tryparse`
and its helper block), `0003` (`get_global_memory`) and `0008`
(`NativeToolClient`) moved, no patch body. Then, in the script's work
repo, `0001`'s chain commit was amended with one more `ga.py` line,
`do_start_long_term_update`'s L0 path (`os.path.join(script_dir,
'memory', …)` from upstream `1a44b3f`, which the managed code dir ships
without) rewritten to `state_path('memory', 'memory_management_sop.md')`;
the 27 later commits were replayed on it and the stack exported with
`--export-only`. One line for one, so no later hunk moved and `0001` is
the only patch whose body changed (one hunk added).
`legacy_llmcore.py` joined `scripts/managed-ga-normalize-files.txt`: it
carries the trailing space and final blank line `llmcore.py` used to (that
file was already on the list), which `git diff --check` flagged.
`build-managed-ga.sh` applied all 28 from a clean clone of `d66509b`
(clean `git status`) and its `py_compile` sweep passed. Re-running
`rebase-managed-ga-patches.sh` with the manifest at `d66509b` replayed the
new stack, matched the payload byte for byte and exported all 28 patches
byte-identical to the checked-in ones. The rebuilt
payload's diff against the previous one covers 28 files under `code/` and
`state-seed/` (the `hub.pyw` rename counted as a delete and an add); 27
equal upstream's `a9a36b4..d66509b` diff line for line (the image byte for
byte) and `ga.py` differs by that one line. `check-managed-ga-payload.mjs`
and `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-11-02`, `a9a36b4`, 28-patch stack through `0030`;
same baseline, `0007` amended in place for main chat ticket 122, the token
wait,
`.scratch/main-chat/issues/122-token-wait-and-visible-errors.md`). First
the committed stack was replayed by `build-managed-ga.sh` from a clean
clone of `a9a36b4` (clean `git status` there): the worktree's `git status`
stayed clean, so payload and stack agreed before the change. Three added
lines of `0007`'s helper block changed content, none was added or removed
(`_galley_codex_access_token` gained `min_wait=30`, its docstring says why,
and the socket timeout became `max(min_wait, connect_timeout)`), so no hunk
header moved, `llmcore.py` keeps its 1529 lines, and `0008` / `0021` /
`0030` were not re-exported. The payload was edited the same way, then
`build-managed-ga.sh` applied all 28 from the same clean clone, its
`py_compile` sweep passed, the rebuilt `llmcore.py` matches the edited one
byte for byte (sha256 `ec476b12…`), nothing else under `managed-ga/code`
or `state-seed` changed, and `check-managed-ga-payload.mjs` /
`check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-11-02`, `a9a36b4`, 28-patch stack through `0030`;
same baseline, `0030` appended on top for main chat ticket 118, the
whitespace runaway guard,
`.scratch/main-chat/issues/118-cut-a-whitespace-runaway-in-tool-args.md`).
First the committed 27-patch stack was replayed by `build-managed-ga.sh`
from a clean clone of `a9a36b4`: `git status` stayed clean, so payload and
stack agreed before the change. `0030` touches only `llmcore.py` and no
earlier patch changed for it; it was exported as the zero-context diff from
the post-`0029` `llmcore.py` (the committed one) to the new one.
`build-managed-ga.sh` then applied all 28 from the same clean clone, its
`py_compile` sweep passed, the rebuilt `llmcore.py` matches the edited one
byte for byte (sha256), nothing else under `managed-ga/code` or
`state-seed` changed, and `check-managed-ga-payload.mjs` /
`check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-10-26`, `a9a36b4`, 27-patch stack through `0029`;
same baseline, `0007` amended in place for SIWC ticket 08, the plan
backend's `session_id` header,
`.scratch/chatgpt-siwc/issues/08-session-id-header-for-prompt-cache.md`).
Only the content of one added line changed (the codex-backend header line
in `_openai_stream` gained `; headers["session_id"] = _RESP_CACHE_KEY`), so
no hunk header moved, `llmcore.py` keeps its line count, and `0008` /
`0021` were not re-exported. `build-managed-ga.sh` applied all 27 from a
clean clone of `a9a36b4`, its `py_compile` sweep passed, the rebuilt
`managed-ga/code` differs from the committed payload in that one
`llmcore.py` line only (`state-seed` unchanged), and
`check-managed-ga-payload.mjs` / `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-10-26`, `a9a36b4`, 27-patch stack through `0029`;
GA baseline bump from `b70079d`,
[devlog](../../docs/devlog/2026-10-26-ga-upstream-upgrade-b70079d-to-a9a36b4.md)).
Upstream's two commits each replace one `ga.py` line with two
(`do_web_execute_js`, `do_no_tool`), so the three zero-context hunks
below them moved down two lines: `0001`'s `load_L1` and
`get_global_memory` hunks and `0003`'s `get_global_memory` hunk.
`rebase-managed-ga-patches.sh` replayed the stack on `b70079d`,
byte-verified it against the checked-in payload, rebased it onto
`a9a36b4` with no conflict and re-exported it; only those three hunk
headers changed, no patch body. `build-managed-ga.sh` applied all 27 from
a clean clone of `a9a36b4` and its `py_compile` sweep passed. The rebuilt
payload's diff against the previous one equals upstream's
`b70079d..a9a36b4` diff line for line (`ga.py`, 6 lines).
`check-managed-ga-payload.mjs` and `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-10-22`, `b70079d`, 27-patch stack through `0029`;
GA baseline bump from `5205f40`,
[devlog](../../docs/devlog/2026-10-22-ga-upstream-upgrade-5205f40-to-b70079d.md)).
No patch file changed and none was re-exported. Upstream's only edits to
patched files are one `ga.py` line replaced one for one (`do_no_tool`) and
three lines added to `frontends/continue_cmd.py` below `0001`'s two hunks,
so every zero-context hunk keeps its line number. `build-managed-ga.sh`
applied all 27 from a clean clone of `b70079d` and its `py_compile` sweep
passed. The rebuilt payload's diff against the previous one equals
upstream's `5205f40..b70079d` diff line for line in all 12 changed files
(10 under `code/`, 2 under `state-seed/memory/`), so no patch body moved.
`check-managed-ga-payload.mjs` and `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-10-21`, `5205f40`, 27-patch stack through `0029`;
same baseline, `0024` amended in place for IM polish ticket 01's Telegram
dogfood: the expanded process is always a plain quote,
`.scratch/im-polish/issues/01-telegram-discord-process-button.md`). Its
`tgapp.py` section was re-exported as the zero-context diff from the
pre-`0024` `tgapp.py` (the committed one with the old section reversed,
which exported the old section back byte for byte) to the new one; the
`galley_im_display.py` section is unchanged. `0025`–`0029` touch neither
file (`agentmain.py`, `dcapp.py`, `llmcore.py`, `TMWebDriver.py`,
`fsapp.py`), so none was re-exported. `build-managed-ga.sh` applied all 27
from a clean clone of `5205f40`, its `py_compile` sweep passed, the
rebuilt `managed-ga/code` and `state-seed` match the working tree with no
diff (`git status` clean apart from the intended edits), and
`check-managed-ga-payload.mjs` / `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-10-21`, `5205f40`, 27-patch stack through `0029`;
same baseline, `0029` amended in place for IM polish ticket 04, Feishu
headings as bold lines and the quote rule,
`.scratch/im-polish/issues/04-feishu-followups.md`). `0029` is the top of
the stack, so no later patch moved, and no earlier one changed. It was
re-exported as the zero-context diff from the post-`0028` `fsapp.py` (the
committed one with the old `0029` reversed, which exported the old `0029`
back byte for byte) to the new one. `build-managed-ga.sh` applied all 27
from a clean clone of `5205f40`, its `py_compile` sweep passed, the
rebuilt `managed-ga/code` and `state-seed` match the payload the tests ran
against file for file (sha256), and `check-managed-ga-payload.mjs` /
`check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-10-21`, `5205f40`, 27-patch stack through `0029`;
same baseline, ticket 03's `0029` (Feishu conversation UX,
`.scratch/im-polish/issues/03-feishu-conversation-ux.md`) appended on top of
ticket 01's re-exported `0023` / `0024` / `0026`, rebased together on main).
`0029` touches only `frontends/fsapp.py` and no earlier patch changed for it.
`build-managed-ga.sh` applied all 27 from a clean clone of `5205f40`, its
`py_compile` sweep passed, the rebuilt `managed-ga/code` and `state-seed`
match the committed payload file for file, and
`check-managed-ga-payload.mjs` / `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-10-21`, `5205f40`, 26-patch stack through `0028`;
for the IM polish 过程 button,
`.scratch/im-polish/issues/01-telegram-discord-process-button.md`). The
commit-chain replay of the committed stack (the steps of
`rebase-managed-ga-patches.sh`, run in a scratch clone of `5205f40`) matched
the committed payload byte-for-byte, and exporting it reproduced every patch
file byte-for-byte. `0023` was amended on its chain commit (dcapp), `0024`
likewise (tgapp and `galley_im_display.py`, which no other patch touches),
and `0025`-`0028` were cherry-picked on top. One real conflict, `0026` on the
new `0023`, in two places: `DiscordApp.__init__` (`0026` deletes the
`_stale_channels` block right below the `_processes` line `0023` now adds)
and `_send_answer` (both rewrite it); resolved by keeping both changes, so
`0026`'s `_send_answer` now puts `notice` over the body alone. The new
`0026` differs from the old only there (its two `_send_answer` hunks became
one, 34 hunks in all) and in 31 hunk headers moved by the lines `0023`
added; nothing else changed. `build-managed-ga.sh` applied all 26 from a
clean clone, its `py_compile` sweep passed, the rebuilt `managed-ga/code` and
`state-seed` match the payload the tests ran against file for file (sha256),
and `check-managed-ga-payload.mjs` / `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-10-20`, `5205f40`, 26-patch stack through `0028`;
re-run after `0007` dropped the Codex CLI route,
`docs/devlog/2026-10-20-sign-in-with-chatgpt.md`): the commit-chain
replay (the steps of `rebase-managed-ga-patches.sh`, run in a scratch clone of
`5205f40`) matched the committed payload byte-for-byte; `0007` was amended on
its chain commit and `0008`-`0028` rebased onto it. One real conflict: `0021`
rewrites the `err =` line right below the two 429 WHAM lines `0007` no longer
adds; resolved by keeping `0021`'s line and dropping the two. Exported with
`rebase-managed-ga-patches.sh --export-only`: `0008` and `0021` re-exported
with header-only drift (`llmcore.py` `@@` line numbers, identical bodies),
nothing else changed. `build-managed-ga.sh` applied all 26 from a clean clone,
its `py_compile` sweep passed, the rebuilt payload differs from the previous
one only in `llmcore.py` and matches the chain's byte-for-byte, and
`check-managed-ga-payload.mjs` / `check-ga-baseline-drift.mjs` passed.

Previous replay (`2026-10-20`, `5205f40`, 26-patch stack through `0028`, the
`0007` Sign in with ChatGPT change,
`docs/devlog/2026-10-20-sign-in-with-chatgpt.md`):
`rebase-managed-ga-patches.sh 5205f40` replayed the old chain and matched the
committed payload byte-for-byte; the new `0007` was amended onto its chain
commit and `0008`-`0028` rebased onto it with no conflicts, then exported with
`--export-only`. `0008` and `0021` re-exported with header-only drift
(`llmcore.py` `@@` line numbers, identical bodies); `0001`, `0002`, `0016`,
`0017`, `0027` touch `llmcore.py` only above `0007`'s new lines and did not
change. The `token_revoked` follow-up the same day was a second replay of the
same kind: its two added lines sit in `0007`'s helper block, below `0021`, so
only `0008` drifted again. `build-managed-ga.sh` applied all 26 from a clean clone, its
`py_compile` sweep passed, the rebuilt payload differs from the previous one
only in `llmcore.py` and matches the chain's `llmcore.py` byte-for-byte, and
`check-managed-ga-payload.mjs` passed.

Previous replay (`2026-10-18`, `5205f40`, 26-patch stack through `0028`,
the `f308ee7` -> `5205f40` baseline upgrade): `rebase-managed-ga-patches.sh`
replayed the old chain, matched the committed payload byte-for-byte, and
stopped three times (`0001`, `0003`, `0008`) on four **real conflicts**,
all from upstream reshaping code a patch edits, none from a patch's intent
changing:

- `0001` / `ga.py`: upstream `5205f40` moved the L1 read out of
  `get_global_memory()` into a new `load_L1()` (also called by
  `do_start_long_term_update` for its new size warning). Resolved by keeping
  upstream's `insight = load_L1()` and redirecting the `open` inside
  `load_L1` to `state_path('memory', 'global_mem_insight.txt')`, so both
  callers read the managed state root.
- `0001` / `agentmain.py`: upstream `2ba5529` moved `run()`'s task setup
  inside the `try` (one indent level deeper). Resolved by taking upstream's
  block and re-applying the two `state_path('temp', …)` substitutions (the
  long-prompt file, the handler's `temp` dir).
- `0003` / `ga.py`: the same `get_global_memory()` lines as `0001`; kept
  `load_L1()` and the `asset_path(...)` structure read.
- `0008` / `agentmain.py`: the same `run()` re-indent. Resolved by taking
  upstream's block and re-inserting `initial_user_content = …` and its
  `agent_runner_loop` keyword at the new indent; the `images =` line above
  the `try` did not move.

The other 23 patches rebased on their own (`0002`, `0007`, `0016`, `0017`,
`0021`, `0025`, `0027` re-exported with header-only drift, `llmcore.py`
+29 lines above them from the new `MyKeys` store). `build-managed-ga.sh`
applied all 26, its `py_compile` sweep passed,
`check-managed-ga-payload.mjs` passed, and the payload differs from the
upstream tree only in patch-touched files (plus `frontends/conductor.py`'s
trailing-space normalization).

Previous replay (`2026-10-13`, `f308ee7`, 26-patch stack through `0028`;
`0022` retired with the Goal removal, see `.scratch/remove-goal/PRD.md`):
the committed 27-patch stack was first rebuilt from a fresh clone in an
isolated build root and matched the committed `managed-ga/code` and
`managed-ga/state-seed` (`diff -r`, no differences), then
`build-managed-ga.sh` applied all 26 clean, its `py_compile` sweep passed,
`check-managed-ga-payload.mjs` passed, and the rebuilt payload differs from
the previous one only in `frontends/chatapp_common.py` and
`frontends/fsapp.py`, by exactly the reverse of `0022`'s two hunks (both
tag lists back to the `0019` shape, its two comments gone). No later patch
touches those two files, so nothing was re-exported.

Previous replay (`2026-10-06`, `f308ee7`, 27-patch stack through `0028`,
the `1b6442f` -> `f308ee7` baseline upgrade): `rebase-managed-ga-patches.sh`
replayed the old chain, matched the committed payload byte-for-byte, and
rebased onto the new baseline with **zero conflicts**. `0001` and `0003`
re-exported with header-only drift (`ga.py` −6 lines below upstream's
rewritten distill prompt, `agentmain.py` +1 in the reflect branch);
`0024` re-exported without its two text `index` lines, the script's
normalization (it had been exported by hand). `build-managed-ga.sh` then
applied all 27 clean, its `py_compile` sweep passed,
`check-managed-ga-payload.mjs` passed, and the rebuilt payload's diff
against the previous payload equals upstream's diff line for line in every
changed file (no patch body moved).

Previous replay (`2026-10-04`, `1b6442f`, 27-patch stack through `0028`,
for the new `0028`): the committed 26-patch stack was first
rebuilt from a fresh clone in an isolated build root and matched the
committed `managed-ga/code` and `managed-ga/state-seed` (`diff -r`, no
differences), then `build-managed-ga.sh` applied all 27 clean, its
`py_compile` sweep passed, the rebuilt `TMWebDriver.py` matched the authored
version (the committed payload with only the remote branch of
`get_all_sessions` edited) byte-for-byte, and no other payload file changed.

Previous replay (`2026-10-01`, same baseline, 26-patch stack through
`0027`, for the new `0027`): the committed 25-patch stack was first
rebuilt from a fresh clone and matched the committed payload (every file of
`managed-ga/code` and `managed-ga/state-seed` by SHA-256), then
`build-managed-ga.sh` applied all 26 clean from a fresh clone, its
`py_compile` sweep passed, the rebuilt `llmcore.py` matched the authored
version (the committed payload with only the `auto_make_url` regex edited)
byte-for-byte, and no other payload file changed.

Previous replay (`2026-09-30`, same baseline, 25-patch stack through
`0026`, for the `0023` / `0024` re-export that quiets the run status
message, with `0026` re-exported on top of the new `0023`): the committed
25-patch stack was first rebuilt from a fresh clone and matched the
committed payload, then `build-managed-ga.sh` applied all 25 clean, its
`py_compile` sweep passed, the rebuilt `frontends/dcapp.py`,
`frontends/tgapp.py` and `frontends/galley_im_display.py` matched the
authored versions (the committed payload with only the two status-message
edits) byte-for-byte, and no other payload file changed. The `0026`
re-export changes hunk headers only: its 26 hunks below `_status_content`
move up two lines on both sides, bodies unchanged. The old `0026` replayed
on the new `0023` still exited 0 but put its pure-add hunks two lines off,
which only the `py_compile` sweep caught.

Previous replay (`2026-09-30`, same baseline, 25-patch stack through
`0026`, for the new `0026`): the committed 24-patch stack was first rebuilt
from a fresh clone and matched the committed payload, then
`build-managed-ga.sh` applied all 25 clean, its `py_compile` sweep passed,
the rebuilt `frontends/dcapp.py` matched the authored version
byte-for-byte, and no other payload file changed.

Previous replay (`2026-09-30`, same baseline, 24-patch stack through
`0025`, for the `0023` re-export that drops the status message's stop
button): the committed 24-patch stack was first rebuilt from a fresh clone
and matched the committed payload, then `build-managed-ga.sh` applied all 24
clean with the re-exported `0023`, its `py_compile` sweep passed, the
rebuilt `frontends/dcapp.py` matched the authored version byte-for-byte, and
no other payload file changed.

Previous replay (`2026-09-30`, same baseline, 24-patch stack through `0025`,
for the new `0025`): the committed 23-patch stack was first rebuilt from a
fresh clone and matched the committed payload, then `build-managed-ga.sh`
applied all 24 clean, its `py_compile` sweep passed, and the whole rebuilt
`managed-ga/code` matched the authored payload file-for-file by hash.

Previous replay (`2026-09-30`, same baseline, 23-patch stack through `0024`,
for the `0024` re-export after the first Telegram dogfood round): the
committed stack rebuilt from a fresh clone matched the committed payload,
all 23 applied clean with the re-exported `0024`, the `py_compile` sweep
passed, and the rebuilt `frontends/tgapp.py` and
`frontends/galley_im_display.py` matched the authored versions
byte-for-byte.

Previous replay (`2026-09-30`, same baseline, 23-patch stack through
`0024`, for the new `0024`): the 22-patch stack rebuilt from a fresh clone
matched the committed payload, all 23 applied clean, the `py_compile` sweep
passed, and the rebuilt `frontends/tgapp.py` and new
`frontends/galley_im_display.py` matched the authored versions
byte-for-byte.

Previous replay (`2026-09-30`, same baseline, 22-patch stack through `0023`,
for the new `0023`): the 21-patch stack rebuilt from a fresh clone matched
the committed payload, all 22 applied clean, the `py_compile` sweep passed,
and the rebuilt `frontends/dcapp.py` matched the authored version
byte-for-byte.

Previous replay (`2026-09-23`) against upstream
`1b6442fe4f97d87a3d9d52d76569f69d156af853` (21-patch stack, through `0022`;
same baseline, re-run after the `0016` rewrite: `build-managed-ga.sh`
applied all 21 clean from a fresh clone, its `py_compile` sweep passed, and
the rebuilt payload matched the committed `managed-ga/code` byte-for-byte).
`0016` was regenerated in a commit-chain replay (old chain byte-verified
against the payload first, new `0016` committed on `0015`, `0017`-`0022`
cherry-picked clean). `0017` and `0021` re-exported with header-only drift
(`@@` line numbers, identical bodies). That re-export is required, not
cosmetic: `0017`'s zero-context pure insertions, applied at their old line
numbers, land inside `0016`'s new helper comment without `git apply`
complaining.

Previous replay (`2026-09-18`, `1b6442f`, 21 patches through `0022`):
The `efb3bc6` -> `1b6442f` commit-chain rebase had **two trivial
conflicts**, both an upstream one-line edit adjacent to a Galley insertion:
`0006` / `ga.py` (upstream `str(switch_tab_id)` on the line right below
`browser_control_empty_msg()`) and `0007` / `llmcore.py` (upstream
`default_context_win 35000 → 38000` on the line right below the codex /
credential-IPC fields). Both resolved by keeping Galley's lines and
upstream's new line — no semantic change to either patch. Eight more
patches (`0001`, `0002`, `0003`, `0008`, `0016`, `0017`, `0021`, `0022`)
re-exported with positional drift and identical bodies (verified with
`git diff managed-ga/patches | grep -v '^[-+]@@'` showing no body lines).

Previous replay (`2026-08-31`, `efb3bc6`, 19 patches through `0020`; `0021`
and `0022` later verified against the same baseline):
The `30b24ad` -> `efb3bc6` commit-chain rebase had **one real conflict**:
`0017` / `frontends/cost_tracker.py` — upstream's new per-call token ledger
(`token_ledger.jsonl`, for its own Desktop 2.0 bridge) rewrote the exact
`record_patched` lines `0017` guards. Resolved by composing both sides:
upstream's `_append_ledger` calls are kept (inert on Galley's path —
`init_ledger` is only called by upstream's desktop bridge, so the ledger fd
stays `None` and appends no-op), and Galley's messages-mode guards
(`requests` counted only on the usage-carrying call; zeroed placeholder must
not clobber `last_input`) sit after them, with upstream's new
`inp = cc = cr = 0` init retained. Six more patches (`0001`, `0002`, `0004`,
`0007`, `0008`, `0016`) re-exported with positional drift and identical
bodies — `0007`'s `_stream_with_retry` insertions three-way-merged cleanly
past upstream's interruptible-backoff rewrite. `build-managed-ga.sh` then
applied all 19 clean from a fresh clone at the new baseline, its
`py_compile` sweep passed, and `check-managed-ga-payload.mjs` matched the
committed `managed-ga/code` byte-for-byte.

(From the 2026-08-21 `30b24ad` upgrade: the `f06d550` -> `30b24ad`
commit-chain rebase finished with **zero conflicts** — the first clean one
since the stack reached 19 patches. Three patches (`0001`, `0002`, `0008`)
re-exported with new line numbers and identical bodies, all shifted by the
same +3 lines upstream added above their `llmcore.py` hunks.)

(From the 2026-08-14 `f06d550` upgrade: commit-chain rebase with two real
conflicts, both in the browser extension and both from the same upstream
commit `e519734`, which touches the exact lines `0006` and `0015` own.
`0006` / `background.js`, four sites: three are pure additive collisions
where upstream's new `status` command, `setStatus()` broadcast, and
`setStatus('connected')` landed on `0006`'s insertion points — both sides
kept. The fourth is semantic and forced: upstream added
`setStatus('disconnected')` to the `else` branch of an `isServerAlive()`
gate that **`0006` deletes**, so keeping upstream's side would call a
function that no longer exists in the patched tree. Resolved to `0006`'s
unconditional `connectWS()` with a comment recording why upstream's gate
cannot come back. Consequence: `disconnected` is unreachable in the managed
extension, which costs nothing because `0015` removes the only consumer.
`0015` / `content.js`: upstream rewrote the in-page badge block that `0015`
deletes wholesale — resolved to the deletion, i.e. status quo. `0015` /
`background.js`: `setStatus('connected')` vs `updateActionIcon(true)`, both
kept. Net: upstream's `status` / `setStatus` machinery survives in the
managed payload as dead code — deliberately, since deleting it would grow
the patch for no behavioral gain. The other 16 patches replayed clean;
`0016` / `0017`'s zero-context `_parse_claude_sse` hunks drifted purely
positionally past upstream's new `_raise_if_retryable_overload` helper and
were carried by the rebase, which is exactly why the hunks are not
hand-fixed.)

(`0020` landed `2026-08-18` against the same baseline, initially verified as a
top-of-stack `git apply --unidiff-zero` plus `py_compile`; the full fresh-clone
replay above ran the same day for the `v0.4.9` pre-flight, so unlike
`0018`/`0019` it carried no unreplayed debt into its release.)

(This replay retired the `v0.4.7` release debt: `0018` and `0019` both landed on
`2026-08-13` against the same baseline and had only been verified in isolation
until this run — `0018` against the checked-in pre-patch `frontends/dcapp.py`,
while `0019` had none, and it is the riskier of the two to leave unreplayed
because it edits `frontends/fsapp.py`, a file `0009` / `0011` / `0012` / `0013`
already patch. Note the numbering gap: `0005` is retired, so 18 patches run
through `0019`.)
(History from the 2026-08-10 `308153b` upgrade: commit-chain rebase with one
real conflict. `0007`: upstream raised `BaseSession.__init__`'s context
defaults (`default_context_win` 30000→35000, `default_cut_msg_interval` 5→7)
on the same line the patch inserts its codex credential block before —
resolved by keeping the codex lines and adopting upstream's new defaults,
since `0007` has no stake in context sizing. The other 15 patches replayed
clean; only `0001`, `0002`, `0007`, and `0008` changed on re-export, all of it
`llmcore.py` line drift from upstream's new `_parse_claude_sse` rate-limit
branch and `_record_usage` null-coercion helper. Explicitly checked and kept:
`0017` is **not** superseded by upstream's `_i()` null coercion (`a1e470b`) —
`_i` is type safety on usage values that arrive, while `0017` covers the
compat-provider case where the input side never arrives at `message_start` at
all. `0016`'s ledger row was also added in this pass; it had been described
only in this header since it landed.)
(`0016-managed-native-thinking-tags.patch` was added in the 2026-08-03 upgrade:
upstream started yielding `thinking_delta` raw, putting untagged native
reasoning into the same stream as the answer. The patch accumulates the block
and emits it once wrapped in `<thinking>` at `content_block_stop`, normalizing
it onto the tag convention every frontend already strips. Remove this patch if
upstream ever tags or channels native thinking itself. Rewritten 2026-09-23:
it now streams the reasoning live inside the tag instead of once per block,
and also covers the chat_completions `reasoning_content` / `reasoning` path;
see the ledger row.)
(History from the 2026-08-03 `d8d90ee` upgrade: commit-chain rebase with one
real conflict. `0007`: upstream capped `retry-after` (`max_retry_after`,
default 60s) by rewriting the same `_stream_with_retry` `err =` line the
patch's codex 429 quota enrichment targets — resolved by keeping both in
order, since the enrichment mutates `body` and upstream's fuller `err` format
then consumes it. The other 13 patches replayed clean; `llmcore.py` hunks
shifted from the new `STATS`, `active_response`, and Responses-API terminal
event handling, all handled positionally by the rebase.
History from the 2026-07-23 `4086d5c` upgrade: upstream force-pushed a
rewritten `main` (commit messages anglicized; old SHAs unreachable), so the
old baseline `1d3c1a09` only resolves in clones that fetched the pre-rewrite
history — its tree is identical to new-history `8a75b39`. Commit-chain rebase
with one real conflict. `0001`: upstream added `self.llmclient = None` on the
`agentmain.py` line the patch's `log_path` state-root redirect targets —
resolved by keeping both. The other 13 patches replayed clean; `llmcore.py`
hunks shifted ~4 lines from the new `reload_mykeys` thread lock and `ga.py`
hunks ~2 lines from the working-memory tool changes, all handled positionally
by the rebase.
History from the 2026-07-22 `1d3c1a09` upgrade: commit-chain rebase with two
real conflicts and one pre-existing drift repair. `0001`: upstream `51f76929`
made long-prompt temp filenames unique (`pid`+`nanos`) on the same `agentmain.py`
line the patch relocates — resolved by combining both:
`state_path('temp', f'user_prompt_{os.getpid()}_{time.time_ns()}.md')`.
`0003`: upstream `6788fb21` deleted the legacy CDP DOM bridge including the
`cdp_cfg` seeding block, so the patch's `cdp_cfg` normalization hunk was
dropped (target code gone); the rest of `0003` is unchanged. `0015`: the
byte-identity gate caught that repo commit `2848c4b` (2026-07-20, icon-state
UX iteration) had edited `managed-ga/code` extension files without
re-exporting the patch — `0015` was regenerated from the checked-in payload
(the shipped, intended state) before rebasing, and then merged with upstream's
legacy-DOM-bridge removal in `content.js` (both deletions kept).
History from the 2026-07-20 `5257decc` upgrade: the whole 14-patch stack
replayed clean onto the new baseline via commit-chain rebase; only `0001` and
`0003` changed, and only in their zero-context `ga.py` `@@` line numbers —
upstream's empty-response tweak in `GenericAgentHandler` shifted
`get_global_memory()` down by 2 lines. No semantic conflict.
History from the 2026-07-15 `1e89c3ee` upgrade: 13-patch stack replayed clean
at that baseline. For that upgrade
the whole stack was regenerated via a commit-chain rebase — old baseline +
patch commits rebased onto the new baseline — because the zero-context hunks
are purely positional and two of them "applied" into wrong locations after
upstream line shifts. `0005` was dropped: upstream now sets
`stdin=subprocess.DEVNULL` in `code_run` natively. `0001`'s
`plugins/project_mode.py` hunk shrank to the `GALLEY_GA_STATE_ROOT` temp
redirect: upstream replaced the pid-anchor files with the
`_ga_project_mode_name` agent attribute — the same seam Galley already sets
from `runner/ga_session.py`. `0007` was merged with upstream's new `copy`
import and `BaseSession.__init__` defaults.)

Current patches:

| Patch | Upstream files | Reason | Rebase risk | Removal condition |
|---|---|---|---|---|
| `0001-managed-state-root.patch` | `agentmain.py`, `ga.py`, `llmcore.py`, `frontends/continue_cmd.py`, `assets/ga_ultraplan.py`, `frontends/workspace_cmd.py`, `plugins/project_mode.py`, `ga_media.py`, `plugins/ga_live/mac.py` | Keep Galley-managed user state under `Application Support/app.galley/managed-ga-state` instead of the shipped code payload, including media snapshots, the optional Live panel, model response logs, long prompt temp files, `/continue` cache, UltraPlan run artifacts, Workspace registry/session maps, and Project Mode project memory files. Since the `d66509b` baseline also the L0 path `start_long_term_update` reads (`memory/memory_management_sop.md`), which upstream `1a44b3f` anchors to the code dir. | Medium: upstream may rename state paths, model response logging, continue-session cache paths, UltraPlan run directories, workspace storage, or project-mode storage paths. | Remove when GenericAgent supports an explicit state root / profile path upstream. |
| `0002-repair-windows-path-tool-json.patch` | `llmcore.py` | Keep managed GA tolerant when models copy Windows paths into `path` / `file_path` / `filepath` tool JSON fields with raw backslashes or doubled quotes. | Low: touches only fallback text-tool JSON parsing for path fields. | Remove when GenericAgent upstream normalizes Windows path values or handles these malformed tool JSON cases. |
| `0003-normalize-asset-path-joins.patch` | `agentmain.py`, `ga.py` | Join managed GA bundled asset paths with platform path segments so Windows verbatim paths never mix `\\?\` with `/`. | Low: only wraps existing `assets` reads behind an `asset_path` helper. | Remove when upstream stops using slash-containing asset path strings under `script_dir`. |
| `0004-managed-wechat-state-paths.patch` | `frontends/wechatapp.py` | Let Galley's managed IM launcher keep WeChat token and temp files under Galley managed state instead of `~/.wxbot` / bundled code paths. | Low: two path constants near module startup. | Remove when upstream WeChat frontend supports explicit token/temp paths. |
| `0006-managed-browser-control-recovery.patch` | `TMWebDriver.py`, `ga.py`, `assets/tmwd_cdp_bridge/background.js`, `assets/tmwd_cdp_bridge/content.js` | Preserve Galley's managed Browser Control recovery semantics: extension-connected/no-tabs diagnostics, page wake-up messages, and MV3 service-worker keepalive / fast reconnect behavior. | Medium-High: upstream frequently touches the browser bridge service-worker loop, and this patch **deletes `isServerAlive()`** — any upstream code added inside that gate cannot be taken as-is (hit on the 2026-08-14 rebase). Check the alarm probe branch and `handleExtMessage` first. | Remove when upstream exposes equivalent extension status and recovery hints. |
| `0007-managed-codex-backend.patch` | `llmcore.py` | Galley's ChatGPT backend for Sign in with ChatGPT (`docs/devlog/2026-10-20-sign-in-with-chatgpt.md`). `codex_backend`, which the runner sets on every `chatgpt_codex_oauth` model, asks Core for the access token over credential IPC (request `{token, apiKeyRef}`, reply `accessToken`; when Core answers with its error envelope instead, its code, e.g. `chatgpt_plan_reauth_required`, stays in the raised `Galley Codex credential refresh failed: …` message the GUI matches), keeps the Codex-shaped Responses request (`{api_base}/responses` without `auto_make_url`, `store: false`, forced streaming, no `max_output_tokens`, `minimal` effort raised to `medium`; the probe ran GA's Codex request unchanged against `https://api.openai.com/v1`), and sends `User-Agent: Galley (<system>; <machine>)` with no `originator` and no `ChatGPT-Account-ID`, plus a `session_id` header equal to the body's `prompt_cache_key` (added 2026-10-26: the plan backend routes a session's requests to the machine holding its prompt cache by this header, and neither `prompt_cache_key`, the `client_metadata` window id, `x-codex-turn-state` nor cookies do; without it nearly every request missed the cache, [ticket 08](../../.scratch/chatgpt-siwc/issues/08-session-id-header-for-prompt-cache.md); appended to the existing header line so the file's line count, and the `0008` / `0021` hunk positions, stay put). The token fetch waits at least 30 s for Core's reply over the Unix socket (`min_wait=30`, the larger of it and `connect_timeout`; added 2026-11-02, main chat ticket 122: a token near expiry is refreshed on the way to the request, Core's refresh may take its whole 20 s HTTP timeout, and the old `max(5, connect_timeout)`, 10 s on the plan preset, gave up on an 11 s refresh, outside GA's retry loop, so the morning review's turn ended at step 0; the Windows named pipe branch has no timeout and is unchanged; the three changed lines keep the line count). Plan errors are read by `error.code`, from the HTTP error body (`{"error": {...}}` or `{"detail": {...}}`) in `_stream_with_retry` and from `response.failed` / `error` events through `_chatgpt_plan_parse_sse`, a line filter around `_parse_openai_sse`: `subscription_sharing_usage_limit_exceeded`, `_user_not_eligible`, `_unsupported_capability`, `_route_not_supported`, `_invalid_user`, `chatpass_v2_scope_not_authorized`, `chatpass_v2_invalid_authorization_context` and `token_revoked` end the call without a retry (GA otherwise retries 429, and its in-stream overload heuristic retries any text that mentions a rate limit), `subscription_sharing_usage_unavailable` / `_user_unavailable` take GA's normal backoff (HTTP: the 503 path; stream: `requests.ConnectionError`). Messages are English and name the code (usage limit: plan limit or the user's Galley limit plus `https://chatgpt.com/settings/usage`, no reset time; not eligible: use an API key provider; unsupported capability: `error.param`; `token_revoked`, the HTTP 401 a revoked sign-in gets (measured live 2026-10-20 after revoking the refresh token; disconnecting Galley in ChatGPT settings is expected to match): sign in again in Settings → Models; the rest: code and server message). Codes Galley does not know, and the codeless `{"detail": "..."}`, keep GA's handling. Until 2026-10-20 the patch also carried the Codex CLI login (`codex_cli_rs` User-Agent and `originator`, `ChatGPT-Account-ID` from the JWT, WHAM quota hints on a final 429) and a `chatgpt_plan` flag choosing between the two routes; both went with that login (PRD decision 5, ticket 05), so the plan behaviour is the backend's only route and the flag is gone (the runner no longer sets it, the session no longer reads it). Since GA `9c63ffa` (upstream `c756c46` gives every Responses request a Codex CLI fingerprint from `_codex_client_metadata` and sets `store: False` itself): `_codex_client_metadata` returns the two ids the sign-in always sent (`x-codex-window-id`, `x-codex-installation-id`) before it writes any fingerprint header or turn metadata, so the sign-in keeps the request it was verified with (its `session_id` header as before, no `session-id` / `thread-id` / `x-codex-beta-features` / `x-client-request-id`); `0007`'s own `store` line is gone, upstream's body has it; the import line adds `socket` after upstream's new `platform`. The file keeps its name: the engine key it adds is still `codex_backend`. | Medium: upstream OpenAI request assembly changes can alter nearby contexts. Besides its helper block it edits `_stream_with_retry`'s HTTP-error branch (`0021` rewrites the `err =` line just below; keep `0021` after `0007`), adds two lines after `_openai_stream`'s `User-Agent` line and one after its `parse_fn`. Its early return is the first line after `wid, tid, iid = …` in upstream's `_codex_client_metadata`; `0033`'s sits right below it, so replay `0033` after `0007`. Any change in `0007`'s line count shifts the zero-context `llmcore.py` hunks of `0008` and `0021`: re-export them via a commit-chain replay. | Remove when upstream supports a host-supplied ChatGPT-plan access token, the Codex request contract against `api.openai.com`, and plan error codes directly. |
| `0009-managed-feishu-config-env.patch` | `frontends/fsapp.py` | Let Galley's managed IM launcher inject Feishu app config from process memory, keep Feishu media temp files under Galley managed state, observe reconnect retries, tear down the lark websocket connection / event-loop tasks on each reconnect cycle so dead connections don't linger as zombies that divide by zero, log the lark-oapi hook path, and keep final-turn cards showing the turn summary/detail panel before final output. | Medium: touches config loading, temp path constants, an optional status hook, final-turn card rendering, and lark-oapi websocket lifecycle internals (module-level event loop, `_disconnect`). Re-verify `_teardown_lark_client` and the `GalleyStatusWsClient` private seams (`_connect`/`_reconnect`/`_try_connect`) before upgrading lark-oapi. | Remove when upstream Feishu frontend supports explicit config, temp paths, reconnect status callbacks, final-turn card summary panels, and a clean connection stop API. The final-turn card panel part is off the run path since `0029` (its row). |
| `0010-managed-keychain-state-path.patch` | `assets/code_run_header.py` | Keep Galley-managed keychain secrets under `managed-ga-state/ga_keychain.enc` instead of the user's real home `~/ga_keychain.enc`, so secrets written by any keychain-using SOP (e.g. Sophub self-bootstrap) stay inside the managed state root and don't collide with an external GA checkout's keychain. Applied at the `code_run` preamble so the in-memory `keychain` module is rebound (`_PATH` + rebuilt `keys`) before the agent imports it. Attach mode has no `GALLEY_GA_STATE_ROOT`, so the block is a no-op there. | Low: appends a tail block to the code_run preamble after the `sys.path.append` line; only runs when the agent emits a `code_run` that imports `keychain`. | Remove when GenericAgent upstream keychain respects an explicit state root / profile path, or when `code_run_header.py` is restructured so keychain is no longer importable at preamble time. |
| `0011-managed-feishu-owner-binding.patch` | `frontends/fsapp.py` | Owner-locked access for the Galley-managed Feishu bot: with Galley-injected config (`GALLEY_FEISHU_CONFIG_JSON`), an empty allow-list means "locked awaiting pairing" instead of public access; a p2p text message matching `fs_owner_bind_code` binds the sender as the sole allowed user (wrong codes are ignored silently, the code is invalidated after 10 wrong attempts) and reports `ownerOpenId` through the status hook, which now forwards extra keyword fields. File-based (non-managed) config keeps upstream semantics untouched. | Medium: touches `_load_config` / `_feishu_config` / `_handle_message_impl` / `_emit_galley_status`, which patch 0009 also touches — rebase 0009 first, then this. Binding relies on `message.chat_type == "p2p"` from lark-oapi event models; re-verify on lark-oapi upgrades. | Remove when the upstream Feishu frontend supports explicit per-user access control / owner pairing. |
| `0012-managed-feishu-file-marker-echo.patch` | `frontends/fsapp.py` | Stop messaging Feishu users "文件不存在: filepath" when the model echoes `FILE_HINT`'s literal `[FILE:filepath]` example (or another bare-word placeholder) in its reply: filter the known placeholder set and log-skip bare words that are not existing files, keeping the user-facing warning for real-looking (separator-containing) paths that are genuinely missing. Mirrors the placeholder guard the upstream WeChat frontend already has (`wechatapp.py` `bad` set). | Low: replaces only the `_send_generated_files` loop body. | Remove when upstream fsapp gains the same placeholder/echo guard as wechatapp. |
| `0013-managed-feishu-report-turn-guard.patch` | `frontends/fsapp.py` | Card isolation for the Galley proactive completion reporter (`runner/im_reporter.py`): while the reporter drains its synthetic report turn, a user task registered in the same window must not stream the report turn's steps into its own card. GA doesn't tag turns with a task identity, so the reporter marks its window via a module flag (`_GALLEY_REPORT_TURN_ACTIVE`) and `_make_task_hook` returns early while it is set. No-op for upstream/file-based use: the flag is only ever set by Galley's reporter. | Low: adds one module constant and a two-line early return at the top of `_make_task_hook`'s hook; patch 0009 also touches nearby card code — rebase 0009 first. | Remove when GA tags agent turns with the originating task (letting card hooks filter by task identity), or if the reporter moves off synthetic in-conversation turns. Since `0029` the hook it guards is off the run path (each run reads its own display queue): drop it with the old card code at the next re-export of the fsapp patches. |
| `0014-managed-telegram-galley-integration.patch` | `frontends/tgapp.py` | Galley managed-integration seams for the upstream Telegram frontend, mirroring the Feishu 0009+0011 pair in one patch (both concerns land together): env-injected config (`GALLEY_TELEGRAM_CONFIG_JSON`: `tg_bot_token`, `tg_allowed_users`, `tg_owner_bind_code`), an optional `GALLEY_STATUS_HOOK` status pipe (running via `post_init` after getMe accepts the token, reconnecting/error with a 3-strike startup limit, immediate error on `InvalidToken`), callable `main()` / `check_config()` entrypoints for the launcher, and owner-locked access: with managed config an empty allow-list means "locked awaiting pairing", a private-chat text matching the bind code binds the sender as sole allowed user (silent wrong-guess handling, code invalidated after 10 wrong attempts) and reports `ownerOpenId` through the hook. File-based (non-managed) config keeps upstream semantics untouched. | Medium: restructures the `__main__` block into `main()` and touches the per-handler access gates; upstream changes to the polling loop or handler registration will need a manual rebase. Binding relies on `update.message.chat.type == ChatType.PRIVATE` from python-telegram-bot v20 models. | Remove when the upstream Telegram frontend supports explicit config injection, connection status callbacks, and per-user access pairing. |
| `0015-managed-extension-galley-branding.patch` | `assets/tmwd_cdp_bridge/manifest.json`, `assets/tmwd_cdp_bridge/content.js`, `assets/tmwd_cdp_bridge/background.js`, `assets/tmwd_cdp_bridge/popup.html`, `assets/tmwd_cdp_bridge/popup.js`, `assets/tmwd_cdp_bridge/icons/*` (new, binary) | De-intrude and rebrand the managed browser extension. The load-bearing decision is **bridge status belongs on the toolbar, not injected into the user's pages** — so the upstream always-on in-page `ljq_driver: 已连接` badge is removed outright. (It also covered page content, swallowed clicks, and claimed "connected" regardless of real bridge state. Those were the evidence, not the reason: upstream fixed the first two and made the third truthful in `e519734` on 2026-08-13, and the removal still stands, because a quieter injected node is still an injected node and a second indicator for a state the toolbar already shows. Do not re-open this on the strength of upstream polishing its badge.) Also rename the display name to "Galley Browser Bridge" with the Galley app icon set (16/32/48/128, from `core/icons/`), surface the real WS connection state on the toolbar icon badge (`ON` only while connected, via a new `bridge_status` extension-internal command; the idle state reads `待命（Galley 未运行）`, not an alarming "disconnected"), and turn the popup into a status panel with cookie copy behind an explicit button instead of auto-copying cookies to the clipboard on open. Wire protocol, folder name, and DOM marker ids are unchanged, so the extension stays usable by an external GA. | Medium: same extension files as 0006; zero-context hunks assume 0006 is applied first — keep 0015 after 0006 in the stack. Upstream is actively working on the same badge (`e519734`, 2026-08-13, which conflicted here), so expect the `content.js` deletion to keep colliding. The icon PNGs are git binary hunks: they carry `index` lines (required for binary apply) and re-add the files whole on replay. | Remove when upstream stops injecting page UI on its own **and** ships an equivalent truthful toolbar status **and** the branding / icon / popup-cookie parts become unnecessary — all three, since this patch is three concerns in one. Upstream improving the in-page badge is not a trigger. |
| `0016-managed-native-thinking-tags.patch` | `llmcore.py` | Stream native model reasoning **in-band, tagged, live**. Upstream yields native reasoning **untagged** into the same character stream as the answer on two channels: Anthropic `thinking_delta` (`_parse_claude_sse`, since `d8d90ee`) and OpenAI-compatible `reasoning_content` / `reasoning` (`_parse_openai_sse` chat_completions branch). Frontends tell reasoning from answer only by the `<thinking>` tag convention (`runner/workbench_bridge.py` `_TAG_PATS`, the GUI's streaming strip, the IM frontends' `clean_reply`), so untagged deltas render as body text and, on the display-stream-built `done` text, land in the final reply. `core/src/commands/managed_model.rs` ships `"thinking_type": "adaptive"` as the Anthropic-protocol default, so this is every managed Anthropic session. A small helper (`_GalleyThinkTag`) opens `<thinking>` at the first non-whitespace reasoning text (a whitespace-only block emits nothing), passes each delta through as it arrives, and closes: Anthropic at every `content_block_stop`, before an SSE `error` exit, and after the loop; chat_completions before the first non-empty `delta.content`, at the first `tool_calls` delta, and after the loop (`[DONE]` or exhaustion). A literal `</thinking>` in the reasoning is yielded as `</ thinking>` even when split across deltas (a tail that is a proper prefix of `</thinking>` is held back and flushed at the next delta or close). Display only: the returned content blocks (and so history, `response.thinking`, tool calls) are byte-identical to upstream's. First version (2026-08-03) buffered each Anthropic block and emitted it once at `content_block_stop`, so reasoning was never visible live; rewritten 2026-09-23 for the live reasoning preview. Not covered: the Responses-API branch (upstream never streams its reasoning), the JSON parsers, and exits by a transport exception or Stop, which can leave the tag open at the stream tail. All four managed IM frontends (Feishu, Telegram, WeChat, Discord) run `verbose = False` (set by Galley's launcher, `runner/managed_im_supervisor.py`) and never see LLM deltas; only the desktop bridge streams them. | Low-Medium: touches `_parse_claude_sse`'s delta / `content_block_stop` / `error` handling (same function patch `0017` touches — keep `0016` before `0017`; `0016`'s init line sits *above* `stop_reason = …` so it never collides with `0017`'s insertion *below* it) and the chat_completions loop of `_parse_openai_sse`. Any change in `0016`'s line count shifts `0017`'s and `0021`'s zero-context hunks: re-export them via a commit-chain replay, never by hand. | Remove when upstream tags or channels native thinking itself. |
| `0017-managed-compat-usage-accounting.patch` | `llmcore.py`, `frontends/cost_tracker.py` | Correct input-token accounting for Anthropic-COMPATIBLE providers (e.g. Zhipu GLM, Galley's managed `anthropic`-protocol presets): they send zero/absent usage at `message_start` and the full cumulative usage on the final `message_delta`, which upstream only reads `output_tokens` from — so the input side was never counted (Galley telemetry showed `↑0`, `/cost` likewise). llmcore gains a delta-side input fallback (recorded only when `message_start` carried no input, so real Anthropic streams don't double-count; `output_tokens` zeroed so the `[Output]` print stays the only output accounting, and the extra `[Cache]` print keeps subagent log scanning consistent). cost_tracker counts a messages-mode request only on the call that carries usage, keeping `requests` at one per LLM call on both provider shapes and stopping the zeroed placeholder from clobbering `last_input`. | Low-Medium: touches `_parse_claude_sse`'s `message_start`/`message_delta` handling (same region patch 0016 touches — keep 0016 before 0017) and cost_tracker's `record_patched`. | Remove when upstream records the input side from `message_delta` usage itself, or when compat providers report real usage at `message_start`. |
| `0018-managed-discord-galley-integration.patch` | `frontends/dcapp.py` | Galley managed-integration seams for the upstream Discord frontend, following the `0014` Telegram template but **keeping** dcapp's per-channel agent routing, `@`-mention activation, active-set TTL, and thread handling (a Discord channel = one supervisor context) while **replacing** its access control: env-injected config (`GALLEY_DISCORD_CONFIG_JSON`: `discord_bot_token`, `discord_allowed_users`, `discord_owner_bind_code`, optional `proxy`), an optional `GALLEY_STATUS_HOOK` status pipe, callable `main()` / `check_config()`, and DM-only owner pairing (a guild-visible bot must never pair in a channel) whose wrong guesses are rate-limited **per user** (5 attempts) instead of invalidating the code globally, which in a shared server would be a DoS button. Also carries the upstream debts the channel form makes mandatory: a real agent close protocol (stop event + a `str`-subclass sentinel that survives upstream `run()`'s `task.get("images")`-before-`isinstance(task, str)` ordering + thread join) with the agent LRU cut from 200 to 12 and eviction/restart releasing the channel's active flag with an explanatory notice (that release and both notices are superseded by `0026`: activation survives restarts and evictions, and the channel's conversation is picked back up from its engine log); a connection state machine (permanent `LoginFailure` / `PrivilegedIntentsRequired` / gateway 4004·4013·4014 / HTTP 401 report `error` and exit instead of backing off forever, transient errors report `reconnecting` with a 3-strike startup limit, `on_ready` reports `running` with `botId`, stop closes the client and joins every agent); state files (active-channel JSON, attachment scratch) moved to the Galley-injected `GALLEY_DISCORD_STATE_DIR`; message logging reduced to event metadata (no bodies); attachments downloaded into a per-turn scratch dir removed when the turn ends; and `1900`-char splitting that closes and reopens a ``` fence across the cut. Adds two seams for the Galley runner: `GALLEY_AGENT_HOOK(agent, chat_id)` on every freshly created channel agent (per-channel supervisor id `galley-im/discord/ch:<id>`) and `DiscordApp.deliver_text()`, a strict send that raises instead of swallowing so the completion reporter cannot mark an undelivered report delivered. File-based (non-managed) config keeps upstream semantics, DM conversation included. | Medium-High: rewrites `DiscordApp.__init__` / `_get_agent` / `_handle_message` / `start()` and the `__main__` block; upstream changes to the activation flow, agent cache, or reconnect loop need a manual rebase. Depends on upstream `agentmain.GenericAgent.run()`'s sentinel branch shape and on `discord.py` exception names (looked up via `getattr`, so a rename degrades to "transient" rather than crashing). | Remove when the upstream Discord frontend supports explicit config injection, connection status callbacks, owner pairing, an agent close protocol, and an explicit state directory. |
| `0019-managed-im-strip-next-suggestion.patch` | `frontends/chatapp_common.py`, `frontends/fsapp.py` | Adds `next-suggestion` to both IM display tag-strip lists. The Galley workbench composer's ghost-text tag was mandated by the shared managed runtime prompt and leaked verbatim into every IM reply (2026-08-13 Discord/Feishu dogfood). The root fix removes the mandate from IM compositions core-side (`compose_im_runtime_prompt`); this patch is the defensive layer — a model can still imitate the tag from pre-fix conversation history. | Low: one comment + one tuple entry per file; rebases trivially unless upstream reshapes the tag lists. | Remove if the strip lists become Galley-configurable upstream, or if the suggestion feature is redesigned to be consumed on IM surfaces (deferred: IM suggestion buttons). |
| `0020-managed-windows-no-console-spawns.patch` | `frontends/workspace_cmd.py`, `assets/ga_ultraplan.py` | Suppress flashing console windows on Windows (Galley issue #23): the bridge runs with `CREATE_NO_WINDOW`, so any console-subsystem child it spawns without `creationflags` gets a freshly allocated visible console. Adds `CREATE_NO_WINDOW` (`0x08000000`) to `workspace_cmd`'s `cmd /c mklink /J` call — the literal blank CMD window at project-workspace session create/restore — and to the UltraPlan daemon `Popen`. The runner-side siblings (git probe, galley CLI) are fixed directly in `runner/process_command.py`; upstream `ga.py` / `agentmain.py` / `code_run_header.py` already carry the flag, these two were the leftovers. | Low: one-line kwargs additions inside existing calls; `workspace_cmd.py` is also touched by `0001` (different function) — keep after `0001`. | Remove when upstream passes `CREATE_NO_WINDOW` on these spawns itself (candidate for an upstream PR). |
| `0021-managed-retry-after-value-in-error.patch` | `llmcore.py` | Put the server's actual `Retry-After` value into the give-up error text. Upstream's `max_retry_after` cap (default 60s) makes `_stream_with_retry` surface `!!!Error: HTTP 524 (retry-after > 60s)` when a relay asks for a longer wait, but the message drops the value the relay sent, so a user cannot tell whether raising the cap (Settings -> Models advanced `max_retry_after`, exposed 2026-09-14) would ever be enough. Now reads `(retry-after 120s > 60s cap)`. | Low: one-line rewrite of the `err =` line in `_stream_with_retry`; `0007` inserts its plan-error line (`if plan_err: body = plan_err[1]`) just above — keep after `0007`. | Remove when upstream prints the `Retry-After` value itself. |
| `0023-managed-discord-conversation-ux.patch` | `frontends/dcapp.py` | Discord conversation UX aligned with the desktop (`docs/devlog/2026-09-30-discord-conversation-ux.md`), display layer only: access control, activation, pairing, the agent close protocol and the connection state machine are untouched. **Run status message**: upstream's per-run 「思考中...」, per-step 「步骤N：」 and 20-second 「⏳ 还在处理中」 messages (each one a push) become one status message per run, replied under the triggering message (`mention_author=False`) and edited in place at most every 1.5 s: last settled step as `NN summary` / `·· 思考中` (plus ` · 已 M 分钟` once a step passes 60 s), or `·· 排队中` while queued (the `已完成 N 步` line above the step and the ` · 仍在运行` tail were dropped after the Telegram dogfood, `.scratch/telegram-ux/issues/06-quieter-status-message.md`: the step number already gives the count and 思考中 already says it runs); liveness is Discord's typing indicator. It is deleted once the answer lands; the answer is the closing step only (`outputs[-1]`), not every step's narration, with nothing above or under it (the `-# N 步 · 用时 X` subtext first line it carried until 2026-10-21 went with IM polish 01, `.scratch/im-polish/issues/01-telegram-discord-process-button.md`; the 过程 button under its last part went on 2026-11-11, `.scratch/im-answer-only/issues/01-remove-process-entry.md`: asked, the agent says how it went). A stop freezes the status message as `⏹ 已停止 · N 步 · 用时 X`. `user_tasks[chat_id]` becomes the channel's ordered run list, so a second message no longer overwrites the running run's registration and the first run's `finally` no longer pops the second's; a queued run reads its display queue only once it heads the channel. Adds `DiscordApp.deliver_embed()`, a strict embed send for the completion reporter (same contract as `deliver_text`). **ask_user, stop, commands**: ask_user is captured from `agent._turn_end_hooks` (tgapp's seam; the event is tagged with the asking task's display queue, so a completion-reporter turn's ask is never claimed by a user run) and posted as a question message whose buttons follow the desktop `candidateLayout` thresholds (row: candidate labels; list: numbered text + number buttons; more than 25 or multi-select: numbered text, answered by typing). A click, or the next plain message typed in the channel, answers it: the question is edited into an echo (chosen one ✓, the rest `-#`) and the continuation run carries the step count and elapsed time. Stopping is text `/stop` only: the status message carries no button, it freezes as the receipt and 「⏹️ 正在停止...」 is no longer posted; a 停止 button left by an earlier version is acknowledged silently and stripped when clicked, stopping nothing. `/btw` and `/review` work instead of falling through to help (`/review` is sent raw so GA's own slash interception sees it); `/help` lists the exit words. Buttons are render-only views routed by `custom_id` in `on_interaction`, so a click on a button left by an earlier process is acknowledged and its buttons removed instead of failing; since 2026-11-11 that includes the 过程 button (`galley-dc:proc`) answers carried, silently, with no ephemeral reply. | Medium: rewrites `DiscordApp.run_agent` / `handle_command` and `send_done`'s file loop, adds module helpers and methods. **Depends on `0018` in front**: it edits code `0018` introduced (`_deactivate_channel`, `_retire_agent`, `_get_agent`, the `deliver_text` neighbourhood, `get_app`'s docstring), so keep `0023` after `0018` and re-export it whenever `0018` changes. `0026` is stacked on it: re-export `0026` on top of every new `0023`. Couples (tracked as `docs/ga-baseline.md` Contract Surface item 15) to GA's display-queue item shape (`next` / `done` with `turn` and `outputs`, `agentmain.py` `run()`), the ask_user exit payload (`ga.py` `ask_user`, `agent_loop.py` EXITED branch), `agent._current_queue`, and `review_cmd`'s `/review` interception. `runner/im_reporter.py` reads `app.user_tasks.get(chat_id)` truthiness and calls `deliver_embed`. | Remove the overlapping parts when the upstream Discord frontend ships an equivalent run status presentation, ask_user buttons and a `/stop` receipt; `deliver_embed` goes with `0018`'s reporter seams. |
| `0024-managed-telegram-conversation-ux.patch` | `frontends/tgapp.py`, `frontends/galley_im_display.py` (new) | Telegram conversation UX aligned with the desktop (`docs/devlog/2026-09-30-telegram-conversation-ux.md`; `0023` is the mother implementation), display layer only: access control, pairing, `main()`'s connection state machine, `_emit_galley_status` and `check_config` (all `0014`'s) are untouched. **Live status message, then one answer**: upstream's per-step formal messages (`LLM Running (Turn k) ...` title, `<summary>` quote block, 🛠️ echo, each one a push) become one live surface per run: a silent status message (`disable_notification`, plain text), in private chats and groups alike, the same shape as `0023`'s Discord status message. It is edited in place only when its text changes, at least 1.5 s apart: last settled step as `NN summary` / `·· 思考中`, plus dcapp's ` · 已 M 分钟` once the current step has run a full minute (no seconds readout; back to zero when a step settles) / `另有 K 条消息排队中`, or a bare `·· 排队中` while GA is on another task. It is deleted once the run's message is out, and frozen into the stop receipt when the run is stopped. Private chats first used a `sendMessageDraft` draft; the first dogfood round dropped it (2026-09-30): the client reserves a streaming area for a draft and pushes the chat up, leaving a blank gap. The run then posts one new message: the answer is the closing step only (`outputs[-1]`, dcapp's cleaning, `[FILE:]` shown as file names) with nothing above or under it; later parts and files arrive silently, and it quotes the trigger only when something landed after it (the run's own status message does not count when it went out right below the trigger). Markdown tables become lists, headings bold lines, `>` runs quote blocks; rules go, bullets become •. **No 过程 button** (2026-11-11, `.scratch/im-answer-only/issues/01-remove-process-entry.md`; until 2026-10-21 the process was a fold header on top of the answer, then a 过程 inline button under it, kept in memory only): nothing goes under the answer, and its last part keeps no room. A tap on a 过程 / 收起过程 button an earlier answer still carries (`proc:`, `handle_process_callback`) passes the same access gates, is acknowledged silently and loses its button; the text stays as it is, and a failed strip is logged. `ctx.user_data['stream_task']` becomes a global ordered run list (one agent, FIFO), and only its head reads its display queue. **ask_user, stop, commands**: ask events are claimed by display queue (a completion-reporter turn's ask is never claimed; the global `_ask_menu_events` queue is gone), questions without candidates are posted too, buttons follow the desktop `candidateLayout` (row: one full-text button per row; list: numbered text, number buttons 8 per row; more than 50: numbered text, no buttons), and multi-select keeps upstream's toggles with 「提交」; `none of these above` and its cancel message are gone. A click, or the next plain text message, answers (echo: chosen ✓, the rest italic; a typed answer ticks nothing) and the continuation carries the step count, elapsed time and step summaries. `/stop` stops the running run only (receipt `⏹ 已停止 · N 步 · 用时 X` in the frozen status message, no 「⏹️ 正在停止...」; 「当前没有在跑的任务」 otherwise, never aborting a reporter turn); `/new`, `/restore` and `/continue n` end the running run as stopped instead of cancelling the newest display, so no task keeps running unseen, and queued runs go on. Adds two seams for `runner/im_reporter.py`: `answer_text(raw)` and `markdown_v2_segments(text)`. `frontends/galley_im_display.py` is Galley's platform-neutral helper file (`0023`'s dcapp helpers under public names, plus `still_running_suffix` and `tables_to_lists`); dcapp keeps its own copies for now. | Medium: rewrites tgapp's display layer (the stream session, turn coordinator and `_stream` are deleted) and the run-starting tails of the message, callback, photo and command handlers. **Depends on `0014` in front**: its hunks sit next to `0014`'s access gates in `handle_msg` / `handle_ask_callback` / `handle_photo` / `handle_command` and keep `0014`'s bind flow, so re-export `0024` whenever `0014` changes. The new file carries no upstream risk; it imports `chatapp_common` (`clean_reply`, `strip_files`, with the `0019` tag list). Couples (tracked as `docs/ga-baseline.md` Contract Surface item 15) to the display-queue item shape with `inc_out=True` (incremental `next`, whole step texts in `outputs`), the ask_user exit payload through `_turn_end_hooks`, `agent._current_queue` and `agent.is_running` (claiming asks, `·· 排队中`, `/stop`), `review_cmd.handle`, and `continue_cmd`'s reset aborting through `agent.abort()` (probed by an instance-level wrapper for the duration of one `/continue n` call). `runner/im_reporter.py` reads `answer_text` / `markdown_v2_segments`, `clean_reply`, `_render_file_markers` and `split_text`; `runner/im_resume.py` wraps `_send_answer` / `_post_ask` / `_reply_markdown` / `_reply` and passes `_reply_markdown`'s keyword arguments through. | Remove the overlapping parts when the upstream Telegram frontend ships an equivalent single-answer presentation, a run queue that `/stop` and `/new` respect, and ask_user without the global event queue; the reporter seams go with the reporter. Moving dcapp onto `galley_im_display.py` (split into its own patch ahead of `0023`) goes with the IM chrome localisation (`.scratch/im-chrome-i18n/`); until then, display-only fixes to dcapp re-export `0023` in place. |
| `0025-managed-abort-wakes-on-macos.patch` | `agentmain.py` | `GenericAgent.abort()` wakes a recv() still waiting for response headers on macOS (`docs/devlog/2026-09-30-macos-abort-wake.md`). Upstream's `abort()` shuts the in-flight socket down and then force-closes it with CPython's `_real_close()` (`3d62523`: on Windows only the close wakes a blocked recv). On macOS that immediate close races the shutdown's wake-up: a request the relay has not answered yet stayed blocked until `read_timeout` (180 s in Galley's model presets) in 6 of 13 repro trials, so desktop Stop and every IM channel's `/stop` looked stopped while the next task queued behind it (Telegram, 2026-09-30). The close now runs on Windows only (`os.name == 'nt'`); on macOS the shutdown alone woke 22 of 22 trials (Linux untested; shutdown normally wakes a blocked recv there). | Low: two lines re-indented under an `if` in `abort()`'s socket block; any upstream edit to that block conflicts loudly. `runner/tests/test_managed_ga_abort.py` loads `abort()` from the payload source and pins the per-platform calls. | Remove when upstream stops force-closing right after the shutdown off Windows (or wakes the recv another way that holds on macOS); an upstream PR is drafted in `docs/devlog/deferred.md`. |
| `0026-managed-discord-restart-continuity.patch` | `frontends/dcapp.py` | A Discord channel keeps its activation and its conversation across a restart (「重启 Channels」, an app restart) and an agent-cache eviction (`.scratch/discord-ux/issues/06-restart-continuity.md`). Supersedes `0018`'s release: the startup release of every persisted active channel (`_stale_channels`, 「服务已重启…」) and the eviction's deactivation and 「上下文已释放」 notice are gone; activation keeps upstream's 30-day TTL. Each active-channel entry gains `log`, the basename of the `model_responses_<logid>.txt` file the channel agent writes (`agent.log_path`): a file pointer, never conversation content (constitution rule 4; the conversation is already in the engine's own log). It is written once that log exists, at the end of every run, before an eviction, and after a resume that had to copy. `/new` moves the agent onto a fresh log (`continue_cmd.begin_fresh_session`) and drops the mapping until something is said; `/continue N` keeps chatapp_common's list and reply, then moves the channel onto a copy of the restored log (`continue_copy`), so the mapped log always holds exactly the conversation the agent has. `/restore` only appends working-memory lines and leaves the log accurate, so it changes nothing. Entries without `log` (upstream, pre-`0026`) load as active with a fresh context. A new channel agent resumes from its mapped log on its own worker thread before serving any task (tasks queue behind it, the event loop and the completion reporter never wait on the read, slash commands wait for it): `continue_inplace(..., restore_wm=True)`, re-deriving working memory from the same log, because backend history is trimmed as it grows and the `<history>` digest is what carries early context past the trim, as it would have in-process. A lock that is still fresh (< 30 s) but carries dcapp's `galley-discord:` agent_id and another pid was left by the previous dcapp process, which is gone (`supervisor.lock` runs one dcapp per state dir), so it is taken over instead of waiting out `_STALE_AFTER`; a log held by another live process falls back to `continue_copy`. A mapping that cannot be picked back up (missing, empty, unparseable) leaves a fresh log and puts `-# 之前的对话没接上，这是新的上下文` once at the top of the channel's next answer or question. An evicted agent is marked `_galley_closed`, so the completion reporter's `DiscordChannel.agent()` resolves the channel's next agent through `app._get_agent` instead of queueing a report turn on a closed one. Copy: activation `✅ 已激活，本频道的发言都会交给 Galley` over `-# 频道成员都能看到回复 · 发「退出频道」可退出`; one exit receipt `✅ 已退出，重新 @ 我即可激活` for both exit-word sets (each exits the channel or thread it is sent in); `/help`'s last line `退出频道 - 停止在本频道或子区响应`. | Medium: edits code `0018` and `0023` introduced (`_ChannelAgent`, `DiscordApp.__init__`, the active-channel helpers, `_get_agent` / `_retire_agent` / `_close_agent_async`, `handle_command`, `run_agent`'s `finally`, `_finish_run` / `_send_answer` / `_post_ask`, the exit branch, `DISCORD_HELP_TEXT`), so keep it after both and re-export it whenever either changes: it is zero-context, so a line-count change in `0023` makes its pure-add hunks land off by that many lines without `git apply` failing. Couples (`docs/ga-baseline.md` Contract Surface item 15 (f)) to `agent.log_path` and agentmain's `model_responses_<logid>.txt` naming, `llmcore._write_llm_log`'s framing and the native clients' Prompt / Response bodies (parsed by `continue_cmd`), and `continue_cmd`'s `continue_inplace` / `continue_copy` / `begin_fresh_session` / `session_occupant` / `restore` / `list_sessions`, plus the private `_lock_path` and the lock file's `pid` / `agent_id` fields. `runner/im_reporter.py` reads `_galley_closed` and restores the active channels' routing on its first tick after dcapp's app exists. | Remove when the upstream Discord frontend picks a channel's conversation back up across restarts itself; drop the `/new` and `/continue N` log moves once upstream's IM frontends retarget the agent's log on those commands. |
| `0027-managed-url-version-qualifier.patch` | `llmcore.py` | Recognise an API base whose version segment carries a qualifier (galley#32). `auto_make_url` only counted all-digit segments (`/v1`, `/v2`) as a version, so Google Gemini's documented OpenAI-compatible base `https://generativelanguage.googleapis.com/v1beta/openai/` got a second version inserted (`…/v1beta/openai/v1/chat/completions`) unless the user pinned the exact URL with a trailing `$`. A segment now counts when it is `v` + digits + an optional lowercase alphanumeric qualifier (`v1beta`, `v1beta1`, `v2alpha`); words that merely start with `v` (`vendor`, `video`, `version`, a bare `v`) and an uppercase `V1` still do not. "Test model" and the model list run in the engine since 2026-12-07 (`runner/managed_model_probe.py`) and use this function themselves, so they resolve the same URL as a conversation. | Low: one regex in `auto_make_url`, top of the stack; no other patch edits that function (`0007` only bypasses it for the Codex backend). `runner/tests/test_managed_ga_url.py` loads `auto_make_url` from the payload source and checks its cases. | Same bug upstream (`llmcore.py:137` unchanged at upstream `2538ad9`, 2026-09-29): remove when upstream recognises qualified version segments. |
| `0028-managed-remote-driver-default-tab.patch` | `TMWebDriver.py` | A remote `TMWebDriver` client keeps a live default tab (`docs/managed-ga-runtime/browser-control.md`, resident browser bridge). Since Galley Core hosts a resident TMWebDriver master in managed mode, every GA session's driver comes up in upstream's remote mode. Upstream's remote client never sees tab registrations, so its `default_session_id` stayed `None`: each `execute_js` sent the session id `"None"`, which the master only resolves after its 3 s dead-session wait (a `web_execute_js` with DOM monitoring makes about four such calls), and `web_scan` / `web_execute_js` reported `active_tab` / `tab_id` as `None`. The remote branch of `get_all_sessions` now adopts the first live tab when the current default is not among the live tabs, which is what a master does on its own (`_register_client` sets the first registered tab; `execute_js` falls back to the first live one). Every GA web tool calls `get_all_sessions` before `execute_js`, so this one site covers them. A tab the model switched to stays the default while it is live. | Low: one method, remote branch only, top of the stack; `0006` touches the same file but not this method. `runner/tests/test_managed_ga_remote_driver.py` loads the method from the payload source and checks adopt / keep / no-tabs. | Same behaviour upstream (`TMWebDriver.py` remote `execute_js` / `get_all_sessions` unchanged at upstream `2538ad9`, 2026-09-29): remove when upstream's remote client tracks a default tab itself, or Galley stops hosting a resident master. |
| `0029-managed-feishu-conversation-ux.patch` | `frontends/fsapp.py` | Feishu conversation UX aligned with Telegram / Discord (`.scratch/im-polish/issues/03-feishu-conversation-ux.md`, PRD ruling 3; `0024` is the mother implementation), display layer only: config injection, the long connection, owner pairing and the FILE-marker guard (`0009`, `0011`, `0012`) are untouched. **Typing, then one card**: upstream's status card (sent when a run starts, then patched step by step with `Turn N · summary` panels and the answer under a rule) is gone from the run path; while a run works, the user's message (the `@` message in a group) carries a `Typing` reaction (`im.v1.message_reaction` create / delete, scope `im:message`; 2026-10-20 device probe: no push, no change in the chat list, no trace once removed), taken down in a `finally` once the run's message is out, its stop receipt or its error included, and never left behind by an add still on its way. The run then posts one new card (card JSON 2.0): the closing step only (`outputs[-1]` through `galley_im_display.answer_body`, `[FILE:]` shown as file names), `config.summary` set to its first line so the chat-list preview starts with the answer, Markdown tables rewritten as lists (`tables_to_lists`: a Markdown component shows at most four tables and pages after five rows), `#` to `######` headings as bold lines (tgapp's rewrite, `**` inside dropped, each its own paragraph since card Markdown may ignore a single newline: a level-one heading is 26 px; ticket 04) and image syntax as links; quotes, rules, lists and code go as written. Nothing closes the card (2026-11-11, `.scratch/im-answer-only/issues/01-remove-process-entry.md`: until then a folded `collapsible_panel` 「过程」 did from two steps on; cards already sent keep theirs, which the client still opens). Answers over 4000 characters split into several cards. A card Feishu refuses goes as text. **Quote rule** (ticket 04, `.scratch/im-polish/issues/04-feishu-followups.md`; tgapp's `_should_quote`): a run's answer (its first part), question, stop receipt or error replies to its trigger (回复消息, `im.v1.message.reply`, scope `im:message`; the reply shows the message it answers, in a p2p chat and a group alike) only when something else landed in that chat after the trigger, and goes as a new message right below it. Feishu's message ids are not ordered, so fsapp counts per chat what it sees land: every incoming message (gated or not, before the access gates), the run's own messages, its generated files (once, after they are out), and completion reports (`deliver_card` / `deliver_text`, sent to the owner's open_id: counted in the p2p chat that open_id writes from). A reply Feishu refuses (a recalled trigger, say) goes again as a new message. Generated files and command replies never reply. **Queue, stop, ask_user**: the refusal while a task runs and the 900 s timeout are gone; a global ordered run list (one agent, FIFO) is registered on the event thread, so GA takes messages in the order they came, and one worker thread reads only the head run's display queue, putting Typing on its message when its turn comes. `/stop` stops only the run GA is on (`agent.is_running` and `agent._current_queue`; a completion-reporter turn, a queued run or nothing running answers 「当前没有在跑的任务」 and aborts nothing), marked before anything blocks, and posts `⏹ 已停止 · N 步 · 用时 X`; `/new`, `/restore` and `/continue N` end a running run the same way first (`/continue N` marks it inside the `abort` it triggers, as the WeChat conversation does). ask_user events are claimed by display queue through `_turn_end_hooks` (a reporter turn's ask is never claimed); the question is a card: the asking step's narration, the question, the candidates numbered, and how to reply as a small last line (the app takes no card callbacks, so there are no buttons; the WeChat rule). The chat's next text or rich-text message answers it: an in-range number picks that candidate (fullwidth digits too), several numbers pick several on a multi-select question, anything else goes as typed; the question card is patched into its echo (chosen ticked, the rest grey, `已回复 · 已完成 N 步`), and steps and time carry on across the reply. Pictures and files never answer. fsapp now imports the top-level `chatapp_common` (as tgapp and dcapp do): `galley_im_display` imports it too, and a second module object under `frontends.chatapp_common` would install `/continue`, `/btw` and `/review` on the GA class twice. Adds seams for the runner: `_take_lead_notice` / `_restore_lead_notice` (`runner/im_resume.py`, the context-lost notice on the first answer or question), `busy()`, `answer_text(raw)`, `report_cards(title, body, footer)` and the strict sends `deliver_card` / `deliver_text`, which raise (`runner/im_reporter.py`). `_TaskCard`, `_make_task_hook` and `_build_step_detail` (with `0009`'s final-turn panel and `0013`'s report-turn flag) stay in the file but are off the run path. | Medium: replaces fsapp's `run_agent`, adds a `handle_command` override and a large Galley block in front of `FeishuApp`, and rewrites the run-starting tail of `_handle_message_impl` and counts each message just above `0011`'s access gates. **Depends on `0009`, `0011`, `0012`, `0013` and `0019` in front** (all edit `fsapp.py`): re-export `0029` whenever one of them changes the file's line count. Imports `galley_im_display` (`0024`): `answer_body`, `final_step_text`, `visible_text`, `extract_ask_user_event`, `fold_label`, `stopped_text`, `tables_to_lists`, `one_line`, `clip`. Couples (`docs/ga-baseline.md` Contract Surface item 15) to the display-queue item shape (`turn`, `outputs`), the ask_user exit payload through `_turn_end_hooks`, `agent._current_queue` / `agent.is_running`, and `continue_cmd.reset_conversation` aborting through `agent.abort()`; and to lark-oapi's `message_reaction` resource and request builders (`CreateMessageReactionRequest`, `Emoji`, `DeleteMessageReactionRequest`) and `message.reply` (`ReplyMessageRequest`, `ReplyMessageRequestBody`), 1.6.8. `_PendingAsk.answer` is platform-neutral and belongs in `galley_im_display.py` once the parallel `0024` change lands. | Remove the overlapping parts when the upstream Feishu frontend ships a single-answer presentation, a run queue that `/stop` and `/new` respect, and ask_user handling; the reporter seams go with the reporter. Delete `_TaskCard` / `_make_task_hook` / `_build_step_detail` (and with them `0013`) at the next re-export of the fsapp patches. |
| `0030-managed-tool-args-whitespace-runaway.patch` | `llmcore.py` | Cut a whitespace runaway in a tool call's arguments (main chat ruling 162, `.scratch/main-chat/issues/118-cut-a-whitespace-runaway-in-tool-args.md`; diagnosis in ticket 116). On 2026-10-21 a sub-task's `web_execute_js` call on the plan backend opened normally, then streamed 400k whitespace characters (380k tabs, 22k newlines) for 15 min 03 s. Nothing stopped it: the plan backend takes no output cap (`0007`), the read timeout only measures the gap between two chunks, and GA buffers function arguments without yielding, so the display sat on the step's summary. The arguments then failed to parse into `{"_raw": …}`, the tool reported a missing script, the model sent the call again, and the 400k characters stayed in history (an estimated 920k extra input tokens over the next two requests). Every streaming parser that buffers tool arguments now checks the buffer after each append: Responses `response.function_call_arguments.delta` and chat completions `tool_calls[].function.arguments` in `_parse_openai_sse` (the plan parser `_chatgpt_plan_parse_sse` runs through it), and Anthropic `input_json_delta` in `_parse_claude_sse`. `_galley_args_cut` looks only at the tail: when the last 2,000 characters are all JSON whitespace (space, tab, `\n`, `\r`; inside a string a newline or tab must be escaped, so such a run sits between tokens, where valid arguments never need 2,000 in a row), the parser stops reading. Returning ends `_stream_with_retry`'s `with requests.post`, which closes the unread response: no retry, no second request (a local probe with real `requests` saw the server's next writes fail at once). The arguments keep at most their first 800 characters, trailing whitespace dropped (`compress_history_tags`' cut for an old tool input), and the reply text gains `[!!! output truncated: tool call arguments ran into 2000 whitespace characters in a row and were cut to at most 800 characters]`, upstream's `response.incomplete` marker form, after any text already streamed (on the Anthropic path through upstream's own `warn` slot, a text block before the tool call). It names no `!!!Error:` / `[Error:` / `流异常中断` / `max_tokens !!!]`, so neither `MixinSession` nor `do_no_tool` treats it as a failed reply. The step then runs as before: the arguments parse, or fail to as `_raw`, and the tool says what is missing. Usage is not made up: a cut request ends before its usage event, so the cost tracker counts one request fewer, as on 10-21. Since GA `9c63ffa` (upstream `c7defaf`) `tc_buf` keeps a list of calls per index and starts a new one on a new id or name; the chat completions check acts on the current call (`cur`), so a runaway in a later call that shares an index is cut too (tested). Not covered: the non-streaming JSON parsers (the body arrives whole, within the non-stream read timeout), a runaway in the reply text or a text-protocol tool call (visible as it streams), and a string value of 2,000 spaces in a row, which would be cut. | Low: top of the stack; one helper block above `_parse_claude_sse` and four short hunks, each right after a line that appends to an argument buffer. `0016` added the `think` lines in the same two parsers and `0017` edits `_parse_claude_sse` too; zero-context hunks locate by line number, so re-export `0030` whenever an earlier `llmcore.py` patch changes the file's line count above it. `runner/tests/test_managed_ga_llmcore.py` streams normal arguments through all three branches and the 10-21 shape through a plan-backend Responses session, a chat completions session and the Anthropic parser. | Remove when upstream stops a tool-argument stream on a whitespace run, or bounds every request's output on its own. Same gap upstream at `a9a36b4`: it marks `response.incomplete` only when nothing was produced and parses failed arguments into `_raw`. |
| `0031-managed-request-deadline.patch` | `llmcore.py` | Cap every model request at 300 s from sending to the last line read (main chat ruling 188, `.scratch/main-chat/issues/140-cap-each-model-request-at-five-minutes.md`; the option B ruling 162 did not choose). On 2026-11-03 a sub-task's `web_execute_js` call on the plan backend streamed ~82 KB of looping junk into its arguments (not whitespace, so `0030` did not match) for 901 s; the 10-21 whitespace runaway `0030` now cuts ran 903 s. Both stopped near 900 s, apparently the server's own limit: the plan backend takes no output cap (`0007`) and the read timeout only measures the gap between two lines. Engine logs, 1,433 requests: median 9 s, p90 18 s, p99 73 s, the longest normal one 178 s; only those two passed 180 s. `_stream_with_retry` takes a `time.monotonic()` deadline (`_GALLEY_REQUEST_MAX_SEC`) at each attempt and checks it in its line probe (the `iter_lines` wrapper that already stamps TTFT), so one check covers every streaming parser (`_parse_claude_sse`, both `_parse_openai_sse` branches, `_chatgpt_plan_parse_sse` around the Responses one; the legacy `ClaudeSession` / `LLMSession` as well), tool arguments they buffer without yielding included. Past the deadline the probe drops the line, hands the parser `data: {"type": "message_stop"}` and stops: `_parse_claude_sse` then ends as a finished stream instead of adding its own `[!!! 流异常中断，未收到完整响应 !!!]`, and both OpenAI branches and the plan parser pass over the event. The parser builds its blocks from what it read, the probe's `cut` flag sends them through `_galley_deadline_cut`, and returning leaves `with requests.post`, which closes the unread response: no `empty response` ConnectionError, no retry, one request (a local probe with real `requests` saw the server's next write fail 25 ms after the client returned). `_galley_deadline_cut` keeps the first `_GALLEY_ARGS_KEEP` (800, `0030`'s cut) characters of each text block, each unsigned thinking block and each unparsed (`{"_raw": …}`) tool input, the input's trailing JSON whitespace dropped; signed thinking and arguments that parsed stay whole. The marker `[!!! 流异常中断，请求超过 300 秒被截断，正文与工具参数只留前 800 字符 !!!]`, upstream's interrupted-stream form, joins the last text block before the first tool call (`\n\n` first when that text is not empty), or becomes a text block there, and streams after what the parser yielded. A call then fails on its cut arguments and the model sends it again, as after `0030`; a reply without one reaches `do_no_tool`, whose `'[!!! 流异常中断' in content[-100:]` (`ga.py:502`) already answers `[ERROR] Incomplete response. Regenerate and tooluse.` instead of taking it as the final answer (the marker is 47 characters). Usage is not made up: the cut comes before the usage event, so the cost tracker counts one request fewer (an Anthropic stream has recorded its input side at `message_start`). With `0030` the line decides: `0030` stops reading on the line that completes its run, so the probe never checks the deadline again, and the deadline drops its line before the parser sees it, so `0030` never trips after it; one cut, one marker. Not covered: non-streaming requests (`r.json()` gets the body whole; the read timeout bounds the wait), and a gap with no line at all, which only the read timeout ends (180 s in Galley's model presets and for Sign in with ChatGPT, 40 s GA's stream default): a stream gone silent after 300 s still ends in upstream's Timeout retry. `MixinSession` (Galley creates none) reads `[!!! 流异常中断` in a last chunk as a partial failure and moves the next call to its next route. | Low: one helper block above `_stream_with_retry` and three one-line hunks in it (the attempt's deadline, the probe check, the `StopIteration` branch). Uses `0030`'s `_GALLEY_ARGS_KEEP` and `_GALLEY_ARGS_WS`: if `0030` is dropped, move them here. Zero-context hunks locate by line number, so re-export `0031` whenever an earlier `llmcore.py` patch (`0001`, `0002`, `0007`, `0008`, `0016`, `0017`, `0021`, `0027`, `0030`) changes the file's line count above it. Relies on `_parse_claude_sse` ending on `message_stop` while both OpenAI parsers ignore it, and on `do_no_tool`'s `流异常中断` check. `runner/tests/test_managed_ga_llmcore.py` runs, on a fake clock, a normal reply whose last line lands at 300 s and the 11-03 shape through a plan-backend Responses session, a chat completions session and an Anthropic session, a reply-text and a reasoning runaway, both sides of the race with `0030`, and checks that `ga.py` line. | Remove when upstream bounds a request's total time, or every route's output, on its own. Same gap upstream at `f47403a` (2026-11-03): `_stream_with_retry` has only the connect and read timeouts. |
| `0032-managed-official-anthropic-no-claude-code-identity.patch` | `llmcore.py` | Toward the official Anthropic API, send no Claude Code identity, Claude Code passthrough on or off (`.scratch/anthropic-official-identity/issues/01-no-claude-code-identity-on-official-api.md`; JC chose "only the official host" of three options). Amended in place on 2026-11-17 (`.scratch/model-test-parity/issues/01-model-test-sends-what-the-engine-sends.md`): JC ruled that passthrough no longer brings the identity back on the official host, and that the user agent there is Galley's own, the one Sign in with ChatGPT sends. A Claude subscription comes with monthly API credit that its Console organization's API keys spend, and the official API refuses it to a request that says it is Claude Code: on 2026-11-17 the same key, model and body sent to `https://api.anthropic.com/v1/messages` got 200 without, and 400 "Your credit balance is too low to access the Anthropic API" with, `user-agent: claude-cli/…`, `x-app: cli` and `anthropic-beta: claude-code-20250219` (which of the three triggers it was not isolated). `NativeClaudeSession.raw_ask`, the only place that builds Anthropic-protocol headers, sends them on every request. It now works out `cc_identity` on each call from the host alone: true when `urlsplit(self.api_base).hostname`, lowercased, is not exactly `api.anthropic.com` (a base with no scheme has no host and is not; a `ValueError` from a malformed URL counts as not). Passthrough (`self.fake_cc_system_prompt`, which folds `claude_compat`) plays no part in it and keeps controlling the rest (the Claude Code system prompt, the default thinking and effort). When false: `claude-code-20250219` is filtered out of the `anthropic-beta` join (after the `[1m]` insert, so the other betas keep their order), the user agent is `_chatgpt_plan_user_agent()` (`Galley (<os>; <arch>)`, added by `0007`) only while it is still `native_ua` (a configured `user_agent` stays), `x-app`, `X-Claude-Code-Session-Id` and the `X-Stainless-*` headers are not sent (`Accept` stays), and `payload["metadata"]` (Claude Code's `user_id`) is not written. When true, headers (their order included) and body are what they were. Kept on the official host: `anthropic-version`, `anthropic-dangerous-direct-browser-access`, the other betas, `?beta=true`, the auth header choice, thinking and effort, tools, the system prompt, `cache_control`. "Test model" and the model list follow it by running in the engine (`runner/managed_model_probe.py`, since 2026-12-07; coupling point 25 in `docs/ga-baseline.md`). | Low. Depends on `0007`: the user agent line calls `_chatgpt_plan_user_agent()`, which `0007` adds; replay `0032` after it. Three hunks in `raw_ask`: six lines inserted above `beta_parts` (the comment, a local `urlsplit` import, the `try` / `except` that sets `cc_identity`), three lines changed in place (the beta join, the user agent and `x-app`, the `headers.update` dict) and the `metadata` line. Zero-context hunks locate by line number, so re-export `0032` whenever an earlier `llmcore.py` patch changes the file's line count above `NativeClaudeSession`. An upstream edit to those header lines (a new Claude Code version string, a new beta or header) conflicts with these hunks; on a baseline upgrade check that every Claude Code marker upstream adds is covered. `runner/tests/test_managed_ga_llmcore.py` checks, through `_FakeNetwork`, the official host with passthrough off and on (`fake_cc_system_prompt`, `claude_compat`) and a `[1m]` model against the same request to a relay, the identity kept on third-party hosts (passthrough on or off), on hosts that only look like it and on a base with no scheme, and a configured user agent kept on the official host. | Remove when upstream stops sending Claude Code identity to the official API, or offers a setting that turns it off. Same upstream at `68d996a` (2026-11-06): `raw_ask` sends it on every request. |
| `0033-managed-official-openai-no-codex-identity.patch` | `llmcore.py` | Toward the official OpenAI API, an OpenAI-protocol request that is not the ChatGPT sign-in's sends no Codex identity (`.scratch/model-test-parity/issues/01-model-test-sends-what-the-engine-sends.md`, part five; the OpenAI counterpart of `0032`). A ChatGPT subscription comes with monthly API credit, and on 2026-11-17 the official API answered a request from such an organization that said it was Codex with 400 `codex_byok_restricted_by_api_credit_promo` ("This organization cannot be used for Codex usage because it is enrolled in the monthly API Credits benefit with ChatGPT subscriptions"). `_openai_stream` sends `originator: codex_exec` and the session's user agent (`NativeOAISession.native_ua`, `codex_exec/…`) on every request, and a Responses body carries `client_metadata` (since GA `9c63ffa`, upstream `c756c46`: seven keys including a JSON `x-codex-turn-metadata`, plus five headers `_codex_client_metadata` adds, `x-codex-beta-features`, `x-codex-window-id`, `session-id`, `thread-id` and `x-client-request-id`; all of them the Codex CLI's). `_galley_no_codex_identity(sess)` works it out on each call: true when `codex_backend` is off and `urlsplit(sess.api_base).hostname`, lowercased, is exactly `api.openai.com` (a base with no scheme has no host and is not; a `ValueError` counts as not). When true: `_codex_client_metadata` returns `{}` before writing any of its headers or metadata (since `9c63ffa`), `originator` is popped, `client_metadata` is popped from the payload (Chat bodies never had it), and the user agent becomes `_chatgpt_plan_user_agent()` (`Galley (<os>; <arch>)`, from `0007`) only while it is still the class's `native_ua` (read with `getattr`, so upstream's legacy `LLMSession`, which has none, keeps its user agent; a configured `user_agent` stays). The ChatGPT sign-in path (`codex_backend`, `0007`) is left out by name although its host is the same: it already sends Galley's user agent and no `originator`, and keeps `client_metadata`. Kept: `prompt_cache_key`, `store` (since `9c63ffa` upstream sends `false` on every Responses body; both are plain Responses fields), `include`, `instructions`, `Accept`, the auth header, the Chat body. "Test model" and the model list follow it by running in the engine (`runner/managed_model_probe.py`, since 2026-12-07; coupling point 25 in `docs/ga-baseline.md`). Which marker the API objects to was not isolated. | Low. Three hunks since `9c63ffa`: the helper `_galley_no_codex_identity` with its comment after `0007`'s block (before `_codex_client_metadata`), one early-return line in `_codex_client_metadata` right below `0007`'s, and three lines in `_openai_stream` right before `tools = getattr(sess, 'tools', None)`, after the request body is built in both modes (the `if` that edits headers and payload). Until `d66509b` it was one hunk of nine lines there. Same function as `0007`, whose lines sit above it (the `codex_backend` branch, the URL, `store`, `max_output_tokens`) and below it (`parse_fn`); depends on `0007` for `_chatgpt_plan_user_agent()` and `codex_backend`, so replay it after `0007` and re-export it whenever an earlier `llmcore.py` patch changes the file's line count above `_openai_stream`'s end. An upstream edit to the headers dict, `client_metadata` or the user agent line does not conflict but may add a Codex marker this does not remove: on a baseline upgrade check what `_openai_stream` sends. (`9c63ffa` was such an edit: `c756c46`'s fingerprint applied without conflict and would have gone to the official host; the early return now covers everything `_codex_client_metadata` writes.) `runner/tests/test_managed_ga_llmcore.py` checks, through `_FakeNetwork` and `NativeOAISession`, the official host in both modes against the same request to a relay, the identity kept on a relay, on hosts that only look like it and on a base with no scheme, a configured user agent kept, and a `codex_backend` request on the official host identical to one to another host (both session classes); since `9c63ffa` also the five fingerprint headers and the seven `client_metadata` keys on a relay, none of them on the official host, and the sign-in's two ids without the fingerprint. | Remove when upstream stops sending Codex identity to the official API, or offers a setting that turns it off. Same upstream at `d66509b`: `_openai_stream` sends it on every request; at `9c63ffa` it sends more of it (the Codex CLI fingerprint). |
| `0034-managed-official-anthropic-no-thinking-replay.patch` | `llmcore.py` | Toward the official Anthropic API, a thinking block goes back only while the request before it is what it was when the block was produced (`.scratch/opus-5-5-thinking-history-check/issues/02-official-host-sends-no-thinking-block-back.md`; reproduced in dev the same day by ticket 01. JC first chose "send no thinking block back, only on the official host" of three fixes, then the same day, over answer quality, this precise version). The official API ties each thinking block's `signature` to the system prompt, the tools and every message before it; once any of them changed, sending the block back gets 400 "Invalid `signature` in `thinking` block. The block is bound to a different conversation", and every later request of that conversation gets the same 400. On 2026-11-17 `claude-opus-5-5` on the official host hit it on the 14th request of a step-by-step tool task. It is enforced by default for accounts created after 2026-08-31 (Sonnet 5.5, Haiku 5.5 and Fable 5.1 likewise; Fable 5.2 for every account). The engine changes earlier messages in place: `NativeClaudeSession.ask` calls `trim_messages_history` before every request, which every `cut_msg_interval` calls (`int(8 × maxlen_multiplier)`, 8 to 24 for a Claude model, set from its context window; the counter `compress_history_tags._cd` is shared by the whole process) runs `compress_history_tags`. That cuts the middle out of any tag content inside a text block, thinking text, tool result or tool input value over 800 characters outside the last 10 messages (idempotent: a value changes once, the first time it is cut), and over the context cap `trim_messages_history` drops and rewrites older messages. Signed thinking blocks are stored in `self.history` as received and sent back. History restored from the engine log (`frontends/continue_cmd.py`'s `_parse_native_history`, after an IM channel restarts and on `/continue N`) brings the logged thinking blocks back too, so the rule sits where the request is built and where the reply arrives, not where history is stored. When `0032`'s `cc_identity` is false (host exactly `api.anthropic.com`), `raw_ask` calls `_galley_valid_thinking`: a sha256 seeded with `[self.system, self.claude_compat, self.tools]` (JSON, sorted keys) is fed each message's role and each block but `thinking` / `redacted_thinking`; such a block is kept only when `_galley_thinking_prefix[signature or data]` equals the digest at its position, so a block from the log or from another session object never goes back; a message left empty gets `[{"type": "text", "text": "..."}]`, hashed like any block; the running hash is left in `_galley_thinking_h`. `ask` calls `_galley_note_thinking(content_blocks)` before the reply goes into history: it feeds that hash `"assistant"` and the reply's blocks and records each thinking block against the digest before it. The fingerprint is taken when the block is produced because by the next request the engine may already have shortened old messages. A one-block reply whose text says "bound to a different conversation" (that 400, which `_stream_with_retry` returns as text with the body's first 500 characters) clears the record, so the next request carries no thinking block. The filter rebinds `content` on the copies `ask` and `_fix_messages` made, so `self.history` keeps every block. Every other host's request is byte for byte what it was (`_galley_thinking_h` is never set there, so `_galley_note_thinking` returns at once; `NativeOAISession` has its own `raw_ask`). Cost accepted: on the official host the model no longer sees the reasoning it did before a shortening; the effect on answer quality was not measured. Not covered: an enforcing account reached through a third-party host that forwards to Anthropic still gets the 400. The main session ran a chained task in dev with this code: 36 requests, no error, every result right; over requests 2–13 the blocks kept grew from 1 to 14 with none dropped, request 14 (the first shortening) kept 1 and dropped 15, and request 28 dropped another batch. | Low. Three hunks, additions only: the two methods (30 lines) right above `raw_ask`, the call in `raw_ask` right after `0032`'s `except ValueError: cc_identity = True`, and the call in `ask` right after `if content_blocks and (_injected := _ensure_text_block(content_blocks)): yield _injected`. Depends on `0032` for `cc_identity` (the same host rule); replay `0034` after it. Depends on where that `_ensure_text_block` line sits in `ask`: the note has to see the reply as it goes into history (after the synthetic `<summary>` text block is inserted) and run once per request. Depends on `_fix_messages` giving the same result for the same stretch of history at the next request (it dedups tool calls, drops blank text blocks and orders tool results); where it does not, the digests differ and the block is dropped, never sent stale. Zero-context hunks locate by line number, so re-export `0034` whenever an earlier `llmcore.py` patch changes the file's line count above `ask`. If upstream changes how `raw_ask` builds `messages`, how `ask` puts the reply into history, or where the system prompt and tools in a request come from, the insertion points and the hash inputs have to follow (coupling point 26 in `docs/ga-baseline.md`). `runner/tests/test_managed_ga_llmcore.py` checks, through `_FakeNetwork` and streamed signed replies: unchanged turns of a tool loop send each block back in place, the messages equal to a relay's; after an earlier user message in history is rewritten, the blocks produced after it stop going back, the one before it still goes back, and a block produced afterwards goes back; a block put into history as from the log, or produced by another session object, does not go back; a changed system prompt or tool set drops every block; an emptied reply goes out as `...` and the next reply's block still goes back; after the "bound to a different conversation" 400 the next request carries none; on third-party hosts, look-alike hosts and a base with no scheme every block goes back, history rewritten or not; `session.history` keeps every block. | Remove when upstream keeps Anthropic-protocol history append-only (never rewrites a message once a thinking block has been sent after it), or handles this check itself. Same upstream at `d66509b`: `compress_history_tags` and `trim_messages_history` rewrite history in place. |
| `0035-managed-browser-auto-open.patch` | `TMWebDriver.py`, `ga.py` | When a web tool finds no tab and the extension is not connected, Galley opens the browser the extension lives in and the call carries on (`.scratch/browser-auto-open/issues/01-open-the-browser-when-needed.md`; JC 2026-11-20: default on, no switch; `docs/managed-ga-runtime/browser-control.md`, "Opening The Browser When A Tool Needs It"). Before, `web_scan` / `web_execute_js` answered 「浏览器当前没有连接……」 and the user had to open the browser and ask again. `TMWebDriver.py`: the `/link` route gains `galley_browser_wanted`, answered by the new `_galley_browser_wanted()`: `{"opening": <bool>}` from the hook `self._galley_on_browser_wanted` when one is set (Galley's resident browser bridge sets it on its own master; it answers yes while it is the master, the extension is not connected or lists no tab, and it knows the browser, and then has Core open the test page there), `false` without a hook or when the hook raises. Every other command is unchanged; `Origin` rejection still covers the route. `ga.py`: `galley_browser_wanted()` sends the command through `_remote_cmd` on a remote client (a master that does not know it, upstream or external, answers `'ok'`, which is not JSON, so `.json()` raises) and reads the hook directly on a master; anything but `opening is True` is no. `galley_wait_for_browser()` (ticket 02 dropped its "extension connected → `NO_BROWSER_TABS_MSG` at once" early return, so a connected extension with no web page asks too): no → `browser_control_empty_msg()` at once (the tabs message while the extension is connected, the connection message otherwise); yes → poll `get_all_sessions()` every 0.5 s for up to 20 s and return `None` once a tab is listed (the call then runs as usual), else `browser_control_empty_msg()` (the old message, or the no-tabs one if the extension came back without an operable tab). `web_scan` and `web_execute_js` call it where they returned `browser_control_empty_msg()`. Neither message text changes. `first_init_driver`: a remote client returns right after constructing the driver instead of waiting up to 12 s. That wait (upstream waited 14 s and opened example.com at 10 s; `0006` made it 12 s, breaking on a tab or on the extension) exists for a process that has just become the master: the extension needs a moment to find a server that did not exist before (in-worker retry 3 s, alarm 30 s). A remote client's master has been serving, so the extension is connected or not, and the ask-and-wait above decides, without 12 + 20 s. A fresh master still waits 12 s. | Low-Medium: six small hunks, additions apart from the two no-tab lines and the remote early return. Depends on `0006` (the empty-message helper and messages, `get_status`, `extension_client`) and sits on `0028`'s `get_all_sessions` default-tab adoption (the poll goes through it, so the call that follows has an active tab); replay after both. Zero-context hunks locate by line number: re-export `0035` whenever an earlier patch changes the line count of either file above these points. If upstream changes the `/link` route, `first_init_driver`, or how the web tools check for tabs, the insertion points follow. `runner/tests/test_managed_ga_browser_wanted.py` loads `ga.py` from the payload with a fake driver and clock: `opening: false` and anything but `true` (a `ValueError` as from `'ok'`, a `ConnectionError`, malformed replies) return at once; connected without tabs asks, answers the no-tabs message at once on a no, and on a yes waits for the opened page and runs the call (or ends after 20 s with the no-tabs message); a tab that shows up during the wait lets `web_execute_js` / `web_scan` run; the wait ends after 20 s with the old message; a master reads its own hook; a remote client does not wait in `first_init_driver`, a fresh master still does; `_galley_browser_wanted` is loaded from `TMWebDriver.py` source and answers through the hook. | Remove when upstream opens the browser the extension lives in when its tools find none (upstream at `d66509b` only opens the system default browser at example.com, once, inside `first_init_driver`, which `0006` removed), or Galley stops hosting a resident master. |
| `0036-managed-project-folder-real-path.patch` | `plugins/project_mode.py` | Project mode names the folder the user chose (galley#34; `.scratch/project-folder-path/PRD.md`, JC 2026-11-23: option 甲, plus the "the link is not a copy" sentence; ticket 01). A project bound to a folder gets a link at `temp/projects/<name>-<hash>` in the state root (`frontends/workspace_cmd.py` `prepare`: a directory junction on Windows, a symlink elsewhere), and upstream's per-round injection named only that link (「项目私域目录：<link>」) and the memory file under it. The model was never told the real path: it searched `temp` for "the working directory" (the system prompt's cwd), reported link paths the user read as "not in my folder", and called the link a redundant copy. Now `inject_project_context` also reads `_ga_project_mode_workspace_path` from `handler.parent` (Galley's runner sets it in `set_project_mode`; upstream's TUIs set the same attribute) and passes it to `_build_injection`. When the value is a non-empty string and `os.path.samefile(<link>, <value>)` holds (any `OSError` / `ValueError` counts as no), the first rule becomes two: 「项目文件夹：<folder>。」 with the folder being what the user calls 工作目录 / 项目文件夹 / 项目目录, where to look for the files they mention, where todo / drafts / outputs go and the path to tell them, then 「<link> 是指向这个文件夹的链接，不是副本，不要清理或删除它。」; the memory hint and 收尾纪律 name `<folder>/project_memory.md` (lines and bytes are still read through the link, the same file). `<folder>` is the value after `os.path.abspath`. Otherwise the text is upstream's byte for byte: no folder, the SOP route (「进入某某项目」, a real dir under `temp/projects`), a model that entered another project by name with `handler.enter_project_mode` (it sets the name only, so the old folder is still set: the `samefile` check keeps that folder off the other project), a removed link or a removed folder. `[PROJECT MODE: <name>]` and 「你正在「<name>」项目模式中。」 do not change (`workspace_cmd.workspace_from_log` finds a session by the marker); the string and the multimodal paths append the same text. External GA gets no patch and keeps the old wording. | Low: eight small hunks in one file, all below `0001`'s state-root lines (19–20), so replay after `0001`; zero-context hunks locate by line number, so re-export `0036` whenever `0001`'s `project_mode.py` hunk changes the file's line count. If upstream rewrites `_build_injection`'s rules or its memory-path lines, or the `inject_project_context` append, redo the hunks by hand on the new text. Depends on the link `workspace_cmd.prepare` makes at `_project_dir(name)` and on `_ga_project_mode_workspace_path`; if upstream renames the attribute, the injection silently falls back to upstream's text. `runner/tests/test_managed_ga_project_mode.py` loads the plugin and `workspace_cmd` from the payload with a temp `GALLEY_GA_STATE_ROOT` and a stub `plugins.hooks`, binds a folder with `prepare`, and pins both texts in full: no folder (attribute missing, `None`, empty) gives the frozen pre-`0036` text; a bound folder (with and without memory, with a trailing separator) gives the folder text; a project entered by name, a removed link, a removed folder and a NUL in the value give the frozen text without raising; multimodal content gets the same text block as a string. | Remove when upstream's injection names the bound folder itself (for example from `_ga_project_mode_workspace_path`) and says the link is not a copy, or when project sessions run with the folder as their working directory (deferred "Session Workspace"). |
| `0037-managed-no-tool-retry-galley-tags.patch` | `ga.py` | A final reply that ends in one of Galley's own tags is not retried as a reply "ending in a tag" (GA baseline `9c63ffa`, `.scratch/ga-baseline-9c63ffa/issues/01-audit-and-bump.md` item 1). Upstream `5d17ade` makes `do_no_tool` retry a reply without a tool call whose last 50 characters contain `DSML` or that ends in `>`, with "finish with a plain-language explanation rather than a tag"; the third retry ends the run (`_retry_or_exit`). Galley's prompts ask the model to end a final reply in tags Core reads: `<no-reply/>` (a wake with nothing to say; Core strips any case and spacing, `core/src/turn_persistence/derive.rs`), a `<subtask …>…</subtask>` block (the main chat handing work off, `core/src/subtask.rs`) and a `<next-suggestion>…</next-suggestion>` block (the composer's suggestion closing every final reply of a workbench session or the main chat, `core/src/managed_prompt.rs` `WORKBENCH_SUGGESTION_PROMPT`). Unpatched, in the eval (gpt-6.2-sol) 10 of 11 runs were retried: three of four silent wakes became visible text, an `ask_user` or the tool cap, and all five dispatches lost their tags; with the patch none of 26 was. The patch adds `_GALLEY_REPLY_END_TAG` (one of the three at the very end of `content`, trailing whitespace allowed; `no-reply` in any case and spacing as Core reads it; `subtask` with or without attributes) and skips the `>` branch when it matches. Upstream `a3ad410` also exempts `</summary>`. `DSML` near the end and all other closing tags retry as upstream. The IM supervisor prompts ask for none of these tags. External GA gets no patch and needs none: the main chat, subtasks, wakes and the suggestion prompt are managed-only. | Low: two hunks in `ga.py`, the constant (with its comment) after `consume_file`, before `class GenericAgentHandler`, and `do_no_tool`'s retry line, replaced one for one. Zero-context hunks locate by line number: replay after `0001`, `0003`, `0006` and `0035` (the other `ga.py` patches) and re-export `0037` whenever one of them changes the line count above it. If upstream rewrites the retry condition, redo the check line on the new text. A tag Galley newly asks a reply to end with joins the pattern (coupling point 28 in `docs/ga-baseline.md`). `runner/tests/test_managed_ga_no_tool_retry.py` loads the payload's `ga.py` and drives `do_no_tool`: each tag and their combinations final, other tags, a Galley tag not at the end, an unclosed `<subtask>` and `DSML` retried, the third retry ending the run. | Remove when upstream exempts such tags itself, drops the `>` branch, or lets a host name the endings it accepts. Upstream `8e033ef` only exempts `</summary>`. |
| `0038-managed-im-task-queue-identity.patch` | `agentmain.py` | Restore `_current_queue` for Discord, Telegram, Feishu and WeChat after upstream `7070a5d`. Track the dequeued task before marking it running so a reporter cannot take an IM question or stop request. The reference remains until the next task, including a task with no queue. | Low. Recheck the order around `_model_lock`, `is_running` and the slash command path. Covered by `test_managed_im_turn_owns_only_its_own_display_queue` and the channel suites. | Remove when upstream exposes the active task identity or the adapters no longer use queue identity. |

Rules:

- Keep each patch small and product-scoped.
- Patch files are zero-context unified diffs; replay them through
  `scripts/build-managed-ga.sh` so `git apply --unidiff-zero` is used.
- Record the upstream files touched, reason, rebase risk, and removal condition.
- Remove a Galley patch when upstream GenericAgent provides the same capability.
- Never apply these patches to a user-owned external GenericAgent checkout.
