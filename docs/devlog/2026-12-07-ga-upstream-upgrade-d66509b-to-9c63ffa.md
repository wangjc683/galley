# GA 上游升级 d66509b -> 9c63ffa

**日期**：2026-12-07
**上下文**：v0.7.13 发版讨论里 JC 裁 B：先升基线，再和 issue #36 一起发（票 `.scratch/ga-baseline-9c63ffa/issues/01-audit-and-bump.md`）。上游 `main` 在
`git ls-remote` 时是 `9c63ffa`（12-03），锁定它，不追之后的提交。中间经过 `7395dfd`（v0.7.11 时裁不跟的那批）。目标 v0.7.13，本票不改版本号。

## 范围形状

`d66509b..9c63ffa` 共 57 个提交（含 2 个合并），31 个文件，+3062 / −235。

- 引擎核心：`llmcore.py` +60 / −23、`ga.py` +3 / −2、`agentmain.py` +1 / −1（只动 reflect 模式）。`agent_loop.py`、`legacy_llmcore.py` 与根目录
  `pyproject.toml` 零 diff，`GA_DEPS` 不用动。
- Galley 不加载的：上游桌面与 Hub 前端（`frontends/desktop/` 的聊天与侧栏资源、`desktop/remote_hub.py`、`hub_host.py`、`hub.py`、`hub_p2p.py`、
  `p2p_ws_client.py`、`conductor.html`、`desktop_bridge.py` 两行、三个测试文件），`docs/shadow_model.md`，`mykey_template*.py` 各一行注释，群二维码图片。
- 进 Galley 但默认不起作用的：`plugins/shadow_model.py`（见「不进 Galley 的」）。
- `memory/` 种子 6 个文件。

补丁改过的文件里，上游只改了 `agentmain.py`、`ga.py`、`llmcore.py`；IM 前端一个没动。

结论：一处断点，就是没调工具时的重试（下一节），新补丁 `0037` 修；`0007`、`0030`、`0033` 跟着上游改补丁体；Core 的「测试模型」跟上新的 OpenAI 请求；
runner 代码不改，加测试。

## 没调工具时的重试（`5d17ade`，新补丁 `0037`）

上游把 `do_no_tool` 的条件从「末尾 50 个字符里有 `DSML` 和全角竖线，并且以 `>` 结尾」放宽成「末尾 50 个字符里有 `DSML`，或者以 `>` 结尾」，
命中就注入「finish with a plain-language explanation rather than a tag」重来；`_retry_or_exit` 数到第三次直接结束运行。

Galley 让模型把自己的标签放在最终回复结尾，Core 从回复里读：

| 标签 | 谁要它 | Core 在哪读 |
|---|---|---|
| `<no-reply/>` | 叫醒没话说时整条只回它（手册 `wake.md`，`subtask_report.rs` 的叫醒说明） | `core/src/turn_persistence/derive.rs:91`，大小写、空格都认 |
| `<subtask …>…</subtask>` | 主对话派活 | `SUBTASK_OPEN`（`derive.rs:106`），`parse_subtask_tags`（`core/src/subtask.rs:162`） |
| `<next-suggestion>…</next-suggestion>` | 工作台会话与主对话的每条最终回复（`WORKBENCH_SUGGESTION_PROMPT`，`core/src/managed_prompt.rs:211`） | `runner/workbench_bridge.py:129`；Core 的子任务解析先剥掉它 |

票面只列了前两个；第三个更常见：工作台每一条回答都以它收尾，不豁免的话每一条都要被打回两次。IM 渠道的提示词不要这些标签（`managed_prompt.rs` 的测试钉住）。
Core 从回复里读的其他标签（`<thinking>`、`<summary>`、`<tool_use>`、`<file_content>`）是 GA 自己的，不在结尾，或者上游本来就要打回，不豁免。

`0037`（`managed-ga/code/ga.py:327-332` 常量与注释，`:537` 判断）：加 `_GALLEY_REPLY_END_TAG`，回复正文以这三种之一结尾（后面只许空白；`no-reply`
大小写、空格照 Core 的读法，`subtask` 带不带属性都认）时跳过「以 `>` 结尾」这一支；末尾有 `DSML`、以别的标签结尾照上游重试。一行换一行加一个常量块，
`runner/tests/test_managed_ga_no_tool_retry.py` 用 payload 自己的 `do_no_tool` 测（21 条：三种标签与组合不打回；别的标签、Galley 标签不在结尾、
没闭合的 `<subtask>`、`DSML` 打回；第三次结束运行）。拿掉 `0037` 跑同一个测试，豁免那几条全红。

