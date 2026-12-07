# 01 GA 基线 d66509b → 9c63ffa：审计、补丁栈重放、豁免补丁、「测试模型」对齐、评测

Status: ready-for-agent

来源：2026-12-07 v0.7.13 发版讨论。v0.7.13 原本只带 issue #36（服务商卡片移除列表外模型，`7f708ea3`，只动 `gui/`），基线不跟；旁路代理指出上游这段有几处模型请求的修复，主会话复核后 JC 裁 B：**先升基线，再和 #36 一起发 v0.7.13**。main 上已有 bump 提交（版本号已是 0.7.13，tag 没打），本票合入后再打 tag。

## 目标

- 当前基线：`d66509bf09f6dd356704a257744a1d7ff899f8f9`（`managed-ga/manifest.json`）。
- 目标（锁定，不追 `main`）：`9c63ffa5e7b089287ffde59c21506eddab5217e2`（上游 `main`，`git ls-remote` 查于 2026-12-07）。共 57 个提交。中间经过 `7395dfd`（v0.7.11 时裁不跟的那批，理由见 `docs/devlog/2026-11-20-v0.7.11-release.md`「裁决」第二条）。
- 做法照 `docs/ga-baseline.md`「Upgrade Procedure」全套走；下面只写这一轮要特别审、特别做的。

主会话已做的分诊（你要复核，不要照抄）：除 `frontends/`、`assets/`、`docs/` 外，改动只在 `agentmain.py`、`ga.py`、`llmcore.py`、`memory/` 种子、`plugins/shadow_model.py`、`mykey_template*.py`。补丁栈改过的 29 个文件里，上游这次只改了 `agentmain.py`（+1 / −1）、`ga.py`（+3 / −2）、`llmcore.py`（+60 / −23）；IM 前端（`fsapp.py`、`tgapp.py`、`dcapp.py`、`wechatapp.py`、`chatapp_common.py` 等）一个没动。`pyproject.toml` 没变。

## 这一轮要逐条审、逐条做的（每条在报告里给结论和文件行号）

1. **没调工具时的重试放宽（上游 `5d17ade`，`ga.py` 的 no-tool 分支）——必须加豁免补丁，这是升基线的前置项。**
   - 上游把条件从「有 DSML 且有全角竖线且以 `>` 结尾」放宽成「有 `DSML`，或以 `>` 结尾」，命中就注入「finish with a plain-language explanation rather than a tag」并重试（最多 3 次）。
   - Galley 让模型把协议标签放在回复结尾：主对话被唤醒时只回 `<no-reply/>`（手册 `docs/managed-ga-runtime/galley-assistant-manual/wake.md`），派子任务写 `<subtask>…</subtask>`（`gui/src/lib/subtasks.ts` 头注释、Core 读标签的地方）。不豁免的话，静默的唤醒会变成一条看得见的解释，派活那一轮会被打回重写。
   - 先列全：Core 从最终回复里读的所有标签（在 `core/src` 里找解析回复标签的代码），加上手册与 `core/src/managed_prompt.rs` 里让模型放在结尾的标签。写一个新补丁（编号接 `0036` 之后），只在回复结尾是这些 Galley 协议标签时不走这条重试，其余照上游。最小改动、注释写清为什么，`managed-ga/patches/manifest.md` 记上。加单元测试：`<no-reply/>`、`</subtask>` 结尾不重试；普通 `>` 结尾、`DSML` 照上游重试。
   - 外置运行时：查主对话、子任务、唤醒在外置 GA 下跑不跑（Galley 不能改用户的 GA，AGENTS.md Rule 1）。跑的话，用户把自己的 GA 更新到 `5d17ade` 之后会碰上什么，写进报告，不要改。
