# 「测试模型」与「读取模型列表」改走一次性内核进程

Status: ready-for-agent（2026-12-07 JC：「1 可以开始做」，启动 deferred「「测试模型」改走内核进程」）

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