**真模型评测**（gpt-6.2-sol，`mm_1794967126517`，评测目录 README「GA 基线 9c63ffa」一节）：

| 套件 | 有 `0037` | 没有 `0037`（对照，每条 1 遍） |
|---|---|---|
| 叫醒，判「只有 `<no-reply/>`」的 3 条（`step-limit` 两种措辞），每条 2 遍 | 8/8 过，每遍一条没调工具的回复 | 4 遍全被打回；3 遍不过：一段话加建议、改去 `ask_user`、自己动手到 10 次上限；过的那遍被打回两次，第三次又回 `<no-reply/>` |
| 派活判据 6 条，每条 2 遍 | 12/12 合格，没有一遍被打回 | 4 条派活全部被打回、标签丢了、改成自己上网或做到上限（单列）；`q-howto` 合格但被打回两次 |
| 并行派活 3 条，每条 2 遍 | 不计分；派了的都一次成，没有一遍被打回 | `p-three-errands` 被打回，标签丢了，到上限；`p-errand-and-question-full` 先上网，没写到回复 |

有 `0037` 的 26 遍没有一遍被这条重试打回；没有它的 11 遍里 10 遍被打回（剩下那遍没写到回复）。对照跑完把补丁打回去，`ga.py` 与跑之前逐字节相同。

**外置运行时**：主对话、子任务、叫醒与建议标签都只在内置运行时有（运行时提示词与 `GALLEY_MAIN_CHAT` 只在 `core/src/runner_commands.rs` 的
`managed_runtime_env` / `prepare_managed_spawn_args` 里设，附加模式不注入任何提示词）。用户把自己的 GA 更新到 `5d17ade` 之后，Galley 不会让它写这些标签，
碰不上；它自己以 `>` 结尾的回复照上游打回，那是上游的本意。不改。

## Codex 指纹（`c756c46`，补丁 `0033`、`0007`）

上游给 OpenAI 协议加了 Codex CLI 的指纹：

- `NativeOAISession.native_ua` 变成 `codex_exec/0.172.0 ({_CODEX_UA_OS}) unknown (codex_exec; 0.172.0)`，`_CODEX_UA_OS` 按本机
  `platform.system()`、`platform.version()`、架构拼（`amd64` / `x86_64` 不分大小写归成 `x86_64`，其余转小写）。
- Responses 请求多了 `_codex_client_metadata`：七个键的 `client_metadata`（窗口、安装、会话、线程、轮次 id，加一份 JSON 的 `x-codex-turn-metadata`），
  并写五个请求头：`x-codex-beta-features`、`x-codex-window-id`、`session-id`、`thread-id`、`x-client-request-id`（轮次 id 每次请求新生成）。
- 每个 Responses 请求体都带 `"store": False`；`service_tier` 多了 `fast` / `ultrafast`。

逐个判「是不是 Codex 身份」：五个头与 `client_metadata` 的键全是 Codex CLI 自己的，官方地址上一个都不能发；`store` 与 `prompt_cache_key`
是 Responses 的普通字段，留着。`0033` 改成：主机判断挪进 `_galley_no_codex_identity`（`llmcore.py:794-798`），`_codex_client_metadata` 开头在官方地址上直接
`return {}`（`:804`），什么头和元数据都不写；`_openai_stream` 里照旧去掉 `originator`、`client_metadata`，换 Galley 自己的 UA。没有这一改，
`c756c46` 的指纹会照常发到官方地址（补丁本身不冲突，正是 `0033` 那一行风险说明里写的情形）。

`0007`（ChatGPT 订阅走 Codex 后端）：它验证过的请求是两个 id 的 `client_metadata`、`session_id` 头、Galley 的 UA、不带 `originator`。上游的新指纹
不该叠上去，`_codex_client_metadata` 开头对 `codex_backend` 先返回那两个 id（`:803`），不写指纹头；`0007` 自己的 `store: false` 那一行删掉（上游请求体已有），
import 行把 `socket` 接在上游新加的 `platform` 后面。两边没有重复或打架的头：订阅路径上只有 `session_id`，没有上游的 `session-id`。