2. **`llmcore.py` 与我们 13 个补丁的冲突面。** 改 `llmcore.py` 的补丁：`0001`、`0002`、`0007`、`0008`、`0016`、`0017`、`0021`、`0027`、`0030`、`0031`、`0032`、`0033`、`0034`。上游这段动的是：
   - `c756c46` Codex 指纹：`NativeOAISession.native_ua` 改成按平台生成的 `codex_exec/0.172.0 (…)`；`responses` 模式加 `_codex_client_metadata`（每轮新 id，另写 `x-codex-beta-features`、`x-codex-window-id`、`session-id`、`thread-id`、`x-client-request-id` 等请求头）和 `"store": False`；`service_tier` 多了 `fast` / `ultrafast`。
   - `509f518` Gemini 签名：`chat_completions` 下模型名含 `gemini` 时，从 `tool_calls[].extra_content.google.thought_signature` 取签名，存在 `tool_use` 块的 `_gemini_signature` 上，回放历史时写回；`NativeClaudeSession.raw_ask` 发请求前去掉这个键。
   - `c7defaf` 流式 `tool_call` 撞号：`_parse_openai_sse` 的 `tc_buf` 改成每个 index 一个列表，按 id / 名字切分。
   - `ea8f75b` 流式用量只在流结束时记一次（`_record_usage(last_usage, …)`）。
   - `NativeClaudeSession` 的可选键 `show_thinking`。
   逐个补丁核：hunk 落点有没有被上游改写；行号移动的用 `scripts/rebase-managed-ga-patches.sh` 重导出，不要手改 hunk；真冲突手工解决并在报告里写清。重点：
   - `0033`（官方 OpenAI 地址上不自称 Codex，11-17 裁决，见 `docs/devlog/2026-11-17-official-apis-no-impersonation.md`）：上游新加的 Codex 请求头与 `client_metadata` 里的 Codex 字段，在官方地址上一样不能发。列出新字段逐个判「是不是 Codex 身份」，补丁跟着扩。
   - `0007`（ChatGPT 订阅走 Codex 后端）：上游的新指纹、每轮 id、`store: False` 与它怎么叠加；有没有重复或打架的头。
   - `0017`（兼容服务的用量统计）与 `ea8f75b`：Galley 读用量的地方（runner 里读 `STATS` 或用量的代码、Core 的轮次遥测）数字会不会变，变了怎么变。
   - `0030`（工具参数吐空白）与 `c7defaf`：都在 `_parse_openai_sse`，合并后逻辑都在；补测试覆盖「同 index 两个工具」和「空白失控」两种流。
   - `0016`、`0032`、`0034` 与 `NativeClaudeSession.raw_ask` 里新加的 `_gemini_signature` 剥离、`show_thinking` 分支。
3. **Gemini 签名在 Galley 里能不能活下来。** 上游只管进程内的历史。查 Galley 什么时候会重建历史（runner 的恢复：读 / 注入 `llmclient.backend.history`；重启后从哪里恢复；切模型；图片附件那一次 `ask` 包装），`tool_use` 块上的 `_gemini_signature` 会不会在序列化、恢复、换模型时丢掉。丢的话写清在哪一步，能在 runner 一侧补就补（runner 是 Galley 代码，可以改），并加测试。没有 Gemini 的 key，不做真实请求；用拦截请求体的探针证明：第二步请求里带着第一步拿到的签名。
4. **「测试模型」与内核请求对齐（Rust Core）。** `core/src/managed_model_probe.rs` 把内核的 UA 写死成 `codex_exec/0.139.0 (Windows 10.0.26200; x86_64) …`（约第 313 行）、`originator: codex_exec`，并由 `runner/tests/test_managed_ga_probe_parity.py` 锁住（11-17 推翻了「不算同步面」，见同一篇 devlog）。上游改了 UA 的生成方式和 `responses` 的请求头 / 请求体：
   - 让 Core 发出的 UA 与本机内核发的一致（macOS 上 Python 的 `platform.version()` 是 `uname` 的 version 字段；Windows 是 `10.0.<build>`；架构按上游的归一）。做得到就做，并让对齐测试照新规则锁住。**做不到逐字一致时不要自己放宽对齐测试**：把差在哪、可选做法写进报告，留给主会话和 JC 裁。
   - 新请求头与 `store`：Core 的探针要不要跟，按对齐测试的口径判，写清理由。官方地址上照 `0033` 的新口径。
   - Core 只格式化自己动过的文件（`rustfmt --check` 逐文件），不要 `cargo fmt --all`。
