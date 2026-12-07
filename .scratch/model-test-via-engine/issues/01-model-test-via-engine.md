# 「测试模型」与「读取模型列表」改走一次性内核进程

Status: needs-dogfood（2026-12-07 快进合入 `79437454`、`a2af06ab`。主会话验收：逐块读过 `runner/managed_model_probe.py`、`core/src/managed_model_probe/engine.rs` 与缩小后的 `managed_model_probe.rs`；用新入口对官方 OpenAI 那条真跑测试与列表，结果与代理报告一致（上限 16、实用 16 个输出 token，列表 100 个）；pytest、mypy、ruff、vitest、Core 探针单测都过。dev 代验已过（见 Comments「主会话 dev 代验」）。JC 12-07 定 `modelTestCostHint` 用甲，已改；JC 确认测试一直 401 的那条模型密钥已失效、不再用。还剩：JC 验贴密钥后自动测试的等待与 Windows；JC 未裁：列表并进内核进程的默认）

## 背景

- 内置内核的「测试模型」现在是 Core 自己拼的一个请求（`core/src/managed_model_probe.rs`），对话请求则是内置内核
  （`managed-ga/code/llmcore.py`）发的。两个请求不一样，「测试通过」就不等于「能对话」。2026-11-17 起 Core 照抄内核的请求头，
  用 `runner/tests/test_managed_ga_probe_parity.py` 锁住；请求体仍不同（思考与推理强度、`cache_control`、流式与否）。
- 升基线到 `9c63ffa`（`d10807a5`）时，为了跟上内核新的 OpenAI 请求，Core 改了 1 个常量、加了 6 个，还加了按平台读系统版本的代码
  （`libc`、两项 windows-sys 特性），探针 +368 行、对齐测试 +175 行。deferred 的启动信号「对齐用的常量一次升级改三处以上」触发。
  经过见 `docs/devlog/deferred.md`「「测试模型」改走内核进程」、`docs/devlog/2026-11-17-official-apis-no-impersonation.md`、
  `docs/devlog/2026-12-07-ga-upstream-upgrade-d66509b-to-9c63ffa.md`。
- 外置 GA 的环境检查已经是这个做法：`core/src/runner_commands/probe.rs` 起一个一次性 Python 进程，`run_smoke` 用会话的 `raw_ask`
  发一个最小请求。

## 目标

内置内核的模型，「测试模型」和「读取模型列表」都交给一个一次性的内核进程：请求头、地址、请求体都是内核为这个模型发出的样子。
Core 里照抄内核请求的常量、按平台算 UA 的代码和对齐测试都删掉。以后升基线，测试自动跟着内核走，不用再照抄。

## 做法（主会话已定；标了「JC 未裁」的是主会话补的默认，不要可撤）

1. **入口**：新增一个 runner 入口（如 `runner/managed_model_probe.py`，名字自定）。Core 用起内置 runner 的同一套东西起它：同一个
   打包 Python、`managed-ga/code` 作 GA 路径、`PYTHONDONTWRITEBYTECODE=1`、`GALLEY_RUNTIME_KIND=managed`；Windows 不弹窗（用现有的
   `process_command` 帮手）。一次调用一个进程，做完就退；Core 给它整体超时（现在探针是 20 秒，保持同量级），到时杀掉。
2. **配置怎么给**：Core 用给 runner 拼配置的同一个结构（`core/src/runner_commands.rs` 的 `ManagedRuntimeModelConfig` 和它的单模型
   条目）拼一份只含这一个模型的配置。选项用 `ManagedModelProbeInput` 里已经合成好的生效值；密钥照现在的 `resolve_secret` 取出后放进
   配置。整份配置走 **stdin**，不进命令行参数、不进环境变量。Python 端用 `runner/managed_runtime.py` 的
   `managed_model_config_from_env` 那一套转换（可以拆出一个吃 dict 的函数，env 版改为调用它），再用
   `llmcore.resolve_session(配置名, cfg)` 建会话：和对话用同一个工厂。
