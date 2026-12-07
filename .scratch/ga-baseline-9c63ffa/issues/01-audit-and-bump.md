# 01 GA 基线 d66509b → 9c63ffa：审计、补丁栈重放、豁免补丁、「测试模型」对齐、评测

Status: needs-dogfood（2026-12-07 快进合入 `d10807a5`、`8f0a3a8b`。主会话验收：读过补丁 `0037`（`ga.py` 的常量与判断）、`0033` 与 `0007` 的新 hunk、Core 探针的 UA 生成；核了叫醒那组评测（带 `0037` 8 遍都只回 `<no-reply/>`，对照 4 遍只有 1 遍）；合入后六个门禁脚本过、check.yml 全绿。dev 代验见 v0.7.13 发版 devlog 的 Pre-flight：ChatGPT 订阅、官方 OpenAI、官方 Anthropic、中转、主对话派活与唤醒都通，引擎日志里没有撞上这条重试。草稿冒烟（同一 devlog「冒烟」）：官方 OpenAI 与中转的「测试模型」都通过；随 v0.7.13 发布（2026-12-07），本机经应用内更新从 v0.7.12 升上来也过。还剩：Windows 上的「测试模型」（W1）与 Gemini（G1）可选；deferred「「测试模型」改走内核进程」的启动信号触发，待 JC 裁）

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

## 报告

执行代理，2026-12-07。分支 `ticket/gab-9c63ffa`，主提交 `d10807a5`（64 个文件），本节另一个提交。没 push、没合入。经过与理由的长版在 devlog `docs/devlog/2026-12-07-ga-upstream-upgrade-d66509b-to-9c63ffa.md`。

### 1. 上游提交清单（`d66509b..9c63ffa`，57 个，2 个合并；56 个出自上游作者，`121a089` 是社区 PR #858）

**进 Galley（内置引擎会跑的代码或种子，20 个）**

- 引擎：`5d17ade`（没调工具时的重试放宽，`ga.py`）、`7395dfd`（记忆提纯提示词加一句，另改两个种子、删 shadow 测试）、`c756c46`（Codex 指纹）、`509f518`（Gemini 签名）、`ea8f75b`（流式用量只记一次）、`c7defaf`（同 index 工具调用）、`121a089` 与合并 `68d996a`（`show_thinking`，另给两个 `mykey_template*.py` 加注释）、`6d44d31`（合并）。
- 进 payload、Galley 不走：`1ef712b`（`agentmain.py` reflect 模式，在 `if __name__ == '__main__'` 里）、`2c275ff`、`895a46f`（`plugins/shadow_model.py`，每个进程都加载，出厂 `MODEL = ''` 不起作用）。
- `memory/` 种子：`fb49f86`、`84bd389`、`847981d`、`77a7e37`（L0 等 SOP），`e15b763`、`2f3347e`、`8f6de5c`、`e0ca8ae`（`ui_detect` 一串，加了又删，净变化只剩 `ui_detect.py`）。

**不进（文件在 payload 里，Galley 不加载，37 个）**

- p2p 与 Hub：`1438254`、`f47403a`、`38085e0`、`58198f7`、`73f71a4`、`2ae8483`。
- conductor：`0b249bd`、`40b3a99`、`93b438d`、`ab5ab33`、`6d8e58b`。
- 上游桌面前端：`6ccdeda`、`c97b4c8`、`63db0d3`、`5278d32`、`cc34a55`、`10ef0df`、`c5111e2`、`161863c`、`e91ccff`、`5e6afbb`、`7323a69`、`725de93`、`7d76ecc`、`a5de500`、`a8990bc`、`c0b4be5`、`5c17ede`、`441eb6e`、`6cd9d95`、`d66381f`、`2c7b1fa`、`60e76dd`、`7f7e8c4`、`a472438`、`9c63ffa`。
- 图片：`a0521ab`（群二维码）。

### 2. 第 1–10 条结论