测试：`runner/tests/test_managed_ga_llmcore.py` 的 `0033` 组改成新口径（中转地址上五个头、七个键都在，官方地址上一个都没有，订阅路径上只有两个 id、没有指纹头、
`session_id` 等于 `prompt_cache_key`、`store` 为假）。

## 「测试模型」跟上（Core，`managed_model_probe.rs`）

11-17 定了 Core 的探针要发引擎同样的头（`2026-11-17-official-apis-no-impersonation.md`），对齐测试锁着。这一轮：

- **UA 逐字对齐，做到了**：Core 存模板 `ENGINE_OPENAI_USER_AGENT`（f-string 的字段换成 `{os}`），`engine_codex_ua_os` 按打包 Python 3.11 的算法填：
  macOS / Linux 用 `uname` 的 sysname、version、machine（`libc::uname`）；Windows 用 `RtlGetVersion` 的 `major.minor.build`（Python 3.11 的
  `platform.version()` 取 `ver` 的前三段，同一个数）和 `PROCESSOR_ARCHITEW6432` / `PROCESSOR_ARCHITECTURE`（3.11 的 `platform.machine()` 读这两个环境变量）；
  架构照上游归一。在这台 Mac 上与打包 Python 3.11.15 算出的 `_CODEX_UA_OS` 逐字相同。Windows 分支只过了类型检查（见「验证」），没在 Windows 上跑。
- **新请求头与 `store`**：按对齐测试的口径跟。Responses 探针带上五个指纹头（`apply_codex_responses_headers`：`session-id`、`thread-id` 是每次探针新取的 key，
  `x-codex-window-id` 是 key 加 `:0`，`x-client-request-id` 新 UUID）与 `"store": false`（`ENGINE_RESPONSES_STORE`）；官方地址上照 `0033` 一个头都不发。
  `client_metadata` 照旧不跟（以前就不跟，它只是重复这些 id 加一份轮次 JSON）。
- **对齐测试**（`runner/tests/test_managed_ga_probe_parity.py`，没有放宽）：模板逐字比；`_CODEX_UA_OS` 的表达式与 Core 实现的公式比；`_codex_client_metadata`
  写的头按值的种类比（字面量、cache key、key 加 `:0`、新 UUID）；两处提前返回（订阅、`0033`）都在；`store` 的值。Rust 单测在本机核 UA 的 OS 段等于
  `uname -s` / `-v` / `-m`（Windows 上等于 `ver`）。
- `core/Cargo.toml`：unix 加 `libc`，Windows 的 `windows-sys` 加两个 feature。`rustfmt --check` 只查这一个文件。

## Gemini 签名（`509f518`）

Chat Completions 下模型名含 `gemini` 时，上游从 `tool_calls[].extra_content.google.thought_signature` 取签名，存在历史里 `tool_use` 块的
`_gemini_signature` 上，回放时写回（`_msgs_claude2oai`），`NativeClaudeSession.raw_ask` 发请求前在副本上去掉这个键。

Galley 会动历史的地方逐个查：

- 进程内：签名留在 `backend.history` 的块上，Galley 不复制、不改写。
- 附加模式的图片包装（`GaSession.arm_image_delivery`）：只往那一次的用户消息里加图片块，不碰别的。
- 切模型：GA 的 `next_llm` 把同一个历史列表交给新会话；Claude 协议的会话发请求时在副本上去掉键，历史里还在。
- 重启：工作台与主对话的历史由 Core 的 `load_history` 送回（`set_history`），只有文字，没有工具调用，也就没有要签名的东西；IM 渠道的重启从引擎日志读回
  （`continue_cmd.parse_native_log`），日志里的块带着这个键，读回来还在（探针核过）。

拦截请求体的测试（`test_managed_ga_llmcore.py`，没有 Gemini 的 key，不发真实请求）：第一步拿到签名，第二步请求体里带着；经过图片包装、切到另一个 Gemini 会话也带着；
切到 Claude 协议的会话，请求体里没有这个键、共享的历史里还在；Core 送回的文字历史里没有工具调用。不用改 runner。没在真的 Gemini 上验。