3. **测试模型**：在这个会话上调 `raw_ask`，发一条最小的用户消息。请求头、地址、流式与否、思考与推理强度、`cache_control`、
   `client_metadata`、`store` 都照内核原样，不动。只允许为控制花费和时长改下面几项，改了什么、为什么都写进报告：
   - 关掉重试（`max_retries = 0`），超时设到和现在同量级；
   - 输出上限：取这个模型在它的思考 / 推理设置下，服务商接受的最小值（现在的探针 Anthropic 与 Chat Completions 是 1，Responses 是
     16）。Anthropic 开着思考时，`max_tokens` 太小可能被拒，要在真接口上试出来；
   - 带一个最小的工具定义：现在的探针有意带一个（见 `managed_model_probe.rs` 文件头注释：网关接受纯聊天、却转错工具格式时，要到
     第一句话才失败）。用内核自己的工具格式交给会话（`sess.tools`），由内核转成各协议的形状。
   不带 Galley 的系统提示词（对话时那份很长，测试用不着）。这是和对话之间唯一刻意保留的差别，写进文档。
4. **读取模型列表（JC 未裁，不要可撤）**：deferred 原文说列表留在 Core，但列表请求现在也套着照抄的头（`apply_probe_headers`：
   OpenAI 第三方的 Codex UA 与 `originator`，Anthropic 的 beta 与 Claude Code 那组头）。留在 Core，这一轮代价最大的那块（按平台算
   UA）就删不掉。所以列表也进同一个一次性进程：照第 2 条建会话，截下内核为这个会话要发的请求头（只截不发；实现自选，例如在这个一次性
   进程里替换 `llmcore._stream_with_retry`；不改 `managed-ga/code`、不加补丁），去掉只属于请求体的头（如 `Content-Type`，具体去哪些
   写进报告），再 GET 按内核规则（`auto_make_url`）拼出的 `models` 地址。列表结果的形状、排序去重、「无法获取模型列表，可手动添加
   （HTTP …）」这句都照旧。
   - 留给 JC 的另两种做法：列表留在 Core 继续照抄（对齐测试缩小、不删）；或列表留在 Core、只带鉴权和 Galley 自己的 UA（不照抄；
     遇到按 UA 放行的中转会被拒，退成「可手动添加」）。
5. **Core 侧**：`test_managed_model_connection`、`list_managed_model_options` 两个 Tauri 命令的入参和返回结构不变；不带模型名的
   `test_connection`（只读列表）照旧走列表。交给 GUI 的错误字符串保持现在的格式：HTTP 错误是「模型测试失败（HTTP {状态码}:
   {压缩后的正文}）」，内核给的 `!!!Error: HTTP {code}: …` 要转成这个格式。GUI 是按文字分类的（`gui/src/lib/managed-models.ts` 的
   `managedModelProbeErrorMessage`）：401、403、404、429、5xx、超时、DNS 失败、连接被拒，这八类都要落到和现在同一句文案。Python 的
   报错措辞和 reqwest 不一样（如 `NameResolutionError`、`ConnectTimeout`）；要么在 Core 侧归一，要么补 GUI 的分类，二选一，并补表格式
   测试。
6. **删**：Core 里照抄内核请求的常量和函数（`ENGINE_*` 常量、`engine_openai_user_agent`、`engine_codex_ua_os`、`codex_ua_arch`、
   三份 `platform_uname`、`apply_codex_responses_headers`、`responses_probe_request`、三个 `*_probe_payload`、`TokenCapKey` 及其重试、
   `ClaudeCodeIdentity`、`apply_probe_headers` 等），以删完能编译、没有别处调用为准。删之前逐个 grep 调用方，`chatgpt_siwc` 用到的
   留着。`core/Cargo.toml` 里只为算 UA 加的 `libc` 和两项 windows-sys 特性（先确认没有别处用）也删。
   `runner/tests/test_managed_ga_probe_parity.py` 整个删。URL 规则：Core 若不再自己拼推理与列表的地址，`has_version_segment` 与
   `AUTO_MAKE_URL_CASES` 也删，`runner/tests/test_managed_ga_url.py` 改成只测 `auto_make_url` 自己（用例搬进测试文件）。
