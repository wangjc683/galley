# 「测试模型」与模型列表改走内核进程

**日期**：2026-12-07
**上下文**：deferred「「测试模型」改走内核进程」在升基线到 `9c63ffa` 时启动信号触发（对齐用的常量一轮改了 1 个、新加 6 个），JC：「1 可以开始做」。
票 `.scratch/model-test-via-engine/issues/01-model-test-via-engine.md`。只动内置内核，外置 GA 零变化；ChatGPT 登录的服务商照旧走 `chatgpt_siwc`。

## 为什么

「测试模型」原来是 Core 自己拼的请求（`core/src/managed_model_probe.rs`），对话是内核发的另一个请求。2026-11-17 起 Core 照抄内核的请求头，
靠 `runner/tests/test_managed_ga_probe_parity.py` 锁住；可请求体仍不一样（思考与推理强度、`cache_control`、流式与否），而且每次升基线都要跟着改抄本，
9c63ffa 那一轮为了逐字对上 UA，Core 还得在三个平台上各读一遍系统版本（`uname`、`RtlGetVersion`）。抄得越像，抄本越重。

## 现在的样子

- **新入口** `runner/managed_model_probe.py`：一次一个进程。Core（`core/src/managed_model_probe/engine.rs`）照起托管 runner 的方式起它：同一个 Python、
  `managed-ga/code` 当 `--ga-path`、bridge 目录当工作目录、`PYTHONDONTWRITEBYTECODE=1`、`GALLEY_RUNTIME_KIND=managed`、Windows 不弹窗；
  请求从 stdin 进（只有这一个模型的 runner 配置，密钥在 `apiKey` 里，不走命令行和环境变量），一行 JSON 从 stdout 出；30 秒没回就杀掉。
  不传状态根，进程什么都不写。
- **会话**：`managed_runtime.managed_model_config_from_dict`（从 `managed_model_config_from_env` 拆出来的，吃 dict）转成内核配置，再
  `llmcore.resolve_session`，和对话用同一个工厂。所以地址、请求头（官方地址不冒充的规则、`[1m]` 的 beta、Codex 指纹头）、流式、思考与推理强度、
  `cache_control`、`client_metadata`、`store` 都是内核自己定的。以后上游改请求，测试跟着变，不用改 Core。
- **Core**：Tauri 命令的参数和返回结构不变（命令多拿一个注入的 `AppHandle`，GUI 不用传）。`test_connection` 不带模型时照旧读列表。
  `ManagedRuntimeModelConfig` / `ManagedRuntimeModel` 改成 `pub(crate)` 拿来拼配置；`session_runner::managed_python` 与
  `managed_runtime::code_root_for_app` 是新加的两个只读查找（后者不像 `ensure_for_app` 那样建目录、拷种子）。
- **删掉的**：Core 里照抄内核请求的全部代码，64 个定义（常量、函数、类型及其 impl；`ENGINE_*` 常量 16 个、`engine_openai_user_agent`、`engine_codex_ua_os`、
  `codex_ua_arch`、三份 `platform_uname`、`apply_codex_responses_headers`、`responses_probe_request`、三个 `*_probe_payload`、`TokenCapKey` 及其重试、
  `ClaudeCodeIdentity`、`apply_probe_headers`、`provider_endpoint`、`has_version_segment`、`is_official_host`、`probe_client`、`is_loopback_endpoint` 等）
  和 26 个测试（27 个里只留下 `extract_model_ids` 那个）；`core/Cargo.toml` 的 `libc` 与 windows-sys 的两个 feature（`Wdk_System_SystemServices`、`Win32_System_SystemInformation`）；
  `runner/tests/test_managed_ga_probe_parity.py`（541 行）。`managed_model_probe.rs` 从 2250 行到 644 行，另加 `engine.rs` 343 行（两者都含测试）。
  留下的：`list_models`、`test_connection`、`test_model`、`resolve_secret`、`resolve_api_key_ref`、`extract_model_ids`、`compact_body`，
  它们是 Core 自己的事（取密钥、ChatGPT 分支、解析列表、报错文案）。`chatgpt_siwc::galley_user_agent` 留着，`chatgpt_siwc` 自己在用。