## 同一个 index 的工具调用（`c7defaf`，补丁 `0030`）

`_parse_openai_sse` 的 `tc_buf` 改成每个 index 一个列表，见到新的 id 或名字就另起一个调用。`0030` 的空白失控检查改成作用在当前那个调用（`cur`）上，
同一个 index 后面那个调用吐空白也照样截断。加了两个测试：同 index 两个工具分开、第二个没 id 的就是空 id；同 index 第二个调用空白失控被截。

## 用量只记一次（`ea8f75b`，与补丁 `0017`）

Chat Completions 的流结束时用最后一次带的 usage 调一次 `_record_usage`，不再每个带 usage 的 chunk 都调一次。Galley 读用量的是内置 runner 装的
`frontends/cost_tracker.py`：每次带 usage 的调用记一次请求和输入 token，输出 token 读 GA 的 `[Output]` 行，也是每次调用一行。所以每个 chunk 都重复带 usage 的中转站，
以前请求数、输入、输出都被多算，现在算一次；只在最后一个 chunk 带 usage 的（常见的 `include_usage`）数字不变。Core 的轮次遥测读的就是这份差值。
`0017` 管的是 Anthropic 流，与这里无关。测试里给 `_record_usage` 打桩的地方跟着忽略 `None`（流没带 usage 时上游传 `None`，函数自己直接返回），另加一条：
重复带 usage 的流只记最后一次。

## `show_thinking`（`121a089`）

`NativeClaudeSession` 多一个可选键，打开时从 beta 列表里去掉 `redact-thinking-2026-02-12`。Galley 不设它（只有自由填写的高级覆盖能设），「测试模型」发默认列表。
`0016`、`0032`、`0034` 与 `raw_ask` 里新加的签名剥离、`show_thinking` 分支不冲突：`0034` 的重放冲突只是挨着 `__init__` 新加的那一行，两边都留。

## 记忆提纯提示词与 `agentmain.py`

- `ga.py` 的记忆提纯提示词加了一句「只允许记忆未来会复用的信息，需要高度概括，禁止无脑追加。」（`7395dfd`）。没有补丁改这段；`0001` 给 L0 路径改的那一行就在它下面，
  照样生效（`managed-ga/code/ga.py:575`），`test_managed_ga_l0_path.py` 过。
- `agentmain.py`：reflect 模式把脚本的 `LLM` 切换挪到加载时（`1ef712b`，`managed-ga/code/agentmain.py:338`）。Galley 只 import `agentmain`，不当脚本跑，
  不用 reflect（`managed_prompt.rs` 里那句 galley#31 的测试注释也写着 GA 的 reflect 调度在 Galley 里不跑）。

## `memory/` 种子

6 个文件：`memory_management_sop.md`（L0 整篇改写成「未来复用」判据、按使用范围落层、写前查旧档）、`memory_cleanup_sop.md`、`subagent.md`、`vision_sop.md`、
`goal_hive_sop.md`、`ui_detect.py`。种子只补缺：新装用户与重置主对话的用户拿到新版；已装用户 6 个文件都已经有，一个也拿不到，L0 还是装的时候那份。
`grep` 过手册、`managed_prompt.rs`、Core 与 runner：没有引用 L0 里被改掉的段落；主对话提示词只点名 `subagent.md`，是让模型用 Galley 的子任务而不是它。

## 不进 Galley 的

- `frontends/`：IM supervisor 只 import `wechatapp`、`fsapp`、`tgapp`、`dcapp` 与它们的帮手，runner 不 import `hub`、`hub_host`、`desktop_bridge`、`conductor`。
  `hub_host.py` 只有 `hub.py` 用，Hub 服务要 `fastapi` / `uvicorn`，打包里没有。
- `desktop_bridge.py` 的两行在 `create_app` 里装远程 Hub（`desktop/remote_hub.py`）。附加模式图片接缝的参照 `_patch_chat_for_images`（第 1108 行）没动，
  `run()` 仍不读 `task["images"]`，`0008` 与外置的包装都留着，AGENTS.md 不用改。