7. **不变的**：ChatGPT 登录的服务商（`auth_kind = chatgpt_codex_oauth`）的测试与列表照旧走 `chatgpt_siwc`（deferred 里「要不要
   一起并过来」仍待定，不在这张票）；外置 GA 零变化；CLI 零变化。

## 要改的文件

- `runner/`：新入口及其 pytest；`managed_runtime.py` 拆出吃 dict 的转换函数。
- `core/src/managed_model_probe.rs`（大改，以删为主），按需改 `core/src/commands/managed_model.rs`；起进程的代码放哪自定（可参考
  `core/src/runner_commands/probe.rs`）；`core/Cargo.toml`。
- 可能改：`gui/src/lib/managed-models.ts`（错误分类）及其测试。花费提示 `modelTestCostHint`（`gui/src/i18n/locales/zh.ts`、
  `en.ts`）先不改，在报告里给建议文案。
- 文档：`docs/managed-ga-runtime/model-configuration.md`（「测试模型」与模型列表那几节）；`docs/ga-baseline.md` 的耦合点清单（第 25 条
  等提到 Core 探针的）；`managed-ga/patches/manifest.md` 里 `0027`、`0032`、`0033` 等行中「Core 的探针也照同一规则」一类的句子；
  `docs/devlog/deferred.md` 那一条（改成已做，指向本票和 devlog）；新 devlog `docs/devlog/2026-12-0X-model-test-via-engine.md`，
  `docs/devlog/README.md` 加一行。
- 删：`runner/tests/test_managed_ga_probe_parity.py`。

## 验证

- 门禁：`cargo check --manifest-path core/Cargo.toml --workspace`、`cargo test --manifest-path core/Cargo.toml --workspace`、
  `pnpm --dir gui typecheck`、`pnpm --dir gui lint`、相关 vitest、`.venv/bin/python -m pytest`（本机要设 `GA_PATH`）、
  `.venv/bin/python -m mypy runner`、`.venv/bin/ruff check runner`、`git diff --check`、check.yml 里的六个门禁脚本，打包门禁
  `scripts/bundle-python.sh` 走 `mac-x64`（本机是 Intel）。
- 新入口的 pytest 用假网络（参考 `runner/tests/test_managed_ga_llmcore.py` 的 `_FakeNetwork`）：测试模式发出的请求，与同一份配置下
  内核对话第一步的请求相比，头完全相同、地址相同，体只差第 3 条列出的几项；列表模式截到的头与对话请求的头相同（减去第 4 条去掉的）。
  这条测试取代对齐测试：以后上游改请求，它自动跟上，而不是变红。
- 真接口（不设花费上限）：用 `.scratch/main-chat/entry-layer-eval/run.py` 里 `model_from_galley_db` 的同一读法拼配置（数据库只读），
  喂给新入口，每个模型各跑「测试」和「列表」：
  - `mm_1794967126517`（官方 OpenAI，Responses）
  - `mm_1794967145842`（OpenAI 兼容的中转，chat_completions）
  - `mm_1794900126364`（官方 Anthropic，claude-opus-5-5，思考关不掉）
  - `mm_1789025687188`、`mm_1795414090156`（Anthropic 兼容的第三方）

  另外各造一个：错的密钥（401）、不存在的模型名、连不上的地址（如 `http://127.0.0.1:9`）。报告每一项的结果、每次测试实际用掉的
  输出 token（看响应里的 usage），以及新旧耗时各 3 次（旧的是 `main` 上 Core 自己的探针，怎么量自定，写进报告）。
- 报告 Core 一次调用的整条耗时（从命令进入到返回），分「起进程 + 导入」和「请求」两段。
- 跑完确认：`managed-ga/code` 下没有 `__pycache__`；Galley 数据目录下的 `managed-ga-state` 在测试前后没有新文件（列出修改时间晚于
  开始时刻的文件）。

## 不要动

- 外置 GA 的任何路径（包括 `runner_commands/probe.rs` 里外置的探针）；`managed-ga/code` 与 `managed-ga/patches`（不加、不改补丁）；
  `core/src/chatgpt_siwc.rs`；`cli/`；Tauri 命令的签名与返回结构；数据库与迁移。