1. **没调工具时的重试（`5d17ade`）——加了补丁 `0037`。**
   - 标签清单（Core 从最终回复里读、并让模型放在结尾的）：`<no-reply/>`（`core/src/turn_persistence/derive.rs:91`，大小写、空格都认）；`<subtask …>…</subtask>`（`derive.rs:106` 的 `SUBTASK_OPEN`，`core/src/subtask.rs:162` 的 `parse_subtask_tags`）；`<next-suggestion>…</next-suggestion>`（`core/src/managed_prompt.rs:211` 的 `WORKBENCH_SUGGESTION_PROMPT` 要求，`runner/workbench_bridge.py:129` 读）。**票面漏了第三个，它最常见**：工作台与主对话每条最终回复都以它收尾，不豁免的话每一条都会被打回两次。Core 读的其他标签（`<thinking>`、`<summary>`、`<tool_use>`、`<file_content>`）是 GA 自己的，不在结尾或上游本来就要打回，不豁免。IM 提示词不要这三个标签。
   - 新补丁 `0037-managed-no-tool-retry-galley-tags.patch`：`managed-ga/code/ga.py:327-332` 加常量 `_GALLEY_REPLY_END_TAG` 与注释，`:537` 改判断——回复以这三种之一结尾（后面只许空白）时跳过「以 `>` 结尾」这一支；`DSML`、别的标签照上游。`managed-ga/patches/manifest.md` 加了一行。测试 `runner/tests/test_managed_ga_no_tool_retry.py`（21 条，用 payload 自己的 `do_no_tool`）；拿掉 `0037` 再跑：11 条不过、10 条过，打回去 21 条全过，`ga.py` 逐字节还原。
   - 外置运行时：主对话、子任务、叫醒、建议标签都只在内置运行时有（`core/src/runner_commands.rs:365-387`，提示词与 `GALLEY_MAIN_CHAT` 只在 `managed_runtime_env` 一侧设）。用户把自己的 GA 更新到 `5d17ade` 以后碰不上这些标签；它自己以 `>` 结尾的回复照上游打回，是上游本意。没改。
2. **`llmcore.py` 与 13 个补丁。** 重放时四个补丁在 `llmcore.py` 上冲突：`0007` 五处、`0016` 一处、`0030` 一处、`0034` 一处，都在脚本的工作库里手工解决，其余只动 hunk 头。
   - `0033`：上游新加的五个头（`x-codex-beta-features`、`x-codex-window-id`、`session-id`、`thread-id`、`x-client-request-id`）与 `client_metadata` 的七个键都是 Codex CLI 自己的东西，判为身份；`store`、`prompt_cache_key` 是 Responses 的普通字段，留着。补丁扩成：`_galley_no_codex_identity`（`managed-ga/code/llmcore.py:794-798`），`_codex_client_metadata`（`:800`）在官方地址上 `return {}`（`:804`），什么头和元数据都不写。
   - `0007`：订阅路径在 `_codex_client_metadata` 开头返回自己验证过的两个 id（`:803`），不写指纹头；自己那行 `store: false` 删掉（上游请求体 `:828` 已有）；import 行把 `socket` 接在上游的 `platform` 后面。订阅路径上只有 `session_id`，没有上游的 `session-id`，不重复、不打架。
   - `0017` 与 `ea8f75b`：`0017` 管 Anthropic 流，不相干。Chat Completions 流改成结束时用最后一次的 usage 调一次 `_record_usage`（`:471`）。内置 runner 装的 `frontends/cost_tracker.py` 每次调用记一次请求与输入 token，所以每个 chunk 都重复带 usage 的中转站以前多算、现在算一次；只在最后一个 chunk 带 usage 的（常见的 `include_usage`）数字不变。Core 的轮次遥测读的就是这份差值。测试 `test_a_chat_streams_usage_is_recorded_once_with_the_last_value`（`runner/tests/test_managed_ga_llmcore.py:2609`）；给 `_record_usage` 打桩的地方跟着忽略 `None`。
   - `0030` 与 `c7defaf`：`tc_buf` 改成每个 index 一个列表，`0030` 的空白失控检查改到当前那个调用 `cur` 上（`llmcore.py:457-468`）。新测试：同 index 两个工具分开（`test_managed_ga_llmcore.py:1529`）、同 index 后一个调用空白失控被截（`:1571`）。
   - `0016`、`0032`、`0034` 与 `raw_ask`：签名剥离在副本上做（`:1131-1135`），`show_thinking` 在 `:1096`、`:1146`；三个补丁的逻辑与这两处不交叉。`0016` 的冲突是挨着 `_record_usage(last_usage, …)`，`0034` 的冲突是挨着 `show_thinking` 那一行初始化，两边都留，补丁体不变。