- `plugins/shadow_model.py`：`agentmain` 的 `discover_and_load()` 会把 `plugins/` 下的文件都 import，所以每个 Galley 进程都加载它、注册一个 `llm_before` 钩子；
  出厂 `MODEL = ''`，钩子一进来就返回（打包 Python 探针核过）。Galley 不设它。`docs/shadow_model.md` 只是文档。
- `mykey_template*.py` 各多一行 `show_thinking` 注释，内置不用模板；群二维码图片不读。
- `hub.connect` 常驻检查：比上次多了 `frontends/hub_host.py` 与它的测试，都不在 Galley 的路上。

## 外置运行时的耦合点

`docs/ga-baseline.md` 列的耦合点在 `9c63ffa` 上都还在：`agentmain.py` 除 reflect 那一行零 diff；`agent_loop.py` 零 diff（`dispatch`、`turn_end_callback`、
`_turn_end_hooks`、`agent_before` 钩子）；`NativeToolClient.chat` 的 `backend.ask(merged)`、`NativeClaudeSession.ask` 与 `backend.history`、`response.thinking`、
`reasoning_effort`、`mykeys_store`、`auto_make_url` 不变；IM 前端、`continue_cmd`、`chatapp_common` 零 diff。第 22、23、24 条要求「升级时先跑」的测试点名跑过。
runner 测试用 `GA_PATH=<9c63ffa 干净克隆>` 跑，940 passed。新加第 28 条（结尾标签与 `0037`），第 25 条改成新的 OpenAI 请求。

## 补丁栈重放

1. `rebase-managed-ga-patches.sh 9c63ffa <干净克隆>`：在 `d66509b` 上重放现有 34 个补丁，逐字节对上已入库的 payload；`rebase --onto` 到 `9c63ffa`，
   四个提交在 `llmcore.py` 上停下，在脚本的工作库里手工解决：
   - `0007` 五处，都挨着 `c756c46` 的行（import 行；`_codex_client_metadata` 挨着 `0007` 的帮手块；`gemini` 的 `Accept` 行挨着 `0007` 的头与 Responses 地址；
     `parse_fn`；`BaseSession.__init__`）。两边都留，另改三处内容：import 行、删自己的 `store`、订阅路径的提前返回。
   - `0016` 一处，挨着 `ea8f75b` 的 `_record_usage(last_usage, …)`，两边都留，补丁体不变。
   - `0030` 一处，`c7defaf` 改了 `tc_buf`，检查改到 `cur` 上。
   - `0034` 一处，挨着上游 `show_thinking` 那一行，两边都留，补丁体不变。
2. 在工作库里改 `0033` 那个提交（`--amend`），后面三个提交重新 cherry-pick 上去，再提交 `0037`，`--export-only` 导出（导两次，逐字节相同）。
   只动 hunk 头行号的：`0001`、`0002`、`0003`、`0008`、`0016`、`0017`、`0021`、`0027`、`0031`、`0032`、`0034`；其余 20 个逐字节不变。
3. 改 `managed-ga/manifest.json` 的 `upstream`，`build-managed-ga.sh <干净克隆>`：35 个补丁全部应用，`py_compile` 全量扫描通过，干净克隆 `git status` 为空。
4. 重建后的 payload 相对旧 payload，`code/` 与 `state-seed/` 共 31 个文件有变化：29 个与上游 `d66509b..9c63ffa` 的 diff 逐行相同（图片逐字节相同，
   6 个种子按构建自己的去行尾空格规则比）；`ga.py` 只差 `0037` 那几行，`llmcore.py` 只差 `0007`、`0030`、`0033` 上面说的改动。
5. 改好 manifest 后再跑一次 rebase 脚本（新旧都是 `9c63ffa`）：新补丁栈重放后逐字节对上 payload，导出的 35 个补丁与入库的逐字节相同；再跑一次构建，payload 一个字节不变。

`deferred.md` 里挂在基线升级上的启动信号：IM 补丁（`0023`、`0024`、`0026`、`0029`）与 `0008` 没有冲突，上游没改 `auto_make_url`，`run()` 仍不读图片，这几条没触发；
「「测试模型」改走内核进程」那一条的「对齐用的那组常量在一次基线升级里要改三处以上」触发了（见「没做的、要裁的」）。

## 验证