- 不跑 `tauri dev`，不碰主工作树，真实数据库只读。
- 票面与提交里不写本机路径、接口地址、服务商名和密钥（开源仓库）。

## 报告

按 `docs/agents/dispatch.md` 的四段写，另外单列：

- 第 3 条实际改了哪些请求字段、为什么；每个模型的最小输出上限与实测 token。
- 第 4 条列表请求去掉了哪些头。
- 第 5 条八类错误各落到哪句文案（新旧对照）。
- 第 6 条删掉的符号清单，留下的及原因；删了多少行。
- 新旧耗时对照。
- `modelTestCostHint` 的建议新文案（中英），按实测写，主会话转 JC 定。

## 真机步骤

| 主会话代验（dev、CLI、库、日志） | 只有 JC 能验 |
|---|---|
| dev 里对上面五个模型各点一次「测试模型」，都显示「模型可用」；在手动添加表单里填一个错的密钥、保存前测试，出 401 那句文案（不改已存模型的密钥） | 新建服务商贴完密钥后自动测试的等待，和以前比能不能接受 |
| 展开每个服务商卡片都能读到模型列表 | Windows：对一个 OpenAI 中转模型点一次「测试模型」（原 W1 那步；现在 UA 由内核自己算） |
| 手动添加表单里，保存前点「测试模型」能测 | |
| 测完 `managed-ga-state` 没有新文件，`managed-ga/code` 下没有 `__pycache__` | |

## Comments

**2026-12-07 执行代理报告**

### 1. 改了什么

提交 `79437454`（分支 `ticket/mtve-01`，21 个文件，+2123 / −2746）。

- `runner/managed_model_probe.py`（新）：一次性入口。stdin 收 `{"mode": "test" | "list", "config": …}`，stdout 回一行 JSON（`ok`、`endpoint`、`failure` 为 `http` / `transport` / `reply` / `setup`、`status`、`error`、`usage`、`outputCap`、`importMs`、`requestMs`），内核的打印全部改到 stderr。
- `runner/managed_runtime.py`：拆出 `managed_model_config_from_dict`，`managed_model_config_from_env` 改为解析 JSON 后调用它，行为不变。
- `core/src/managed_model_probe/engine.rs`（新）：起进程（同一个 Python，`managed-ga/code` 当 `--ga-path`，bridge 目录当工作目录，`PYTHONDONTWRITEBYTECODE=1`、`GALLEY_RUNTIME_KIND=managed`，去掉 `GALLEY_GA_STATE_ROOT` 与 `GALLEY_MANAGED_MODEL_CONFIG_JSON`，`configure_python`，`kill_on_drop`），30 秒超时，取最后一行 JSON，打一行 `[perf] core.managed_model_probe` 分「起进程 + 导入」与「请求」。
- `core/src/managed_model_probe.rs`：重写，以删为主（2250 行到 644 行，含测试）。只留取密钥、ChatGPT 分支、拼一个模型的 runner 配置、把内核结果翻成原来的报错文案、解析列表。
- `core/src/commands/managed_model.rs`：两个命令多一个注入的 `AppHandle`，GUI 传的参数与返回结构不变。
- `core/src/runner_commands.rs`：`ManagedRuntimeModelConfig` / `ManagedRuntimeModel` 改 `pub(crate)`。`core/src/session_runner/spawn_config.rs` + `mod.rs`：新 `managed_python`（托管 runner 用的同一个解释器）。`core/src/managed_runtime.rs`：新 `code_root_for_app`（只算路径，不像 `ensure_for_app` 那样建目录、拷种子）。
- `core/Cargo.toml` / `Cargo.lock`：去掉 `libc` 与 windows-sys 的 `Wdk_System_SystemServices`、`Win32_System_SystemInformation`，回到加之前的样子。
- 测试：新 `runner/tests/test_managed_model_probe.py`（28 个），新 `gui/src/lib/managed-models.test.ts`（12 个），重写 `runner/tests/test_managed_ga_url.py`（用例搬进文件，28 个），删 `runner/tests/test_managed_ga_probe_parity.py`。
- 文档：`docs/managed-ga-runtime/model-configuration.md`（新「Test model and the model list」一节，替掉旧的两段）、`docs/ga-baseline.md` 耦合点 18 与 25 重写、`managed-ga/patches/manifest.md` 的 `0027`、`0032`、`0033` 三行、`docs/devlog/deferred.md` 状态改「已做」、新 devlog `docs/devlog/2026-12-07-model-test-via-engine.md` 与 README 一行。