5. **`ga.py` 记忆提纯提示词加的一行**（`**只允许记忆未来会复用的信息…**`）：确认没有 Galley 补丁改这段；补丁 `0001` 给 L0 路径加的那一行照样生效。
6. **`agentmain.py`**：只动 reflect 模式（`LLM` 切换挪到加载时），确认 Galley 不用 reflect。
7. **`memory/` 种子**（`memory_management_sop.md` 大改、`memory_cleanup_sop.md`、`subagent.md`、`vision_sop.md`、`goal_hive_sop.md`、`ui_detect.py`）：照现有规则处理（只补缺、不覆盖已装用户的状态，`docs/managed-ga-runtime/code-state-and-patches.md`）；写清新装用户拿到什么、已装用户拿不到什么。Galley 的手册或提示词有没有引用 L0 里被改掉的段落（`grep`）。
8. **不进 Galley 的**：`frontends/`（desktop、hub、hub_host、p2p、conductor 及其测试）、`plugins/shadow_model.py` 与 `docs/shadow_model.md`、`mykey_template*.py`、`assets/`。逐个确认 Galley 不加载、不受影响。`frontends/desktop_bridge.py` 改了两行：它是附加模式图片接缝的参照（AGENTS.md Rule 1 那一条提到 `_patch_chat_for_images`），看这两行碰没碰那一段，碰了写进报告（不要改 AGENTS.md）。
9. **外置运行时的耦合点**：`docs/ga-baseline.md` 列的耦合点在 `9c63ffa` 上逐个确认还成立；`GA_PATH=<干净克隆>` 跑 runner 测试。
10. **接缝镜像**：改了补丁、runner 或 Core 的接缝以后，全仓 `grep` 旧名字、旧行号、旧 UA 字符串的引用（含 `.scratch/main-chat/entry-layer-eval/` 的加载器与 `run.py`、`docs/devlog/deferred.md`、`docs/managed-ga-runtime/`），会被代码或测试读到的跟着改。用 `/usr/bin/grep`，不要用 `rg`（这台机器上 rg 的输出会替换搜索词）。

## 评测（真模型，合入前在 worktree 里跑）

第 1 条的豁免补丁要用真模型验。评测脚本跑的就是内置引擎（`.scratch/main-chat/entry-layer-eval/README.md`），先读它的「叫醒」与「派活」几节。

- 解释器：`/Library/Frameworks/Python.framework/Versions/3.14/bin/python3`（README 里写的，要能 `import cryptography`），不是 `.venv`。
- 模型：**`--model-id mm_1794967126517`**（API key 接入的 gpt-6.2-sol）。脚本里的默认 id 已从库里删掉，必须显式传。不用别的模型作合入条件。
- 先 `--dry-test`（零额度）确认新 payload 下拦截与沙盒都还对，再跑：
  - `--suite wake`：判「回复只有 `<no-reply/>`」的用例全跑，每条至少 2 遍；
  - 派活：选能看出 `<subtask>` 标签那一套里最新变体的几条用例（README「派活判据」「并行派活」两节），每条至少 2 遍。
- 对照：同样的用例在**没有豁免补丁**的 payload 上各跑 1 遍，证明不豁免确实会坏（重试、解释、打回），有豁免就不坏。对照跑完把 payload 恢复成带补丁的。
- 结果写进评测目录，但**不得记录接口地址、服务商名、本机路径与本机真实数据**（README 与脚本的 `scrub` 规则）；报告只写过与不过的条数和失败那几条的样子。

## 交付

- `managed-ga/manifest.json` 的 `upstream`（commit、commitDate、treeHash、auditedAt）；`managed-ga/code/` 重建；`managed-ga/patches/` 重导出与新补丁；`managed-ga/patches/manifest.md` 加这一轮的重放记录（照上几轮的写法）。
- `gui/src/lib/ga-baseline.gen.ts` 等由脚本生成的基线镜像。
- Core：`managed_model_probe.rs` 与对齐测试（第 4 条）。runner：第 3 条若有改动。
- `docs/ga-baseline.md`：当前基线一节换成 `9c63ffa`，审计结论写进去；「Shipped in」写「未发布（目标 v0.7.13）」。
- devlog：`docs/devlog/2026-12-0X-ga-upstream-upgrade-d66509b-to-9c63ffa.md`（照 `2026-11-03-ga-upstream-upgrade-a9a36b4-to-d66509b.md` 的结构），`docs/devlog/README.md` 加一行。
- 不改版本号、不改 `docs/project-status.md` 的版本段，不动 `docs/devlog/2026-12-07-v0.7.13-release.md`（主会话改）。

## 验证

