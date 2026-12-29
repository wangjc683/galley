# Galley

> This is the short startup constitution for AI coding agents working in this
> repository. Keep it small. Put task-specific detail in `docs/` and link it
> from here.

> Galley started as a workbench for GenericAgent. The first two letters of our
> name are a quiet bow to where we came from.

## Product Shape

Galley is a lightweight, general-purpose personal assistant that runs on the
user's own computer, built on a deliberately thin harness that leans on the
model itself (tagline since 2026-09-09: "Less harness. More model."). When one
assistant is not enough it scales into a local agent team, and in that
orchestration layer human and agent are both first-class operators:

- Galley GUI is for the human operator at the desktop.
- Galley CLI is for trusted Agent / Supervisor automation on the same machine.

Positioning (2026-07-03): Galley is an **independent product built on
GenericAgent** — a derivative work, not a GUI for GA. The bundled managed
runtime (upstream GA + Galley's patch stack) is the product's engine and the
primary development focus; attaching a user-owned external GA remains supported
as the compatibility mode. User-facing copy follows the 内核 / engine naming
rule and the "GA budget" in
[copy-language-guidelines](./docs/copy-language-guidelines.md).

Current target:

- Agent API: `schemaVersion: 3` (since the Goal removal, 2026-10-13; `1` and
  `2` are still served for every command that did not change; see Rule 3)

Read [project status](./docs/project-status.md) for the current version, release
tag, release gates, update-channel state, and compact phase state. Those values
change every release and are intentionally not pinned here.

## Names And Terms

- Use `Galley` in prose, docs, comments, and commit messages.
- Use `Galley` for the product name in UI display too; do not introduce an
  all-caps product wordmark.
- Use `GenericAgent` / `GA` for the upstream engine, never as a synonym for
  Galley.
- `macOS` means the operating system; `Mac` means the hardware / user device.

## Non-Negotiable Rules

Violating any rule below breaks the core project contract.

### 1. GenericAgent Runtime Boundaries

Galley has two GenericAgent runtime modes:

- **Attach / external GA**: user-owned GenericAgent. Galley wraps it.
- **Managed / bundled GA**: Galley-owned runtime. Galley ships and maintains it.

For attach / external GA, Galley must not modify GenericAgent state:

- Do not edit files under the user's GenericAgent checkout.
- Do not write external GA `memory/`, SOP, skills, or other user state.
- Do not overwrite external GA venv, PATH, or environment variables.
- Do not inject Galley Persona or managed-runtime patches.
- Do not monkey-patch `agent_runner_loop` or GA tool implementations.

Allowed attach-mode integration points:

- Start external GA as a child process per session.
- Use GA public APIs such as `agent.list_llms()`.
- Register `agent._turn_end_hooks`.
- Subclass `GenericAgentHandler` for turn-lifecycle UX signals (emit-only;
  must not alter tool dispatch or results).
- Read / inject `llmclient.backend.history` for restore.
- Set Galley-namespaced in-memory attributes on the agent object (e.g.
  `_ga_project_mode_*`) as process-local coordination state. These live and
  die with the child process and must never be persisted into GA files.
- Wrap `agent.llmclient.backend.ask` for exactly one LLM call per user
  task to append the user's image attachments as content blocks (attach-mode
  image input). The wrapper is process-local, installed right before
  `put_task` and removed on its first call or when the run ends, adds
  blocks only, and keeps attachments in memory. Do not pass images to
  external GA's native snapshot path, which writes to its checkout.
  The wrapper must not alter text, tools, or any other request field.

Reading GA internals is allowed only when read-only and documented as a coupling
point. Anything that reads and then writes GA files counts as modification and
is forbidden.

Supervisor SOP is copy-first: Settings -> Agent provides "Copy SOP". Galley does
not install SOP content into GA memory. Read
[Supervisor SOP](./docs/integrations/galley-supervisor-sop.md).

For managed / bundled GA, Galley may patch and configure only its own managed
runtime, under the managed-runtime rules in
[managed GA runtime](./docs/managed-ga-runtime/README.md):

- Keep patches minimal, isolated, documented, and replayable on top of upstream.
- Prefer explicit extension seams over broad edits.
- Do not fork GenericAgent into a divergent product.
- If upstream GA provides the same capability, remove the Galley patch.
- Code is replaceable; user state is not. Runtime upgrades may replace managed
  GA code, but must not overwrite managed GA memory, SOP, skills, or other
  user state.