### 2. 验证（命令与输出）

- `cargo check --manifest-path core/Cargo.toml --workspace`：Finished；`galley-core` 没有警告（`galley-relay` 一条 `fetch_update` 弃用警告是原有的，没动）。
- `cargo test --manifest-path core/Cargo.toml --workspace`：全部 ok，合计 1451 passed、0 failed（`galley-core` lib 686）。`managed_model_probe` 的测试 6 个（1 个是留下的）、`engine` 4 个（其中 3 个起真的 Python 进程：stdin 传请求与环境、超时杀进程、没有 JSON 时带 stderr 尾巴报错）。
- `rustfmt --check --edition 2021`：动过的 7 个 Rust 文件都干净。
- `pnpm --dir gui typecheck`：通过；`pnpm --dir gui lint`：通过（`--max-warnings 0`）；`pnpm --dir gui test`：279 个文件、3206 个测试全过。
- `GA_PATH=<worktree>/managed-ga/code .venv/bin/python -m pytest`：941 passed、6 deselected。
- `.venv/bin/python -m mypy runner`：Success: no issues found in 49 source files。`.venv/bin/ruff check runner`：All checks passed!（`ruff format` 只跑了新写的三个 Python 文件。）
- `git diff --check`：干净。
- 六个门禁脚本：`check-ipc-protocol-drift` OK、`check-supervisor-sop-drift` OK、`check-docs-links` OK（522 个文件）、`check-version-consistency` OK（0.7.13）、`check-managed-ga-payload` OK、`check-ga-baseline-drift` OK（9c63ffa5）。
- `scripts/bundle-python.sh mac-x64`：exit 0，「managed GA import OK (bundle is bridge-ready)」，161M。在重建的包上又跑了一次入口：`mm_1789025687188` 测试通过（输入 344、输出 1 个 token），列表 404 走「手动添加」。
- 新 pytest 的对照结果（逐协议比测试请求与对话第一步）：8 种配置（Anthropic 中转、`[1m]`、官方 Anthropic、透传开；Chat 中转、gpt-5 系；Responses 中转、官方 OpenAI）地址相同、头完全相同，体只差下表的字段；列表的头 = 对话的头去掉 `Content-Type`、`Accept`。
- 跑完：`managed-ga/code` 下 `__pycache__` 0 个；Galley 数据目录的 `managed-ga-state` 在开始之后有 2 个新文件，都是正在运行的 Galley 的微信渠道写的（`im/wechat/token.json`，和一个 `model_responses` 锁文件，内容是 `agent_id: galley-wechat`），探针进程没写（它拿不到状态根）。

### 3. 报告专列

**第 3 条：测试请求改了哪些字段**（其余与对话第一步逐字相同）

| 协议 | 改的字段 | 值 |
|---|---|---|
| Anthropic Messages | `max_tokens` | 1；`thinking_type: enabled` 时是思考预算加 1（官方要求上限大于预算；对话默认 8192） |
| | `tools` | 一个无参数的 `ping`（`input_schema` 形状） |
| | `system` | 只有内核的行动规范（`NativeToolClient._thinking_prompt()`）；不用空，空的在 Anthropic 路径上会被 `_cc_system` 补一行对话里没有的 |
| Chat Completions | `max_tokens` 或 `max_completion_tokens`（内核按模型名选键） | 1 |
| | `tools`、系统消息 | 同上 |
| Responses | `max_output_tokens` | 16（低于 16 是 400；实测 1 和 15 都被拒） |
| | `tools`、`instructions` | 同上 |
| 体外 | `max_retries`、连接 / 读超时 | 0、最多 10 秒 / 20 秒 |

服务商回 400 且点名上限字段时，去掉上限按对话的样子再发一次（实测 Responses 用 1 和 15 逼出来，重发后各用 62、74 个输出 token）。2xx 但没有内容算通过。

