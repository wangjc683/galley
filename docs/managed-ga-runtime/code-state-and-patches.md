# Managed Runtime: Code, State, Patch Discipline, And Backup

> Part of the [managed GA runtime reference](./README.md).


The managed runtime follows one central rule:

```text
Code is replaceable. State is user-owned.
```

Managed GA code is part of Galley's shipped product runtime. It may be replaced
when Galley updates to a newer upstream GenericAgent baseline plus the Galley
managed patch stack.

Managed GA state is user-owned Galley state. Runtime upgrades must not
overwrite it.

Normal managed GA upgrades are code-only. They should feel like a user-owned GA
checkout receiving `git pull`: the kernel code moves forward, while the user's
memory, SOP, skills, temp state, model responses, and generated model config
remain in place.

State migration is exceptional. It is only required when upstream GenericAgent
changes the format or location contract of user state. In that case, treat it as
a high-risk migration: back up first, document the upstream reason, and dogfood
with real managed-runtime state.

Compatibility note: migrations `021`-`024` are retained byte-for-byte from the
abandoned Galley Native experiment so dogfood databases that already applied
them can still pass SQLx migration validation after returning to main. Migration
`025` restores persisted `galley_native` runtime values back to `managed`.
Keeping these migration records does not re-enable the Rust native runtime on
main; it only protects local user state from a development downgrade trap.

Suggested layout:

```text
App Resources/
  managed-ga/
    manifest.json               # pinned upstream baseline + patch stack id
    code/                       # read-only managed GA code payload
    state-seed/
      memory/                   # upstream tracked GA memory/SOP defaults
    patches/
      manifest.md

Application Support/app.galley/
  galley.db
  managed-ga-state/
    memory/                   # the ONLY dir GA reads SOPs from
    sop/                      # vestigial: created but GA never reads it
    skills/                   # vestigial: created but GA never reads it
    temp/                     # engine scratch: code_run cwd, reflect logs
      .ga_images/             # image and audio snapshots, keyed by content hash
      model_responses/        # LLM call logs; pruned at startup (30 d / 500 MB)
    im/reference/             # Galley-owned: Supervisor SOP copy, rewritten at each IM start
    assistant/reference/manual/  # Galley-owned: assistant manual, one file per part, rewritten at each main chat spawn
  managed-model-config/
    generated-mykey.py          # or model-config.json
```

> **SOP home is `memory/`, not `sop/` or `skills/`.** GenericAgent discovers and
> reads SOPs via `file_read ../memory/*.md` and the L1 index
> `global_mem_insight.txt`; there is no loader for a sibling `sop/` or `skills/`
> directory. A separate Galley-owned SOP directory was considered and rejected
> (see devlog 2026-06-03) because it changes upstream GenericAgent semantics and
> creates a second source of truth. New tooling that installs SOPs must write
> into `managed-ga-state/memory/`. The empty `sop/` and `skills/` entries above
> are vestigial layout shells and may be removed; do not treat them as a target
> for SOP content.

> **`temp/` is not backed up and is the only state Galley prunes on its own.** Upstream
> `llmcore._write_llm_log` appends the full prompt and raw response of every
> LLM call to `temp/model_responses/model_responses_<pid>.txt`, and upstream
> never deletes those files. Galley Core's startup step
> `model_responses_prune` removes logs older than 30 days, then the oldest
> until the rest fit in 500 MB (`model_responses_*.txt` only; the
> `session_names.json` sidecar and anything else in the dir stay). The
> pre-migration backup (`app.galley.backup.*`) skips `managed-ga-state/temp/`
> for the same reason: a schema rollback never needs engine scratch. Both
> are managed-runtime only; attach mode never touches a user-owned `temp/`.