## 测试请求只改这几项

对照「同一份配置下对话第一步的请求」（`runner/tests/test_managed_model_probe.py` 逐个协议比过：地址相同、请求头完全相同），体里只差：

| 改的 | 怎么改 | 为什么 |
|---|---|---|
| 输出上限 | Responses 的 `max_output_tokens` 16；Anthropic 开着 `thinking_type: enabled` 时是思考预算加 1；其余 1（Messages 的 `max_tokens`，Chat 的 `max_tokens` 或 `max_completion_tokens`，键名内核按模型名选） | 花费。Responses 低于 16 是 400；官方 Anthropic 要求上限大于思考预算。服务商回 400 且点名上限字段时，去掉上限按对话的样子再发一次 |
| `tools` | 一个无参数的 `ping`，内核自己的工具格式 | Galley 永远带工具跑，只会转纯聊天、转错工具的网关要在这里失败，而不是第一句话才失败 |
| 系统提示词 | 只有内核自己的行动规范（`NativeToolClient._thinking_prompt()`，每个对话系统提示词的结尾），不带 GA 和 Galley 的长提示词 | 唯一有意保留的差别：测一次不该花一整份系统提示词。不用空的，因为 Anthropic 路径上空系统提示词会被 `_cc_system` 补上一行，对话里没有 |

体外还改了：不重试（`max_retries = 0`），连接超时最多 10 秒、读超时最多 20 秒。2xx 但没有内容（一个 token 被推理用掉，内核报 `empty response`）算通过。

取舍记录：思考预算加 1 是按官方 Anthropic 的约束定的。实测一个兼容第三方开着 `enabled`、预算 1024 也收上限 1，按规则发预算加 1 时那次用了 333 个输出 token；
为了不在官方地址上 400，留着规则。

## 模型列表（JC 未裁的默认，可撤）

deferred 原文说列表留在 Core，可列表请求当时也套着照抄的头。现在同一个进程里建出这个会话的请求、不发出去，拿它的请求头，去掉 `Content-Type`
和 `Accept`（描述请求体和流式回复的，`GET` 没有体、要的是 JSON），`GET` 到 `auto_make_url(base, "models")`。列表会话用的模型名是占位的
`galley-model-list`（不带 `[1m]`）。base 先去掉结尾的 `/chat/completions`、`/responses`、`/messages`，保住「base 填完整地址也能读到列表」的旧行为
（只用内核的规则会拼成 `…/chat/completions/models`）。结果形状、排序去重、「无法获取模型列表，可手动添加（HTTP …）」照旧。

## 报错文案

HTTP 错误照旧是「模型测试失败（HTTP {状态码}: {压缩过的正文}）」，正文取内核 `!!!Error: HTTP {code}: …` 的后半段。没拿到回应的，内核给的是 Python
`requests` 的说法（`ConnectTimeout`、`NameResolutionError`、Windows 的 “actively refused”），和 GUI 按 reqwest 写的关键词对不齐，所以在 Core 归一：
`model test request failed: ` 后面先写 `operation timed out` / `dns error: failed to lookup address information` / `connection refused`，括号里是内核原文。
GUI 不用改。`gui/src/lib/managed-models.test.ts` 把八类（401、403、404、429、5xx、超时、DNS、拒绝连接）新旧两种说法都钉到同一句文案上，
Rust 那边 `engine_failures_keep_the_wording_the_gui_sorts_by` 钉同一批字符串。进程里带出的文字一律先把密钥换成 `***`。

## 实测

真接口，配置照 `model_from_galley_db` 的读法只读拼出来，密钥只在内存里。

