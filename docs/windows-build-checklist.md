# Windows build checklist

> Status: **fallback / smoke path**. Tracks what's needed to produce a Galley
> `.exe` installer on Windows manually and the smoke tests to run on Win
> release artifacts.
>
> Galley v0.2+ release path is **CI-driven** — see [release-workflow.md](./release-workflow.md). This document is the **fallback / offline build path** and Windows smoke checklist: use it when CI is unavailable, when smoke-testing a CI-produced `.exe`, or when validating a local change on a Win machine before pushing.

## 1 · Prerequisites

Install in this order on a clean Windows 10 / 11 machine. Versions reflect what Galley's tooling expects as of 2026-05.

| # | Tool | Min version | Notes |
|---|---|---|---|
| 1 | **Python** | 3.10+ | Bridge subprocess. Use the installer from python.org; tick "Add python.exe to PATH". |
| 2 | **Node.js** | 20.x LTS | Frontend toolchain. Installer from nodejs.org. |
| 3 | **pnpm** | matches root `packageManager` pin (10.x as of 2026-07) | `corepack enable` after Node installs — corepack reads the `packageManager` field in the repo's root `package.json`, so the version always matches CI. Fallback: `npm install -g pnpm@latest-10`. |
| 4 | **Rust toolchain** | stable 1.78+ | Install via `rustup-init.exe` from rustup.rs. Pick the `x86_64-pc-windows-msvc` host triple (default on Win). |
| 5 | **MSVC Build Tools** | 2022 | Required by Rust for native compilation. Install "Desktop development with C++" workload via Visual Studio Build Tools standalone installer. |
| 6 | **WebView2 Runtime** | Evergreen | Already shipped with Win 11. On Win 10 it's usually present via Edge — verify under Settings → Apps → "Microsoft Edge WebView2 Runtime". The Galley installer also includes a bootstrapper that pulls it if absent (`webviewInstallMode: downloadBootstrapper` in `tauri.conf.json`). |

Verification (PowerShell):

```powershell
python --version           # 3.10+
node --version             # v20+
pnpm --version             # matches the root package.json packageManager pin
rustup --version           # any
cargo --version            # any
```

If `cargo` errors with "missing linker", re-run the MSVC Build Tools installer and ensure the C++ workload is checked.

First-run sharp edges on a clean machine (all hit on 2026-07-22 setup):

- **`无法加载文件 pnpm.ps1 … 禁止运行脚本`** — PowerShell execution policy
  blocks `.ps1` shims. Fix once: `Set-ExecutionPolicy -Scope CurrentUser
  RemoteSigned` (or call `pnpm.cmd` instead).
- **rustc OOM during the first big compile** (`memory allocation … failed`,
  cascading `crate … not found in rlib format` errors) — parallel codegen
  exhausts RAM on 16 GB machines. Fix: `setx CARGO_BUILD_JOBS 2` (new
  shells) or `$env:CARGO_BUILD_JOBS = "2"` for the current one, then retry;
  `cargo clean` under `core/` first if the rlib errors persist.

## 2 · Build

```powershell
git clone https://github.com/wangjc683/galley.git
cd galley
pnpm --dir gui install
# One-time per machine / per GA-dep bump: stage the bundled Python.
# The script is bash — run it from Git Bash (installed with Git):
#   ./scripts/bundle-python.sh win-x64
# Skipping it fails the core build with:
#   resource path `python-bundle\python` doesn't exist
pnpm --dir gui tauri build
```

The CLI sidecar prep runs automatically: `tauri.conf.json`'s
`beforeDevCommand` / `beforeBuildCommand` call the cross-platform
`scripts/prepare-cli-sidecar.mjs` (ported from a bash-only script on
2026-07-22 precisely because cmd cannot run `./script.sh`; CI calls the
same `.mjs`, and the bash copy was deleted on 2026-11-10).

The repo is not a pnpm workspace: a plain `pnpm install` at the repo root
installs nothing for `gui/`, and the build then fails on missing frontend
dependencies. Always install and build through `--dir gui` (the root
`pnpm tauri` script is only a shortcut to the same thing and still needs
`gui/` dependencies installed first).