- Managed-runtime changes must never write into or depend on a user-owned
  external GA checkout.

### 2. Core Never Listens On The Network

Galley Core accepts local control only on an AF_UNIX socket / Windows named
pipe. It does not open a TCP listener, expose HTTP, or hold remote login
tokens.

One narrow exception (2026-10-20, see
[Sign in with ChatGPT](./docs/devlog/2026-10-20-sign-in-with-chatgpt.md)): a sign-in the user
starts whose OAuth flow requires a loopback redirect may open a one-shot HTTP
listener bound to `127.0.0.1` on an ephemeral port. It lives only while that
sign-in is pending, accepts exactly one callback whose `state` matches, then
closes; it times out, and it never accepts commands or serves anything else.

Remote access exists only through Galley's own remote module (since
2026-10-09, see [iOS client](./.scratch/ios-client/PRD.md)): it runs inside
the Core process, connects outward from the desktop to a relay, is
end-to-end encrypted, and talks only to devices the user paired on the
desktop. The relay sees ciphertext and routing metadata, stores no user
data, and cannot issue commands. The desktop is the only place Core runs;
a phone is a presenter of the desktop's state, never a second authority.

IM bots, SSH, and other agent frontends remain supported transports; they
are no longer the only remote path.

Any proposal to add a TCP / HTTP listener on Core, a relay that can read
plaintext, or a login that is not device pairing must first change this
constitution.

### 3. CLI Surface Is Public Contract

Galley CLI JSON is the stable contract for agents. Read
[agent-api](./docs/agent-api/README.md) before changing it.

- `schemaVersion: 3` is current (since 2026-10-13: the Goal family was
  removed). `2` (first shipped in `v0.5.0`) and `1` (frozen at `v0.2`) are
  still served for every command that did not change; every `goal` command,
  v1 and v2 alike, answers `unknown_command` under every pin.
- Changes within a schema version are additive-only.
- Breaking change requires the next `schemaVersion`.
- CLI callers pin with `--schema=3` (or `--schema=1` / `--schema=2` for
  unchanged commands).
- Socket callers pin with `schemaVersion: 3` (or `1` / `2`, same rule).
- Exit code classes and error identifiers are stable.

Changing the Agent API is riskier than changing GUI copy: a GUI change affects
humans; schema drift breaks downstream agents and SOPs.

### 4. Data Stays In Galley

Galley stores session data and supervisor action metadata. It does not store the
conversation between a supervisor and the user in IM / Claude / another agent.

Supervisor history belongs to the supervisor. Galley is an orchestrator, not a
chat platform.

Interpretation (2026-08-13): logs the GA engine writes for its own operation
under the managed state root (e.g. `model_responses`, which serves `/restore`
and debugging) are engine-internal runtime state, not Galley conversation
storage. This rule governs Galley's own database and product surfaces.

### 5. Rust Core Is Authoritative

Since v0.2, business authority lives in Rust Galley Core:

- SQLite writes: Rust
- Bridge subprocess ownership: Rust
- Session lifecycle and command dispatch: Rust
- GUI / CLI: presenter frontends that invoke commands and subscribe to events

Do not reintroduce GUI-side authoritative writes, GUI-side Python subprocess
ownership, or a new monolithic frontend state owner.

### 6. Tauri Identifier Is Data-Critical

The Tauri identifier controls the user data directory. Do not change
`app.galley` without a migration plan and dogfood. Read
[desktop runtime](./docs/desktop-runtime.md).

## Repo Map

```text
runner/           Python bridge into GenericAgent
core/             Rust Galley Core + Tauri backend
cli/              Rust `galley` command for agents
remote-protocol/  Wire formats shared by Core, relay and iOS app (remote access)
relay/            Remote-access relay server (forwards ciphertext, sends pushes)
ios/              iOS app side (so far the GalleyRemote Swift protocol package)
gui/              React / Tauri frontend
managed-ga/       Galley-managed GenericAgent runtime (code, patches, manifest)
scripts/          Build, bundle, and release / update-channel scripts
docs/             Product, architecture, workflow, and history
```

## Read On Demand

The full task-to-doc routing table lives in the
[docs index](./docs/README.md) — that index is the single source of truth for
what to read. The highest-frequency routes:

| If you are doing this | Read first |
|---|---|
| Need current state / release gates | [project status](./docs/project-status.md) |
| Understand architecture | [architecture](./docs/architecture.md) |
| Product or roadmap change | [PRD](./docs/PRD.md) |
| CLI / Agent API change | [agent-api](./docs/agent-api/README.md) |
| Core ↔ runner wire protocol change | [IPC protocol](./docs/ipc-protocol.md) |
| Supervisor / Agent integration | [Supervisor SOP](./docs/integrations/galley-supervisor-sop.md) |
| Managed / bundled GA runtime | [managed GA runtime](./docs/managed-ga-runtime/README.md) |
| Visual design | [DESIGN.md](./docs/design/README.md) |
| GUI / engineering conventions, hard invariants | [engineering workflow](./docs/engineering-workflow.md) |
| Release work | [release / update SOP](./docs/release-update-sop.md) |
| Anything else — GA baseline, desktop runtime, Windows smoke, copy rules, audits, history | [docs index](./docs/README.md) |

## Working Defaults

- Prefer the existing architecture and local patterns over new abstractions.
- Keep edits scoped to the user's request.
- Preserve unrelated dirty work.
- For code changes, run the smallest verification set that covers the risk.
- Node tooling is pnpm — the `packageManager` field pins it and CI runs it.
  `npm` / `yarn` ignore `pnpm-lock.yaml` and can resolve a different tree, so
  use `pnpm --dir gui …` (not `npm`) for every gui command below.
- The Cargo workspace root is `core/`, not the repo root — there is no root
  `Cargo.toml`. Pass `--manifest-path core/Cargo.toml` (the cargo counterpart
  of `pnpm --dir gui`) so every command below runs from the repo root.
- For release or contract changes, broaden verification.

Common verification:

```bash
cargo check --manifest-path core/Cargo.toml --workspace
cargo test --manifest-path core/Cargo.toml --workspace
pnpm --dir gui typecheck
pnpm --dir gui lint
git diff --check
```

When the change touches `runner/` (Python bridge), also run:

```bash
.venv/bin/python -m pytest          # unit tests (e2e is deselected by default)
.venv/bin/python -m mypy runner     # strict typing
.venv/bin/ruff check runner         # lint
```

The e2e suite needs a real GA + LLM and is opt-in:
`GA_PATH=… BRIDGE_PYTHON=… .venv/bin/python -m pytest -m e2e`.

Desktop dogfood:

```bash
pnpm --dir gui tauri dev
```

This is a client app. Do not treat `pnpm dev` alone as full verification unless
the task is explicitly web-only. Do not spend verification time opening the
Vite-only app in a browser for Settings, updater, IPC, database, menu/tray, or
other Tauri-dependent flows: it lacks the Tauri runtime and will produce
expected API errors. Use `pnpm --dir gui tauri dev` or static checks instead.
For small GUI copy / polish changes on Tauri-dependent or stateful desktop
surfaces, prefer `pnpm --dir gui typecheck`, `pnpm --dir gui lint`, and
`git diff --check`; JC will do final visual acceptance in the real app unless
explicitly asking the agent to run desktop/browser dogfood.

## Agent skills

### Issue tracker

Issues and PRDs live as local markdown under `.scratch/<feature-slug>/`; triage
state is a `Status:` line in each file. See
[issue-tracker](./docs/agents/issue-tracker.md).

### Triage labels

Five canonical roles with default strings (`needs-triage`, `needs-info`,
`ready-for-agent`, `ready-for-human`, `wontfix`). See
[triage-labels](./docs/agents/triage-labels.md).

### Dispatch

The main session dispatches tickets to background executor agents, one git
worktree per ticket (`scripts/new-ticket-worktree.sh`). See
[dispatch](./docs/agents/dispatch.md).

### Domain docs

Single-context: one root `CONTEXT.md` + `docs/adr/`. See
[domain](./docs/agents/domain.md).

## Documentation Discipline

- `AGENTS.md` should stay short and global.
- Put task detail in focused docs under `docs/`.
- Put decision history and rejected alternatives in [devlog](./docs/devlog/README.md).
- Update [docs index](./docs/README.md) when adding a major new document.

## Session Close

When the user asks to end, close, or "session close" a long coding session,
follow [Session Close SOP](./docs/session-close-sop.md): summarize outcome,
persist durable decisions, update docs/devlog if needed, verify, clean the
workspace, commit, and leave a short handoff. When the user asks to sync or
tidy project knowledge without ending the session, run only the SOP's knowledge
sync parts.