```bash
./scripts/rebase-managed-ga-patches.sh <target_sha> <干净克隆>   # 需要时
./scripts/build-managed-ga.sh <干净克隆>
node scripts/check-managed-ga-payload.mjs
node scripts/check-ga-baseline-drift.mjs
.venv/bin/python -m pytest                       # 在 worktree 根目录借主树 venv，先打印 runner.__file__ 确认读的是 worktree
GA_PATH=<干净克隆> .venv/bin/python -m pytest runner/tests/ -m 'not e2e'
.venv/bin/python -m mypy runner
.venv/bin/ruff check runner
./scripts/bundle-python.sh mac-x64               # 这台 Mac 是 Intel，不要传 mac-arm64
./scripts/check-bundled-python-managed-ga.sh
cargo test --manifest-path core/Cargo.toml --workspace
pnpm --dir gui typecheck                          # 动了 gen.ts 时
node scripts/check-docs-links.mjs
git diff --check
```

加上面「评测」一节。长命令前台跑，别放后台等；要等就 `while kill -0 <pid>; do sleep 5; done`。中文文字用全角标点，提交前自己写个正则扫一遍新增行，脚本放 scratchpad，用 `gab9c-` 前缀命名。

## 环境与边界

- 先读 `docs/agents/dispatch.md`「Standing constraints for executor agents」，照做。
- worktree 已建好，分支 `ticket/gab-9c63ffa`，路径在派单里；`core/target`、`core/python-bundle`、`core/gen` 已从主树克隆。主树 `core/target/tauri-sidecars` 里的 CLI 是占位文件（`exit 1`），`cargo check` / `test` 只查它在不在，够用；不要在主树里跑 `prepare-cli-sidecar`。开工前先 `git rebase main`。
- 只在这个 worktree 里做，绝不碰主工作树，不跑 `tauri dev`。
- 上游干净克隆放 scratchpad 你自己的目录里（`git clone https://github.com/lsdefine/GenericAgent.git`，再 `checkout` 目标 SHA，`git status --short` 为空）。不要用、也不要改用户自己的 GA 检出（`~/Documents/GenericAgent`）。
- 凡是 import `managed-ga/code` 的探针用 `python -B`；`managed-ga/` 下不能留 `__pycache__`。
- GUI 不要整文件跑 prettier，只管自己的 hunk。
- 不写 Galley 数据库（评测脚本只读打开它解 key，照 README）、不写内置 / 外置 GA 的用户状态。不给上游提 PR 或 issue。
- 票面、报告、devlog、评测结果里不写绝对路径（写 `<worktree>`、`<scratchpad>`、`~/`），不写接口地址与服务商名。
- 在 worktree 分支上提交，`git add` 只点名文件。提交说明末尾加：`Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`。不 push、不合入 main。

## 真机步骤（合入后）

| 主会话能代验（CLI、库、日志、dev 探针） | 只有 JC 能验 |
|---|---|
| dev 里主对话派一件子任务：派得出去，回来那一轮唤醒是静默的（库里那一轮只有 `<no-reply/>`，界面不画东西） | 有 Gemini 的 key 的话：接一个 Gemini 3 模型，做一个要用两三次工具的任务，第二步不报 400 |
| ChatGPT 订阅的模型发一句、跑一个多步工具任务；设置里对它点「测试模型」 | ChatGPT 订阅的手感：有没有变慢、报错、额度异常 |
| 官方 OpenAI（`mm_1794967126517`）与 Anthropic 各发一句、各点一次「测试模型」，核引擎日志里官方地址上没有 Codex / Claude Code 标识 | |
| 任一 IM 渠道发一个多步请求（IM 前端没改，只看 `llmcore` 改动不连带出错） | |

## 回报

写在本文件末尾的「## 报告」一节，并在最后一条消息里给主会话：

1. 上游 `d66509b..9c63ffa` 提交清单，按「进 Galley / 不进」分。
2. 第 1–10 条逐条结论，带文件行号；第 1 条写清标签清单与新补丁；第 4 条写清 UA 能不能逐字对齐。
3. 补丁栈：哪些重导出、哪些改了内容、新增了哪个；重建后的 payload 相对旧 payload 的差异是不是正好等于上游的差异加上你说明过的补丁改动。
4. 评测：每套每条过与不过的遍数，对照组的结果。
5. 验证命令逐条结果（条数、通过与否）。
6. 改了哪些文件、提交号（从命令输出抄）。
7. 看到但没改的（Open risks），原样列出，特别是要 JC 裁的。