- runner（借主树 `.venv`，`runner.__file__` 在 worktree）：`GA_PATH=managed-ga/code pytest` 940 passed（6 deselected）；兼容矩阵
  `GA_PATH=<9c63ffa 干净克隆> pytest` 940 passed；`mypy runner`、`ruff check runner` 通过；新测试文件 `ruff format --check` 通过，
  `test_managed_ga_llmcore.py` 原本就不是 format-clean，只格式化了自己加的块。
- 打包：`pyproject.toml` 零 diff；`bundle-python.sh mac-x64` 重建，`check-bundled-python-managed-ga.sh`：`managed GA import OK`。
- `check-managed-ga-payload.mjs`、`check-ga-baseline-drift.mjs` 通过（`gui/src/lib/ga-baseline.gen.ts` 由 `--write` 生成），`pnpm --dir gui typecheck` 通过。
- Core：`cargo test --manifest-path core/Cargo.toml --workspace` 通过（49 组，1,467 个测试）；`managed_model_probe.rs` `rustfmt --check` 干净。
  Windows 分支（`platform_uname`、`codex_ua_arch`、`engine_codex_ua_os` 与 Windows 单测）抽进 scratchpad 的小 crate，用同版本 `windows-sys`、同样的 feature，
  对 `x86_64-pc-windows-msvc` 跑 `cargo clippy --tests` 通过；整个 Core 没有交叉编译。
- `check-docs-links.mjs`、`git diff --check` 通过；新增中文行全角标点脚本扫过。
- 探针都用打包 Python 加 `python -B`，`managed-ga/` 下没有 `__pycache__`。

## 没做的、要裁的

- `deferred.md`「「测试模型」改走内核进程」的启动信号之一触发了：对齐用的常量这一轮改了 1 个（`ENGINE_OPENAI_USER_AGENT` 从写死的字符串变成按本机填的模板），
  新加 6 个（`ENGINE_OPENAI_USER_AGENT_OS`、`ENGINE_CODEX_HEADERS`、`ENGINE_CODEX_SESSION_HEADERS`、`ENGINE_CODEX_WINDOW_HEADER`、`ENGINE_CODEX_REQUEST_ID_HEADER`、
  `ENGINE_RESPONSES_STORE`），另加按平台取 OS 的代码。本票照票面在 Core 里对齐，没有改走内核进程，要不要启动那一条留给 JC 裁。
- 「测试模型」的 UA 在 Windows 上只过了类型检查，没在 Windows 真机上对过；Windows ARM64 上若 Core 与打包 Python 一个原生一个模拟，架构段可能不同；
  打包 Python 升到 3.12 以后 Windows 的 `platform` 改走 WMI，到时要重核。
- 评测发现 gpt-6.2-sol 在 `v9` 下有两条该派的并行用例第一步就上网（gpt-6.1-sol 都派了），与 `0037` 无关，派活判据换模型后没量。
- 评测脚本：默认模型 id 已删、Responses 模型拼好的请求落成空文件、用量汇总不计 Responses 输出 token、`--dry-test` 的 `todo-reno-own` 写死 11 月 20 日已过，
  都只记在评测 README，没改。
- `show_thinking` 开着时引擎少一个 beta，「测试模型」不跟；对齐测试不查 `beta_parts.remove`。Galley 不设这个键。

## SOP 第 8 步：在 tauri dev 里走

这张票不跑。合入后的真机步骤在票面「真机步骤」一节：主对话派一件子任务、回来那一轮静默；ChatGPT 订阅与官方 OpenAI、Anthropic 各发一句、各点一次「测试模型」，
核官方地址上没有 Codex / Claude Code 标识；一个 IM 渠道发一个多步请求；有 Gemini 的 key 时做一个两三步工具的任务。

## 起源纪律

57 个提交里 56 个出自上游作者（Liang Jiaqing / ljq），`121a089`（`show_thinking`）是社区 PR #858 合进来的。按提交记录：重试放宽出自 `5d17ade`（11-17），
Codex 指纹出自 `c756c46`（11-27），Gemini 签名出自 `509f518`（11-29），用量出自 `ea8f75b`（11-30），撞号出自 `c7defaf`（12-02）。本次没有「上游吸收了
Galley 能力」这类说法，补丁一个不删，新增 `0037`。