> **`memory/` is rewritten whole on one path only: the user resetting the main
> chat** (Settings → 运行环境 → 更多 → 重置和 Galley 的对话, main chat ticket 15,
> `core/src/main_chat_reset.rs`). It puts `memory/` back to the installed seed
> (`managed_runtime::stage_memory_reset`): the old directory is renamed aside,
> the seed is copied into a fresh one, and the old one is deleted only after the
> reset's database transaction commits; a failed copy or a failed transaction
> puts it back. GA writes `global_mem.txt` and `global_mem_insight.txt` from its
> templates only when a runner starts (`agentmain.py`), while every live runner
> and IM process reads them on each turn: until one starts, their turns carry no
> memory section, and a model that wrote its own `global_mem_insight.txt`
> meanwhile would keep GA from ever writing the template one. So Core starts the
> new main chat's runner right after the reset, in the background, and the two
> files are back within seconds (Core never writes them itself). The same reset
> deletes every pre-migration backup (`app.galley.backup.*`), since each is a
> whole copy of the database and of `memory/`. It leaves `temp/` alone (the files
> the engine made, `model_responses/`): the logs cannot be told apart by session
> (a random id per engine process, nothing in Galley maps a session to its file),
> and IM channels resume their context from theirs. The reset dialog tells the
> user the engine's logs stay up to 30 days and the new main chat may still read
> them; JC ruled on 2026-10-14 that it reading old logs is fine, so they are not
> deleted. Known limitation: IM turns are invisible to Core, so if an IM channel
> happens to be consolidating memory while the reset runs, it can write part of
> the old memory back into the new directory; the UI does not mention this.
> Upgrades still never overwrite `memory/`; they only copy missing seed files.

Since GA baseline `8e033ef`, `ga_media` caches normalized media under
`temp/.ga_images/` (managed patch `0001`). This is a shared engine cache.
Deleting a conversation does not immediately purge its snapshots. Upstream
occasionally prunes files unused for over 90 days when writing snapshots.
That is separate from log retention. Restore rebuilds image references
from the attachment paths Galley already stores. Attach delivers images
in memory and bypasses this cache.

Initial setup may seed default state only when the target file or directory is
missing. Existing state must not be overwritten:

```text
if missing: create default
if exists: leave it alone
```

The default GA memory/SOP seed lives under app resources, but runtime reads and
writes still go through `managed-ga-state/memory/`. The seed is copied
missing-only so existing `global_mem.txt`, `global_mem_insight.txt`, custom SOPs,
skills, and edited memory files survive normal Galley updates.

## Payload Definition

`managed-ga/code/` is upstream GenericAgent at the pinned baseline, minus a
named list of upstream demo media, plus the Galley patch stack.
`scripts/build-managed-ga.sh` produces it in this order:

1. **Upstream at the baseline**: the tracked tree of `upstream.commit` in
   `managed-ga/manifest.json`, read with `git archive`, never from a working
   tree.
2. **Minus the excluded upstream paths** (since 2026-11-10), one per line
   in `scripts/managed-ga-excluded-paths.txt`, the single list the build
   and both payload gates read:
   - `assets/demo/`: the four GIFs and three screenshots upstream's README
     shows, about 19 MB;
   - `assets/GenericAgent_Technical_Report.pdf`: upstream's technical
     report, about 3 MB.

   Nothing in the payload, in Galley Core or in the runner reads them; only
   upstream's own `README.md` refers to the demo images, and nothing renders
   that file, so its broken image links do not matter. Kept, they added
   about 22 MB to every installer and every update. Each entry names one
   file or directory, with no globs, and the build stops when the baseline
   no longer has one, so a baseline upgrade prunes stale entries. Adding an
   entry is a decision like adding a patch: record it here with its reason.
3. **Minus user state, secrets and generated files**, as always: `memory/`
   (shipped separately as `state-seed/memory/`), `sop/`, `skills/`, `temp/`,
   `model_responses/`, `mykey.py`, `mykey.json`, `.git`, virtualenvs,
   `__pycache__`, `*.pyc`, `.DS_Store`.
4. **Plus the patch stack**: every patch in `patchStack.patches`, in
   manifest order. No patch touches an excluded path.