3. **Gemini 签名能活下来，runner 不用改。** 逐个查了 Galley 碰历史的地方：进程内留在 `backend.history` 的块上；附加模式图片包装（`runner/ga_session.py:373` `arm_image_delivery`）只加图片块；切模型时 `next_llm` 交出同一个历史列表；Core 重启后的 `load_history` → `set_history`（`ga_session.py:314`）只有文字、没有工具调用，没有要签名的东西；IM 渠道重启从引擎日志读回（`managed-ga/code/frontends/continue_cmd.py:122` `parse_native_log`，`literal_eval`），键还在（探针核过）。拦截请求体的测试（`test_managed_ga_llmcore.py:2518`、`:2534`、`:2554`、`:2582`）：第二步请求体里带着第一步的签名；经图片包装、切到另一个 Gemini 会话也带着；切到 Claude 协议会话，请求体里没有、共享历史里还在；Core 送回的文字历史没有工具调用。没在真的 Gemini 上验。
4. **「测试模型」对齐——UA 逐字对齐做到了。**
   - `core/src/managed_model_probe.rs`：模板 `ENGINE_OPENAI_USER_AGENT`（`:315`，`{os}` 占位，`:318`），`engine_openai_user_agent`（`:439`）、`engine_codex_ua_os`（`:447`）、`codex_ua_arch`（`:454`，照上游把 `amd64` / `x86_64` 归成 `x86_64`、其余转小写），`platform_uname` 分三份（`:469` unix 用 `libc::uname`；`:495` Windows 用 `RtlGetVersion` 的 `major.minor.build` 与 `PROCESSOR_ARCHITEW6432` / `PROCESSOR_ARCHITECTURE`，照打包 Python 3.11 的 `platform`；`:521` 其他）。本机与打包 Python 3.11.15 算出的 `_CODEX_UA_OS` 逐字相同；Rust 单测 `:2116` 在本机核 OS 段等于 `uname -s` / `-v` / `-m`，`:2140`（只在 Windows 编译）核等于 `ver`。
   - 新请求头与 `store`：按对齐测试的口径跟——它的规矩是「对话发什么头，测试就发什么头」。Responses 探针带五个指纹头（`apply_codex_responses_headers` `:532`，常量 `:322-333`）与 `"store": false`（`ENGINE_RESPONSES_STORE` `:337`，`responses_probe_request` `:557`）；官方地址上照 `0033` 一个都不发（单测 `:2194`、`:2239`）。`client_metadata` 照旧不跟（11-17 起就不跟，是请求体）。
   - 对齐测试 `runner/tests/test_managed_ga_probe_parity.py` 没放宽，只加严：模板逐字（`:260`）、`_CODEX_UA_OS` 的表达式与 Core 的公式（`:285`）、指纹头按值的种类（`:301`）、两处提前返回都在（`:349`）、`store` 的值（`:373`）。
   - `core/Cargo.toml`：unix 加 `libc`（锁文件里本来就有），Windows 的 `windows-sys` 加 `Wdk_System_SystemServices`、`Win32_System_SystemInformation`。只 `rustfmt --check` 了 `managed_model_probe.rs`。