| 模型 | 协议 | 结果 | 上限 | 实际输出 token |
|---|---|---|---|---|
| `mm_1794967126517` | 官方 OpenAI，Responses | 通过 | 16 | 16 |
| `mm_1794967145842` | OpenAI 兼容中转，chat_completions | 通过 | 1 | 16（中转自己的下限） |
| `mm_1794900126364` | 官方 Anthropic，claude-opus-5-5，adaptive | 通过 | 1 | 1 |
| `mm_1789025687188` | Anthropic 兼容第三方 | 通过 | 1 | 1（输入 344） |
| `mm_1795414090156` | Anthropic 兼容第三方 | HTTP 401（旧探针同样 401，换 `x-api-key` 头也是 401，多半是存着的密钥失效） | 1 | — |

错误用例（测试模式）：错的密钥，Responses 与 Anthropic 都是 HTTP 401；不存在的模型，中转 HTTP 400（`model_not_found`），官方 Anthropic HTTP 404；`http://127.0.0.1:9` 是 transport「Connection refused」；`.invalid` 主机是 transport「NameResolutionError」。列表模式：错的密钥回 status 401，不存在的模型照常列出，两种连不上都是 transport。

**第 4 条：列表请求去掉的头**：`Content-Type`、`Accept`（大小写不敏感）。其余全带，包括鉴权头、`anthropic-version`、`anthropic-beta`、UA、中转上的 Claude Code 标识头（`x-app`、`X-Claude-Code-Session-Id`、`X-Stainless-*`）、`originator`，以及 Responses 模式下的五个 Codex 指纹头。列表会话的模型名是占位的 `galley-model-list`（不带 `[1m]`）。五个模型的列表结果和旧探针一致：100、20、14 个，一个 404，一个 200 但 0 个。

**第 5 条：八类错误**（在 Core 归一，GUI 不改；新旧两种说法都钉在 `managed-models.test.ts`）

| 类 | 旧（reqwest） | 新（内核） | 文案 |
|---|---|---|---|
| 401 | 模型测试失败（HTTP 401: …） | 同形，正文取内核 `!!!Error: HTTP 401:` 之后 | 401 未授权 |
| 403 | 模型测试失败（HTTP 403: …） | 同上 | 403 权限不足 |
| 404 | 模型测试失败（HTTP 404: …） | 同上 | 404 未找到 |
| 429 | 模型测试失败（HTTP 429: …） | 同上 | 429 请求过多 |
| 5xx | 模型测试失败（HTTP 503: …） | 同上 | 503 服务异常 |
| 超时 | model test request failed: error sending request …: operation timed out | model test request failed: operation timed out (ConnectTimeout / ReadTimeout: …)；进程 30 秒没回也是这句 | 连接超时 |
| DNS | … dns error: failed to lookup address information … | model test request failed: dns error: failed to lookup address information (ConnectionError: … NameResolutionError …) | 网络不可达 |
| 拒绝连接 | … tcp connect error: Connection refused … | model test request failed: connection refused (ConnectionError: … Connection refused / WinError 10061 actively refused) | 网络不可达 |

判类按内核全文（截断前），显示用压缩到 240 字的正文；进程带出的文字先把密钥换成 `***`。2xx 回复里带错误的新类：「模型测试失败（SSE …）」，GUI 落到「连接失败：…」。