`check-managed-ga-payload.mjs` (CI) and `check-managed-ga-app-bundle.mjs`
(release builds) fail when the payload holds an excluded path, a
user-state directory (including upstream's scheduled tasks in `sche_tasks/`
and its frontends' scratch files in `frontends/temp/`) or a `*.egg-info`.
They share their file lists through `scripts/managed-ga-payload-rules.mjs`.

Galley's own runner is packaged on the same principle: `core/tauri.conf.json`
bundles only its modules (`../runner/*.py`); `runner/tests/` stays in the
repository.

## Patch Discipline

Managed GA can be patched, but Galley must not become a divergent GA fork.

Recommended source strategy:

```text
managed-ga/manifest.json        # pinned upstream baseline + patch stack id
managed-ga/code/                # generated code-only payload
managed-ga/patches/
  0001-managed-state-root.patch
  0006-managed-browser-control-recovery.patch
  ...                          # see patches/manifest.md for the full stack
managed-ga/patches/manifest.md
scripts/build-managed-ga.sh
scripts/managed-ga-excluded-paths.txt   # upstream media left out (Payload Definition)
```

Rules:

- Keep every patch small and product-scoped.
- Prefer upstream public APIs or config first.
- Prefer environment-variable or file-path extension seams before code edits.
- Document every patch with reason, touched upstream files, rebase risk, and
  removal condition.
- Patches must be replayable on top of a newer upstream baseline.
- If upstream provides the same capability, delete the Galley patch.
- Changes touching agent loop, tool protocol, memory semantics, or backend
  history shape are high risk and require a baseline audit.

### How To Add A Patch

Never edit `managed-ga/code/` directly. It is a generated payload: a direct
edit is silently discarded on the next baseline rebuild, and it bypasses the
patch ledger that makes the stack auditable and replayable. To change managed
runtime behavior:

1. Author the change as the next numbered **zero-context** unified diff in
   `managed-ga/patches/` (for example `0014-<slug>.patch`).
2. Record it in **both** ledgers: append the filename to
   `managed-ga/manifest.json` (`patchStack.patches`), and add a row to
   [`managed-ga/patches/manifest.md`](../../managed-ga/patches/manifest.md) with
   reason, touched upstream files, rebase risk, and removal condition.
3. Verify the stack replays: `scripts/build-managed-ga.sh <clone>` regenerates
   `code/` from the pinned upstream baseline and applies every patch in
   manifest order via `git apply --unidiff-zero`. The clone argument is
   required (there is no default path). Pass a fresh clone of
   `upstream.source` (`git clone https://github.com/lsdefine/GenericAgent.git
   <clone>`) that contains `upstream.commit` (both in
   `managed-ga/manifest.json`), not a GenericAgent checkout someone uses day
   to day. The script reads that commit with `git archive`, so the clone's
   checked-out branch, uncommitted edits and ignored files (upstream's
   scheduled tasks, frontend temp files, `*.egg-info`) never reach the
   payload. It stops if the built payload holds a file Galley's git would
   ignore (`managed-ga/code` carries upstream's `.gitignore`): force-add it,
   or CI and releases ship without it.
   A replay that leaves `git status` clean proves payload and stack agree.
4. Mind ordering dependencies between patches touching the same upstream
   file (for example, the fsapp patches rebase `0009` first); record them in
   the manifest row's rebase-risk column.

### How To Modify An Existing Patch

The no-direct-edit rule applies to iteration too. To change behavior an
existing patch owns, update that `.patch` file (or redo the change in a
replay workdir) and rebuild with `scripts/build-managed-ga.sh` — the payload
must always be reproducible from baseline + stack. Committing a payload edit
without re-exporting its patch leaves silent drift that nothing catches at
commit time; it only surfaces at the next baseline upgrade, when the rebase
script's byte-identity gate refuses to run (see the `0015` repair note in
the patch ledger).

When a later patch touches the same file, re-export it too whenever the
earlier one changes that file's line count. Zero-context hunks locate by line
number alone, so a shifted file still applies: `git apply --unidiff-zero`
exits 0 while pure-addition hunks land at the old line numbers. On
2026-09-30 the stale `0026` landed two lines off after `0023` dropped two
lines, and only `py_compile` happened to catch it. Rebuild, then compare the
result byte for byte against the version you expect.

`managed-ga/patches/manifest.md` is the authoritative ledger for the current
stack, including the last verified replay date.

## Backup And Device Migration

Managed GA memory, SOP, skills, temp state, and model response state belong to
Galley-managed state and should be included in Galley backup / migration.

External GA memory, SOP, skills, venv, and model config belong to the user's
external GA checkout and are never included or modified by Galley unless the
user explicitly backs up that checkout outside Galley.

Ordinary Galley backup should not include API keys. On a new machine, restored
managed sessions and memory can appear, but the user should re-enter model
credentials.

Future encrypted export can include API keys behind an explicit migration
password, but that is out of scope for the first managed-runtime version.