Artifacts land in `core\target\release\bundle\`:

- `nsis\Galley_<version>_x64-setup.exe` — installer
- `msi\Galley_<version>_x64_en-US.msi` — only if `"msi"` is added to bundle targets (not default)

## 3 · Install + first run

1. Double-click `Galley_<version>_x64-setup.exe`
2. NSIS installer runs in current-user mode (no UAC prompt — see `bundle.windows.nsis.installMode: "currentUser"`)
3. Galley appears in Start Menu under "Galley"
4. First launch: Onboarding flow should appear

## 4 · Smoke test checklist

Items to verify on the Win machine. Hand back to Mac for any failures.

> Item wording last calibrated: 2026-05 (v0.1 window-chrome plan). The UI
> evolves faster than this list; after each Windows release smoke, correct any
> item that no longer matches the product and update this line.

### Window chrome (Y plan)

- [ ] Window opens with **no native title bar** (decorations off worked)
- [ ] Drop shadow visible around window edges (`window-shadows-v2` ran)
- [ ] Win 11: rounded corners (DWM auto-applies; if hard corners, file issue)
- [ ] Top-right shows **three custom buttons**: minimize / maximize / close
- [ ] Each button is 46×44 px and the cluster touches the right edge
- [ ] Hover on min / max → gray fill
- [ ] Hover on close → red fill, icon turns white
- [ ] Click min → window minimizes to taskbar
- [ ] Click max → window maximizes; icon swaps to restore glyph
- [ ] Click again → window restores; icon swaps back
- [ ] Click close → window closes (app may stay in background or fully exit depending on Tauri config)
- [ ] **Double-click TopBar** (anywhere not on a button) → maximize toggle
- [ ] **Drag TopBar** → window moves
- [ ] **Drag TopBar while maximized** → window restores then drags (Win convention)
- [ ] **Resize from any edge** → window resizes (invisible resize handles work)
- [ ] **Click another window** → Galley controls desaturate (focus lost)
- [ ] **Click back on Galley** → controls re-saturate
- [ ] Win + Arrow keys snap window left / right / fullscreen (handled by OS, should just work)

### Scrollbars (2026-07-16 polish)

- [ ] 转录 / 侧边栏 / Settings 三大面板显示**细的暖灰滚动条**（圆角胶囊 thumb，无上下箭头按钮），不是 Windows 经典灰条
- [ ] Hover thumb → 颜色加深；按住拖动 → 再加深
- [ ] 暗色主题下 thumb 依然可见（随 token 自动翻转）
- [ ] 长代码块横向滚动条同样是细条；纵横双条相交处**没有白色角块**
- [ ] 流式输出使转录内容跨过溢出阈值时，居中列**不横移**（scrollbar-gutter 生效）

### Drag & drop（2026-07-29 原生迁移，WebView2 是最大回归面）

完整专项清单见 `.scratch/composer-file-drop/issues/05`（tracker 关闭后并回此处）：

- [ ] 拖 PNG 进窗口 → 缩略图附件条（回归项，最重要）
- [ ] 拖 PDF / 文件夹 → `[File #N: …]` 占位符，发送后展开为反斜杠原样路径
- [ ] 从浏览器拖选中文字 → toast「不支持拖入文本」，无静默失效
- [ ] 拖放与 TopBar 双击最大化 / composer focus 行为无交互问题
- [ ] ＋ 菜单「文件或图片…」「文件夹…」原生对话框正常（图片进附件条、其余插路径引用）

### Keyboard shortcuts

- [ ] **Ctrl+K** opens Command Palette
- [ ] **Ctrl+N** starts a new chat
- [ ] **Ctrl+,** opens Settings
- [ ] Settings → Shortcuts shows `Ctrl+K`-style labels (not `⌘K`)
- [ ] Ctrl+, opens Settings on 通用 / General even after leaving it on another tab (2026-10-08)
- [ ] Settings → Shortcuts lists `Ctrl` + `Enter` for project dialogs, no `Tab` row (2026-10-08)

### Onboarding

- [ ] Welcome screen renders (Newsreader font visible, no fallback to Times New Roman)
- [ ] Window can be resized down to `960x600`; onboarding still shows the primary action
- [ ] StepAttach placeholder reads `C:\Users\YourName\Documents\GenericAgent`
- [ ] "选择" button opens Windows file dialog
- [ ] Path validation runs (red on bad path, green on real GA)
- [ ] External GA path with leading / trailing whitespace is trimmed before validation
- [ ] `~`, `~/`, and `~\` expand to the user home before validation
- [ ] StepHealth checks pass (Python found as `python`, not `python3`)
- [ ] External GA runtime probe imports GA, lists models, and reports a useful error for missing dependencies
- [ ] LLM row copy mentions the real test and one-output-token cap
- [ ] "继续" enters main app

### Bridge / chat

- [ ] Managed GA: first user message reaches GA (no spawn errors)
- [ ] External GA: first user message uses the Python selected by onboarding / runtime probe
- [ ] LLM streaming visible
- [ ] Conversation persists after app restart

### Settings / runtime

- [ ] Settings -> Runtime can switch between managed and external GA without losing the other mode's sessions
- [ ] Runtime-switch toast appears bottom-left, stays compact, and does not show "Copy details"
- [ ] Settings close button remains clickable while toasts are visible
- [ ] Error / warning toast still shows diagnostic copy details when traceback or context exists

### App update（2026-10-08 安装挪到重启时）

- [ ] An older installed build finds the new version and downloads it in the background **without closing the app** (before 2026-10-08 the updater's `install` ran right after download and exited the app)
- [ ] Settings → About shows `vX 已下载，重启 Galley 后生效`; channels and the browser bridge keep running while the update waits
- [ ] Clicking 重启并更新 stops Galley's child processes, the installer takes over, and Galley relaunches on the new version — no `_bz2.pyd` file-lock dialog
- [ ] Manual upgrade: with an older build installed and running (and a `galley` CLI command running from the install dir, e.g. `galley session wait`), run the new `*-setup.exe`. The installer's pre-install hook closes both the app (`galley-core.exe`) and the CLI (`galley.exe`) under the install dir, with no file-lock dialog; afterwards `where.exe galley` points at the install dir and `galley version` reports the same version as Settings → About (before 2026-11-10 the hook matched only `galley.exe`, so the app kept running)
- [ ] Tray 「Report an Issue…」opens Settings → 报告问题 (not the GitHub chooser)
- [ ] OS proxy (v0.7.10, 2026-11-19; not yet seen on any Windows machine): with the Windows proxy (Settings → Network & Internet → Proxy → manual setup) pointing at a dead port such as `127.0.0.1:9`, Settings → About → 检查更新 fails with a connection error, which shows the updater reads the registry's proxy; with the proxy switched back, the check works again
- [ ] Settings → General → 更新加速地址 (v0.7.10): empty by default; a prefix without `https://` shows 「地址要以 https:// 开头，且不带 ? 或 #。」 and is not saved; with a working prefix saved, 检查更新 still answers

### Settings -> Models

- [ ] Provider list-model action is labeled as reading the model list when no model exists
- [ ] Existing model rows use an icon-only test action with fast tooltip feedback
- [ ] Saved model test shows low-weight copy: `模型测试只发一句话，通常用 1 到 16 个输出 token`
- [ ] A provider that cannot list models should not be treated as unusable if a saved model test succeeds

### Settings -> General / Launch at login (2026-07-17)

- [ ] Settings sidebar shows `通用` first (Chinese main label since 2026-09-16, English helper `General`); theme + language moved here from the sidebar footer, plus conversation font-size and reading-width rows (topbar quick controls unchanged)
- [ ] Theme `跟随系统`: switching Windows Settings → Personalization → Colors → app mode between light and dark flips Galley live, without a restart (first walked by JC on 2026-11-20)
- [ ] Launch-at-login toggle defaults OFF on a fresh install
- [ ] Enabling the toggle creates the `Galley` value under `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` (with `--autostart` argument)
- [ ] Sign out / sign in (or reboot): Galley starts hidden — tray icon present, no window, tray toggle reads `Open Galley`
- [ ] After silent autostart, opening from the tray shows the window normally
- [ ] Disabling the toggle removes the registry value
- [ ] Disabling the startup entry from Task Manager -> Startup apps shows as OFF in Galley after reopening Settings (no drift)
- [ ] Normal launch (double-click) still shows the window — no invisible-window regression from the hidden-then-show flow

### Channels

- [ ] Managed GA mode shows the TopBar Channels icon between Browser Control and Settings
- [ ] External GA mode hides the TopBar Channels icon and the Settings Channels tab
- [ ] With no platform ever set up, clicking the TopBar Channels icon opens Settings -> Channels; once one is set up it opens the Channels menu (per-platform status rows, then 重启 Channels behind a confirm and 设置… as menu items; arrow keys move between items)
- [ ] The Channels lamp looks like the other topbar icons while a platform runs and dims to half opacity when all are paused (readable in light and dark)
- [ ] Channels icon has no status dot or unread-message badge
- [ ] Settings sidebar shows `聊天软件` with the English helper `Channels` (Chinese UI; flipped 2026-09-16)
- [ ] WeChat QR refresh uses a fresh image path and does not show a stale QR code

### Browser Control resident bridge (2026-10-04)

- [ ] Managed mode: Task Manager shows one `python.exe -m runner.managed_browser_bridge` child of `galley-core.exe` and no console window; switching to External GA stops it, switching back starts it
- [ ] Quitting Galley (tray Quit) ends the bridge process and frees ports 18765 / 18766 (`netstat -ano | findstr 1876`)
- [ ] Killing `galley-core.exe` from Task Manager also ends the bridge within a few seconds (`GALLEY_CORE_PID` watchdog)
- [ ] With another program listening on 18765, the topbar shows the red 浏览器控制 · 端口被占用 badge and its menu explains it; freeing the port recovers on its own
- [ ] Closing and reopening Chrome / Edge dims and restores the PuzzlePiece lamp within a few seconds; the first browser step in a new session does not stall
- [ ] New-user flow on a profile never verified: 浏览器控制 · 待解锁 badge + banner → load the extension → auto-verify completes step 3 → 浏览器控制已连接 toast → 试一试 runs the weather demo

### Browser auto-open (2026-11-20, `.scratch/browser-auto-open/`)

Needs the extension to have connected once from Edge since this build was installed (Galley learns the browser from that connection).

- [ ] Edge closed: ask Galley for something that needs the browser. Edge opens by itself **with an `example.com` tab** (Edge starts on its New Tab page by default, which the extension cannot drive; on macOS, Chrome showed this tab on a cold start and Vivaldi did not), and the task carries on to its answer. Note roughly how many seconds the first step took
- [ ] Edge already open: the same request does not open a second Edge window
- [ ] Edge open with only its New Tab page: the request adds an `example.com` tab in that Edge, and the task carries on
- [ ] Feel: the browser popping up mid-conversation is acceptable

### Project folder (2026-11-23, issue #34, `.scratch/project-folder-path/`)

Bundled GA. On Windows the project's link under the state root is a directory junction; whether the new wording is used there depends on a check that has only run on macOS and Linux, and when it fails the old behaviour stays with no error.

- [ ] Create a project and pick a folder on a drive other than `C:` (the state root is under `%APPDATA%`); put a small text or code file in it
- [ ] In a new conversation in that project say 「工作目录下有个 <文件名> 文件，读取并说说它是做什么的，再在工作目录里写一份摘要 summary.md」. The first step reads the file from the chosen folder (it does not look in `temp` or search the disk first), and the answer gives the summary's path under the chosen folder, not under `…\app.galley\managed-ga-state\temp\projects\`
- [ ] `summary.md` is in the chosen folder in Explorer

### Tutorial modal

- [ ] "memory-info" tutorial shows BOTH Mac/Linux and Windows command examples (already OS-agnostic in tutorial content)

## 5 · Known sharp edges

- **Maximize 8px overflow**: Win has a quirk where maximized borderless windows can overflow the screen edge by ~8px. If you see this, it's a `window-shadows-v2` or DWM interaction — Tauri community usually solves with a `--margin: 8px` CSS workaround on the root element. Tracked but unfixed in v0.2.
- **Resize handles too thin to grab**: invisible resize borders default to ~4px. If users complain, increase via Rust `set_inner_size` calculations or use `window-vibrancy` shadow workaround.
- **Snap Layouts hover picker missing**: intentionally not implemented in v0.2 (requires WM_NCHITTEST in Rust). Win 11 users can still snap via Win+Arrow.
- **CopySimple restore icon ambiguity**: the Phosphor `CopySimple` glyph stands in for the "two-overlapping-squares" restore icon. If Win users find it unclear, swap to inline SVG.

## 6 · Hand-back to Mac

After smoke testing:

1. Take screenshots of any visual oddity (especially window chrome edge cases)
2. List failed checkboxes with brief notes
3. Push any bug fixes that need Win-machine cycles to a feature branch
4. Mac-side work resumes on `main`

## 7 · CI path

GitHub Actions is now the primary release path:

- `.github/workflows/check.yml` verifies macOS Apple Silicon, macOS Intel, and Windows x64 before merge / push.
- `.github/workflows/release.yml` builds the three release artifacts and creates a draft GitHub Release.
- `.github/workflows/promote-update-channel.yml` promotes a published, smoke-tested release into the stable update channel (with `beta` kept as a legacy alias for older installed builds).

Keep this checklist for Windows smoke testing and for fallback local builds when CI is unavailable.