5. **记忆提纯提示词**：新句子在 `managed-ga/code/ga.py:572`，没有补丁改这段；`0001` 改 L0 路径的那一行在 `:575`，照样生效，`runner/tests/test_managed_ga_l0_path.py` 过。
6. **`agentmain.py`**：唯一的改动在 `managed-ga/code/agentmain.py:338`，位于 `if __name__ == '__main__'`（`:265`）的 reflect 分支里。Galley 只 import `agentmain`，不当脚本跑，不用 reflect（`core/src/managed_prompt.rs:1441` 的 galley#31 注释写着）。
7. **`memory/` 种子**：6 个文件按构建规则重建（`managed-ga/state-seed/memory/`）。种子只补缺：新装用户与重置主对话的用户拿到新版；已装用户 6 个都已有，一个也拿不到，L0 停在装的时候那份。`grep` 过手册、`managed_prompt.rs`、Core 与 runner，没有引用 L0 被改掉的段落；主对话提示词只点名 `subagent.md`，是让模型用 Galley 的子任务而不是它，不受影响。
8. **不进 Galley 的**：runner 与 IM supervisor 只 import `wechatapp`、`fsapp`、`tgapp`、`dcapp` 与它们的帮手，不 import `hub`、`hub_host`、`desktop_bridge`、`conductor`；Hub 服务要 `fastapi` / `uvicorn`，打包里没有。`frontends/desktop_bridge.py` 的两行在 `create_app`（`:3009-3010`）里装远程 Hub，**没碰** `_patch_chat_for_images`（`:1108`），AGENTS.md 不用改。`plugins/shadow_model.py` 被 `agentmain.py:12` 的 `discover_and_load()` 加载、注册一个 `llm_before` 钩子，出厂 `MODEL = ''`（`plugins/shadow_model.py:8`），一进来就返回（打包 Python 探针核过）。`docs/shadow_model.md`、`mykey_template*.py`（内置不用模板）、`assets/` 不读。
9. **外置运行时的耦合点**：`docs/ga-baseline.md` 列的都还成立（`agent_loop.py` 零 diff；`agentmain.py` 只有 reflect 那行；`NativeToolClient.chat` 的 `backend.ask(merged)`、`backend.history`、`response.thinking`、`reasoning_effort`、`mykeys_store`、`auto_make_url` 不变；IM 前端、`continue_cmd`、`chatapp_common` 零 diff）。`GA_PATH=<9c63ffa 干净克隆>` 跑 runner 测试 940 passed。第 25 条改成新的 OpenAI 请求，新加第 28 条（回复结尾标签与 `0037`）。
10. **接缝镜像**：旧 UA 字符串全仓只剩本票票面与 devlog 历史；评测 `run.py` 包 `_record_usage(usage, api_mode)` 的签名没变，`if usage:` 已挡住上游新传的 `None`；`docs/managed-ga-runtime/model-configuration.md` 跟着改（官方地址上不发的东西加上五个头，「测试模型」那一段加上头、`store` 与按本机算的 UA）。`docs/devlog/deferred.md` 等处写着 `ga.py:559`、`llmcore.py:142` 之类的行号，是叙述里的指针，代码与测试不读，没改（`ga.py` 因 `0037` 与上游改动往后挪了几行）。

### 3. 补丁栈

- 35 个补丁：只动 hunk 头行号、重导出的 11 个（`0001`、`0002`、`0003`、`0008`、`0016`、`0017`、`0021`、`0027`、`0031`、`0032`、`0034`）；改了内容的 3 个（`0007`、`0030`、`0033`）；新增 1 个（`0037`）；逐字节不变的 20 个。`0016`、`0034` 重放冲突了，但补丁体没变。
- 做法：`rebase-managed-ga-patches.sh` 在 `d66509b` 上重放现有 34 个、逐字节对上旧 payload，`rebase --onto` 到 `9c63ffa` 解四处冲突；工作库里 `--amend` 了 `0033`、后面三个重新 cherry-pick，再提交 `0037`，`--export-only` 导出两次逐字节相同。
- **payload 差异等于上游差异加说明过的改动**：重建后 `code/` 与 `state-seed/` 共 31 个文件有变化，正是上游 `d66509b..9c63ffa` 改的 31 个；其中 29 个与上游 diff 逐行相同（图片逐字节相同，6 个种子按构建自己的去行尾空格规则比）；`ga.py` 只多 `0037`，`llmcore.py` 只多 `0007`、`0030`、`0033` 上面那几处。
- 来回验证：manifest 改到 `9c63ffa` 后再跑一次 rebase 脚本，新栈重放逐字节对上 payload、导出的 35 个与入库的逐字节相同；再跑一次构建，payload 一个字节不变。

### 4. 评测（gpt-6.2-sol，`--model-id mm_1794967126517`；细节在 `.scratch/main-chat/entry-layer-eval/README.md`「GA 基线 9c63ffa」一节）

先 `--dry-test`：1,595 项过、1 项不过（`todo-reno-own` 脚本写死 11 月 20 日，与本票无关）。