**第 6 条：删掉的符号**：64 个定义（常量、函数、类型及其 impl）：`PROBE_TIMEOUT_SECS`、`probe_client`、`is_loopback_endpoint`、`send_model_test`、`ENGINE_*` 16 个、`CLAUDE_CODE_BETA`、`OFFICIAL_ANTHROPIC_HOST`、`OFFICIAL_OPENAI_HOST`、`is_official_host`、`sends_claude_code_identity`、`sends_codex_identity`、`engine_openai_user_agent`、`engine_codex_ua_os`、`codex_ua_arch`、三份 `platform_uname`、`apply_codex_responses_headers`、`responses_probe_request`、`ClaudeCodeIdentity`（及 `ClaudeCodeUserId`、`for_probe`、`user_id`）、`random_uuid_v4`、`hex`、`uuid_hyphenated`、`split_context_1m`、`anthropic_betas`、`apply_probe_headers`、`models_endpoint`、`InferenceApi`（及 `of`）、`inference_endpoint`、`provider_endpoint`、`has_version_segment`、`is_version_segment`、`with_beta_query`、`anthropic_probe_payload`、`TokenCapKey`（及 `name`、`other`、`guess`）、`token_cap_key_retry`、`openai_probe_payload`、`RESPONSES_PROBE_MAX_OUTPUT_TOKENS`、`openai_responses_probe_payload`；测试 27 个删 26 个。删前逐个 grep 过，`core/` 里没有别的调用方。留下的：`list_models`、`test_connection`、`test_model`、`resolve_secret`、`resolve_api_key_ref`（取密钥与 ChatGPT 分支是 Core 的事）、`extract_model_ids`、`compact_body`（解析列表、报错文案）、测试 `extract_model_ids_handles_openai_and_anthropic_shapes`。`chatgpt_siwc::galley_user_agent` 原来探针也用，留着，`chatgpt_siwc` 自己在用。行数：`managed_model_probe.rs` 2250 → 644，加 `engine.rs` 343；对齐测试 541 行整删；整个提交 +2123 / −2746。

**新旧耗时**（毫秒，各 3 次）。旧：`main` 上的 Core 探针，用一个临时 ignored 测试直接调 `test_connection`；新：同样的调用走 `EngineProcess::run`（Rust 测试里起真进程，括号里是「起进程 + 导入」/「请求」）。两个临时测试都已删掉，没进提交。

| 模型 | 旧 | 新 |
|---|---|---|
| `mm_1794967126517` | 2963、2275、1940 | 2930（243 / 2687）、2523（176 / 2347）、3017（171 / 2846） |
| `mm_1794967145842` | 1732、2724、1781 | 4026（173 / 3853）、4553（176 / 4378）、4058（175 / 3883） |
| `mm_1794900126364` | 1653、1115、1187 | 2822（176 / 2646）、2488（182 / 2306）、2879（173 / 2706） |
| `mm_1789025687188` | 888、451、599 | 703（169 / 534）、749（168 / 581）、843（172 / 671） |
| `mm_1795414090156`（401） | 151、131、152 | 335（166 / 169）、336（166 / 170）、336（166 / 168） |

起进程加导入约 170 毫秒（导入 `llmcore` 约 90 毫秒）。推理模型多等 1 到 2 秒，因为请求现在带着对话的思考与推理强度、走流式；中转那个波动大，同一天直接跑入口是 2.1 到 2.8 秒。

**`modelTestCostHint` 建议**（主会话转 JC 定）：

- 甲（推荐，按实测）：中文「模型测试只发一句话，通常用 1 到 16 个输出 token」；英文 "Model tests send one short message and usually use 1 to 16 output tokens"。
- 乙（写全）：中文「模型测试只发一句话，通常用 1 到 16 个输出 token；开了固定思考预算的模型最多用到预算加 1」；英文 "Model tests send one short message and usually use 1 to 16 output tokens; with a fixed thinking budget, up to the budget plus one"。

推荐甲：固定思考预算只在少数 Anthropic 兼容配置里出现。代价：那种配置下提示偏少（实测一次用了 333 个）。另外输入也变多了：测试现在带内核的行动规范和一个工具，实测输入 344 个 token，提示只讲输出。

### 4. 留下的风险、没验到的