| 模型 | 协议 | 结果 | 上限 | 实际输出 token |
|---|---|---|---|---|
| `mm_1794967126517` | 官方 OpenAI，Responses，推理 high | 通过 | 16 | 16 |
| `mm_1794967145842` | OpenAI 兼容中转，chat_completions | 通过 | 1 | 16（中转自己的下限） |
| `mm_1794900126364` | 官方 Anthropic，claude-opus-5-5，adaptive，effort high | 通过 | 1 | 1 |
| `mm_1789025687188` | Anthropic 兼容第三方 | 通过 | 1 | 1 |
| `mm_1795414090156` | Anthropic 兼容第三方 | HTTP 401，旧探针也是 401（多半是存着的密钥失效，不是回归） | 1 | — |

列表五个都和旧探针一致（100、20、14 个模型，一个 404 走「手动添加」，一个 200 但 0 个）。错的密钥：Responses 与 Anthropic 都是 401；不存在的模型：中转 400、
官方 Anthropic 404；`http://127.0.0.1:9`：拒绝连接；`.invalid` 主机：DNS。

耗时（毫秒，各 3 次）。旧：`main` 上 Core 自己的探针，临时测试直接调 `test_connection`。新：同样的调用经 `EngineProcess::run`（Rust 测试里起真进程，
没经过 Tauri 命令，少了 `for_app` 读一次偏好），括号里是「起进程 + 导入」/「请求」：

| 模型 | 旧 | 新 |
|---|---|---|
| `mm_1794967126517` | 2963、2275、1940 | 2930（243 / 2687）、2523（176 / 2347）、3017（171 / 2846） |
| `mm_1794967145842` | 1732、2724、1781 | 4026（173 / 3853）、4553（176 / 4378）、4058（175 / 3883） |
| `mm_1794900126364` | 1653、1115、1187 | 2822（176 / 2646）、2488（182 / 2306）、2879（173 / 2706） |
| `mm_1789025687188` | 888、451、599 | 703（169 / 534）、749（168 / 581）、843（172 / 671） |
| `mm_1795414090156`（401） | 151、131、152 | 335（166 / 169）、336（166 / 170）、336（166 / 168） |

起进程加导入约 170 毫秒（其中导入 `llmcore` 约 90 毫秒）。慢下来的主要是请求本身：现在带着对话的思考与推理强度、走流式，推理模型多等 1 到 2 秒；
中转那一个同一天直接跑入口时是 2.1 到 2.8 秒，这一轮 3.9 到 4.4 秒，波动不小；当天第一次直接跑还撞上一次 20 秒的读超时，之后没再出现。

顺带发现：官方 Anthropic 的 claude-opus-5-5 对 `thinking.type` 的 `enabled` 和 `disabled` 都回 400（只收 `adaptive`）。旧探针不带思考，测不出这种配置错，新的能。

## 行为上的其他变化

- 代理：旧探针用 reqwest，2026-11-19 起回环地址绕过系统代理（`is_loopback_endpoint`）。现在是内核的 `requests` 加会话的 `proxies`，和对话一样。
- 时限：旧探针是整个请求 20 秒。现在内核连接最多 10 秒、两次读之间最多 20 秒，进程总时限 30 秒，比票面「约 20 秒」长：20 秒的总时限会在内核自己报超时之前把进程杀掉，报错就没有内核的原文了。

## 留下的

- ChatGPT 登录的服务商要不要一起并过来、自动测试与手动点要不要走同一条路：仍待定（原 deferred 的「待定」）。
- 花费提示 `modelTestCostHint`：2026-12-07 JC 定甲（「写法按你推荐 A」），中文「模型测试只发一句话，通常用 1 到 16 个输出 token」，英文 `Model tests send one short message and usually use 1 to 16 output tokens`。没选写全的乙：超过 16 的有两种（开了固定思考预算的用到预算加 1、服务商拒收上限字段时去掉上限重发），乙只写了前一种。中文在设置页一行放得下；英文按 Inter 11px 量约 386 像素，放不下时整句挪到按钮下一行（`flex-wrap`）。
- 没验：Windows（原 W1 那步：对一个 OpenAI 中转模型点一次「测试模型」，现在 UA 由内核自己算）；贴完密钥后自动测试的等待，
  在票的「真机步骤」里。dev 里点界面的几步主会话已代验，见票的 Comments。