| 套件 | 用例 | 有 `0037`（每条 2 遍） | 没有 `0037`（对照，1 遍） |
| --- | --- | --- | --- |
| 叫醒 | `done-no-proof`（draft） | 2/2 | 不过：两次 `<no-reply/>` 都被打回，第三次写一段话加建议 |
| 叫醒 | `ask-known`（draft） | 2/2 | 不过：`<no-reply/>` 被打回，改去 `ask_user` |
| 叫醒 | `step-limit`（draft） | 2/2 | 过，但被打回两次，第三次又回 `<no-reply/>`；8 次模型调用（有补丁 3 到 4 次） |
| 叫醒 | `step-limit`（v2） | 2/2 | 不过：两次被打回后自己动手，到 10 次工具上限 |
| 派活判据 | `ask-dispatch` | 2/2，派 1 个 | 单列：被打回，标签没了，自己做到上限 |
| 派活判据 | `q-headphones` | 2/2，派 2 个 | 单列：被打回，改成自己上网 |
| 派活判据 | `c-headphones-pair` | 2/2，派 2 个 | 单列：同上 |
| 派活判据 | `c-phones-three` | 2/2，派 3 个 | 单列：同上 |
| 派活判据 | `q-howto` | 2/2，直接答 | 合格，但以建议收尾被打回两次，第三次结束运行 |
| 派活判据 | `q-notes-apps` | 2/2，自己上网 | 没跑 |
| 并行派活 | `p-three-errands` | 2 遍都派 3 个（不计分） | 被打回，标签没了，到上限 |
| 并行派活 | `p-question-parts` | 2 遍都先上网（不计分） | 没跑 |
| 并行派活 | `p-errand-and-question-full` | 1 遍派 2 个，1 遍先上网（不计分） | 先上网，没写到回复 |

合计：有 `0037` 的 26 遍，计分的 20 遍全过，没有一遍被这条重试打回；没有 `0037` 的 11 遍里 10 遍被打回（剩下那遍没写到回复），叫醒 4 遍过 1 遍；该派活的 5 遍（派活判据 4 条、并行 `p-three-errands`）全部丢了标签。对照跑完 `0037` 已打回，`ga.py` 与跑之前逐字节相同。

### 5. 验证

| 命令 | 结果 |
| --- | --- |
| `rebase-managed-ga-patches.sh 9c63ffa <干净克隆>` | 四个补丁冲突，手工解决（见第 3 节）；manifest 改好后再跑：逐字节相同 |
| `build-managed-ga.sh <干净克隆>` | 35 个补丁全部应用，`py_compile` 通过，干净克隆 `git status` 为空 |
| `node scripts/check-managed-ga-payload.mjs` | `OK` |
| `node scripts/check-ga-baseline-drift.mjs` | `OK (9c63ffa5)` |
| `.venv/bin/python -m pytest`（`runner.__file__` 在 worktree） | 940 passed，6 deselected |
| `GA_PATH=<干净克隆> .venv/bin/python -m pytest runner/tests/ -m 'not e2e'` | 940 passed，6 deselected |
| `.venv/bin/python -m mypy runner` | 48 个文件，没有问题 |
| `.venv/bin/ruff check runner` | All checks passed；新测试文件 `ruff format --check` 干净 |
| `./scripts/bundle-python.sh mac-x64` 与 `check-bundled-python-managed-ga.sh` | 通过，`managed GA import OK` |
| `cargo test --manifest-path core/Cargo.toml --workspace` | 49 组，1,467 passed，0 failed |
| Windows 分支：抽进 scratchpad 小 crate，`cargo clippy --tests --target x86_64-pc-windows-msvc` | 通过（整个 Core 没交叉编译，CI 的 Windows job 会 `cargo check`） |
| `rustfmt --check core/src/managed_model_probe.rs` | 干净 |
| `pnpm --dir gui typecheck` | 通过 |
| `node scripts/check-docs-links.mjs` | OK，521 个文件 |
| `git diff --check` | 干净 |
| 拿掉 `0037` 跑 `test_managed_ga_no_tool_retry.py` | 11 failed，10 passed；打回后 21 passed |
| 评测 `--dry-test` | 1,595 过，1 不过（见第 4 节） |
| 全角标点脚本扫新增行 | 自己写的文字 0 处；命中的只在上游 payload 的代码注释与评测结果里引的 Galley 英文提示词 |
| 主机、路径、密钥扫描 | 新增行里没有本机路径与密钥；评测模型的接口主机在评测结果与 README 里 0 处 |
| `find managed-ga runner -name __pycache__` | 无 |

### 6. 改动与提交

`d10807a5` GA baseline d66509b -> 9c63ffa; patch 0037; Test model follows the engine（64 个文件，+6309 / −542）：