- Windows 没验：不弹窗靠 `configure_python`，与托管 runner 相同；Windows 的 DNS（`getaddrinfo failed`）与拒绝连接（`actively refused`）关键词是按已知写法加的，没实测。原 W1 那步在「真机步骤」里。
- Core 整条耗时是在 Rust 测试里量的，没经过 Tauri 命令，`for_app`（读一次偏好、算路径）没算进去。dev 里没点界面（不跑 `tauri dev`），「真机步骤」左栏要主会话代验。
- 进程总时限是 30 秒，不是票面的「约 20 秒」：内核连接最多 10 秒、读最多 20 秒，20 秒的总时限会在内核报超时之前杀掉进程，报错就没有内核原文了。旧探针是整个请求 20 秒。
- 代理：旧探针用 reqwest，回环地址绕过系统代理（`is_loopback_endpoint`，11-19）。现在是内核的 `requests` 加会话的 `proxies`，和对话一样，没在代理环境里验。
- 中转 `mm_1794967145842` 当天第一次直接跑撞上一次 20 秒读超时，之后没再出现；新测试比旧的慢，自动测试的等待要 JC 感受。
- 思考预算加 1 的规则：一个兼容第三方开着 `enabled`、预算 1024 也收上限 1，按规则用了 333 个输出 token。按官方约束留着。
- 列表的地址先去掉 base 结尾的 `/chat/completions`、`/responses`、`/messages`，再走内核的 `auto_make_url`，保住「base 填完整地址也能列表」的旧行为。这是我加的，内核里没有这条（JC 未裁，可撤）。
- `docs/devlog/deferred.md` 那一条按票改成「已做」并留在台账里；台账开头写的规矩是开工就从台账删掉、拎成 devlog，要不要删由主会话定。

### 5. 票外发现

- 官方 Anthropic 的 claude-opus-5-5 对 `thinking.type` 的 `enabled` 和 `disabled` 都回 HTTP 400（只收 `adaptive`）。旧探针不带思考，测不出这种配置错，新的能。没查 Galley 的预设或用户模型里有没有给这个模型设 `enabled` / `disabled` 的。
- `docs/ga-baseline.md` 里 9c63ffa 那轮升级记录和 2.1.280 那条（两处带日期的历史段落）还提到 Core 的探针，按「devlog 不往前修」留着；现行规则已在耦合点 18、25。
- `galley-relay` 的 `fetch_update` 弃用警告是原有的，不在本票。

### 主会话 dev 代验（2026-12-07）

在 `pnpm --dir gui tauri dev` 里点真窗口，时间取 Core 日志的 `[perf] core.managed_model_probe` 行（经 Tauri 命令整条走，含起进程与导入约 270 毫秒；每个只测一次）：

| 步骤 | 结果 |
|---|---|
| 「我的模型」五个用 API key 的模型各点一次「测试模型」 | 官方 OpenAI 3966 ms、中转 6391 ms、官方 Anthropic 2317 ms、Anthropic 兼容甲 991 ms，都是「模型可用」；Anthropic 兼容乙出「401 未授权」，与代理报告、旧探针一致（这条的密钥可能已失效） |
| 展开服务商卡片读模型列表 | 官方 OpenAI 100 个、官方 Anthropic 14 个、中转 20 个；ChatGPT 8 个（仍走 `chatgpt_siwc`）；两个 Anthropic 兼容服务商显示「连接成功，但没有返回模型列表」，直接跑入口看到一个回 404、一个回 200 但正文是鉴权失败，GUI 的 `isSoftModelListFailure` 本来就这样画，地址与旧探针相同 |
| 已有服务商的「手动添加」，保存前点「测试模型」 | 不存在的模型名出「连接失败：模型测试失败（HTTP 400: …）」，服务商原文在括号里；换成存在的模型名出「模型可用 · 1033 ms」；没点「添加模型」 |
| 新增服务商表单填一个假密钥，保存前点「测试模型」 | 「401 未授权：API Key 不正确，或无权访问此模型。」；这家的模型列表不要鉴权，填假密钥也读到了；关掉表单没保存 |
| 文件 | 测试开始后 `managed-ga-state` 只多了微信渠道的 `token.json` 与一个 `agent_id` 为 `galley-wechat` 的 `model_responses` 锁，都不是本票的进程；`managed-ga/code` 下没有 `__pycache__` |

中转那条比旧探针（1.7–2.7 秒）慢得多：内核按模型的推理强度发请求，推理模型要先想再答，这正是「测试就是真实请求」的代价，交 JC 在「等待能不能接受」一步里判。

代验途中合成按键把 Command 修饰位留在了按下状态，后面输入的字符变成快捷键：命令面板被打开一次（已关），对话字号偏好被 ⌘− 降了两档；按 WAL 里的旧值（`"standard"`）用 ⌘0 改回，库里其余没有新写入。