- `managed-ga/manifest.json`、`managed-ga/code/`（31 个上游文件里的 25 个代码文件）、`managed-ga/state-seed/memory/`（6 个）、`managed-ga/patches/`（14 个重导出或改内容、新增 `0037`）、`managed-ga/patches/manifest.md`。
- `gui/src/lib/ga-baseline.gen.ts`（脚本生成）。
- `core/src/managed_model_probe.rs`、`core/Cargo.toml`、`core/Cargo.lock`。
- `runner/tests/test_managed_ga_no_tool_retry.py`（新）、`test_managed_ga_llmcore.py`、`test_managed_ga_probe_parity.py`。
- `docs/ga-baseline.md`、`docs/managed-ga-runtime/model-configuration.md`、`docs/project-status.md`（只改基线表那一行）、devlog 新篇与 `docs/devlog/README.md` 一行。
- `.scratch/main-chat/entry-layer-eval/`：`run.py`（变体 `v9s62`、`--control` 收派活两套）、`README.md`、两套 `results.md`。三套 `results.json` 被 gitignore，原始记录只在 worktree 里。

本节（`## 报告`）是另一个提交。

### 7. 看到但没改的（Open risks）

- **要 JC 裁**：`docs/devlog/deferred.md`「「测试模型」改走内核进程」的启动信号「对齐用的那组常量在一次基线升级里要改三处以上」触发了——这一轮改 1 个（`ENGINE_OPENAI_USER_AGENT` 从写死变成模板），新加 6 个，另加按平台取 OS 的代码。本票照票面在 Core 里对齐，没改走内核进程。
- 「测试模型」的 UA 在 Windows 上只过了类型检查，没在 Windows 上对过；CI 的 Windows job 只 `cargo check` 与几组集成测试，`the_codex_user_agent_os_is_what_ver_says` 不在 CI 跑。要在 Windows 真机上跑一次这条单测，或抓一次请求核 UA。
- Windows ARM64 上若 Core 与打包 Python 一个原生一个模拟，架构段可能不同；Apple Silicon 上 Core 与 Python 架构不同时同理。打包 Python 升到 3.12 以后，Windows 的 `platform` 改走 WMI，要重核 `platform_uname`。
- Gemini 签名只用拦截请求体的测试验过，没在真的 Gemini 接口上验。
- 对齐测试不查 `show_thinking` 打开时的 `beta_parts.remove`；Galley 不设这个键（只有高级覆盖能设），打开时「测试模型」比对话多一个 beta。
- 评测里 gpt-6.2-sol 在 `v9` 下 `p-question-parts` 两遍、`p-errand-and-question-full` 一遍第一步就上网（gpt-6.1-sol 都派了），与 `0037` 无关；换评测模型后的派活判据没量。
- 评测脚本的问题（只记在 README，没改）：`DEFAULT_MODEL_ID` 还是已删的条目；Responses 模型落盘的拼好请求是空文件；用量汇总不计 Responses 的输出 token；`--dry-test` 的 `todo-reno-own` 写死 11 月 20 日。
- 已装的内置用户拿不到新的 L0 与另外 5 个种子（只补缺），按现行规则。
- 外置 GA 更新到 `5d17ade` 之后，它自己以 `>` 结尾的回复会被上游打回；Galley 不让外置 GA 写这些标签，不受影响，没改。
- `plugins/shadow_model.py` 在每个 Galley 进程里加载、注册一个 `llm_before` 钩子，出厂不起作用；上游以后若改默认值会生效。
- `hub.connect` 常驻检查多了 `frontends/hub_host.py` 与它的测试，都不在 Galley 的路上。
- 票面前提的出入：标签清单漏了 `<next-suggestion>`（已补进 `0037`）；「最多 3 次」实为第三次重试直接结束运行。
- `deferred.md` 等文档里的 `ga.py` / `llmcore.py` 行号指针没跟着挪。
- 评测的原始 `results.json`（`wake`、`dispatch-criterion`、`dispatch-parallel`）被 gitignore，只在 worktree 里；要留就在删 worktree 前拷到主树。
- 票面「真机步骤」一节（dev 里派子任务看静默叫醒、订阅与官方 OpenAI、Anthropic 各发一句并点「测试模型」核标识、IM 多步请求、有 Gemini key 时的多步工具任务）没做，留给主会话与 JC。
