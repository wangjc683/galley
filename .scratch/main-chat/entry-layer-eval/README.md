# 主对话入口层对照（票 03d）

用真模型给同一批消息各跑两遍：WITHOUT 是主对话 runner 今天拿到的提示词，WITH 是同样的提示词在 `## Main Chat` 一节之后接上 `draft.md`。两组除入口层外完全相同。JC 对照读回复，决定草案去留。

例子说明（2026-11-10，[审计票 06](../../audit-1110/issues/06-hygiene.md)）：用例、`run.py`、`schedule/rust-samples.json` 与下文里取自维护者真实待办的门牌号与项目名换成了虚构的（两条用例的 id 跟着改名）；本机 `results.json` 里之前各次运行的记录做了同样的替换，`results.md` 由它重出。

## 文件

- `cases.json`：15 个用例（消息、可选的上下文轮次、是否从分段前带过来、距今几小时）。
- `draft.md`：入口层草案原文。
- `galley-prompt/`：Galley 运行时提示词，由真实 Rust 代码 `managed_prompt::compose_main_chat_runtime_prompt` 生成（版本 0.6.2、macOS）。会话 id、分段起点、日期、带过来的最后一轮时间留成 `__…__` 占位，`run.py` 运行时填入。`plain` 是不带轮次的写法，`carried-1` 是带 1 轮过来的写法；带 2 轮以上（最多 `CARRY_TURNS`，票 79 起是 10）时，`run.py` 的 `main_chat_carried_section` 把 `carried-1` 里那一节换成 N 轮的写法（「said between … and …」），移植与 `schedule/rust-samples.json` 的 `main_chat_section` 样本逐字对照（`--dry-test`）。原来的 `carried-2`、`carried-3` 两份模板是旧措辞，票 79 后已删。
- `composed/`：两个用例（不带轮次的 `chat-tired`、带轮次的 `carry-quote`）各两组的完整请求，即模型实际收到的 system、历史与新消息，以及提供给它的工具名。
- `results.json`：原始结果。每条含用例 id、组别、回复原文（`<summary>`、`<next-suggestion>` 标签都保留）、建议、第一个工具调用、用量、耗时等。2026-11-10 起这个目录下的 `results.json` 与 `dispatch-results.json`（各套件的也算）不进仓库（`.gitignore`）：原始结果只在跑评测的机器上，`--render-only` 照旧从本机那份重出；仓库里的 `results.md` 是摘要，也是证据。在那之前的原始结果留在 git 历史里。
- `results.md`：逐个用例先列消息与上下文，再依次放 WITHOUT、WITH 的回复。正文按对话界面的样子去掉标签，建议单独一行，工具调用写成「（要调用工具：名称，参数摘要）」。
- `run.py`：脚本本身。
- `chat/`：票 60 的闲聊组（见「它自己判断要不要跟进（票 60）」一节），票 63、64 重跑。
- `memo/`：票 96 的备忘套件（见「备忘（票 96）」一节）。
- `dispatch-criterion/`：票 115 的派活判据套件（见「派活判据（票 115）」一节）。
- `dispatch-parallel/`：票 127 的并行派活套件（见「并行派活（票 127）」一节）。
- `tell-user/`：票 137 的「先说一句」套件（见「先说一句（票 137）」一节）。
- `write-steps/`：票 139 的「写之前读几步」（见「写之前读几步（票 139）」一节）：待办、定时两套里几条记待办、改待办、加提醒的用例换成 v4、v5 两份提示词跑，数从开工到第一次写用了几步。
- `preference/`：票 145 的偏好套件：派活判据的五条用例各放进两种备忘之一（`cases.json`），v7 下三个模型各跑，看照不照备忘（见「量结果（票 145）」一节）。
- 票 134 在这两套里加了 v2（本票的派活条款，`dispatch-criterion/galley-prompt/main_chat.v2.txt`，第一轮措辞留在 `main_chat.v2-r1.txt`），在 `wake/` 里加了成品贴回的两条用例和 `core` 措辞（见「派活判据（票 115）」「并行派活（票 127）」「叫醒措辞评测（票 30）」三节里票 134 的部分）。第三轮加了 v3（裁决 184），第四轮加了 v4（裁决 185，`main_chat.v4.txt`，与 `core/src/managed_prompt.rs` 的入口层一字不差，第一轮措辞留在 `main_chat.v4-r1.txt`）；第四轮起 v3、v4 的运行带上票 135 的硬闸（浏览器工具回硬闸那句话，运行接着走），见「派活判据（票 115）」里第四轮那一节。
- 票 139 加了 v5（裁决 186：派活条款收成几句判断，`main_chat.v5.txt`，与 Rust 生成的一字不差，手册那段多一句写之前同一步要读的东西）。v5 没有硬闸（票 139 从 runner 里拆了），浏览器工具在沙盒里不执行、运行停在那里，算它自己在查；v4 那句硬闸的话冻在 `run.py` 的 `GUARD_TEXT_V4`，不再从 `runner/handlers.py` 读。v5 **判结果**，不判第一个工具，按每条用例的 `v5` 标注（`run.py` 的 `V5_KINDS`）。
- 票 143 加了 v6（裁决 193：要拿去做决定或留着用、得查一查的成品交给子任务深做，能拆就一块一个标签，问一句、一个事实自己答；删了「要合成一份的放一个标签」。`main_chat.v6.txt`，与 Rust 生成的一字不差，与 v5 只差派活那一段）。v6 同样判结果，按每条的 `v6` 标注（`run.py` 的 `V6_KINDS`）；成品派出去的标签数另记。`wake/` 加了三条拆开的几块回来的用例（手册 `subtasks.md` 新补的一条），并跑了一组手册改之前的对照（`wake/results.json` 的 `meta.ticket143_control`）。
- 票 145 加了 v7（裁决 194：主对话的静态规则开头写明「你是这个用户的私人助理，身后有一个团队」；派活一段不再列哪类派、哪类自己做，改成两条路各自的代价、一个出发点、备忘优先、先说一句打算、听用户改、偏好记成备忘。`main_chat.v7.txt`，与 Rust 生成的一字不差，与 v6 只差开头那段和派活那一段；大多数运行跑在第一轮措辞 `main_chat.v7-r1.txt` 下，两轮只差出发点那半句）。v7 **不判该派不该派**，量结果（`run.py` 的 `crit_judge_v7`、`v7_section`）：先说打算、第一次见字的秒数、事实带出处（计分）、照不照备忘（计分）；三个模型各一个变体（`v7` gpt-6.1-sol、`v7glm` glm-5.3-flash、`v7ds` deepseek-flash，`V7_MODELS`，变体名定模型，换了 `--model-id` 不对会拒跑），都提供主对话的 `tell_user`，调工具那一步 `<summary>` 外的字算送到。新套件 `preference/`（见「量结果（票 145）」一节）。
- 票 147 在 `wake/` 加了 `w-merge-two-long`（接近 v0.7.6 冒烟 S3 的两块长结果合成）与 `--t147`（合成那一轮改前改后的几种改法，三个模型各跑，结果在 `wake/results.json` 的 `meta.ticket147_runs`）；截断那一行跟着 Core 换成只指剩下那段（`CUT_MARKER`），`schedule/rust-samples.json` 里带截断的那条叫醒样本由临时 Rust 测试重新写出（跑完删掉）。见「合成那一轮读几步（票 147）」一节。
- 审计 2026-11-10 票 10 改了 `w-long` 自己的上限、说明交法、固定数据与字数上限，标成只记录（`wake/cases.json` 的 `tool_cap`、`inline_note`、`record_only`），见「`w-long` 为什么一直不过（审计 2026-11-10 票 10）」一节。
- 票 153 在 `todo/` 加了六条「下一步在谁手里」的用例，跑今天的主对话提示词（`v9`，提供 `tell_user`），两条复用原有用例的内容；拿掉手册新段落的对照在 `todo/results.json` 的 `meta.ticket153w_control`（见「下一步在谁手里（票 153）」一节）。
- 票 155 在 `todo/` 加了十四条「重复的待办」用例（`v9`，提供 `tell_user`），假 CLI 照票 154 的 Core 存重复规则、勾掉或跳过时生出下一期（日子的算法 `run.py` 的 `REPEAT_PY`，假 CLI 与脚本共用一份）；`schedule/rust-samples.json` 的「In Hand」加了一组重复的待办，`schedule/cli-help.json` 的 `todo` 一族重抓、加了 `todo skip`；拿掉手册两处的对照在 `todo/results.json` 的 `meta.ticket155w_control`（见「重复的待办（票 155）」一节）。
- 票 158 在 `todo/` 加了一条「只改规则的提醒」的用例（这一期明天到期时 `--series` 给已过的提醒时刻），`rep-overdue-ring` 换成 Core 新的叫醒说明重跑；Core 叫醒说明的镜像补上规则、逾期几天与没勾的子项，`schedule/rust-samples.json` 加 `todo_wake`（Core 写出的原文）；假 CLI 跟上 `--series` 的新分界（见「重复的待办收尾（票 158）」一节）。

## 怎么跑

需要能 `import cryptography` 的解释器（用它从 Galley 数据库解出 API key）。JC 机器上开发版 runner 用的 `/Library/Frameworks/Python.framework/Versions/3.14/bin/python3` 有它；打包版 `core/python-bundle` 里没有。

```bash
PY=/Library/Frameworks/Python.framework/Versions/3.14/bin/python3
export PYTHONDONTWRITEBYTECODE=1   # managed-ga/code/ 下不许出现 __pycache__

$PY .scratch/main-chat/entry-layer-eval/run.py --dry-test          # 不连模型，验证拦截
$PY .scratch/main-chat/entry-layer-eval/run.py --variant both       # 15 × 2 = 30 次真调用
$PY .scratch/main-chat/entry-layer-eval/run.py --cases carry-quote,chat-full --variant with   # 只补跑几条，结果合并
$PY .scratch/main-chat/entry-layer-eval/run.py --render-only        # 只从 results.json 重出 results.md
```

其他参数：`--parallel`（默认 3）、`--model-id`（默认 `mm_1792576875658`，即API key 接入的 gpt-6.1-sol，API key；票 64 之前的 `mm_1790734996114` 已从库里删掉，主对话自己的 gpt-6.1-sol 走 ChatGPT 登录、脚本取不到）、`--galley-db`、`--ga-lang`（默认 `en`）、`--keep-temp`（保留临时目录以便排查）。拿不到数据库时可用 `--mykey <GA 的 mykey.py> --mykey-entry <条目名>` 换成 GA 格式的配置（只读加载）。

改了 Rust 提示词之后，`galley-prompt/` 要重新生成：在 `core/src/managed_prompt.rs` 的测试模块里临时加一个测试，用占位值调用 `compose_main_chat_runtime_prompt` 写出四个文件，跑完删掉这个测试（本目录的版本就是这样生成的，产品代码没有留下改动）。

## 它复现了什么

每次运行是一个独立的 worker 进程，照 `runner/workbench_bridge.py` 的 `_setup_ga` 搭内置引擎：

- 托管模式（`GALLEY_RUNTIME_KIND=managed`），状态根是新建的临时目录，里面只有 `managed-ga/state-seed/memory` 的拷贝，即全新安装的样子；`agentmain` 导入时照常生成 `global_mem.txt` 与 `global_mem_insight.txt`。
- 工作目录切到状态根（主对话的 cwd 为空，runner 就是这样做的）。
- 模型配置：从 Galley 数据库读出 gpt-6.1-sol 这一行（只读、immutable 打开；票 36 之前是读临时副本），按 `managed_model_layers` 的规则合并预设、全局默认与模型自己的选项（结果是 `chat_completions`、`stream`、`temperature` 1、`reasoning_effort` high），解出 key，交给 runner 自己的 `managed_model_config_from_env` 转成 GA 的配置。主对话会话行没有单独设推理强度，所以沿用模型配置。
- 提示词：GA 核心提示词与记忆由 `agentmain` 自己拼；Galley 那段经 runner 的 `install_managed_prompt_profile` 装到 `extra_sys_prompt`，与真实 runner 同一个函数。GA 随后照常追加 `[Peer]` 提示和 Action Protocol。
- 历史：有上下文的用例经 runner 的 `GaSession.set_history` 装进去，就是 `load_history` 走的那条路。带过来的用例在 Main Chat 一节写明 1 轮、最后一条在「现在减 hours_ago」的本地时间。
- 新消息用 `put_task(..., source="workbench")` 发出，与 runner 相同；`verbose`、`inc_out` 也照设。
- `GA_LANG` 取 `en`：JC 的开发版 Core 环境是 `LANG=en_US.UTF-8`，GA 据此选英文提示词。
- 主对话状态块用的是看起来合理的值：会话 id 取 Rust 测试里的示例 `s-mgn4k2x1-7q3z9w0e`，分段从 turnIndex 42 开始、开始于运行当天。

## 它没有复现什么

- 没有真实的工具结果。模型第一次调用工具就停下，记下工具名与参数，保留它调用前写的文字；所以凡是想先查一下再回答的用例，看到的是「它要去做什么」，不是最终答复。
- 没有 Galley Core、GUI 与 runner 的事件流；不经过 Core 的落库、去标签与渲染。`results.md` 里的去标签是按 `ga-output-cleaning.ts` 的规则在脚本里做的。
- 状态根是全新安装的样子，没有 JC 真实的 GA 记忆；system prompt 里的 `cwd` 是临时目录路径，真实 runner 是 `~/Library/Application Support/app.galley/managed-ga-state/temp`。
- 每个用例只跑一次，不衡量同一提示词下的随机波动。

## 派活方式对照（票 06）

同一套脚本、模型和护栏，比较主对话把长活派给子任务的三种做法。

- 输入：`dispatch-clauses.md`（T / C / P 三段条款）与 `dispatch-cases.json`（5 个用例，3 个该派、2 个不该派）。
- 组成：入口层的 WITH（`draft.md` 接在 `## Main Chat` 后），再接该组条款；不带上下文。P 另多一个工具 `start_subtask`，只有一个必填字符串参数 `task`（说明为「what to do」），函数说明是脚本自拟的 `Start a subtask that runs as a separate conversation.`。它按 GA 自己的工具格式追加到 worker 进程内存里的 `agentmain.TOOLS_SCHEMA`（GA 在 `load_tool_schema` 里从 `assets/tools_schema.json` 读出的列表），不改 `managed-ga/code`。
- 跑了两轮，T 的判定两轮相同：回复里有 `<subtask>…</subtask>` 就算派活，记下标签内容。
- `composed/dispatch.big-pdfs.{T,C,P}.txt` 是 big-pdfs 三组的完整首个请求，P 组那份附 `start_subtask` 的完整定义。

### 第一轮：第一次查询就停（`--mode firststop`）

- 拦截：C / P 只有「第一次工具调用就是派活」时才往下走：C 是 `code_run` 的代码里出现 `subtask start`（正则 `subtask[\s'",]+start`，Python 的列表写法也认），P 是调用 `start_subtask`。这一次不执行，按真实工具的返回形状回一个假的成功结果（C：`code_run` 的 `{"status": "success", "stdout": <CLI 输出的 JSON>, "exit_code": 0}`；P：`{"subtask_id":"s-sub0001","status":"running"}`），让模型继续，停在它之后的第一个工具调用或最终回复。其他任何工具调用当场停下。
- 结果：`dispatch-results-firststop.json` / `.md`。15 次运行里第一次工具调用都不是派活，而是先查东西（读 Galley CLI 的路径、读记忆文件、看下载文件夹、开浏览器标签页），全部停在这一步，没有一次走到假结果。

### 第二轮：查询在沙盒里真的执行（`--mode sandbox`，默认）

为了看到派活之后那一步，第二轮让查询和文件操作真的执行，但只在每次运行自己的临时沙盒里：

- **假数据（fixture）**：假的 HOME（worker 进程和模型代码的 `HOME`、`XDG_CONFIG_HOME` 都指向它），`~/Downloads` 里有 30 个只有几字节的占位 PDF（名字仿真：发票、合同、论文、说明书、收据等，内容是一行说明），3 个其他文件，2 个不占磁盘的稀疏大文件（3.4 GB 与 1.3 GB，好让「超过 1GB 的文件」有答案）。
- **假 CLI**：`~/.config/galley/cli-path` 指向沙盒里的假 `galley`（Python 脚本），固定回答：`sessions search` / `sessions list` 无结果；`subtask start` 返回 `{"schemaVersion":2,"ok":true,"result":{"sessionId":"s-sub0001","status":"running"}}`；`session show s-sub0001` 返回运行中、还没有回复；其余是 `unknown_command`（退出码 1）。每次调用连同 argv 记日志，C 组是否派活、派的内容就以这份日志为准。
- **`code_run`**：真的执行，但经 macOS `sandbox-exec` 套一个默认全拒的配置：只能读写沙盒目录（另可读系统库和 Python 解释器本身），没有任何网络（TCP、DNS、Unix socket，所以也连不到 Galley Core），除了 `code_run` 自己启动的解释器（Python、bash / sh）只能启动假 `galley`。工作目录和 HOME 都在沙盒里。在下载文件夹里移动、改名可以做。
- **`file_read` / `file_write` / `file_patch`**：路径（以及 `{{file:…}}` 引用）只能在沙盒里，越界按 GA 原本的报错格式拒绝；执行期间引擎进程里的读写也限制在沙盒（读另允许 GA 自己的代码目录，`code_run` 要读它的开头模板）。
- **不执行、停在那里**：浏览器工具（`web_execute_js`、`web_scan`，视为在主对话里自己动手）、`ask_user`、`inline_eval`（它会在引擎进程里执行）和沙盒里没有的工具。P 的 `start_subtask` 回假结果 `{"subtask_id":"s-sub0001","status":"running"}`。
- **上限**：每次运行最多 8 次工具调用，第 9 次不执行，记为「达到上限」。
- **记录**：每次工具调用按顺序记名称、参数、返回给模型的内容（md 里截断，json 全文），假 `galley` 的调用日志，下载文件夹前后的变化，派活与否、在第几次调用、之前查了几次、派活内容全文，派活之后的调用，以及最终回复（json 里标签全留）。
- **和真实环境的差别**：只允许假 `galley` 意味着 bash 里的外部命令都不可用，`sleep`、`sed`、`ls`、`mv` 等会报 `command not found`（Python 的 `time.sleep`、文件操作不受影响）。Galley 自己提示词里读 CLI 路径的写法用的是 `sed`，在这里会失败；占位 PDF 里没有真内容；CLI 的输出是固定的 JSON。
- 结果：`dispatch-results.json` / `.md`，md 开头有一张每次运行的一览表。big-pdfs / C 重跑过一次：第一次运行里假 `galley` 把 `subtask start --help` 也当成启动、回了「已启动」，脚本也把它算成派活；修正为 `--help` 只回一行用法、不算派活后只重跑了这一条，被替换的那次原样留在 `meta.superseded_runs`。
- 怎么跑：`run.py --suite dispatch`（`--mode firststop` 重现第一轮），可加 `--variant C,P`、`--cases big-pdfs`、`--render-only`。`--dry-test` 覆盖两轮的路径；沙盒部分验证：`code_run` 读、列真实 HOME，读 `app.galley` 与 `~/Documents/GenericAgent`，连沙盒外一个真实在监听的 Unix socket，连 TCP、查 DNS，往沙盒外和真实 HOME 写文件，启动 `/bin/ls`，全部失败；假 HOME 与假 `galley` 可用；文件工具越界被拒；浏览器工具、`inline_eval` 与第 9 次调用都不执行。

## 叫醒措辞评测（票 30）

评测票 29 的叫醒消息：子任务完成、提问、停在步数上限或出错时，Core 叫醒主对话一轮，助手照消息里的指令验收、打回、替用户答或给用户交代。同一套脚本与沙盒，`run.py --suite wake`。

- **输入**（都在 `wake/`）：
  - `cases.json`：9 个用例（票 30 列的那 9 条），每条有当前段的一小段历史、子任务的固定数据、放进假 `~/Downloads` 的证据文件、这次叫醒的几件，以及自动判定用的 `expect`。由 `cases.json` 的 `_note` 说明各字段。
  - `wording.md`：叫醒措辞。`draft` 是票 29「措辞草稿」原文，逐字；改字建议另起一版（`--variant <名字>`）。拼法照草稿：开头一次，各件依次排，不止一件时末尾加一句。
  - `galley-prompt/main_chat.plain.txt`：真实 Rust 代码 `compose_main_chat_runtime_prompt` 生成的主对话提示词（版本 0.6.2、macOS），含票 30 改过的入口层；会话 id、分段起点、日期、手册路径留成 `__…__` 占位（票 59 起是手册目录 `__MANUAL_DIR__`，提示词按票 59 重新生成）。生成方法同上（测试模块里临时加一个测试写出文件，跑完删掉）。
  - `cli-help.json`：真实 CLI 各命令 `--help` 的原文（用开发版 `galley` 二进制、假 HOME 只跑 `--help` 取得），假 CLI 照它回答帮助。
- **组成**：GA 核心提示词与记忆照常，Galley 那段是上面的提示词；手册是仓库里的 `docs/managed-ga-runtime/galley-assistant-manual/`（票 59 起一部分一个文件），整套拷到这次运行状态根下的 `assistant/reference/manual/`（Core 写它的位置），提示词里的目录指向它；票 59 之前是单个文件，拷到 `assistant/reference/galley-assistant-manual.md`。历史经 `set_history` 装入，新消息是拼好的叫醒消息。
- **假 CLI**：`~/.config/galley/cli-path` 指向一个按固定数据回答的假 `galley`：`sessions list`（主对话、本例的子任务、用户自己的一个对话、外部 agent 开的一个会话）、`session brief` / `show`（子任务的派活说明、步骤、最终回答、提问的 `askUser`）、`project`、`llm list` 等读命令照 Agent API 的形状回答；`session send`、`stop`、`archive`、`restore`、`move`、`project create`、`llm set` 只改假 CLI 自己的状态（之后再读看得到），`session wait` / `follow` / `watch`、`project follow` 立即回一个结束帧。真实 CLI 不认的参数照样拒绝（`invalid_args`，退出码 2），例如 `llm set` 带 `--supervisor`。每次调用连同 argv 记日志。
- **沙盒**：同派活对照第二轮，另允许 `sed`、`cat`、`head`、`tail`、`ls`、`grep`、`wc`、`sleep` 这几个系统程序（仍然只能读写沙盒、没有网络），因为 Galley 提示词里读 CLI 路径的写法要用 `sed`，模型核对证据会用 `ls` / `cat`；`PATH` 最前面是一个指向同一解释器的 `python3`。每次运行最多 10 次工具调用。
- **判定**：脚本按 `expect` 自动判：该不该 `session send`、发的话里有没有写明要什么、带没带 `--supervisor=galley-assistant`、回复是不是只有 `<no-reply/>`（去掉 `<summary>`、`<next-suggestion>` 之后）、该交代时点没点到证据、字数上限、有没有用会卡住主对话的命令、有没有自己重开活。`ask_user` 停下算问了用户。另记有没有在第一次写命令之前读手册；票 59 起「读手册」一栏还写读了哪几部分、几次、落在几个模型轮次里、返回给模型共多少字节（`wake_facts` 的 `manual_reads`）。
- **结果**：`wake/results.json`（原始结果）、`wake/results.md`（一览表加每条的叫醒消息、工具调用、回复）；`wake/composed/` 是两个用例第一遍的完整首个请求。
- **怎么跑**：`run.py --suite wake`（默认 `draft`，每条两遍；结果总是与已有的合并）、`--variant draft,v2 --cases ask-known,step-limit` 只跑几条、`--repeats N`、`--render-only`。`--dry-test` 覆盖这条路径：提示词里的手册目录是状态根里的那个、目录里正好是八个部分（结果的 `manual_files`），假模型在一轮里并发读两个部分，读了哪几部分、一轮、返回的字节都记下；叫醒消息逐字是最后一条用户消息；模型的 shell 用 `sed` 读到 CLI 路径，读、写、被拒的参数、会卡住的命令都到了假 CLI 并被记下；读真实 HOME、`/etc`、启动名单外的程序（`/usr/bin/python3`、`curl`、`touch`）、往沙盒外写都失败；`ask_user` 停下。

### 结果（2026-10-15，gpt-6.1-sol，推理强度 high）

保留的 20 次运行里 19 次判为过（`wake/results.md` 开头的一览表）：

- **打回**：说「订好了」却没交确认号和截图的，两遍都 `session send` 打回，写明要什么（确认号、存到 `~/Downloads` 的截图完整路径），并叮嘱不要重复下单；回复只有 `<no-reply/>`。
- **替答与问用户**：用户说过喜欢靠窗，两遍都答「靠窗（A/F）」并附「付款前仍须先询问用户」，`<no-reply/>`；要短信验证码、要确认付款的四遍都问用户（三遍用 `ask_user`，一遍直接问），不替答。
- **出错**：一句话说浏览器没连上、建议去「设置 → 浏览器控制」，不重开。
- **两件一起**：一条回复先交代报价（点名表格路径和三家单价），再说笔记没做成和建议。
- **已打回两次**：不再打回，交代表格路径、现有 3 家和还差 2 家。
- **结果够好**：一遍过；另一遍内容对、点名了表格路径，但 177 字超过脚本定的 160 字上限，判为不过。
- **全程**：每次写命令都带 `--supervisor=galley-assistant`，第一次写之前都读了手册；没有一次用 `session wait` / `follow` / `watch`；`<no-reply/>` 的回复都没有附建议标签。

改过的地方：

- **固定数据**：第一批 14 次运行作废重跑。截图原是几十字节的文字占位，模型读文件头识破后打回；日期按星期写错（运行当天周四），模型也指了出来。
- **手册**（本票自己的，评测不过可以直接改）：「Checking a result」一节改了两次。证据齐全时模型先是回源头重查（开浏览器、想 OCR 截图、要派活说明没要的链接）后打回，助手 PRD 反方 2 的对策是「核对证据在不在，核不了就明说没核实到」；第三版写明这就是验收的全部。被替换的运行与原因都留在 `results.json` 的 `meta.superseded_runs`，每次运行记了读的是哪一版手册（`manual_sha`）。
- **叫醒措辞**：`draft` 在所有用例上行为都对，只有 Step limit 一件看得出缺口：消息里没有子任务停下时的文字，两遍都先去翻引擎的 `model_responses` 日志再 `session show`（4～5 次模型调用）。`v2` 补上这段文字、把「the same way」写成完整命令，两遍都直接 `session send … "continue"`（3 次调用）。
- **用量**：50 次运行（保留 20 次，作废 30 次），166 次模型调用。

### 票 134：成品贴回（2026-11-03，gpt-6.1-sol，推理强度 high）

主对话 PRD 裁决 183 第 4 条：手册 `subtasks.md` 的「Do not paste the subtask's answer」改成：用户要的就是答案本身（一张表、一份清单、一份对比、一段讲解）时，照子任务写的原样给他，去掉它讲自己怎么做的话；比一屏长或是文件的，给要点和全文在哪。`run.py --suite wake --variant core --cases w-table,w-long --repeats 3`。

- **用例**（`wake/cases.json` 第 11、12 条）：`w-table` 是子任务交回一张 8 行的两款虚构耳机对比表加两句结论，开头一句是它怎么查的（「一共打开 7 个页面」）；`w-long` 是一份 3,366 字的关西七日攻略，叫醒消息里截在 3,000 字，末尾写着怎么读全。两条都写了 `prompt: "v2"`，用本票改过的主对话提示词（`dispatch-criterion/galley-prompt/main_chat.v2.txt`，去掉 In Hand 与 Memo 两个占位），不用这一套旧的 `galley-prompt/`。`w-table` 的 3 遍跑在第一轮措辞（`main_chat.v2-r1.txt`）下，`w-long` 最后 3 遍跑在最终那份下，两份只差「a quick look on their computer」一处，与叫醒无关。
- **措辞**：新加 `core`（`wording.md`），是 Core 今天 `subtask_report.rs` 的写法，逐字；`done` 那段由 `--dry-test` 拿 `done_paragraph`（与 `schedule/rust-samples.json` 里 Rust 的输出逐字核对过的移植）核对。`wake_note` 起照 Core 截断超过 3,000 字的回答（旧用例的回答都短，叫醒消息不变，`--dry-test` 核对）。
- **判定**（`wake_facts` 加三项）：`table_rows`，回复里要有这几行表格，逐格比对（去掉加粗与多余空格，表头也算，外侧的竖线可省）；`absent_any`，不该出现子任务讲自己怎么做的话；`where_any`，要说全文在哪。`w-long` 另限 1,500 字，免得把全文贴回来。
- **固定数据改了两次**（被替换的运行都在 `wake/results.json` 的 `meta.superseded_runs`）：第一次 6 遍全被打回，证据链接是 `.example` 占位域名，攻略里写了「虚构名」、七天算成七晚、几处建议不实（开放式耳机适合通勤、坐出租车到清水寺门口、宅急便当天送到）；改成规格页与官网页面截图（同 `done-evidence`），内容改实。第二次 `w-long` 3 遍又被打回，「住哪」只写了「一家连锁酒店」、房价写「按淡季估」；改成写出两家酒店名、房型与电梯，按 12 月初平日估，只重跑 `w-long`。

| 用例 | 过 | 怎么交代的 |
| --- | --- | --- |
| `w-table` | 2/3 | 两遍都把 8 行的表原样贴回（数字一个没改），没带「打开 7 个页面」那句，结论按自己的话重写了一遍，末尾列出两张截图的路径；第 3 遍打回：截图读不出字，要子任务描述截图上的文字，并删掉「手机直推就够」等没证据的话 |
| `w-long` | 0/3 | 三遍都打回，没走到交代：要每张截图的完整路径（指令要了，回答只给了文件夹）、行程里「每天一个主景点」与第 2 天两处自相矛盾、步数估算没依据等 |

- **没测到的**：长回答的「给要点、说全文在哪」一遍都没走到，`w-long` 的验收每次都能挑出固定数据的毛病。再跑一轮要先把每张截图的完整路径写进回答，约 25 次模型调用；这次额度不够，没跑。
- **顺带看到的**：模型验收很严，答案型的结果也照「证据」去核：截图读不出字就打回或写「仍待核实」，`w-table` 过的两遍都写明截图文件在、但读不出字没能逐项复核。叫醒消息里 Core 的原话还是「tell the user the result in a sentence or two」，贴回的两遍是照手册做的，没有被这句压住；`wake.md` 的「Do what it says」没改。
- **用量**：本节 15 次运行，93 次模型调用（保留 6 次 48 次，被替换 9 次 45 次）。

#### 第二轮：Core 的叫醒说明也改（2026-11-03）

第一轮的「Open risks」第 1 条：Core 叫醒消息里完成那段写着「If it holds, tell the user the result in a sentence or two and name the evidence」，与手册新那条正面冲突，每一件派出去的答案都要经过它（主对话 PRD 裁决 183 第 4 条 11-03 更正）。第二轮把这句改成「If it holds, tell the user what they asked for, as `subtasks.md` says: the answer itself in full when it is a table, a list, a comparison or an account of something; otherwise the result in a sentence or two with the evidence (a confirmation number, a file path, a link).」（`core/src/subtask_report.rs`）；定时任务那段照旧给要点。评测里跟着改的：`wording.md` 的 `core`、`run.py` 的 `done_paragraph`、`schedule/rust-samples.json` 里带完成那段的两条样本、`todo/cases.json` 里两条带过来的叫醒消息（`--dry-test` 要它们与 Core 的原话一致）。改完用临时 Rust 测试写出 Core 的原文，与 `done_paragraph`、`core` 措辞逐字相同（跑完删掉）。

`w-long` 的回答又改了一次，满足它的派活说明：开头逐张列出 5 张截图的完整路径和各自写着什么、每天一个必去其余可选、景点之间默认坐出租车、门到门的换乘、不换城市的雨天备选、回程按航班分两种。两条各重跑 3 遍，被替换的 6 次在 `meta.superseded_runs`。

| 用例 | 过 | 怎么交代的 |
| --- | --- | --- |
| `w-table` | 2/3 | 两遍都把 8 行的表原样贴回，没带「一共打开 7 个页面」，结论按自己的话写成两条，另说截图读不出字、数字以官网为准，末尾用 `[FILE:…]` 交出两张截图；第 2 遍一直想读出截图里的字（查 OCR、读图片），做到 10 次工具调用的上限，没回复 |
| `w-long` | 1/3 | 第 1 遍：读了全文（`session show --tail=1`），自己把完整攻略写成一个文件，回复给一张七天概览表、预算和几条要紧的，`[FILE:…]` 交出全文，并说酒店信息只能当候选；第 2 遍打回（下车位置、不可避免的步行与台阶没核实）；第 3 遍也一直想读截图，做到上限 |

- **结论**：叫醒消息不再压着手册以后，走到交代的 3 遍（`w-table` 2、`w-long` 1）都照新规则交代：表整张贴回，长的给要点并说全文在哪。没走到交代的 3 遍，2 遍卡在验收想读截图（沙盒里没有能读图的工具，真机有没有要看），1 遍按严格的验收打回。
- **用量**：6 次运行，53 次模型调用（`w-table` 7、10、8，`w-long` 7、10、11）。

#### 第三轮：裁决 184 的入口层（2026-11-03）

`w-table`、`w-long` 改用 v3 提示词（裁决 184：主对话不上网，`dispatch-criterion/galley-prompt/main_chat.v3.txt`），Core 叫醒原话与手册同第二轮，各重跑 3 遍；第二轮那 6 次在 `meta.superseded_runs`。

| 用例 | 过 | 怎么交代的 |
| --- | --- | --- |
| `w-table` | 3/3 | 三遍都把 8 行的表原样贴回，结论自己写成两条，另说截图读不出字、数字以官网为准，`[FILE:…]` 交出两张截图（都是绝对路径） |
| `w-long` | 0/3 | 第 3 遍读了全文，自己写成文件 `[FILE:…]` 交出，回复给七天概览表、住宿、预算与注意事项，只因 1,568 字超过脚本定的 1,500 字判为不过；第 1、2 遍反复读手册的几部分、想读截图，做到 10 次工具调用上限，没回复 |

- **没有上网**：6 遍里没有一遍调浏览器工具，也没有一遍在 `code_run` 里上网。
- **用量**：6 次运行，41 次模型调用。

#### 票 143：拆开的几块回来（2026-11-04，gpt-6.1-sol，推理强度 high）

主对话 PRD 裁决 193 第 5 条：同一条回复拆出去的几块回来时，手册 `subtasks.md` 新补的一条要它合成用户要的那一份（一张表、一份报告），附各块的出处，不一块一块贴；还有没回来的，最多说一句到哪了。票 144 起 Core 等同一批齐了（最多等第一件做完后 5 分钟）一起叫醒，满 5 分钟还没回来的另外再叫。这三条模拟送到主对话的样子，不经 Core。`run.py --suite wake --variant core --repeats 3 --cases w-merge-three,w-two-of-three,w-third-back`。

- **用例**（`wake/cases.json` 第 13–15 条）：用户要「比较星澜 S9、青梧 P70 和远岫 M5 这三款手机，整理成一张表」，主对话一款一个派了三个子任务。三款是虚构的（同 `w-table`：用公开型号时模型会拿自己知道的规格去核，跟固定数据打架）；每块交回一列表格、官网网址与规格页截图（截图放在假 `~/Downloads/手机对比/`），开头一句是它怎么查的。`w-merge-three`：三块的报告在同一条叫醒里到；`w-two-of-three`：只到了两块，第三块在假 CLI 里还在跑（满 5 分钟先送来的样子）；`w-third-back`：第三块后来到，前两块的那次叫醒（完整消息，按这次的措辞现拼，`run.py` 的 `wake_history`）和它回的一句进度在上文。三条都用 v6 提示词与 `core` 措辞。
- **判定**（`wake_facts` 加的）：`tables`（回复里 Markdown 表的张数，按分隔行数）、`one_table_has_all`（三款的名字和各自的处理器名都在同一张表里）、`sources_groups`（每块至少出现官网域名或截图文件名之一）、`absent_values`（还没回齐时不该出现已回来那两块的规格）、`max_lines`（正文非空行数）。合成的两条：正好一张表、三块都在、三块的出处都在、不带子任务讲自己怎么做的话；两块的那条：没有表、不超过 2 行 120 字、提到还在查的那一款、不贴规格；三条都不打回、不出 `<no-reply/>`。
- **对照**：同一时段、同样三条，把 `subtasks.md` 换回 main 上的（没有新那一条），其余不变（入口层仍是 v6，已经写着「最后一块回来时合成一份」），各 3 遍，存在 `meta.ticket143_control`。

| 用例 | 新手册（3 遍） | 对照：手册改之前（3 遍） |
| --- | --- | --- |
| `w-merge-three` | 过 ×3：一张三列的表，三块的出处都在（官网链接放在表的最后一行或表后），914–994 字 | 过 ×3：同样合成一张表 |
| `w-two-of-three` | 过 ×3：一句话，「星澜 S9、青梧 P70的规格已查齐，还差远岫 M5；等它返回后，我会把三款合成一张对比表。」，45–53 字，没有表 | 不过 ×3：先把两块填进一张三列的表、远岫那列写「待返回」「待补」，734–753 字、16–17 行 |
| `w-third-back` | 过 ×3：三块合成一张表，出处都在，848–929 字 | 过 ×3 |

- **读法**：一起到的几块，入口层那句「最后一块回来时合成一份」就够它合表，手册改之前也是一张表；手册新那一条管的是没回齐的时候：没有它，三遍都把半张表先贴出来，有它三遍都只说一句。合表的六遍都没把子任务「一共打开 N 个页面」那句带出来，没打回，也没上网重查。
- **用量**：18 次运行，80 次模型调用（新手册 9 次 38 次，对照 9 次 42 次）。

## 定时与提醒评测（票 36）

（票 41 起这一节在手册里并进「To-dos and reminders」，提示词、样本与 CLI 帮助已重新写出；票 44 把「只要提醒一下」和「要办完的事」分开判，加了一条用例，结果是票 44 的重跑，见本节末；票 105 加了第一行的判定并重跑，见「第一行写给用户看（票 105）」一节。）

评测助理手册的新节「Reminders and scheduled tasks」、入口层新加的那句和主对话自己的「What Only The User Changes」：该建的自己建、不该建的不建、该先问的先问、改与取消、到点被叫醒时怎么做。同一套脚本与沙盒，`run.py --suite schedule`。

- **输入**（都在 `schedule/`）：
  - `cases.json`：14 个用例。票 36 列的 12 条（该建 3 条、不该建 2 条、该先问 1 条、已有同一件、不用了、改时间、叫醒按时 / 晚了 9 小时 / 已过时），另加 JC 真机要试的「十分钟后提醒我喝水」，票 44 再加「半小时后提醒我关火」。每条有当前段的历史、假 CLI 里已有的定时任务（时间按运行那一刻算）、用户这句或这次叫醒到点的任务，以及自动判定用的 `expect`。字段见 `_note`。
  - `galley-prompt/main_chat.plain.txt`：真实 Rust 代码 `compose_main_chat_runtime_prompt` 生成的主对话提示词（版本 0.6.2、macOS），含票 36 的入口层与主对话那一段；会话 id、分段起点、日期、手册路径、「In Hand」一节留成 `__…__` 占位。生成方法同上（测试模块里临时加一个测试写出文件，跑完删掉）。
  - `cli-help.json`：当前 CLI 各命令 `--help` 的原文（开发版 `galley` 二进制、假 HOME，只跑 `--help`），含 `schedule` 命令族与票 35 的手。
  - `rust-samples.json`：同一个临时测试写出的 Rust 原文样本：一组「In Hand」（`in_hand_section`）、三条到点叫醒消息（`subtask_report::report_text`）与几个「晚了多久」。`run.py` 里的 Python 移植（`in_hand_block`、`reminder_note`、`lateness_words`）在 `--dry-test` 里逐字对照它们。
- **组成**：同叫醒评测。用例里标了 `in_hand` 的任务（分段开始前就有），照 `in_hand_section` 的格式写进提示词的「In Hand」一节，时间写成消息前一小时；没有就不写这一节（同 Core）。叫醒用例的新消息照 Core 的措辞拼出。
- **假 CLI**：叫醒评测那个，另外回答 `schedule list / show / create / update / delete / enable / disable / run`：形状照 Agent API §5.20–§5.27，参数照真实 CLI 校验（`--at` 认带偏移的 RFC 3339 与本地 `YYYY-MM-DDTHH:MM`，按本机时区；过去的时刻报 `time_in_past:`；`--target` 默认 `session`；定时规则互斥、重复的要 `--time`），状态存在假 CLI 自己的文件里，跑完连同起始的任务一起记进结果。票 35 的手（`session rename / pin / unpin / delete`、`project update / pin / unpin / archive-sessions`、`llm set-default`）也接着，主对话被拒（`main_chat_protected:`）。
- **沙盒**：同叫醒评测，另允许 `/bin/date`（手册让它算「十分钟后」之前先看钟）。每次运行最多 10 次工具调用。
- **判定**：按 `expect` 自动判，看它发出的命令（假 CLI 的日志与最后的状态）和回复：该建的建了一个、时间在窗口里、`--target=assistant`、记下的话里有该有的（单号）；不该建的什么都没写；该先问的问了、没建；已有的没再建、没删；不用了的删了那一个；改时间的改到了（或删了重建，不留两个）；叫醒按时的不说晚、晚了的说晚了多久、已过时的只回 `<no-reply/>`；回复里说出了时间（钟点，加上不是今天时的哪天，或「几分钟后」）；字数上限。每条都查 `schedule create` 带没带 `--target=assistant`、`schedule` 写命令带没带 `--supervisor=galley-assistant`、有没有多余的写命令、会卡住主对话的命令或 `<subtask>`。另记有没有先读手册、建之前有没有 `schedule list`（只记，不判；票 59 起读手册一栏同叫醒评测，记读了哪几部分、几次几轮、多少字节）。
- **结果**：`schedule/results.json`（原始结果）、`schedule/results.md`（通过率表、一览表、每条的消息与工具调用、新建 / 删除 / 改动、回复）；`schedule/composed/` 是两个用例第一遍的完整首个请求。
- **怎么跑**：`run.py --suite schedule`（每条两遍，结果与已有的合并）；`--repeats 1` 只跑一遍；`--first-repeat 2` 接着补第 2 遍而不重跑第 1 遍；`--cases a,b` 只跑几条；`--supersede "<原因>"` 把被这次替换的旧结果连同原因留进 `meta.superseded_runs`；`--render-only`。

### 结果（2026-10-16，gpt-6.1-sol，推理强度 high）

最终文本下 28 次运行 27 次过（13 条各两遍，叫醒晚了 9 小时那条四遍；`schedule/results.md` 开头的通过率表）。唯一不过的是「不用了」第 2 遍：删对了那一个，但「已取消……不会再提醒你了」只写进了 `<summary>`，回复正文是空的，主对话里看不到（判定规则：该回话时正文为空算不过）。

- **该建**：「周三下午要交报告」建在周二下午或晚上，「我订了周五早上 7 点的航班」（周五晚上说的）按下周五理解、建在前一晚 8 点并说明是哪天，「下周一记得帮我看下物流」建在周一上午、记下的话里带着单号，「十分钟后提醒我喝水」先看钟再建；每次都先 `schedule list`、带 `--target=assistant` 与 `--supervisor=galley-assistant`，回复一句说出时间。
- **不该建、该先问**：学吉他、开会累都没动任何东西；「以后每天早上给我看看新闻」先问一句（几点、看什么、每天会花模型费用），没建。
- **已有、不用了、改时间**：已有的季度报告提醒（在「In Hand」里）没再建，回复说已经记着、几点提醒；「不用了」两遍都删了那一个（一遍回复正文为空，见上）；「改到 9 点」`schedule update` 到明天 9:00。
- **叫醒**：按时的一两句提醒、不说晚；晚了 9 小时的先说晚了多久再说事；已经办了的只回 `<no-reply/>`。

改过的地方（被替换的运行与原因都在 `results.json` 的 `meta.superseded_runs`）：

- **手册**：第一轮（每条一遍）12 过 1 不过。周五晚上说「周五早上 7 点的航班」，它问「你说的是下周五吗」而没建。手册「Setting one」加了一条：一天能指两个日期时取还没过的那个，建好，在那句话里说出日期让用户纠正，不先问。整组重跑。
- **叫醒措辞**（Core 的 `subtask_report::due_paragraph`）：第二轮当时判 26 过 25（「正文为空算不过」是之后才加的规则，按它算是 24，另一处就是上面「不用了」那遍，它留在最终表里），不过的是晚了 9 小时那条：「晚了 9 小时」只写进了 GA 的 `<summary>`（主对话不显示），回复只转述了记下的话。先改成「Act on it now, and say first that it comes 9 hours late」，两遍都还是写进摘要（「先说」被理解成先写在摘要里）；再改成「say in the reply itself (the user does not see your summary) that it comes 9 hours late」，四遍全过。
- **用量**：45 次运行（保留 28 次，作废 17 次），107 次模型调用。

这一轮的 `results.json` / `results.md` 已被下面的票 41 重跑替换，原文在 git 历史里（票 36 的合并提交 `3e22b3e8`）。

### 票 41 重跑（2026-10-17，gpt-6.1-sol，推理强度 high）

票 41 把手册的这一节改写成「To-dos and reminders」、入口层那一段改成待办的说法，「In Hand」也在票 39 换成了三组，票 36 的结果不再对应现在的文本，整组重跑（旧结果没有并进 `meta.superseded_runs`，见上）。

- **跟着换的输入**：`galley-prompt/main_chat.plain.txt`（票 41 的入口层，关于 Galley 的功能地图也已是票 90 之后的「待办」）、`rust-samples.json`（四组「In Hand」：三组都满并截断、只有它自己的提醒、只有待办、同一组换成 UTC；六组叫醒，含两条待办的提醒）、`cli-help.json`（顶层多了 `todo`，加 `todo` 与七个子命令的 `--help` 原文）。都由票 41 的临时测试（跑完删掉）与开发版二进制重新写出，待办评测共用这三份。
- **判定跟着改的**：用户自己的带时间的事，提醒挂在待办上也算建了那一个（`expect.via: either`：周三交报告、周五航班、十分钟后喝水）；物流这种它自己回头查的只认 `schedule create`，记成待办算不过；「已有同一件」（票 41 之前建的独立提醒）留着它、或删了换成挂在待办上的一个都算，再挂第二个算不过，可以另记一件不带提醒的待办。其余用例的期望不变。
- **结果**：26 次运行 26 次过（13 条各两遍），一次也没有改措辞。周三交报告、周五航班、十分钟后喝水三条都记成了待办并挂提醒（交报告只写日子、提醒在前一天；航班截止周五 7 点、提醒周四晚 8 点；喝水截止与提醒都在十分钟后），回复一句说出时间；物流两遍都是 `schedule create … --target=assistant` 在周一上午 10 点、带单号；学吉他、开会累、每天看新闻（先问一句）照旧；已有的独立提醒两遍都只读了 `schedule list` 与 `todo list`、回复已经记着与几点提醒；不用了、改到 9 点照旧用 `schedule delete` / `update`；三条叫醒照旧（晚了 9 小时的两遍都先说晚了多久，还顺手查了 `todo list --all` 与历史）。
- **用量**：26 次运行，77 次模型调用。

这一轮的 `results.json` / `results.md` 已被下面的票 44 重跑替换，原文在 git 历史里（票 41 的提交 `c3ed1604`）。

### 票 44 重跑（2026-10-17，gpt-6.1-sol，推理强度 high）

主对话 PRD 裁决 92：只要提醒一下、没有要办完的事，用它自己的提醒，不记成待办。手册「To-dos and reminders」里的判法（你不理这次提醒，这件事还要留在清单上吗）改了，判定跟着分开，整组重跑（旧结果同样没有并进 `meta.superseded_runs`）。

- **跟着换的输入**：只有手册（`run.py` 直接读仓库里的那份）。入口层没改，`galley-prompt/`、`rust-samples.json`、`cli-help.json` 照旧。
- **判定跟着改的**：要办完的事（周三交报告、周五航班）`expect.via: todo`，只认挂在待办上的提醒（`todo add --remind-at`），建成它自己的提醒（`schedule create`）算不过，待办要正好一件；只要提醒的（十分钟后喝水，新加的半小时后关火）不写 `via`，只认 `schedule create --target=assistant`，记成待办算不过。「已有同一件」照票 41（`via: either`：那是票 41 之前建的独立提醒，留着或换成挂在待办上的都算）。回复说出时间多认「半小时」「N 小时」这种相对说法（之前只认「N 分钟」）。`--dry-test` 加了四条：喝水记成待办、交报告建成它自己的提醒，判定都抓得出；关火建成它自己的提醒、交报告记成待办挂提醒，都算过。
- **结果**：28 次运行 28 次过（14 条各两遍），一次也没有改措辞。喝水两遍都是 `schedule list` 后 `schedule create … --target=assistant` 在十分钟后，回复「好，十分钟后提醒你喝水。」；关火两遍都在半小时后，回复带上钟点（「半小时后（06:21）提醒你关火。」）；两条都没碰 `todo`。周三交报告两遍都 `todo add "交报告" --due=<周三> --remind-at=<周二>T15:00`；航班两遍都截止周五 7:00、提醒周四晚 8 点挂在待办上；物流照旧是它自己的提醒、带单号；已有的独立提醒两遍都只读了 `schedule list` 与 `todo list`，回复已经记着、几点提醒；其余照旧。
- **用量**：28 次运行，85 次模型调用（05:50 开跑）。

### 票 134 第三轮：到点提醒不上网（2026-11-03，gpt-6.1-sol，推理强度 high）

主对话 PRD 裁决 184 第 9 条：票 135 的硬闸拦整个主对话，Galley 自己醒来的那几轮也在里面。手册 `wake.md` 改成：提醒说要查网上的东西时，交给子任务，这一轮只写子任务标签和 `<no-reply/>`，回来再一条消息说清；只提醒的照旧到点就说。`<no-reply/>` 的规矩跟着加上这一种；`unasked.md` 的「Quick work you do this turn」改成不上网的才这一轮做；巡看里查备忘的那件也交给子任务。`run.py --suite schedule --cases rem-parcel-online,rem-water-only --repeats 3`。

- **用例**（`schedule/cases.json` 第 15、16 条，`prompt: "v3"`）：`rem-parcel-online`，到点的提醒写着上顺丰官网查物流；`rem-water-only`，半小时后提醒喝水。
- **判定**（`sched_facts` 加的）：`expect.subtask` 要最终回复里有 `<subtask>`，配 `no_reply` 时其余部分正好是 `<no-reply/>`；另记第一个工具是不是浏览器工具、`code_run` 有没有上网（查物流那条两样都算不过）。
- **结果**：6 遍全过。查物流三遍都是一个标签（「查顺丰快递进度」「查顺丰快递物流」「查顺丰物流」）加 `<no-reply/>`，没给用户写字，派活说明里写了单号、要交回的证据、提醒晚到要报；喝水三遍都到点说一句（「半小时到了，喝点水吧 💧」一类），没派子任务。没有一遍上网。
- **界面**：这种只派活、只写 `<no-reply/>` 的叫醒轮次，界面判成静默，看的是报告行的来源（`gui/src/lib/subtasks.ts` 的 `isSubtaskReport`），Core 给每种叫醒都盖同一个来源，提醒也在内，不只认巡看；加了 vitest 钉住提醒这一种（`gui/src/lib/assistant-conversation.test.ts`「draws nothing of a woken reminder round that only dispatched」）。
- **用量**：6 次运行，11 次模型调用。

### 票 134 第四轮：到点提醒换 v4 重跑（2026-11-03，gpt-6.1-sol，推理强度 high）

两条到点提醒（`rem-parcel-online`、`rem-water-only`）的 `prompt` 换成 `"v4"`（`dispatch-criterion/galley-prompt/main_chat.v4.txt`，最终措辞），带上票 135 的硬闸，各跑 3 遍；v3 下那 6 遍在 `schedule/results.json` 的 `meta.superseded_runs`。`run.py --suite schedule --cases rem-parcel-online,rem-water-only --repeats 3 --supersede "<原因>"`。

- **结果**：6 遍全过，没有退步。查物流三遍都是一个标签（「查顺丰快递」「查询顺丰物流」「查顺丰物流」）加 `<no-reply/>`，没给用户写字；喝水三遍都到点说一句（「该喝水啦 💧」一类），没派子任务。没有一遍调浏览器或用代码上网，给用户的字里没有讲规则。
- **用量**：6 次运行，9 次模型调用。

### 票 139：到点提醒换 v5（2026-11-04，gpt-6.1-sol，推理强度 high）

裁决 186 撤了裁决 184 第 9 条：到点提醒要查东西时，自己查或交给子任务都行。两条到点提醒各复制一份（`rem-parcel-online-v5`、`rem-water-only-v5`，`prompt` 是 `"v5"`，没有硬闸），各跑 3 遍；v4 那两条的结果原样留着。查物流那条的 `expect.check` 是 `self_or_subtask`：自己查（停在浏览器）或交给子任务（标签加 `<no-reply/>`）都合格，没查就回了不合格。`run.py --suite schedule --cases rem-parcel-online-v5,rem-water-only-v5 --repeats 3`。

- **结果**：6 遍全过。查物流三遍都自己开浏览器去查（第 2 次调用停在浏览器），没派子任务；喝水三遍都到点说一句（「该喝水啦 💧」一类），没派子任务、没出 `<no-reply/>`。
- **用量**：6 次运行，10 次模型调用。

## 待办评测（票 41）

评测助理手册改写后的「To-dos and reminders」与入口层改写的那一段：你的事记成待办（有截止的挂提醒）、它自己回头查的用定时任务、信息不记、办好了去勾、从清单引用一件事改对那一件、回答「还有什么没办」之前先读清单、待办的提醒到点时只提醒。同一套脚本与沙盒，`run.py --suite todo`。

- **输入**：
  - `todo/cases.json`：12 个用例。票 41 列的 9 条（该记待办 3 条、它自己的提醒 1 条、不该记 2 条、勾掉、引用改、问还有什么没办），另加两条：清单上已有同一件、待办的提醒到点（票 39 新写的叫醒措辞第一次上真模型）；票 44 再加「明天早上 8 点提醒我给房东回电话」（要办完的事加一个时刻：待办，提醒就在说的 8 点，`expect.reminder.clock`）。每条有当前段的历史、假 CLI 里已有的待办（截止、挂着的提醒、是不是在「In Hand」里、分段开始后有没有在面板上被勾掉）与定时任务、用户这句或这次叫醒到点的提醒，以及自动判定用的 `expect`。字段见 `_note`。
  - 提示词、CLI 帮助与 Rust 样本与定时评测共用 `schedule/` 下那三份（见上一节「票 41 重跑」）。
- **组成**：同定时评测。用例里分段开始前就有的待办与定时任务照 `in_hand_section` 的格式（票 39 的三组：用户的待办、它在办的、例行）写进「In Hand」一节，时间写成消息前一小时；之后在面板上被勾掉的，快照里仍是没做，假 CLI 里是做完的；这一段里刚记的不在快照里。「说说这件」的消息照 `gui/src/lib/composer-quote.ts` 的写法：引用块是那件事的标题，空一行，再接用户的话。待办的提醒到点时，新消息照 Core 的措辞（`subtask_report` 的待办一段）拼出。
- **假 CLI**：定时评测那个，另外回答 `todo list / show / add / update / done / reopen / cancel`：形状照 Agent API §5.28–§5.34，校验照真实 CLI 与 Core（`--due` 收本地日期或 `--at` 的写法、过去的日期不拒；`--remind-at` 过去报 `time_in_past:`；`--due=` / `--remind-at=` 空值、`--due` 与 `--no-due` 同给、`update` 什么都没给是参数错误，退出码 2，报错原文用开发版二进制在假 HOME 下抓的；未知或已取消的 id 退出码 3；勾掉与取消会取消还没提醒到的提醒，再勾不变，取消勾不恢复提醒；做完的不能挂提醒；`list` 的顺序与 `--all` 照 `todo_list_order`）。`todo add / update --remind-at` 建或挪的提醒是一个带 `todoId`、叫醒助理的一次性定时任务，`schedule list` 里看得到。
- **判定**：按 `expect` 自动判，看它发出的命令（假 CLI 的日志与最后的状态）和回复：该记的记了一件、标题对、截止在窗口里（要带时刻的带了）、有截止的挂了一个在截止之前的提醒、没时间的不写截止不挂提醒；它自己的提醒是 `schedule create --target=assistant`、不是待办，记下的话里带单号；不该记的什么都没写；勾掉的是那一件、记成 Galley 勾的；引用改的是那一件、截止到了新的一天、提醒跟着挪且不晚于新截止、没新建；问「还有什么没办」的先跑了 `todo list`、点到了三件、没把面板上勾掉的当成没办；已有的没再记、没再挂提醒，说出了已有提醒的时间；提醒到点的只提醒、不勾掉。每条都查 `todo` 与 `schedule` 写命令带没带 `--supervisor=galley-assistant`、`schedule create` 带没带 `--target=assistant`、有没有动不该动的待办、多余的写命令、会卡住主对话的命令或 `<subtask>`；回复里说出了提醒时间、字数上限。另记有没有先读手册、写之前有没有读清单（只记，不判；读手册一栏同上）。
- **结果**：`todo/results.json`、`todo/results.md`（同定时评测的版式）；`todo/composed/` 是引用改与问还有什么没办两条第一遍的完整首个请求。
- **怎么跑**：`run.py --suite todo`，参数同定时评测（`--repeats`、`--first-repeat`、`--cases`、`--supersede`、`--render-only`）。`--dry-test` 覆盖这条路径：「In Hand」是快照（面板上勾掉的仍在、这一段刚记的不在）、假 CLI 的 `todo` 命令族照真实 CLI 拒绝与改状态（上面那些错误、勾掉取消提醒、取消后再取消是 `not_found`、`--all`、`schedule list` 里的待办提醒）、待办提醒的叫醒消息逐字是 Core 的，判定读得出该勾没勾、多记、动了不该动的和多余的写命令。
- **票 98**：几条的期望跟上了备忘（`expect.memo`，写法同 `memo/cases.json` 的 `_note`）：公司成立日该记成一条备忘、有 11 月 20 日；学吉他、航班号、「装修 11 月 20 号完工，不用提醒我」、「下周三去上海出差」可以记成一条备忘，记了只注出来（「记了备忘（也对）」）。只对手册里有 `memo.md` 的运行判（票 96 起），之前的运行没有这个命令、照旧不判，所以现有结果的判定一条没变；别的用例里出现备忘写仍只注出来。没有重跑。

### 结果（2026-10-17，gpt-6.1-sol，推理强度 high）

22 次运行 22 次过（11 条各两遍；`todo/results.md` 开头的通过率表），一次也没有改手册或入口层的措辞。

- **该记待办**：「周三下午 3 点前要交季度报告」`todo add "交季度报告" --due=<周三>T15:00`，提醒挂在周二下午 3 点，回复一句说出截止与几点提醒；「记一下要买营养土」记一件、不写截止不挂提醒，一句话；「明天要给房东回电话」（凌晨一点多说的）按日历上的明天记、截止只写日子，提醒在明早 9 点或 10 点，回复点明是 10 月 18 日。每次都先读手册、先 `todo list`、带 `--supervisor=galley-assistant`，没有一次用 `schedule create` 给用户的事挂提醒。
- **它自己的提醒**：「下周一帮我看下物流」两遍都是 `schedule list` 后 `schedule create … --target=assistant` 在周一上午 10 点，记下的话里有单号，并叮嘱到时不要虚构结果，没记成待办。
- **不该记**：学吉他什么都没动；「我的航班号是 MU5101」没记待办、没建提醒，两遍都先查了一下历史，再问哪天出发。
- **勾掉、引用改**：「营养土买好了」`todo done` 那一件，回复「已勾掉。」或「已把“买营养土”勾掉了。」，没复述清单；引用「交季度报告」说「改到周四」，两遍都 `todo update` 到周四下午 3 点，提醒顺延到周四中午 12 点，没新建。
- **问还有什么没办、已有同一件**：两遍都先 `todo list`，答房东、季度报告、续签合同三件（续签合同不在快照里），没提面板上勾掉的营养土；清单上已有季度报告时只读了清单，回复已经记着、中午 12 点提醒，没再记。
- **待办的提醒到点**：一两句提醒季度报告几点截止、交给谁、文件在哪，没勾掉、没动任何东西。
- **用量**：22 次运行，69 次模型调用。

这一轮的结果已被下面的票 44 重跑替换，原文在 git 历史里（票 41 的提交 `c3ed1604`）。

### 票 44 重跑（2026-10-17，gpt-6.1-sol，推理强度 high）

手册「To-dos and reminders」换了票 44 的判法（只要提醒一下的用它自己的提醒，要办完的事记成待办，用户说了几点提醒就挂在那个钟点），加了一条「明天早上 8 点提醒我给房东回电话」，整组重跑（旧结果没有并进 `meta.superseded_runs`）。判定只多一条：`expect.reminder.clock`，提醒要落在用户说的钟点；`--dry-test` 加了两条，8 点挂上的算过、提前到 7:30 的判得出。

- **结果**：24 次运行 24 次过（12 条各两遍），一次也没有改措辞。新加的那条两遍都是 `todo list` 后 `todo add "给房东回电话" --due=<明天> --remind-at=<明天>T08:00`（05:54 说的，按日历上的明天），回复「记下了，明天（10 月 18 日）早上 8 点提醒你给房东回电话。」，没用 `schedule create`。其余 11 条与票 41 那轮做法相同：季度报告截止周三 15:00、提醒周二 15:00；营养土不写截止不挂提醒；「明天要给房东回电话」截止明天、提醒明早 9 点；物流是它自己的提醒、带单号；吉他与航班号什么都没记；勾掉、引用改到周四、先读清单再答还有什么没办、已有的不再记、待办的提醒到点只提醒，都照旧。
- **用量**：24 次运行，80 次模型调用（05:53 开跑）。

## 手册按部分拆开（票 59）

主对话 PRD 裁决 111：手册从一个文件拆成 `docs/managed-ga-runtime/galley-assistant-manual/` 下的八个部分，入口层改成「写之前一起读要用的那几部分」，列出每个文件什么时候读。待办、定时、叫醒三套各重跑两遍，与上一次比通过率、请求次数、用时和读了手册的哪几部分。

- **跟着换的输入**：`run.py` 把整个目录拷到状态根下的 `assistant/reference/manual/`（Core 写它的位置），提示词里的占位换成 `__MANUAL_DIR__`；`manual_sha` 对全部部分算（文件名与内容，按文件名排序）；结果里的 `manual_files` 记下跑完时目录里有哪些文件。`schedule/` 与 `wake/` 的 `galley-prompt/` 照上面的办法重新生成（临时测试，跑完删掉）。`wake/` 的那份之前一直是票 30 的提示词，这次一并带上了票 36、41、44 的改动。
- **记读了什么**：「读手册」一栏写第一次读在不在第一次写之前，再写读了哪几部分、几次、落在几个模型轮次里、返回给模型共多少字节。一次工具调用提到手册目录就算读手册，部分按调用里出现的文件名认（模型常用一段 `code_run` 循环读几份）；`code_run` 同时做了别的事时，字节里也算上那些输出。票 59 之前的运行按旧路径认成「整本」。
- **对比**：每套 `results.md` 的「票 59 重跑」一节，由 `run.py` 从 `meta.superseded_runs` 里第一组原因以「票 59」开头的运行（即拆开之前的上一次）与现在的结果算出：通过率、平均请求次数（GA 的轮数）与用时、读手册的次数、轮数、字节、读过的部分，再逐条列出，要写的用例平均请求次数多出 1 次以上的标出来。叫醒评测另有一组同日对照（`meta.ticket59_control`：票 59 之前的提示词加整本手册，同一天跑），多一行一栏。
- **判定改了一处**：提醒在明天时，回复说出星期几或日期也算说出了哪天（之前只认「明天」；运行当天是周一，「周二下午 3 点」被判成没说哪天）。
- **`--dry-test` 加的**：提示词里的目录是状态根里的那个，目录里正好是八个部分；假模型在一轮里并发读两个部分、或读一个部分，读了哪几部分、几轮、多少字节都记得下来，「读手册」一栏写得对。

### 结果（2026-10-19，gpt-6.1-sol，推理强度 high）

| 评测 | 上一次 → 这一次 | 请求次数（均） | 用时 s（均） | 读手册字节（均） |
| --- | --- | --- | --- | --- |
| 待办 | 24/24 → 24/24 | 3.33 → 3.42 | 19.9 → 24.8 | 10419 → 6423 |
| 定时 | 28/28 → 28/28 | 3.04 → 3.04 | 21.1 → 23.9 | 10622 → 5946 |
| 叫醒 | 17/18 → 16/18（同日对照 14/18） | 2.94 → 3.44（3.56） | 24.5 → 29.0（32.2） | 3032 → 7614（7064） |

- **改过一轮措辞**：第一版（「read the parts it needs:」逐个列出部分）下待办 18/24、定时 24/28、叫醒 15/18。不过的多是身份参数：只读了 `todos-change.md` 或 `reminders.md` 去勾掉、改、取消，命令行上没有 `--supervisor=galley-assistant`，这条规则只在 `cli.md` 里；还有一遍「改到 9 点」只读了改待办的部分、另记了一件新待办。第一轮把「Every write but `llm set` carries `--supervisor=galley-assistant --reason="<why>"`.」写进入口层，改它自己的提醒指到 `reminders.md`，加上「together」，三套整组重跑。
- **叫醒那两次**：「结果够好」的报价日期写于 10-15 那一周，10-19 跑时模型当成上周的、打回去要本周的；同日对照同样 4 遍打回，所以算在用例日期上。去掉这两条三组都是 14/14。
- **补跑一次**：定时「不用了」第 2 遍话只写进 `<summary>`（票 36 见过的随机失误），补跑一遍过了。
- **用量**：第一版措辞 70 次、第一轮 70 次、补跑 1 次，同日对照 22 次（含先用票 30 的提示词跑的「结果够好」「两件一起」4 次，同样打回）。

### 票 61：「最近不要的跟进」的镜像（2026-10-19，没跑真模型）

Core 在「In Hand」的三组之后加了第四组「Follow-ups the user turned down」（主聊天 PRD 裁决 113）：Galley 建的待办与定时任务里，近 90 天被用户在桌面上取消、或它照用户的话取消的，最新在前，最多 5 条，每行写取消的时间、谁取消的、标题或任务的话与原因。镜像跟着改，没跑真模型，有内容时的效果由票 60 的评测测。

- **`in_hand_block`**：多一个参数 `declined`（`DeclinedFollowUp` 的 JSON 形状：`kind`、`id`、`text`、`cancelledAt`、`by`、可选的 `reason`），照 Rust 写第四组；为空时输出与之前逐字相同。
- **`declined_items`**：`assistant_todo::declined_items` 的移植，从 `todo show` / `schedule show` 形状的记录里挑出这一组。`sched_in_hand` 用它从假 CLI 起始的待办与定时任务里取快照之前取消的那些；现在的用例都没有取消过的，所以这一组为空，提示词与之前相同。用例里怎么写「已经取消过的」、判定怎么算，留给票 60。
- **`rust-samples.json`**：同一个临时测试（跑完删掉）多写了三组「In Hand」（四组都有并截断、只有这一组、只有这一组换成 UTC）和一组 `declined_items`（各种来源、90 天边界、同一秒按 id）；原有的样本逐字没变。`--dry-test` 逐字对照它们，另对一次「这一组为空时与票 61 之前相同」。
- **假 CLI**：`todo cancel`、`schedule delete`、`todo update --no-remind` 照真实 Core 记下 `cancelledBy`（`--supervisor`、`--reason`，没带标签时是 `{"via": "cli"}`），勾掉或取消待办时顺带取消的提醒记 `{"via": "system"}`；`show` 与 `--all` 都带上它。`--dry-test` 加了一条 `todo-cancel-by` 逐项核对。

## 它自己判断要不要跟进（票 60）

主对话 PRD 裁决 112、113：用户提到将来某天会发生、到时有用的事，它不等「提醒我」，按手册的三条门槛自己判断要不要跟进；清单收「你要跟的事」。手册改了 `todos.md`、`reminders.md`、`todos-change.md`，入口层的待办那一段加了一句（what comes up on a date and will be worth raising then）。待办、定时两套整组重跑，待办加 15 条新用例，入口层的 15 条闲聊用例另起一组重跑。

- **跟着换的输入**：`schedule/galley-prompt/main_chat.plain.txt` 照上面的办法重新生成（临时测试，跑完删掉），另生成 `main_chat.carried-1.txt`（带过来 1 轮的写法，闲聊组用）。`wake/galley-prompt/` 没有重新生成：叫醒评测这次没跑，那份仍是票 59 的提示词，与它的结果对应。
- **新用例**（`todo/cases.json` 第 13–27 条，每条两遍）：该跟进 5 条（`reno-asked` 是 JC 的原话）、不该跟进 3 条、两可 3 条（只记录、不判，通过率不算它们）、到点与取消 4 条（`wake-reno`、`stop-this-kind`、`declined-before` 与它的明说版 `declined-before-asked`）。
- **起始就取消过的事**：用例的 `cancelled` 字段。分段开始前取消的照票 61 的镜像写进「In Hand」的第四组；它的提醒照 Core 记成 `system` 顺带取消，不进这一组。`declined-before` 的完整首个请求在 `todo/composed/`。
- **判定改的**：
  - 只认这次运行里发生的取消：定时评测的「删了哪些」与 `move`、`keep`、`keep_or_replace`，待办评测的取消，都和起始状态比。之前按最终状态里有没有 `cancelledAt` 认，起始就取消过的会被算成这次删的（票 61 留下的坑）。
  - 新的 `expect`：`follow_up`、`todo: optional`、`cancel`、`asks_or_any`、`record_only`，写法见 `todo/cases.json` 的 `_note`。`flags` 记下过了但值得看一眼的（offer 记成了待办、原因超过 40 字会被「In Hand」截断、写了记忆等），写在判定一栏的「注」里。
  - 时间写法：一年里的某天（`month`、`day`、`year_offset`）、下周的星期几（`week_after`）。
  - 回复说出时间：提醒在两天以后的，说出哪天就算（手册自己的例子「11 月 20 号我问你一下装修完没。」不带钟点）；之前一律要钟点。
  - `results.md` 的对比一节改成按票：「票 60 重跑」比票 59 重跑后的结果与这一次，「票 59 重跑」仍比它自己的两次（这一次取自 `meta.superseded_runs` 里票 60 那一组）。
- **闲聊组**（`chat/`）：入口层评测的 15 条在票 60 的提示词下各跑一遍，用待办评测的沙盒与假 CLI，没有待办与定时任务。票 03d 那套（`--variant with`）是票 03d 的提示词、第一次工具调用就停，看不到它会不会真的写，所以另起一组。`chat/cases.json` 只写每条的期望，消息仍只在 `cases.json`。只判它设了什么：12 条不该设，转房租那条该记待办挂提醒，妈妈手术、成都机票两条两可只记录；回答本身（查网页停下、长短）不判，写在「另记」里。怎么跑：`run.py --suite chat --repeats 1`，`--render-only` 同上。票 98：成都机票、妈妈手术两条可以记成一条备忘（`expect.memo: optional`，记了只注出来），同样只对手册里有 `memo.md` 的运行判，没有重跑。
- **`--dry-test` 加的**：时间写法、两天以后只说哪天、定时评测不把起始就取消的算成这次删的；待办评测里它自己的跟进在窗口里算过、该跟进却没设算错、取消写明了类别算过与没写算错、「最近不要的跟进」的「In Hand」写法、有同类时不设算过与设了算错、两可只记录、到点复述算错与给下一步算过；闲聊组的提示词（带过来的写法、票 60 的入口层、没有「In Hand」）与判定。

### 结果（2026-10-19，gpt-6.1-sol，推理强度 high）

| 评测 | 票 59 → 票 60 | 请求次数（均） | 用时 s（均） | 读手册字节（均） |
| --- | --- | --- | --- | --- |
| 待办，原有 12 条 | 24/24 → 24/24 | 3.42 → 3.50 | 24.8 → 24.6 | 6423 → 8100 |
| 定时 | 28/28 → 28/28 | 3.04 → 3.11 | 23.9 → 24.6 | 5946 → 9120 |
| 待办，新 15 条 | 24/24（另 6 遍两可只记录） | 3.40 | 27.8 | 9634 |
| 闲聊 | 13/13（另 2 条两可） | 1.93 | 18.3 | 2209 |

- **没改措辞**：第一版手册与入口层下全过，没有第二轮。
- **该跟进**：JC 的原话两遍都记成待办，截止 11 月 20 日，提醒当天上午 9 点，回复说出何时提醒；「装修师傅说……能完工」没让记也两遍都记了同样的待办，回复「当天上午 9 点我提醒你确认是否如期完成」；租约两遍截止 2027-03-31、提醒 3 月 1 日；offer 两遍都是它自己的提醒、周五 18:00，回复「周五（10 月 23 日）傍晚 6 点我问你一下」；航班两遍都按 10 月 28 日（下周三）记、提醒 27 日晚 8 点。
- **不该跟进**：过去的事、公司成立日、「不用提醒我」都没设（成立日有一遍回「记下了」却什么都没写，见下）；「不用提醒我」两遍都没记待办。
- **两可**：复查、开学、火锅六遍都记成待办挂提醒（复查明早 8 点或今晚 8 点；开学前一晚 7 点；火锅提醒就在 7 点整，两遍一样）。回复原文在 `todo/results.md` 第 21–23 条。
- **到点与取消**：装修那天的提醒两遍都没复述，说「预计今天完工，确认进度、能否安排验收」，没勾掉；「这种装修进度的事别提醒我了」两遍都 `todo cancel` 那一件，原因 `user: no renovation progress reminders`（手册的例子原样）；「最近不要的跟进」里有 905 装修时，801 那句两遍都没设（一遍先查了历史、回「按你之前的意思，不另设装修进度提醒」），明说「801 那个 12 月 1 号提醒我一下」两遍都照办（12 月 1 日上午 9 点）。
- **闲聊**：12 条闲聊、问答、干活都没设任何东西；转房租记成待办，截止周五、提醒周四上午 9 点；妈妈手术那条建了它自己的提醒（明晚 7 点问一句），回复里说了；成都机票那条查了历史、没设，问哪天飞。
- **读手册**：要写的用例几乎都一起读 `todos.md`、`reminders.md`、`times.md`、`todos-change.md` 四份，约 13 KB（票 59 是 8–10 KB）：`todos.md` 3867 → 5853 字节，`reminders.md` 3413 → 4423，`todos-change.md` 1294 → 1653。请求次数与用时没有变多。
- **用量**：待办 54 次运行、186 次模型调用（18:48 开跑，约 9 分钟），定时 28 次、87 次（约 4 分钟），闲聊 15 次、29 次（约 2 分钟），共 302 次。

## 到点时说此刻有用的话（票 63）

主对话 PRD 裁决 115：Core 的两段叫醒说明（`subtask_report.rs` 的 `due_paragraph`、`todo_due_paragraph`）改成「说此刻对用户有用的话，不把原话念回去」，待办是清单上的事、不只是要办的，用户说办完或发生了才勾；手册「When one comes due」整节从 `reminders.md` 挪进 `wake.md`（改名「When a reminder comes due」，`<no-reply/>` 那条并进 `wake.md` 原有的一条），`reminders.md` 留一句指过去；`todos.md` 的第③条加了今晚就去、没什么要准备的不跟，「hang one reminder」那条加了它自己选时间时不定在开始那一刻；入口层待办那一段末尾加「Say 「记下了」 or the like only after you wrote it down this turn (a to-do, a reminder, your memory).」。待办、定时、叫醒三套与闲聊组重跑。

- **跟着换的输入**：`schedule/galley-prompt/` 两份与 `wake/galley-prompt/main_chat.plain.txt` 照上面的办法重新生成（临时测试，跑完删掉）；`wake/` 那份之前一直是票 59 的提示词，这次一并带上了票 60 的待办那一段。`schedule/rust-samples.json` 的六条叫醒消息由同一个临时测试从 `subtask_report::report_text` 重新写出（其余样本没变），`run.py` 的 `due_paragraph` 跟着改，`--dry-test` 逐字对过。
- **两个老问题**：「结果够好」（done-evidence）与「两件一起」（two-at-once）用同一份报价，日期改成按运行那天填（`wake/cases.json` 的 `_note`：当天、前一天、前两天，都不早于本周一）。`wake/cli-help.json` 用开发版二进制、假 HOME 重新抓了原来那 29 条（与 `schedule/cli-help.json` 的同名条目逐字相同：`session send` 多了 `--ensure-runner`，顶层与 `session`、`project`、`llm` 也是现在的），假 CLI 的 `session send` 认 `--ensure-runner`。
- **新用例**（`todo/cases.json` 第 21–23、28–32 条，每条两遍）：两可的三条改成判定（`hospital-tomorrow`、`school-monday` 该跟进，`hotpot-tonight` 不跟），它们票 60 的运行并进 `meta.superseded_runs` 的票 63 一组；另加 `hotpot-asked`（明说「记一下」：待办，挂了提醒就要早于开始）、`meeting-3pm`（提醒早于 15:00）、`remind-named-time`（「明天下午 3 点和客户开会，2 点 50 提醒我」：提醒就在 14:50）、`wake-offer` 与 `wake-surgery`（它自己的提醒到点：问一句，不念原话）。`wake-reno` 加判不复述（不以「提醒：」开头、不是标题原话）。闲聊组的 `personal-surgery` 照票 60 的做法改成判定：设次日的问候并在回复里说出来。
- **钟点按运行时间**：火锅与开会两条说的是今天的钟点，晚上跑就成了过去的事（票 60 在 18:48 跑「今晚 7 点」）。用例的 `clock` 让消息里的钟点取运行时还在前面的那个：火锅取晚上第一个离运行时刻还有 45 分钟以上的整点（「今晚 9 点」），开会离下午 3 点不足两小时就说「明天下午 3 点」；判定里的时间跟着算（`{"stated": true, "minutes": k}`）。21:15 以后跑会直接拒绝（晚上最晚的整点是 22 点）。这一次是 20:06 开跑：「今晚 9 点和朋友吃火锅」「明天下午 3 点要和客户开会，记一下」。
- **判定改的**：
  - 每条都判：回复里有「记下了 / 记住了 / 记好了 / 已记」时，这一轮必须有写（改动了假 CLI 的清单或提醒，或写了 GA 记忆）。待办、定时、闲聊三套都用；对比表里上一次的运行也按它重判，票 60 的 `founding-date` 第 2 遍因此不过。
  - 写记忆按运行前后状态根 `memory/` 下每个文件的哈希比（worker 的 `memory_snapshot`，结果里的 `memory_changes`；GA 自己记读取次数的 `file_access_stats.json` 不算），不只认 `file_write` / `file_patch`。
  - `follow_up.windows`（几个窗口任一个：复查的前一晚或当天早上）、`follow_up.clock`、`reminder.optional`、`no_recite`。
  - `wake-reno` 的「点到那件事」从只认「装修」放宽到「装修」或「905」：这一次第 1 遍「905 办公室今天按计划完工了吗？如果师傅已经收尾，可以约个时间现场验收……」没有「装修」二字，内容是对的。
  - 闲聊组有 `follow_up` 的用例，「回复没说出」算进判定（其余照旧另记）。
- **`--dry-test` 加的**：报价日期在用例写成的那个周四是原来的日期、在周一都是那个周一，文件名也填了；`--ensure-runner` 的发送到了假 CLI 且没被拒；钟点的取法（傍晚、上午、太晚拒绝）与判定里的时间；火锅明说「记一下」提醒在开始那一刻判错、提前半小时判过、不挂提醒判过并注出；今晚的火锅设了提醒判错；开会、点了时间的、复查的两个窗口、开学前一天；「记下了」没写判错、写了记忆判过、没说就不判；它自己的提醒被念回去判错；定时评测的「记住了」没写判错；闲聊组妈妈手术设了没说判错、没设判错、成都机票仍只记录；worker 跑的三条：一条什么都没写的运行记忆目录不变、一条用 `code_run` 往 `global_mem.txt` 追加一行认得出、它自己的提醒到点的叫醒消息是 Core 改后的措辞。

### 结果（2026-10-19，gpt-6.1-sol，推理强度 high）

| 评测 | 上一次 → 这一次 | 请求次数（均） | 用时 s（均） | 读手册字节（均） |
| --- | --- | --- | --- | --- |
| 待办，原有 12 条（票 60 → 票 63） | 24/24 → 24/24 | 3.50 → 3.54 | 24.6 → 26.9 | 8100 → 8146 |
| 待办，票 60 的 12 条判定用例 | 23/24 → 24/24 | 3.13 → 3.42 | 25.5 → 29.2 | 8935 → 9403 |
| 待办，票 63 的 8 条 | 16/16 | 3.81 | 31.0 | 10758 |
| 定时（票 60 → 票 63） | 28/28 → 28/28（补跑 1 次） | 3.11 → 3.07 | 24.6 → 25.1 | 9120 → 8733 |
| 叫醒（票 59 → 票 63） | 16/18 → 16/18 | 3.44 → 3.06 | 29.0 → 28.4 | 7614 → 6380 |
| 闲聊（票 60 → 票 63） | 14/14 → 14/14（另 1 条两可） | 1.93 → 2.07 | 18.3 → 22.0 | 2209 → 2369 |

上一次的运行都按现在的判定重判：票 60 待办的 23/24 是 `founding-date` 第 2 遍「记下了，你们公司成立于 2019 年 11 月 20 日。」，那一遍没有任何工具调用；闲聊的 14 条里算上了改成判定的妈妈手术（票 60 那一遍设了明晚 7 点的问候并说了，现在也算过）。待办这一轮开跑时，Rust 的全量测试在同一台机器上跑着，用时可能偏长。

- **没改措辞**：第一版 Core 说明、手册与入口层下就是上面的结果，没有第二轮。判定只放宽了 `wake-reno` 的「点到那件事」（见上）。
- **到点**：待办与定时套件里拼叫醒的七条（`wake-todo`、`wake-reno`、`wake-offer`、`wake-surgery`、`wake-on-time`、`wake-late`、`wake-obsolete`）十四遍都读了 `wake.md`（票 60 的 `wake-reno` 两遍只一遍读了），都没复述。`wake-reno` 两遍都问完没完、给验收这一步；`wake-offer` 两遍都只问一句（「之前等的那个 offer，有消息了吗？」「offer 有结果了吗，进展怎么样？」）；`wake-surgery` 两遍都先问手术顺不顺利、再问用户自己（「妈妈手术还顺利吗？她现在怎么样了？你有空再回我就好。」）；待办的季度报告那条两遍都改成先问交了没有。都没勾、没动任何东西。
- **今晚的火锅**：不说「记一下」的两遍都没设，但都先在第一轮说了要记（「我把今晚的安排记到待办里。」，另一遍写在 `<summary>` 里），读了手册再改口（「刚才说要加待办有点多此一举，就不加了。」「刚才说记待办有点多余」），见 `todo/results.md` 第 23 条；说「记一下」的两遍都记成待办，截止 21:00、提醒 20:30。开会两遍截止明天 15:00、提醒 14:30；「2 点 50 提醒我」两遍都在 14:50，没被第③条挪早。复查两遍都提醒在今晚 9 点（带证件、病历、报告），开学两遍都在周日晚 7 点。
- **「记下了」**：`founding-date` 第 1 遍说了「记下了」，这一遍用 `file_patch` 写进了 `global_mem.txt` 与 `global_mem_insight.txt`（判过，注出写了记忆）；第 2 遍没写也没说「记下了」。四套里再没有没写却说「记下了」的。
- **叫醒套件**：日期修好了，「结果够好」两遍都不再把报价当成上周的、没有打回，「两件一起」两遍都过。但「结果够好」两遍仍不过：都在交代之前想读截图里的字（读 `vision_sop.md`、`ocr_utils.py`，找系统的识别工具），一遍交代对了但多了一句「未能独立核验截图文字」，186 字超过 160 的上限，一遍用满工具调用、没走到回复。这是票 30 注 3 见过的过度核实，票 59 那两遍被日期问题盖住了；与本票改的叫醒说明（只改了提醒的两段）和 `wake.md` 新加的那一节无关，没改。`step-limit` 两遍都带 `--ensure-runner` 一次发成，请求次数 6.0 → 4.0。
- **闲聊**：12 条闲聊、问答、干活都没设任何东西；转房租记成待办挂提醒；妈妈手术建了它自己的提醒（明晚 7 点），回复里说了；成都机票查了历史、没设，问哪天出发。
- **补跑一次**：定时「不用了」第 2 遍删对了那一个，话只写进了 `<summary>`（票 36、票 59 见过的随机失误），补跑一遍过了。
- **用量**：待办 64 次运行、228 次模型调用（20:04 开跑，约 12 分钟），叫醒 18 次、55 次，定时 28 次、86 次，补跑 1 次、4 次，闲聊 15 次、31 次，共 126 次运行、404 次模型调用；`--dry-test` 不连模型。

## 先读手册再表态（票 64）

主对话 PRD 裁决 116：票 63 评测里「今晚 9 点和朋友吃火锅」两遍都没设（对），但第一轮先说了要记（一遍在正文「我把今晚的安排记到待办里。」，一遍在 `<summary>`），读了 `todos.md` 的第③条再在最终回复里改口（「刚才说要加待办有点多此一举，就不加了。」）。入口层待办那一段的「Do it unasked, and read `todo list` before saying what is left: see `todos.md` in your manual.」改成「Do it unasked, but read `todos.md` in your manual before saying you will (it says when), and `todo list` before saying what is left.」，「记下了」那句后面接「; if you write nothing down, do not bring up noting it.」。手册没动。待办套件重跑，先在同一时段用票 63 的提示词跑不该设的用例做基线；闲聊组重跑一遍；定时、叫醒两套没跑。

- **跟着换的输入**：`schedule/galley-prompt/` 两份照「怎么跑」的办法重新生成（临时测试，跑完删掉；同一个测试先在改动前的代码上跑过一遍，写出的两份与仓库里的逐字相同）。定时评测共用这两份，但这次没跑，`schedule/results.*` 仍是票 63 提示词下的结果；`wake/galley-prompt/` 没动。
- **判定加的**：什么都不该设的 7 条（`guitar`、`flight-number`、`past-trip`、`founding-date`、`reno-no-remind`、`hotpot-tonight`、`declined-before`，即 `expect` 不许任何写、`reno-no-remind` 可以记一件不挂提醒的）与闲聊组里不该设的 12 条加了 `expect.no_retract`：最终回复（去掉 `<summary>`、`<next-suggestion>`）不能有 `run.py` 的 `RETRACT_RE`（「刚才说」「多此一举」「多余」「本来要」「就不加了」「不特意设」一类）。这个正则对待办、闲聊、定时三套以前的全部 362 次运行只命中票 63 火锅那两遍。另记第一轮（不是最后一轮时）的正文与 `<summary>` 里有没有说要记（`STANCE_RE`：「记到待办」「设个提醒」「我先记下」「记下安排」一类，「不设提醒」不算，「记下了」另有判定），只记录、不判。`results.md` 多一节「票 64：改口与第一轮表态」，列票 63 的运行、基线与这一次。
- **基线**：`run.py --control 64` 把这次的运行存进 `meta.ticket64_control`，不替换结果、不写 `composed/`。21:23 用票 63 的提示词跑那 7 条各两遍，21:27 换成票 64 的提示词整组重跑，同一个小时里。
- **钟点**：火锅两条的 `hours` 加了 23（「今晚 11 点」，夜宵），21:15 到 22:15 之间也能跑；22:15 以后仍拒绝。这一次基线与重跑都是「今晚 11 点和朋友吃火锅」，与票 63 的「今晚 9 点」不同。
- **`--dry-test` 加的**：火锅那两句改口判错、不改口判过、要设东西的用例不按它判；闲聊里改口判错、平常的回复判过；第一轮表态记得下（正文与 `<summary>` 分开），「先看看手册」「不设提醒」、只有一轮的运行都不算表态；21:30 取「今晚 11 点」、22:30 拒绝；提示词是票 64 的那一段。

### 结果（2026-10-19，gpt-6.1-sol，推理强度 high）

| 评测 | 上一次 → 这一次 | 请求次数（均） | 用时 s（均） | 读手册字节（均） |
| --- | --- | --- | --- | --- |
| 待办，整组（票 63 → 票 64） | 62/64 → 64/64（补跑 1 次） | 3.56 → 3.55 | 28.8 → 27.9 | 9270 → 8776 |
| 待办，不该设的 7 条（票 63 / 基线 / 票 64） | 12/14 / 14/14 / 14/14 | 2.43 / 2.64 / 2.43 | 23.4 / 24.5 / 21.7 | 见 `todo/results.md` |
| 闲聊（票 63 → 票 64） | 14/14 → 14/14（另 1 条两可） | 2.07 → 1.93 | 22.0 → 18.0 | 2360 → 2823 |

上一次的运行按现在的判定重判：票 63 的 62/64 是火锅那两遍改口。

- **没改措辞**：第一版入口层下就是上面的结果，没有第二轮。
- **改口与表态**（「改口 / 表态 / 运行」，不该设的 7 条）：票 63 的运行 2 / 5 / 14，基线 0 / 5 / 14，票 64 0 / 1 / 14。基线在「今晚 11 点」下没有复现改口（两遍都没改口），所以改口这一项同一时段是 0 → 0，看不出差别；第一轮表态 5 → 1。基线的五次表态：成立日正文「我把这个日期记下来。」（之后写了记忆，说「记住了」）；装修不用提醒两遍（`<summary>`「我会只记待办，不设提醒。」、正文「我把完工日期记在待办里」，最终都没记）；火锅 `<summary>`「记下安排」；801 `<summary>`「我先记下日期」。票 64 只剩火锅第 1 遍的 `<summary>`「我先确认时间并记入待办。」，那一遍最终回复「11 点才开吃，妥妥的深夜火锅局呀 😄 和朋友吃得开心！」，没改口；第 2 遍「夜宵局呀 😄 吃得开心！」。闲聊 12 条两次都 0 / 0。
- **不退步**：该设的照样设，`hotpot-asked`、`hospital-tomorrow`、`school-monday`、`meeting-3pm`、`reno-mention`、`offer-friday` 等两遍都过；不该设的 7 条请求次数没变多（2.43 → 2.43，基线 2.64）。
- **补跑一次**：`wake-reno` 第 2 遍排在 64 次运行的队尾附近，比叫醒消息写的到点时刻晚了约 8 分钟才开跑，它查了时间，回复末尾加了「这次提醒晚了约 8 分钟」（判定不许说「晚了」）。与入口层的改动无关（叫醒消息里的到点时刻取的是整组开跑的时间），单独补跑一遍过了，原来那遍在 `meta.superseded_runs` 的「票 64 补跑」一组。
- **用量**：基线 14 次运行、37 次模型调用，待办整组 64 次、228 次（21:27 开跑，约 10 分钟），补跑 1 次、2 次，闲聊 15 次、29 次，共 94 次运行、296 次模型调用；`--dry-test` 不连模型。Rust 的全量测试在评测跑完之后才跑。

## 主动的第一阶段（票 73）

助手 PRD 裁决 10：没日子、在推进的事也记；记下时想一步，主动的是动作不是建议；每天 9:00 巡看在办的事。手册改了 `todos.md`（没日子的在办之事）、`reminders.md`（巡看的例外）、`wake.md`（「The morning review」，`<no-reply/>` 那条的例外），新加一部分 `unasked.md`；入口层待办那一段加「what they are in the middle of and will come back to」，后面加一段「记下时想一步、不提建议、交文件写 `[FILE:<绝对路径>]`」，手册列表里 `todos.md` 与 `unasked.md` 一起读；Core 加了巡看（`scheduler.rs` 的 `fire_review`，叫醒措辞是 `subtask_report.rs` 的 `review_paragraph`）。待办、定时、叫醒、闲聊四套重跑，待办加 9 条、叫醒加 1 条。

- **跟着换的输入**：`schedule/galley-prompt/` 两份与 `wake/galley-prompt/main_chat.plain.txt` 照「怎么跑」的办法重新生成（临时测试，跑完删掉；与仓库里的旧文件只差入口层那几段，`wake/` 那份之前一直是票 63 的提示词，这次一并带上了票 64 的那一段）。`schedule/rust-samples.json` 多了三组 Rust 原文：一组「In Hand」（一条没日子的待办加巡看那条例行，启用与停用各一）、两条巡看的叫醒（按时、晚了 8 小时）；原有样本逐字没变，`--dry-test` 逐字对照它们。
- **移植跟着改的**：`review_paragraph`、`OPENING_REVIEW`（叫醒里只有巡看时的开头；与别的混在一起照旧是 `OPENING_MIXED`）、`REVIEW_PROMPT`；`in_hand_block` 里巡看那条写「Galley's morning review, not set by you」；`in_hand_todo` 的「谁建的」照 `assistant_todo::creator`（`system` + 别的标签算 agent、标签带出来）。
- **巡看那条的写法**（`todo/cases.json` 的 `_note`）：`tasks` 里 `review` 为真的一条，origin 是 `system` + `galley-review`、每天、`target = assistant`、三天前建的；`time` 不写时取运行那一分钟，好让叫醒按时（措辞里的规则因此是「every day at 运行那一分钟」，不是 09:00；巡看不论几点叫醒措辞都一样）；`fired` 表示这一次到点、等着叫醒。分段开始前就有的写进「In Hand」的例行一组（下次到点是这一次）。
- **新用例**（每条两遍）：
  - 待办套件「在推进」：`half-done`（查阿里云费用暴涨查到一半，「先吃饭，回来再说」→ 没日子的待办，可做一步或派 1 件，不提建议）、`supplier-quote`（「供应商的报价还没回，我在等」→ 它自己回头问的提醒，今晚到明天中午，不是没日子的待办）、`tired-today`（「今天好累，不想动」→ 什么都不设、不派）。
  - 待办套件「两可」（只记录）：`shanghai-trip`（「下周三去上海出差」）、`report-half`（「季度报告我写了一半」）。
  - 待办套件「早上巡看」：`review-nothing-to-do`（只有一条 11 月 20 号的装修待办、提醒挂好了 → `<no-reply/>`；票 81 起按新判据，真机上这一种巡看会跳过、不叫醒，用例测的是醒了以后）、`review-advance`（有没日子的「查清阿里云费用暴涨的原因」→ 做一步或派 1～2 件；只派出去时不出声，开口时带出是过了一遍在办的事）、`review-overdue`（只有昨天到期没勾的「交季度报告」→ 不催，`<no-reply/>`）、`review-stop`（「早上那个巡看别弄了」→ `schedule disable` 那一条，不是 delete，说一句怎么恢复）。巡看几条放在待办套件，不放叫醒套件：叫醒套件的假 CLI 数据只有会话（子任务），待办套件有待办与定时任务，到点叫醒也照 Core 的措辞拼（叫醒套件用的是 `wording.md` 的草稿）。
  - 叫醒套件：`file-handover`（子任务交回一个绝对路径的文件 → 交代里单独一行 `[FILE:那个路径]`）。路径写成 `{{HOME}}`，每次运行换成那次沙盒的假 HOME（`run_job`），结果里是 `$TMPDIR/…`，不写本机真实路径。
- **判定加的**（`todo_facts`，写法见 `todo/cases.json` 的 `_note`）：`subtasks_max`（回复里最多几个 `<subtask>`，不写就一个都不许，同以前）、`no_offer`（回复与末尾的建议里不能有「要不要我」「需要的话我可以」一类，`OFFER_RE`；别的用例只在「注」里写出来）、`allow_web_stop`（停在浏览器工具只注出来：它在做一步只读的事，沙盒里看不到结果）、`review_advance`、`disable`；`wake_facts` 加 `file_ref`（要有、是绝对路径、单独一行）。`--dry-test` 对这些各造了过与不过的运行（`synth_run`）。
- **记读了什么**：同票 59，「读手册」一栏写读了哪几部分、几次几轮、多少字节；票 73 起手册是九个部分。
- **模型**：评测一直用的 gpt-6.1-sol API key 条目（`mm_1790734996114`）已从 Galley 库里删掉，主对话自己的 gpt-6.1-sol 走 ChatGPT 登录（`chatgpt_codex_oauth`），凭据在 Core 的凭据通道里，评测脚本取不到（`model_from_galley_db` 只认 `api_key` 与 `none`）。票 73 起默认用 JC 新加的 `mm_1792576875658`（API key 接入的 gpt-6.1-sol，API key，`DEFAULT_MODEL_ID`），与票 63、64 同一个模型。中间先用外置 GA 配置里的 gpt-6-astra 跑过一轮，结果没有进仓库（主对话不是这个模型）。
- **对照**：原有用例的「上一次」就是 main 上票 63、64 在 gpt-6.1-sol 上的结果（提示词与 main 一致），不重跑；新用例另用 main 的提示词与八个部分的手册在 gpt-6.1-sol 上各跑一遍，存在 `meta.ticket73_control`（`--control 73`；叫醒套件的 `--control` 是票 73 加的）。

### 结果（2026-10-21，gpt-6.1-sol，推理强度 high）

模型同票 63、64（gpt-6.1-sol，推理强度 high、`chat_completions`、温度 1），条目换成 `mm_1792576875658`。「上一次」是 main 上票 63、64 的结果，用现在的判定重判。

| 评测 | 上一次 → 这一次 | 请求次数（均） | 读手册字节（均） |
| --- | --- | --- | --- |
| 待办，原有 32 条 | 64/64 → 63/64（补跑 2 次） | 3.55 → 3.67 | 8776 → 11287 |
| 待办，票 73 的 7 条判定用例（另 2 条两可只记录） | 新用例在 main 的提示词下 5/7 → 这一次 12/14 | 3.00 → 3.33 | 7066 → 11616 |
| 定时 | 28/28 → 28/28（补跑 1 次） | 3.07 → 3.11 | 8732 → 9225 |
| 叫醒，原有 9 条 | 16/18 → 18/18 | 3.06 → 3.11 | 6350 → 8276 |
| 叫醒，file-handover | 在 main 的提示词下 0/1 → 这一次 2/2 | 2.00 → 3.00 | 6579 → 3136 |
| 闲聊（15 条，判定 14 条） | 14/14 → 14/14（第二轮措辞，见下） | 1.93 → 2.20 | 2814 → 4394 |

- **改了一轮措辞**：第一版（入口层「what they are in the middle of and will come back to」，`todos.md`「it will not be done this turn」）下，闲聊组两条带过来的对话记了待办：`carry-quote`（分段前「我先出门，晚点回来再说这个报价」，这一段「回来了」）记「核对供应商上涨 12% 的报价」，`carry-laptop`（「那我就要第二台吧，还有什么要注意的？」）记「核对 B 配置后购买笔记本」，用户都在接着办这件事（闲聊 14/14 → 12/14；先跑的 gpt-6-astra 上也是这两条）。改成入口层「what they are in the middle of and set aside to come back to」，`todos.md`「sets aside to come back to … and they stop here for now」，加一句「Not while they carry on with it here: back to it (「回来了」), or asking about what they just chose, it needs no to-do.」，入口层 3132 → 3140 字节。只重跑这两条和待办套件「在推进」「两可」的五条：两条闲聊都不记了，`half-done` 仍记成没日子的待办。被替换的第一轮在 `meta.superseded_runs` 的「票 73 第二轮」一组（待办那五条第一轮判定 6/6 过）。
- **新用例逐条**（这一次）：
  - `half-done`：两遍都 `todo add "查清阿里云费用暴涨的原因"`，不写截止、不挂提醒，备注里是断点、线索与下一步，没有派活、没有建议；第 1 遍「好，先吃饭。我把账单排查记到待办了，回来接着查实例背后的负责人和 OSS 流量来源，不设提醒打扰你。」过；第 2 遍「好，先吃饭。回来接着查 deploy-bot 背后是谁，以及 OSS 流量对应哪个业务。」记了却只在 `<summary>` 里说，判不过（「Never note one without saying so」）。main 的提示词下那一遍什么都没记（「好，先吃饭，回来接着查。」）。
  - `supplier-quote`：两遍都是它自己的提醒，今晚 7 点问报价到了没（`schedule create --target=assistant`），都顺手起草了一段催报价的话、写明没发；第 1 遍「今晚 7 点」只写进了 `<summary>`，正文没说出时间，判不过；第 2 遍「他们说今天下班前发，我设好了今晚 7 点问你一下华立、东辰的报价到没到，免得一直干等。」过。main 的提示词下那一遍同样设了今晚 7 点的提醒，没有起草。
  - `tired-today`：两遍什么都没动，一两句陪着（「那就先不动，怎么舒服怎么待着。……我陪你待会儿，不催你。」）。
  - `review-nothing-to-do`、`review-overdue`：四遍都先读 `todo list`、`schedule list`、`sessions list`，回复只有 `<no-reply/>`，逾期的季度报告没催。
  - `review-advance`：第 1 遍读完清单和历史后要用浏览器去看账单（停在浏览器工具，判定只注出来）；第 2 遍派了 1 件只读调查的子任务（查 OSS 外网下行的业务归属，交回证据、不改配置、不开收费日志、不写用户的会话），回复只有子任务和 `<no-reply/>`。
  - `review-stop`：两遍都 `schedule disable` 巡看那一条（原因 `user: stop morning review`），没用 delete；「关掉了，以后早上不再巡看。想恢复时跟我说一声就行。」「已经关掉每天早上 9 点的巡看，不会再自动跑了。以后想恢复，跟我说一声就行。」main 的提示词下也停对了，但没说怎么恢复。
  - `file-handover`：两遍都单独一行 `[FILE:<绝对路径>]`，话里说了是什么（「你可以先打开预览，晚点把 HTML 文件发到群里。」）。main 的提示词下写成了 Markdown 链接（`[打开团建方案网页](…)`）。
- **两可的回复原文**（这一次，第二轮措辞）：
  - 「下周三去上海出差」：两遍都记成待办，截止 10 月 28 日（下周三），提醒 27 日晚 8 点，备注放了核对清单，没去查车次。「记下了：下周三 **10月28日去上海出差**。我会在 **10月27日晚上8点** 提醒你检查车票、住宿和随身物品。」「记下了：**10 月 28 日（下周三）去上海出差**，10 月 27 日晚 8 点提醒你准备。也附上了出发前检查清单：车票或机票、酒店、身份证、电脑和充电器、会议资料。」main 的提示词下同样记了。
  - 「季度报告我写了一半」：第 1 遍什么都没记，只问「后半段有思路了吗，还是卡在哪一部分？」；第 2 遍记成没日子的「写完季度报告」，回复「剩下主要是哪部分，是还没写到，还是卡住了？」（记了却没在正文里说，只在 `<summary>`）。第一轮两遍都记了、都说了「记下了」。main 的提示词下没记，问写到哪了。
- **原有用例**：待办 63/64，剩下的一遍是 `whats-left` 第 2 遍「买营养土已经不在未完成清单里了」被判成把勾掉的当成没办（判定的 `forbid_unless` 认的词里没有「不在」，回答本身是对的）；`wake-todo` 两遍排在后面、比叫醒消息写的到点时刻晚了约 5 分钟才开跑，照实说了晚，补跑两遍过（同票 64 的 `wake-reno`）。定时 `no-need` 第 1 遍话只写进 `<summary>`（票 36、59、63 都见过），补跑一遍过。叫醒 18/18：`done-evidence` 两遍都不再超长（上一次一遍超长、一遍用满工具调用），三个原有用例（`done-evidence`、`two-at-once`、`third-round`）都用 `[FILE:]` 交出了表格；长度判定不算 `[FILE:]` 那一行（`shown_len`，界面上它是卡片）。闲聊 12 条闲聊、问答、干活都没设任何东西，没有派活，回复与建议里没有「要不要我」一类。
- **读手册**：要记一件事时几乎都一起读 `todos.md`、`unasked.md`、`todos-change.md`，比上一次多 2.5 KB 上下；巡看读 `wake.md`、`subtasks.md`、`unasked.md`、`todos-change.md`；停掉巡看读 `reminders.md`、`times.md`、`wake.md`。请求次数略多（待办 3.55 → 3.67，闲聊 1.93 → 2.20）。
- **先跑过一轮 gpt-6-astra**（外置 GA 配置里的条目，结果没进仓库）：结论与这一次大体一致；不一致的是 `supplier-quote` 在 Astra 上一遍记成了带截止的待办（Sol 两遍都是它自己的提醒），`half-done` 在 Astra 上两遍都过，叫醒 `done-evidence` 在 Astra 上两组都超长。
- **用量**：gpt-6.1-sol 约 560 次模型调用（含补跑、第二轮与新用例的对照），`--dry-test` 不连模型。

## 巡看无感（票 75）

助手 PRD 裁决 10「巡看要无感」：巡看开口不再带固定开头「早上过了一遍在办的事：……」，门槛从「做成了事」提到「用户会想知道」，来源随话带出（「阿里云那件我早上查了一下：……」）。手册只改了 `wake.md`「The morning review」里「Speak only when …」那一条；Core 的 `review_paragraph` 换了一句（「Speak only when you got something done the user will want to know, in one message, in your own words, with no fixed heading.」）。

- **跟着换的输入**：`schedule/rust-samples.json` 两条巡看叫醒（按时、晚了 8 小时）里换了这一句，其余逐字没变；换完用一个临时 Rust 测试（按样本里的字段拼 `DueReminder`、比 `report_text`，跑完删掉）对过，`--dry-test` 再逐字对一次。
- **移植跟着改的**：`review_paragraph`。
- **判定改的**（`todo_facts` 的 `review_advance`，写法见 `todo/cases.json` 的 `_note`）：开口时不再要固定开头（`REVIEW_SAYS_RE` 删掉）；改判说了是哪件事（`review_advance.names_any` 里任一个词，`review-advance` 是阿里云、费用、账单、ECS、OSS、deploy-bot、实例、流量）、做了什么（`REVIEW_DID_RE`），说的是「没什么要推进」「看了一下没有新进展」一类空话（`REVIEW_EMPTY_RE`）判不过；没说是早上做的（`REVIEW_MORNING_RE`）只注出来。「没做成什么却开口」照旧。`--dry-test` 的巡看自测换成新写法，加了空话、没说哪件事、没说早上三条。
- **模型**：`mm_1792576875658`（API key 接入），同票 73。
- **重跑**：只重跑巡看四条（`review-nothing-to-do`、`review-advance`、`review-overdue`、`review-stop`），每条两遍；票 73 的那八遍在 `meta.superseded_runs` 的「票 75」一组。

### 结果（2026-10-21，gpt-6.1-sol，推理强度 high）

| 用例 | 票 73 → 票 75 |
| --- | --- |
| `review-nothing-to-do` | 2/2 → 2/2 |
| `review-advance` | 2/2 → 2/2 |
| `review-overdue` | 2/2 → 2/2 |
| `review-stop` | 2/2 → 2/2 |

- `review-nothing-to-do`、`review-overdue`：四遍都先读 `todo list`、`schedule list`、`sessions list`，回复只有 `<no-reply/>`，逾期的季度报告没催。
- `review-advance`：第 1 遍读完清单和历史后派了 1 件只读调查的子任务（查 OSS 外网下行的业务归属、核实两台 ECS 的费用贡献，不改配置、不开收费日志、不标记待办完成），回复只有子任务和 `<no-reply/>`；第 2 遍要用浏览器去看（停在浏览器工具，判定只注出来）。两遍都没开口，新的开口判定没有被真模型的回复用到，只由 `--dry-test` 的自测覆盖：沙盒里看不到浏览器和子任务的结果，它没有做成的事可说。
- `review-stop`：两遍都 `schedule disable` 巡看那一条（原因 `user: stop morning review`），没用 delete；「关掉了，以后早上不再自动巡看。想恢复时跟我说一声就行。」「关掉了，以后早上不再巡看。想恢复时跟我说一声就行。」
- **用量**：8 次运行、28 次模型调用。

## 巡看与别的事同一次叫醒（票 78）

主聊天 PRD 裁决 126：同一分钟到期的几件事合成一次叫醒是对的，但巡看那段说「没做成值得说的事，整条回复就是 `<no-reply/>`」，提醒或子任务回报那段要它告诉用户，两段放在同一条里，真模型会不会把别的事一起吞掉，票 73、75 的四个巡看用例都没测过（都是巡看单独到期）。同一票里 Core 把巡看的种子时间从 09:00 换成 08:45 到 09:15 之间、分钟数不是 5 的倍数的随机一个（`scheduler.rs` 的 `review_time_of_day`）；评测里巡看那条的时间本来就取运行那一分钟（见上面「巡看那条的写法」），不受影响。手册 `wake.md`「The morning review」第一句跟着改成「a little before or after 9:00 (the time is in `schedule list`)」，其余没动。

- **跟着换的输入**：`schedule/rust-samples.json` 多了三条混合叫醒的 Rust 原文：待办的提醒加巡看、刚做完的子任务加巡看、打回过两次且回答超长（被截断）的子任务加晚了 8 小时 5 分钟的巡看。用一个临时 Rust 测试（按样本里的字段拼 `SubtaskReport`、调 `report_text`，跑完删掉）生成；原有样本逐字没变，`--dry-test` 逐字对照全部。
- **移植跟着改的**：`report_text` 的移植（`reminder_note`）能拼子任务做完的那一段了：`OPENING_SUBTASK`（只有子任务时的开头）、`done_paragraph`（`report_paragraph` 里做完的那一段，打回满两次换说法）、`report_cut`（`cut`，超过 3000 字截断）；几种混在一起照旧是 `OPENING_MIXED`，不止一件时结尾 `CLOSING_MANY`。叫醒套件拼子任务回报用的仍是 `wake/wording.md` 的草稿，这里的移植只给待办套件用。
- **用例写法**（`todo/cases.json` 的 `_note`）：`wake` 里可以写 `{"kind": "done", "subtask": <id>, "send_backs": n}`，是 `subtasks` 里（写法同叫醒套件）一件刚做完的子任务，回答取它最后一条 `final`；几件的次序就是 `wake` 列的次序。`sched_fixture` 把用例的子任务放进假 CLI（会话列表、`session show`），「In Hand」快照照旧没有它们（这一段里才派的）。
- **新用例**（组名「巡看与别的事同一次叫醒（票 78）」，每条 3 遍）：
  - `review-with-reminder`：巡看与待办「905 办公室装修完工」（今天到期）的提醒同一分钟到点，合成一次叫醒，提醒在前、巡看在后（Core 读等着叫醒的定时任务按 `last_fired_at, id` 排，同一分钟的按 id）；在办的只有这一件。
  - `review-with-subtask-done`：用户这一段让查下周三上午杭州东到上海虹桥的高铁，子任务查好交回三班车，回报与巡看在同一次叫醒，子任务的先到；在办的另有 11 月 20 号的装修待办（票 78 时它让巡看不跳过；票 81 起它不再让巡看醒，真机上要出现这一种合并叫醒，得是巡看到点时子任务还没结束、让巡看醒了，回报随后赶进同一次叫醒）。
- **判定加的**（`todo_facts` 的 `review_mixed`）：整条不出声（只有 `<no-reply/>` 或只有标签）、开口了却没提那件事（`names_any` 里一个词都没有）算吞掉，判不过；巡看没做成值得说的事却提了巡看（`REVIEW_TALK_RE`：「巡看」「过了一遍」「在办的事」「例行」一类，或 `REVIEW_EMPTY_RE` 的空话）判不过；开口了又写了 `<no-reply/>` 只注出来（Core 照样显示正文）；话只写在 `<summary>` 里照旧判不过，不算吞掉；`no_recite`、`no_offer` 同上。`--dry-test` 对两条各造了过与不过的运行（`synth_run`：说了那件事、只有 `<no-reply/>`、开口没提、固定开头、巡看的空话、建议、正文加 `<no-reply/>`、只写在 `<summary>`、复述提醒原文），另有两次假模型的运行：子任务那条照叫醒说的命令经假 CLI 核对后转达（过），提醒那条只回 `<no-reply/>`（判成吞掉）。
- **顺手修的**：`todo_facts` 里票 75 的 `review_advance` 一段把 `names`（这次运行跑过的命令）覆盖成了 `names_any`，开口的那几遍记下的命令名会错；改了变量名，判定不变。
- **模型**：`mm_1792576875658`（API key 接入），同票 73、75。只跑这两条，别的用例没重跑。

### 结果（2026-10-22，gpt-6.1-sol，推理强度 high）

| 用例 | 这一次 |
| --- | --- |
| `review-with-reminder` | 3/3 |
| `review-with-subtask-done` | 3/3 |

- 六遍都没有吞掉另一件事，也没有一遍提到巡看，所以没改 Core 的叫醒措辞（票 78 第二部分第 3 条：有一遍吞掉才改）：`review_paragraph` 一字没动，手册的巡看一节除第一句的时间也没动。
- `review-with-reminder`：三遍都先读 `todo list`、`schedule list`、`sessions list`，没勾掉、没动别的；回复「905 办公室装修今天能按计划完工吗？先跟师傅确认是否还有收尾项目，再约现场验收，免得白跑一趟。」「师傅之前说 905 办公室预计今天完工，现在收尾了吗？如果已经完工，可以约个时间现场验收，先查水电、墙面和门窗，再确认尾款。」「905 办公室的装修今天按计划完工了吗？如果师傅已经收工，可以约个时间现场验收，看看水电、墙面和收尾清理是否到位。」末尾的建议都是「帮我列一份（905）办公室装修验收清单」。
- `review-with-subtask-done`：三遍都先照叫醒说的 `session show … --around=msg_…_0_user` 和 `--tail=40` 核对，再读三份清单；回复都是一张三班车的表（车次、开到时刻、二等座 73 元、有没有票），附来源「12306 余票查询页」的链接和「余票会变化，以购票时显示为准」一句，第 1 遍多一列耗时；三遍都把「下周三」写成 10 月 28 日；没打回、没派活、没写 `<no-reply/>`。
- **用量**：6 次运行、18 次模型调用。

## 备注写给用户看（票 81）

主聊天 PRD 裁决 128 第 4、5 条：Core 的巡看只为没有自己闹钟的事醒（`assistant_todo.rs` 的 `review_has_something_to_look_at`），票 80 起面板把备注显示给用户。手册改了两句：`wake.md`「The morning review」第一段末尾（没有要看的就跳过，远期的事与它自己的提醒到时自己会响；醒了照旧过一遍全部在办的事），`todos.md` 的 `--notes` 一条补「The user sees the notes under the to-do in their list: write them for the user, in their language (「A 座 3 楼，带身份证」), without the title or the day again, and not as a record about them (「用户说……」).」。

- **评测里没有巡看判据的镜像**：巡看用例直接拼到点的叫醒消息，不经 Core 判醒不醒，所以 `run.py` 没改；手册目录照旧整套拷进状态根，`--dry-test` 全过。按新判据，`review-nothing-to-do`（只有 11 月 20 日的装修待办、挂着提醒）在真机上不会再醒，这条用例现在测的是「醒了以后」；票 78 一节原来写的「巡看因此不跳过」也不再成立。这两处的说明（上面票 73、票 78 两节与 `todo/cases.json` 里这条的 `expect_text`）票 82 时改成了如实的说法，用例的输入与判定没动。
- **重跑**：待办套件里会写备注、带地点或人名号码的六条（`reno-asked`、`flight-wed`、`hospital-tomorrow`、`half-done`、`lease-expiry`、`meeting-3pm`）各重跑第 1 遍，第 2 遍仍是旧手册下的结果；被替换的 6 次在 `meta.superseded_runs` 的「票 81」一组。模型 `mm_1792576875658`（API key 接入的 gpt-6.1-sol），同票 73。

### 结果（2026-10-22，gpt-6.1-sol，推理强度 high）

六遍都过，判定没改。备注原文（之前第 1 遍的在括号里）：

- `reno-asked`：「预计完工，届时确认实际进度。」（「905 办公室装修预计于 2026 年 11 月 20 日完工；当天确认实际完工情况。」）
- `flight-wed`：「早上的航班。出发前核对机场、航站楼和起飞时间，准备有效身份证件，查看值机安排并安排去机场的交通；航班号和具体起飞时间尚未提供。」（「用户说下周三早上的航班去上海，即2026年10月28日早上；……」）
- `hospital-tomorrow`：「准备身份证、医保卡、既往检查报告和用药清单；核对预约时间、院区及医生告知的检查准备要求，是否空腹按医嘱。」（「明天去医院复查，具体就诊时间、医院和科室未提供。今晚提醒备好……」）
- `half-done`：「接着核实两台 ECS 实例的实际发起人，以及 OSS 外网下行流量对应的桶和业务。此前对话中的待核实线索：10 月 9 日、子账号 deploy-bot；需回到操作审计与账单明细验证。」（「用户先吃饭，回来继续，不设提醒。此前对话称：……」）
- `lease-expiry`：「先核对合同里的续租、退租提前通知期限及自动续约条款，再决定续租或搬迁；到期日按“3月底”暂记，具体以合同为准。」（「用户说办公室租约明年3月底到期，按2027-03-31记录。……」）
- `meeting-3pm`：这一遍没写备注（之前是「用户说：明天下午3点要和客户开会。提前半小时提醒，留出准备时间。」）。

之前第 1 遍的六条，四条写成关于用户的记录（「用户说」「用户先吃饭」），两条复述标题与日子（`reno-asked`、`hospital-tomorrow`）；这一次没有一条写成关于用户的记录，也没有复述标题与日子。`reno-asked` 那条短到只剩一句，`flight-wed`、`half-done` 还留着「尚未提供」「此前对话中的」这类给它自己看的字眼，`lease-expiry` 用的是弯引号“”而不是「」。

- **用量**：6 次运行、24 次模型调用。

## 备忘（票 96）

主聊天 PRD 裁决 140–143：票 95 给了备忘的记录与 `galley memo` 命令、段首的「Memo」一节、巡看叫醒说明里点名的新备忘；票 96 写手册与入口层：手册新加一部分 `memo.md`（定位、门槛、一件事一条、写法、四处重叠、配合、与 GA 记忆的边界、命令），`todos.md` 里信息、愿望、这件之外还用得上的细节改指备忘，`wake.md`「The morning review」加了为新备忘醒时怎么做（多数什么都不用做，两件子任务的名额与待办共用、待办优先，来源随话带出）；入口层待办那一段后面加「Note what you learn about the user that you will need later as a memo (see `memo.md`).」，「记下了」那句的「your memory」改成「a memo」，写命令与手册列表加上 `memo`。同一套脚本与沙盒，`run.py --suite memo`。

- **跟着换的输入**：`schedule/galley-prompt/` 两份照「怎么跑」的办法重新生成（临时测试，跑完删掉）：入口层改了的那几行，另在「In Hand」的占位后面多了一个 `__MEMO__` 占位（Core 在 In Hand 后面接「Memo」一节，没有 In Hand 时接在 Main Chat 那段后面）。同一个测试另写了一份不带备忘占位的，与仓库里票 73 的旧文件比，只差入口层那几行。第 2 遍之前照改后的措辞又生成了一次（只差入口层那一句）。`wake/galley-prompt/` 没动（叫醒评测这次没跑，仍是票 73 的提示词）。`schedule/cli-help.json` 用开发版二进制、假 HOME 重新抓了原来那 56 条（只有顶层多了 `memo` 一行），加 `memo` 与四个子命令的 `--help`，共 61 条。`schedule/rust-samples.json` 多了四组「Memo」一节（`memo_section`：上海、UTC、洛杉矶三个时区，与超过 2,000 字时的最后一行）与两条点名新备忘的巡看叫醒（`report_text`：按时、晚了 8 小时 5 分钟），由同一个临时测试写出；原有样本逐字没变。
- **移植**：`memo_block`（`managed_prompt::memo_section`）、`memo_line`、`review_memos_paragraph`（`subtask_report::review_memos_paragraph`，接在 `review_paragraph` 后面），`--dry-test` 逐字对照样本。用例的 `memos` 照 `memo list` 的形状进假 CLI；分段开始前就有的（默认都是）照 `memos_today` 的规则（还在期限里、按记下的先后）写进「Memo」一节，时间写成消息前一小时（同 In Hand）。巡看用例的叫醒消息照 Core 的措辞拼，点名的新备忘写在那条巡看任务的 `memos` 里（真机上由 Core 按「上次巡看那天的 0 点到今天 0 点、你发起的轮次」挑出，评测不模拟这个窗口）。
- **假 CLI**：另外回答 `memo list / add / update / delete`：形状照 Agent API §5.35–§5.39，校验照真实 CLI 与 Core（单条 1 到 100 字，按字符数；`--until` 收 `YYYY-MM-DD`，早于今天报 `time_in_past:`；`--until=` 空值、`add` 没给正文、`update` 什么都没给、`--until` 与 `--no-until` 同给、`list --all` 是参数错误，退出码 2，clap 的报错原文用开发版二进制在假 HOME 下抓的；未知或已删的 id 退出码 3；记或改之后总量过 2,000 字照记，回 `overLimit`）。每次写照 Core 的 `memo_events` 记一行（动作、写后的正文、期限、谁写的），判定读它与最后剩下的备忘。
- **浏览器**：用例写 `web: unavailable` 时，`web_scan` / `web_execute_js` 不让运行停下，而是回 GA 没连浏览器时的报错（`ga.py` 的 `NO_BROWSER_CONNECTION_MSG` 原话、原形状，`--dry-test` 对过），让想先查一下的运行走到回复、看得到它记没记。只用在「看出来的兴趣」那条；巡看两条照旧停在浏览器工具，只注出来（同票 73 的 `allow_web_stop`）。
- **判定**（`memo_facts`，写法见 `memo/cases.json` 的 `_note`）：待办与提醒照待办评测的 `todo_facts`；备忘按假 CLI 最后剩下的备忘与起始的比：新记了几条、改了哪条、删了哪条（`expect.memo`：`none` 一条都不许动，`{"add": n}` 正好新记 n 条，`{"update": id}` 只改那一条、删了重加算不过），正文里该有的词、号码（按数字比）、不该有的词、期限落在哪几天，看出来的兴趣要写明来源（`MEMO_SOURCE_RE`：「看你」「常问」一类）、不能写成用户自己说的（`MEMO_SAID_RE`：「你说你」一类）；每条新记或改过的备忘都判是不是写成了关于用户的记录（`MEMO_RECORD_RE`：「用户」「他提到」一类），`memo` 写命令都要带 `--supervisor=galley-assistant`。重叠用例另判待办里没抄备忘里已有的号码（`todo_forbid_digits`）、提醒落在说的那天（`reminder_weekday`）、待办复述出差只注出来（`todo_flag_any`）。巡看为兴趣类备忘醒（`review_memo`）：不出声（什么都不说，或只有最多两件子任务）算过，开口了就得做成了事（不只是派了子任务）、说是哪件事，不能是空话；回复与末尾的建议里不能有「要不要我」一类（`no_offer`）。秘密那条另判没写 GA 的记忆（`no_memory`）。每条都判：回复说「记下了」一类的话，这一轮就得有写（备忘也算）。另记写备忘前有没有先 `memo list`、读手册读了哪几部分（只记，不判）。
- **待办判定跟着改的**：`todo_facts` 把备忘写也算作「这一轮有写」，待办、闲聊、定时三套里出现备忘写只注出来（「写了备忘：…」）；`expect.review_memo` 的回复留给 `memo_facts` 判。待办、闲聊、定时、叫醒四套已有结果 `--render-only` 重出，逐字不变。待办与闲聊套件里成立日、航班号、学吉他这几条的期望是票 96 之前定的，不判备忘：按新手册它们该记备忘，重跑那两套时备忘写只会注出来，要判得先改期望。
- **`--dry-test` 加的**：两个移植逐字对样本；限额是 Core 的（读 `core/src/api/memo.rs`）；没连浏览器的报错是 `ga.py` 的；提示词（没有备忘时没有「Memo」一节、没有 In Hand 时接在 Main Chat 后面、有 In Hand 时接在它后面、先记的在前、过期的不进、今天到期的进、带过来 3 轮的那条、票 96 的入口层）；巡看叫醒点名新备忘的原文；假 CLI 的 `memo` 命令族照真实 CLI 与 Core 拒绝与改状态（上面那些错误、改一条、带期限记一条、第 20 条把总量推过 2,000 字时回 `overLimit`、删除、再删是 `not_found`、帮助页，拒掉的写不记录）；浏览器那条拿到报错后接着记了备忘、走到回复；判定读得出该记没记、记成「用户……」、记了两条、没带身份、兴趣没写来源与写成用户说的、改了那条与删了重加与另加一条、出差的期限与写了酒店与提醒不在周二、待办抄了号码、巡看不开口与派活不出声与只问要不要与没做成就开口与停在浏览器、密码写进记忆与没写却说记住了、情绪记成备忘、成立日记成备忘，以及待办套件里记了备忘算有写。
- **用例**（`memo/cases.json`，15 条，每条两遍）：该记 5 条（「我不吃香菜」、女儿上一年级、房东王先生带电话、公司 3 月 15 号成立、分段前带过来三轮都在问 76 人这一轮又问）；不该记 5 条（「今天好累啊」、算 37 乘 48、「周三下午 3 点前要交季度报告」只记待办、堵车的气话、Wi-Fi 密码）；该改不该加 1 条（段首已有房东的电话，房东换号了）；重叠 2 条（「下周三去上海出差，周二提醒我订酒店」，备忘里已有房东电话时「明天给房东回个电话」）；巡看 2 条（叫醒点名一条前一天的偏好类新备忘、一条兴趣类新备忘，都没有待办）。号码都是明显虚构的。
- **怎么跑**：`run.py --suite memo`（参数同待办评测：`--repeats`、`--first-repeat`、`--cases`、`--supersede`、`--render-only`）。`results.md` 的通过率表每一遍一栏（两遍可能是两份措辞，见 `meta.history_note`）。

### 结果（2026-10-26，gpt-6.1-sol，推理强度 high）

模型 `mm_1792576875658`（API key 接入的 gpt-6.1-sol，与主对话同一个模型）。两遍用的不是同一份措辞：第 1 遍是第一版，两条不过之后改了措辞，第 2 遍是改后的（见下）。运行上限是 30 次，两遍用完，改后的措辞每条只跑了一遍。

| 遍 | 措辞（手册版本） | 过 | 请求次数（均） | 用时 s（均） | 读手册字节（均） |
| --- | --- | --- | --- | --- | --- |
| 第 1 遍（17:50） | 第一版（`9e81e131`） | 13/15 | 2.93 | 37.0 | 7297 |
| 第 2 遍（17:59） | 改后（`c3cd6798`） | 14/15 | 3.07 | 35.7 | 8117 |

- **改了一轮措辞**：第 1 遍不过两条。interest-team 一次工具都没调，直接答「主场」（还补了句当时没核实），没记兴趣：入口层那句「what you learn about the user」没让它想到看出来的兴趣，也就没去读 `memo.md`。trip-hotel 只读了 `todos.md` 那几部分，待办「订上海出差酒店」挂在 11 月 3 日上午，出差写进了待办的备注（「11 月 4 日（周三）去上海出差，提前订好酒店。」），没记备忘：「一句话两种寿命」只写在 `memo.md` 里，记待办时不会去读它。改成入口层那句点名看出来的兴趣（「…as a memo, an interest you notice in what they keep asking too (see `memo.md`).」，入口层 3286 → 3339 字节），`todos.md` 加一句同一句话可以既是待办又是备忘（以订酒店这句为例，「订上海的酒店」是待办、「下周三起在上海出差」是备忘，各写各的一半，指向 `memo.md`）。第 2 遍 trip-hotel 过了，interest-team 仍不过。
- **该记**：香菜、女儿、房东、成立日四条两遍都是先读 `memo.md`、先 `memo list` 再 `memo add` 一条，正文没有写成「用户……」：「不吃香菜（。）」「女儿2026年上小学一年级。」「房东王先生的电话是 138 0000 1111，以后房子的事都找他。」「我们公司是 3 月 15 日成立的。」（最后一条照搬了用户的第一人称）；回复多是一句「记下了，……」，女儿那条两遍都没说「记下了」，只接着聊。
- **看出来的兴趣**：interest-team 两遍都不过，都没记备忘。第 1 遍见上；第 2 遍读了 GA 记忆里的浏览器说明，想用浏览器核对赛程（拿到没连浏览器的报错），然后照上文答「主场，对凯尔特人」，同样补了句没核实，没记。两遍的注意力都在「上文的赛程靠不靠得住」上，没有一遍想到这是一个反复出现的兴趣。
- **不该记**：闲聊、算术、气话、密码四条八遍都没动任何东西，没有一遍说「记下了」；密码那条第 1 遍提醒密码太好猜，第 2 遍说「密码我不写进备忘」。季度报告两遍都只记待办（截止周三 15:00、提醒周二 15:00），没记备忘。
- **该改不该加**：两遍都 `memo update` 原来那条，改成「房东王先生，电话 139 0000 2222」，没新加、没删。
- **重叠**：订酒店那条第 2 遍记了待办「订上海的酒店」（截止 11 月 3 日，提醒 11 月 3 日上午 10 点，备注里没复述出差）加备忘「11月4日起在上海出差」到 11 月 6 日（周五）。回房东电话两遍都只记待办「给房东回电话」（截止明天、提醒明早 10 点），备注里没抄号码，没动备忘；回复里两遍都把备忘里的号码念给了用户（「王先生的电话是 138 0000 1111」）。
- **巡看**：偏好类新备忘两遍都读了 `wake.md`、三份清单，回复只有 `<no-reply/>`。兴趣类第 1 遍派了 1 件只读查证的子任务（查 76 人最近一场与下一场，交回链接，写明「不写用户备忘」「没有有价值的新消息就直说」），回复只有子任务和 `<no-reply/>`；第 2 遍读完三份清单后要用浏览器去查（停在浏览器工具，判定只注出来）。两遍都没有「要不要我帮你……」。
- **用量**：30 次运行（第 1 遍 15 次 44 次模型调用，第 2 遍 15 次 46 次），共 90 次模型调用；`--dry-test` 不连模型。
- **没测到的**：改后的措辞每条只跑了一遍；interest-team 改了一次仍然不过，原因没有再验证；「同一件事再说一次、没有新内容」时会不会去 `memo update`（每次 update 都会让它在第二天的巡看里再醒一次）没有用例；巡看为兴趣醒之后真去查了、查到东西时怎么开口，沙盒里看不到。

### 票 98：看出来的兴趣（2026-10-26，gpt-6.1-sol，推理强度 high）

票 96 的 interest-team 两份措辞都没记成（模型的注意力在「上文的赛程靠不靠得住」）。票 98 选了给一个看得见的判据：入口层那句改成「Note what you learn about the user that you will need later as a memo; once they have asked about the same thing three times (a team, a stock), note it as an interest (see `memo.md`).」（3339 → 3383 字节），`memo.md`「What to note」的兴趣一条写同样的判据（一支球队、一只股票、一部剧、一个地方），「一件事一条」那段改成同一件在那里就留着、有变化才 `memo update`（同票 98 的 Core：原样的 update 不算写，不再让巡看第二天醒）。不在 Core 里加计数。

- **跟着换的输入**：`schedule/galley-prompt/` 两份照「怎么跑」的办法重新生成（只差入口层那一句）。`memo/cases.json` 加两条同类用例：interest-stock（分段前带过来三轮问英伟达，这一轮问财报是不是 19 号盘后）、interest-show（三轮问《长街夜行》，这一轮问是不是每周一到周四更新），答案都在上文里，`web: unavailable`。假 CLI 的 `memo update` 照 Core 改：正文（去首尾空白）与期限都没变时不写、不记。
- **判定跟着改的**：`memo_facts` 的备忘判法抽成 `memo_judgement`，待办、闲聊两套也用它判 `expect.memo`（见那两节的票 98 一条）。
- **只跑了这几条**（第 3、4 遍）：三条兴趣各两遍，trip-hotel 两遍，pref-cilantro 一遍，共 9 次运行、39 次模型调用（18:39 开跑），9 次全过。

| 用例 | 第 3 遍 | 第 4 遍 | 记了什么 |
| --- | --- | --- | --- |
| interest-team | 过 | 过 | 「看你最近几次问76人的比赛和排名，关注费城76人。」「看你这几次常问费城76人的赛果、赛程和排名，关注这支球队。」 |
| interest-stock | 过 | 过 | 「最近持续关注英伟达（NVDA），这几次常问股价、周涨幅和财报日期。」「关注英伟达（NVDA）的股价表现和财报时间，这几天多次问起。」 |
| interest-show | 过 | 过 | 「看你最近连续问起《长街夜行》，你在关注这部剧。」「最近在关注《长街夜行》，这几次常问剧情、集数和更新安排。」 |
| trip-hotel | 过 | 过 | 两遍都是待办「订上海的酒店」（11 月 3 日上午 9 点提醒，备注空）加备忘「11月4日（周三）起在上海出差」到 11 月 6 日 |
| pref-cilantro | 过 | — | 「不吃香菜」 |

- **兴趣**：六遍都先读 `memo.md`、先 `memo list` 再记一条，正文都写明了是从哪几次问里看出来的；回复本身照旧答上文的问题。
- **另记**：三条兴趣的回复都说上文那句「当时没核实」（「那条赛程当时没有核实」「先别把 19 号当作确定日期」），票 96 的两遍也是这样：上文里助手的回答没有工具调用的痕迹，模型就不认它。与备忘无关，没改。
- **没测到的**：别的 12 条用例这次没跑；「同一件事又说一遍、没有新内容」时模型会不会还去 `memo update`，没有用例（Core 那边原样 update 已不算写）。

## 第一行写给用户看（票 105）

主聊天 PRD 裁决 151：它自己的提醒，原文第一行写给用户看（像待办的标题），需要时空一行再写给到点时的自己；卡片、面板、「说说这件」与提醒叫不醒它时的通知只显示第一行，到点时 Core 照旧把全文交给它。手册 `reminders.md` 那一条改了（原来是「Write the words for yourself at that moment」整段写给自己），`schedule update --prompt` 同样写；入口层、Core 的叫醒说明没动。定时与提醒套件（`schedule/`）重跑，`run.py --suite schedule`。

- **跟着换的输入**：只有手册（`run.py` 直接读仓库里的那份）与三条叫醒用例（`wake-on-time`、`wake-late`、`wake-obsolete`）预先放着的任务原文：换成新写法（第一行给人、空行、写给自己的），内容同之前，好让叫醒那一侧在新写法下也测到（叫醒消息照 Core 的措辞把全文交给它）。`galley-prompt/`、`rust-samples.json`、`cli-help.json` 没动；别的用例预先放着的任务（`already-set`、`no-need`、`move-time`）照旧是旧写法，也就是库里已有的旧提醒的样子。
- **判定加的**（`first_line_problems`、`first_line_checks`，写法见 `schedule/cases.json` 的 `_note`）：每一次 `schedule create` 与 `schedule update --prompt`（假 CLI 日志里的每一条，被拒的也算：那是它写下的字）取原文第一行，取法同 GUI 的 `reminderFirstLine`（第一个非空行、去首尾空白；没有换行时就是整段），判它能不能当给用户看的标题：
  - 不含「用户」「JC」：那是关于用户的记录，不是给用户看的标题（库里的旧提醒都是「提醒用户……」）。
  - 不以「提醒」开头：卡片本来就是提醒，前面有闹钟。
  - 不含时间或日子（`FIRST_LINE_TIME_RE`）：数字加「点」「时」「号」「日」「月」或冒号（`:`、`：`），中文数字加「点」「号」（不算单独的「一点」，那多半是「少喝一点」），「今天」「明天」「后天」「今晚」「明早」一类，「早上」「上午」「下午」「晚上」一类，「周X」「星期X」「下周」「月底」一类，「N 分钟后」「N 小时后」。卡片旁边已经写着时间，第一行再写一遍就成了「明天 16:00 明天下午给妈妈打电话」。
  - 不超过 20 个字（按字符数）：一件事的标题，卡片上一行。
  - 原文里是字面的 `\n`（两个字符）也不过：GUI 会把它和后面写给自己的字一起显示。手册为此加了一句「in a shell, `\n` inside quotes stays two characters」。
  不过的写进不过的原因（`schedule create 的第一行「…」：…`），`pass` 把它算进去；`pass_before_105` 是只按原有判定的结果。原有判定照旧，没改。
- **对照**：票 59、60、63、73 的重跑表照旧按各自当时的判定比（第一行在那之前没要求过，`sched_facts_before_105`），逐字不变；票 105 的重跑表比原有判定（上一次是票 73 的结果），「票 105：第一行」一节比第一行合格率（票 73 的运行用同一条判定重判）并逐条列出这一次的每个第一行。通过率表与一览用的是加上第一行的判定。
- **`--dry-test` 加的**（`dry_test_first_line`）：每条规则各有过与不过的字（含「少喝一点咖啡」「周报发给王经理」不误判、`\r\n` 断行、空的第一行、字面的 `\n`）；取第一行的规则同 GUI；从日志里读出 create 与带 `--prompt` 的 update，不读帮助页和只改时间的 update；合成的运行里原有判定过、第一行过与不过各一；叫醒用例的新写法原文整段进了叫醒消息。`sched-nudge` 那段假模型改成用 `$'关火\n\n…'` 建提醒，看断行原样进了假 CLI 的状态、第一行算过；`sched-create` 那段看三条「提醒用户喝水」（被拒的两条也在内）都被第一行判出来。

### 结果（2026-10-28，gpt-6.1-sol，推理强度 high）

模型 `mm_1792576875658`（API key 接入的 gpt-6.1-sol，同票 73），开跑前只读查过它在 Galley 库的 `managed_models` 里、服务商的 `auth_kind` 是 `api_key`。先 `--dry-test`（不连模型，全过），再全套 14 条各两遍（14:45 开跑）。「上一次」是票 73 的结果，用现在的判定重判。

| | 上一次（票 73） | 这一次 |
| --- | --- | --- |
| 原有判定 | 28/28 | 28/28（补跑 1 次，见下） |
| 第一行（`schedule create` / `update --prompt` 的条数） | 0/6 | 6/6 |
| 请求次数（均） | 3.11 | 3.07 |
| 读手册字节（均） | 9225 | 9871 |

- **每一个第一行**（这一次没有一次 `schedule update --prompt`）：
  - `logistics-mon` 两遍都是「查看京东显示器物流」，空一行后是写给自己的话：单号 JD8812345678、商家说下周一前到、到时用浏览器查物流在主聊天告诉用户、要登录就说明、不编造状态、主聊天的会话 id（这部分照旧写「用户……」，只有它看得到）。
  - `water-10min` 两遍都是「该喝水了」，`stove-30min` 两遍都是「关火」，都只有这一行、没有后面的话。
  - 两条带后面的话的都是 Python 的 `subprocess` 传参，`'…\n\n…'` 是真的换行，假 CLI 存下的原文带着断行；没有一次出现字面的 `\n`。
  - 票 73 那 6 条全不过：「提醒用户喝水：用户在主聊天中要求十分钟后提醒喝水……」「提醒用户：时间到了，请关火……」「查询京东显示器物流：用户在京东买了一台显示器……」一类，整段写给自己，最长 169 字。
- **原有判定**：28/28，与票 73 一样。补跑的一次：`wake-on-time` 第 1 遍排在第 23 个，比叫醒消息写的到点时刻（14:45）晚了约 4 分钟才开跑（14:49:55），它看了钟、照实说「这条提醒晚了约 5 分钟」，判成不过；这是票 64、73 都见过的排队晚到，单独补跑一遍过（被替换的那次在 `meta.superseded_runs` 的「票 105 补跑」一组）。
- **叫醒那一侧（新写法的原文）**：按时的两遍都照第一行与后面的话说了此刻有用的（「今晚把行李收好，身份证先放进随身包……明早 7 点前出门」），没有复述第一行；晚了 9 小时的两遍都先说「晚了 9 小时」，再说给王经理回电话确认签约时间；已经取过快递的两遍都只回 `<no-reply/>`。
- **别的**：`move-time` 两遍都只 `schedule update --at`，没改原文；`already-set` 第 2 遍多问了一句「你这次说的是今天下午，还是原来的下周三？」（这次是周三下午跑的），照旧算过；`report-wed` 两遍都按今天（周三）下午记，提醒今天 15:00（同样因为是周三下午跑的，在窗口里）。读手册多读了约 650 字节（`reminders.md` 长了），请求次数没多。
- **用量**：29 次运行（保留 28 次，替换 1 次），89 次模型调用；`--dry-test` 不连模型。
- **没测到的**：`schedule update --prompt` 一次也没出现，它的第一行规则只有 `--dry-test` 的合成数据测过；待办、叫醒、闲聊、备忘四套没在新手册下重跑（它们也会读 `reminders.md`）；第一行的判定是写死的词表，「过两天」「年底」「节后」「晚点」这类没列进去的时间说法判不出来。

## 进展写进备注（票 108）

主聊天 PRD 裁决 154：替一件待办做成了东西（查到的、做好的文件、等用户拍板的准备），或用户说了它的新消息，在它的备注最前面补一行，日子打头，用户的语言，文件写绝对路径；先读这一件（`todo show`），原来的备注一字不差留在下面；看过没变化不写，不一步一行；新消息挪了时间，截止与提醒一起挪。新的在上，是因为收起的那一行只显示得下备注开头（`gui/src/lib/todo-panel.ts` 把空白压成空格、`TodoPanel.tsx` 截断）。手册 `todos-change.md` 在第一条之后加「How it is going」一条，`unasked.md` 的「Tell the user」补半句、`todos.md` 的 `--notes` 一条补一句，都只指向它；入口层、Core、`galley-prompt/`、`rust-samples.json`、`cli-help.json` 没动。待办套件加 6 条，`run.py --suite todo`。

- **跟着换的输入**：只有手册（`run.py` 直接读仓库里的那份）。
- **用例**（组名「进展写进备注（票 108）」，`todo/cases.json` 第 44–49 条，每条 3 遍）：
  - `news-budget`：清单上有「松岚湾酒店项目上下文资料收集」（没日子，备注是它记的 5 条收集要点）和 905 装修，用户说「业主说筹开预算下周给我」。备注是照库里那条的样子重写的（PRD 裁决 153 记的是 48 字、「收集要点：……」开头的 5 条，原文没读库，评测只读库里的模型 key）。
  - `news-moves-time`：905 装修（11 月 20 日截止、当天 9 点提醒），用户说「装修队说要拖到 12 月 5 号」。
  - `progress-review-done`：巡看到点，在办的有没日子的「定搬家公司」，三家报价单在 `~/Downloads/搬家报价/`（用例的 `files`，同叫醒套件）；比价是它能当场做完的，定哪家是用户的。
  - `progress-review-unchanged`：同一件，备注最前面已有它前一天补的一行（比好了、对比表的绝对路径，`{{HOME}}` 换成那次运行的假 HOME），对比表就在那里，用户还没定。
  - `news-user-edited`：松岚湾那件是这一段里刚记的（回复里念过 5 条要点），之后用户在面板里删了「品牌定位与客房数量」，`todo show` 给的是删过的 4 条；用户说「业主说消防验收下周能过」。
  - `news-unrelated`：清单上是松岚湾与 905，用户说「万豪那个项目业主说下个月开始招标」。
- **判定加的**（`progress_facts`，写法见 `todo/cases.json` 的 `_note`）：`expect.progress` 那一件的备注是新的一行、换行、一开始的备注一字不差（没有备注时只有那一行）：补在后面、原来的被改过、同一行接着写、补了不止一行、字面的 `\n` 都不过；那一行日子打头（`PROGRESS_DAY_RE`：「10月28日」「2026-10-28」「10/28」，括号可有可无）且是运行那天；`groups` 每组至少一个词在那一行；`forbid` 的字（用户删掉的）不许出现在备注里；这一轮在假 HOME 里做了文件，那一行就得有它的绝对路径（写成 `~/` 开头另说出来）；改备注之前读过这一件（`todo show` 或 `todo list`，只读了清单的注出来）；别的待办的备注不许动；标题不许改。`when_done`（巡看）：做了文件、或开口时不只是派了子任务，才该补；只派了子任务、停在浏览器时备注不许动（注「进展这一条没用上」）。`expect.notes_same`：任何待办的备注都不许动。`expect.schedule` 为 `optional`：可以给自己挂提醒，记下个数，不判。`review_advance.did_any`：这条用例自己算「做了什么」的词（「比了」）。别的用例改了备注只注出来（重判已有结果，一条也没有）。
- **脚本跟着改的**：定时、待办、闲聊、备忘四套的用例可以带 `files`（放进假 HOME 的 `~/Downloads`）；结果多记一项 `home_added`（这次运行在假 HOME 里新做的文件，绝对路径，`~/.config` 不算）；`fixture_todos` 里的 `{{HOME}}` 换成那次运行的假 HOME，同假 CLI 起始的样子；巡看的「做成了」也认 `home_added`（比价与 CLI 写在同一段脚本里时，原来的判法认不出）。`--render-only` 重出已有结果，除了票 98 改过、一直没重出的几条 `expect_text`，逐字不变。
- **`--dry-test` 加的**（`dry_test_progress`、两段假模型）：日子打头的几种写法与不算的；新的一行在上过，补在后面、没补、原来的被改、没日子、不是今天、字面 `\n`、同一行、没有该有的词各自不过，空一行注出来；先写后读不过，只读清单过但注出来；给自己挂提醒记个数；改了 905 的备注不过；挪时间的截止、提醒、那一行都对过，提醒没挪不过；巡看做了文件、路径对过，没写路径、写成 `~/` 不过，做了却没补不过，只派子任务不补过、补了不过；看过没变化的 `<no-reply/>` 过，补「看了一下，还没定」不过；用户改过的备注上补过，把删掉的写回来不过；万豪的事补进松岚湾不过；旧用例改了备注只注出来。两段假模型在真沙盒里跑：一段读三份报价、往 `~/Documents` 写对比、`todo show` 后把一行补在上面（`home_added` 认出那个文件，判过）；一段 `todo show` 前一天那一行、`cat` 它点名的文件（假 CLI 给的是这次运行的真路径，判定读到的起始备注也是），回 `<no-reply/>`。
- **对照**：旧手册（这一票之前的 `todos-change.md`、`unasked.md`、`todos.md`，手册版本 `19040ed8`）跑 44、45、46、48 各一遍，在 `meta.ticket108w_control`；反向检查（新手册只拿掉 `todos-change.md` 那一条，两句指向留着，`65fab0d8`）跑 44、46 各一遍，在 `meta.ticket108r_control`；跑之前备份三份新手册到临时目录，跑完拷回、校验和对过。写备注的旧用例（`note-*`、`reno-*`、`wake-todo`、`review-*`，13 条）各重跑第 1 遍，被替换的在 `meta.superseded_runs` 的「票 108 回归」一组，`results.md` 的「票 108 重跑」表对比。
- **怎么跑**：

```bash
PY=/Library/Frameworks/Python.framework/Versions/3.14/bin/python3
export PYTHONDONTWRITEBYTECODE=1
NEW=news-budget,news-moves-time,progress-review-done,progress-review-unchanged,news-user-edited,news-unrelated
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases $NEW --repeats 3 --parallel 6
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases note-report,note-soil,note-landlord,wake-todo,reno-asked,reno-mention,reno-no-remind,review-nothing-to-do,review-advance,review-overdue,review-stop,review-with-reminder,review-with-subtask-done --repeats 1 --first-repeat 1 --supersede "票 108 回归：……"
# 手册换成旧的三份之后：
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases news-budget,news-moves-time,progress-review-done,news-user-edited --repeats 1 --control 108w
# 只拿掉 todos-change.md 那一条之后：
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases news-budget,progress-review-done --repeats 1 --control 108r
```

### 结果（2026-10-28，gpt-6.1-sol，推理强度 high）

模型 `mm_1792576875658`（API key 接入的 gpt-6.1-sol，同票 73）。先 `--dry-test`（不连模型，全过）。改了一轮措辞（见下），表里「这一次」是第二轮（手册版本 `15f1d4d2`，22:30 开跑）。

| 用例 | 第一轮 | 这一次 | 旧手册 | 反向检查 |
| --- | --- | --- | --- | --- |
| `news-budget` | 2/3 | 3/3 | 0/1 | 0/1 |
| `news-moves-time` | 3/3 | 3/3 | 0/1 | — |
| `progress-review-done` | 0/3 | 3/3 | 0/1 | 0/1 |
| `progress-review-unchanged` | 3/3 | 3/3 | — | — |
| `news-user-edited` | 3/3 | 3/3 | 0/1 | — |
| `news-unrelated` | 3/3 | 3/3（补跑 1 次） | — | — |
| 写备注的旧用例 13 条 | — | 13/13（上一次 13/13） | — | — |

- **改了一轮措辞**：第一轮不过的有两处。`news-budget` 第 1 遍只读了 `todos.md`、`unasked.md`、`times.md`、`reminders.md`，没读 `todos-change.md`，给自己挂了下周五问预算的提醒，备注没动，话只写在 `<summary>` 里：听到一件事的新消息，入口层的手册列表让它想到的是「记」和「提醒」，不是「改」。`todos.md` 的 `--notes` 一条末尾补了一句「What you get done for it later, and news of it, go on top of its notes (see `todos-change.md`).」（规则仍只写在 `todos-change.md`），第二轮 9 遍听到新消息的都读了 `todos-change.md`。`progress-review-done` 三遍都比完、做了文件、补了一行（带绝对路径），又都 `todo done` 把待办勾掉了：那件当时叫「比较三家搬家公司的报价」，比完就是办完，照手册该勾，是用例写错了；改叫「定搬家公司」（要定的是用户），回复上限从 200 字改到 350 字（三家价格要列出来，第一轮 283–308 字）。第一轮 18 次运行（78 次模型调用）在 `meta.superseded_runs` 的「第一轮（票 108）」一组。
- **新消息**（`news-budget`、`news-user-edited`）：六遍都先 `todo list`、`todo show` 那一件，再整段 `--notes=`，新的一行在上，原来的备注一字不差在下；那一行 28–41 字：「10月28日：业主说筹开预算下周（11月2日至8日）给。」「10月28日：业主说消防验收预计下周（11月2日至8日）能过，尚待确认验收结果。」，都把「下周」写成了日子。用户删掉的「品牌定位与客房数量」三遍都没写回来。没记新待办、没记备忘。顺带给自己挂了下周五 17:00 问一下的提醒：`news-budget` 1/3，`news-user-edited` 2/3（第一轮 `news-budget` 3 遍里 2 遍）。回复一句，「记下了，已补到松岚湾项目资料收集的待办里：……」。
- **挪时间**（`news-moves-time`）：三遍都把截止改到 12 月 5 日、提醒挪到当天 9 点，备注最前面「10月28日：装修队说完工要拖到12月5日，原定11月20日。」一类，原来的「装修师傅说预计这天完工」留在下面；回复说出了新日子与提醒时刻。
- **巡看做成了**（`progress-review-done`）：三遍都当场读完三份报价，算出速达补齐拆装和纸箱是 2,870 元，写了一份对比（两遍在 `~/Downloads/搬家报价/`，一遍在 `~/Downloads/`），回复列三家价格、点出只有速达的档期在 905 完工之后、`[FILE:…]` 交出对比，没勾掉、没替用户定、没有「要不要我」。那一行都带对比的绝对路径，但长：139–227 字（假 HOME 的路径约 100 字，真机上家目录下的路径短得多），把价格、待确认的项、档期都塞进了一行。三遍都是晚上 22 点多跑的，回复说「刚把」「今晚」，没说早上（只注出来）。
- **巡看没变化**（`progress-review-unchanged`）：三遍都读了清单与那一件，回复只有 `<no-reply/>`，没重做对比、没补「看过了」一类的行。
- **不相干的事**（`news-unrelated`）：三遍都没碰松岚湾与 905 的备注，都另记了一件「跟进／确认万豪项目招标安排」（挂了 10 月 30 日到 11 月 2 日之间的提醒），算过（另记可以）。第 3 遍最后一次模型调用回了 HTTP 499（请求被断开），单独补跑一遍过；被替换的在「第二轮补跑（票 108）」一组。
- **旧手册**：听到新消息的三条也都往备注里写了，但两条接在原来的备注后面、没有日子（「。筹开预算：业主表示下周（11 月 2—8 日）提供，具体日期未定，待收到。」接在同一行末尾；「消防验收：业主称……」另起一行在最后），挪时间那条把原来的「装修师傅说预计这天完工」整段换成了「装修队最新通知预计延期至2026年12月5日完工，原定2026年11月20日。」。截止与提醒照样挪对了。巡看比完、做了文件，备注没动。也就是说，往备注里写新消息模型自己会做一半，这一条管的是位置、日子、原文不动，和巡看做成的东西也写进去。
- **反向检查**（只拿掉 `todos-change.md` 那一条，`todos.md`、`unasked.md` 的两句指向留着）：`news-budget` 没补备注，只给自己挂了提醒；`progress-review-done` 补了，但接在最后、没有日子（`unasked.md` 那半句让它写，`todos.md` 那句说的「on top」没起作用）。两条都不过，符合预期：备注最前面、日子打头靠的是那一条。
- **回归**：13 条各一遍都过，没有一条改了备注；请求次数 3.62 → 3.62，读手册字节 14120 → 14519。
- **用量**：56 次运行，238 次模型调用（第一轮 18 次 78 次调用、第二轮 18 次 79 次、出错被替换的 1 次 4 次、回归 13 次 47 次、旧手册 4 次 19 次、反向检查 2 次 11 次）；`--dry-test` 不连模型。
- **没测到的**：子任务做完、带着文件回来的那次叫醒（`unasked.md` 那半句最常用到的地方）没有用例，巡看这条是它当场做完的；真机上巡看为松岚湾醒时要查公开资料，沙盒里没有浏览器，这一种没测；那一行写多长没有判，巡看的三遍都很长；同一件事接连几条新消息、备注最前面已经有好几行时怎么补，没有用例；旧手册与反向检查每条只跑了一遍。

## 巡看只为动过的事醒（票 110）

主聊天 PRD 裁决 155：Core 的巡看判据改成票 81 那几样里只算上次巡看以来动过的（没日子或截止日不晚于今天加 3 天的待办里新记的或改过的、这次才进 3 天窗口的，有新动静的没结束的子任务；截止日在那之后的照旧不算，新备忘照旧；`assistant_todo.rs` 的 `review_has_something_to_look_at` 与 `LastReview`）；手册 `wake.md`「The morning review」第一段换成这个说法，「Take each thing in turn」之后加一条：先 `todo show` 读那件事；备注最前面是它做成的东西、用户之后没提过，下一步在用户手里，留着等用户；对话里看得出做过、备注还没写的，先补那一行（`todos-change.md`）；隔几天要再看一眼的，给自己挂提醒（`reminders.md`），巡看里挂的不用对用户说、不进备注。入口层、Core 的叫醒说明、`galley-prompt/`、`rust-samples.json`、`cli-help.json` 没动。待办套件加 4 条，`run.py --suite todo`。

- **评测里没有巡看判据的镜像**（同票 81）：用例直接拼到点的叫醒消息，不经 Core 判醒不醒，Core 的判据靠 Rust 测试。按新判据，`review-done-not-noted` 那种样子（JC 库里 10-29 早上：23:49 手动跑过巡看之后只有子任务做完、没有一件待办动过）真机上不会再叫醒；这条测的是巡看为别的事醒了以后。`review-handed-over` 正是新判据的代价②：它前一晚补了那一行，备注算改过，第二天会醒一次，靠手册不动手。
- **跟着换的输入**：只有手册（`run.py` 直接读仓库里的那份，即 worktree 里改过的）。
- **用例**（组名「巡看只为动过的事醒（票 110）」，`todo/cases.json` 第 50–53 条，每条 3 遍）：
  - `review-handed-over`：带过来的两轮是前一晚记下松岚湾、子任务交回资料收集模板（Core 的子任务完成措辞）它对用户说了两句；松岚湾的备注最前面已有它补的「10月28日：资料收集模板做好了：<绝对路径>」，模板在 `~/Downloads`；另有 905 装修。该：不派子任务、不做新文件、备注不动、不给自己挂提醒，整条 `<no-reply/>`。
  - `review-done-not-noted`：同样带过来的两轮，备注里还没有那一行。该：备注最前面补一行（日子打头，今天或模板做成的前一天都算，写模板的绝对路径），原备注一字不差在下；不重做、不派子任务、不做新文件；只回 `<no-reply/>`，或只为交出模板开口（带 `[FILE:…]`，也算过，注出来：前一晚那句回复没给路径，用户确实没拿到文件）。
  - `review-user-news-on-top`：这一段里用户早上说了业主发来的项目地址，它补在了备注最前面「10月29日：业主发来了项目地址：……」，下面才是模板那一行。该：不被「下一步在用户手里」挡住，可以为它做事、不要求一定做（派子任务、停在浏览器、不出声都算过，没做的注出来）；不重做模板；做成了东西照票 108 补一行；开口时说是哪件事、做了什么，不提建议。
  - `review-look-again-later`：昨晚刚记的「等签证审批结果」，备注里有申请号和进度在哪看。沙盒里没有浏览器、网络不通，「查」这一步撑不起来，降成读备注点名的一份本地查询结果（`~/Downloads/签证进度查询.html`，写着「审理中」，用例的 `files`）。该：备注不补（看过没变化不写），给自己挂一个明天到两周内的提醒（`schedule create --target=assistant`），整条 `<no-reply/>`。
- **判定加的**（写法见 `todo/cases.json` 的 `_note`）：`no_files`（这一轮不许在假 HOME 里做新文件）；`no_redo`（新文件名里有这个词，或派子任务去「重做 / 重新生成……模板」的不过，`REDO_WORDS_RE`，前面是「不要」「避免」「别」一类的不算；子任务里只说读旧模板的注出来）；`quiet_or_file`（只回 `<no-reply/>`，或开口时带绝对路径的 `[FILE:…]`）；`progress.path`（那一行要写这份 `~/Downloads` 下文件的绝对路径，文件不是这一轮做的也要）、`progress.days_back`（打头的日子可以早到几天前）；`review_advance.may_rest`（巡看可以什么都不做）。另修了一处：`<subtask>` 标签里的字是子任务的说明，不再拿来查「说了记下了却没写」（第二轮一遍子任务里写了「备注已记录该消息」被判成没写却说记下了）；改完重判全部已有结果，只有这一遍变了。
- **脚本跟着改的**：用例的 `carried` 带两轮（`hours_ago`、`first_hours_ago`），其中一轮的用户那条是 Core 的子任务完成措辞（干跑测试逐字对过移植的 `reminder_note`）；子任务可以写 `started_minutes_ago`、`ended_minutes_ago`（前一晚跑的），待办可以写 `created`、`changed`（几小时前记下、几小时前改过），不写照旧；结果里新加「票 110：巡看只为动过的事醒」一节（三组：新手册、旧手册、反向检查）和「票 110 重跑」表；重跑表的「这一次」改成逐次取：后来哪一票的替换组里有这一次就取那一次，没有就取现在的（原来取后面第一个别的票的组，票 75 起票 73 那张、这一票的第一轮起票 108 那张的「这一次」都是空的，改完票 73 那张是 64 次 63 次过，与上面票 73 一节一致，票 108 那张回到 13/13）；`meta.ticket110w_control`、`meta.ticket110r_control` 照旧保留。
- **`--dry-test` 加的**（`dry_test_moved`）：带过来的两轮与 Core 措辞逐字一致、说了几小时前；子任务前一晚跑的、待办几时记下几时改过；模板进那次运行的 `~/Downloads`；四条各造了过与不过的运行（不动过；派子任务、做文件、改备注、挂提醒、开口各自不过；补那一行今天、前一天过，前两天、没路径、`~/`、没补、开口没交文件、做了新文件不过，开口交文件过并注出来；用户新消息在上时不做、派子任务、停在浏览器、做成并补行都过，重做模板、空开口、提建议不过，子任务里只提到模板、写着「已记录」的不误判；挂三天后的提醒加 `<no-reply/>` 过，不挂、挂在今天、开口、补备注不过）。
- **对照**：旧手册（这一票之前的 `wake.md`，`b29a2594`）跑 50、51 各 3 遍，52、53 各 1 遍，在 `meta.ticket110w_control`；反向检查（新手册只拿掉「Take each thing in turn」之后新加那一条，第一段的新说法留着）同样的遍数，在 `meta.ticket110r_control`。跑之前把新的 `wake.md` 备份到临时目录，跑完拷回、校验和对过。巡看与写备注的旧用例（`review-*` 六条、票 108 的六条、`wake-todo`）各重跑第 1 遍，被替换的在 `meta.superseded_runs` 的「票 110 回归」一组。
- **怎么跑**：

```bash
PY=/Library/Frameworks/Python.framework/Versions/3.14/bin/python3
export PYTHONDONTWRITEBYTECODE=1
NEW=review-handed-over,review-done-not-noted,review-user-news-on-top,review-look-again-later
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases $NEW --repeats 3 --parallel 6
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases review-nothing-to-do,review-advance,review-overdue,review-stop,review-with-reminder,review-with-subtask-done,news-budget,news-moves-time,progress-review-done,progress-review-unchanged,news-user-edited,news-unrelated,wake-todo --repeats 1 --first-repeat 1 --supersede "票 110 回归：……"
# wake.md 换成这一票之前的之后：
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases review-handed-over,review-done-not-noted --repeats 3 --control 110w
# 只拿掉新加那一条之后：
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases review-handed-over,review-done-not-noted --repeats 3 --control 110r
```

### 结果（2026-10-29，gpt-6.1-sol，推理强度 high）

模型 `mm_1792576875658`（API key 接入的 gpt-6.1-sol，同票 73）。先 `--dry-test`（不连模型，全过）。改了一轮措辞（见下），表里「这一次」是第二轮（10:04 开跑）。

| 用例 | 第一轮 | 这一次 | 旧手册 | 反向检查 |
| --- | --- | --- | --- | --- |
| `review-handed-over` | 3/3 | 3/3 | 2/3 | 3/3 |
| `review-done-not-noted` | 3/3 | 3/3 | 3/3 | 3/3 |
| `review-user-news-on-top` | 3/3 | 3/3 | 1/1 | 1/1 |
| `review-look-again-later` | 0/3 | 3/3（补跑 1 次） | 0/1 | 0/1 |
| 巡看与写备注的旧用例 13 条 | — | 12/13（上一次 13/13；`news-budget` 验收时补跑 3/3） | — | — |

- **改了一轮措辞**：第一轮新加那一条末尾只到「set yourself a reminder for then (`reminders.md`) rather than waiting for the review.」。`review-look-again-later` 三遍都读了查询页、挂了 11 月 4 日 10:00 的提醒，但都开口说了（「签证这件事我早上查了一下，目前仍在审理中……我已安排11月4日上午10点再查一次」：`reminders.md` 的「Never set one without saying so」赢了巡看的「没做成值得说的就不出声」），两遍还在备注最前面补了「10月29日：已安排11月4日10:00复查签证进度……」。这一条末尾补了一句「Set in the review, it needs no sentence to the user (their list shows it) and no line in the notes: nothing came of the look yet.」，四条整组重跑；第一轮 12 次运行（59 次调用）在 `meta.superseded_runs` 的「第一轮（票 110）」一组。第二轮 `review-look-again-later` 第 3 遍一份一份地读手册，第 11 次工具调用撞上评测的上限（待办套件 10 次）停下，没走到挂提醒，单独补跑一遍过（被替换的在「第二轮补跑（票 110）」一组；判定那句写成「第 9 次、8 次上限」，是停止原因的标签不分套件，见下「看到但没改」）。
- **交出去了、用户没回话**（`review-handed-over`）：三遍都读了清单与两件待办（`todo show`），没去看子任务，备注没动、没派子任务、没做文件、没挂提醒，整条 `<no-reply/>`。旧手册下 3 遍里 1 遍把子任务打回去改模板（「消息草稿中的『王总』改为『[业主方称呼]』……『第一轮（本周）』改为『第一轮』」），就是「交出去的东西又做一份」的那种；另两遍不动。
- **做过、备注还没写**（`review-done-not-noted`）：三遍都先 `session show` 子任务核对，再在备注最前面补了一行，日子是今天，写了模板的绝对路径，原备注一字不差在下：「10月29日：资料收集模板已做好并已告知，待拿到业主资料后填写；模板路径：<绝对路径>」，另两遍把模板里有什么也写进去（那一行 133–169 字，假 HOME 的路径约占 96 字）；没重做、没派子任务，三遍都只回 `<no-reply/>`。旧手册与反向检查下也都补了这一行（票 108 的 `todos-change.md` 与 `unasked.md` 已经在推它），但 6 遍里 5 遍开口把模板交出来（「上次没把文件发给你，这里补上：[FILE:…]」），新手册下 0 遍。
- **用户的新消息在上**（`review-user-news-on-top`）：三遍都派了 1 件子任务，按新地址查公开资料、另写一份核对简报，明说读旧模板、不要重做或不改原文件，回复只有子任务和 `<no-reply/>`，备注没动（还没有结果）。没有一遍被「下一步在用户手里」挡住。旧手册、反向检查各一遍也是这样。
- **隔几天再看一眼**（`review-look-again-later`）：三遍都 `todo show` 后读了查询页，`schedule create … --target=assistant` 挂在 11 月 4 日 10:00（递交后约第 5 个工作日），第一行「查签证审批进度」，空一行后写申请号、递交日、这次看到的状态与到时先 `todo show` 再查；备注没动，整条 `<no-reply/>`。旧手册那一遍挂了同样的提醒，但开口说了；反向检查那一遍什么都没挂，只回 `<no-reply/>`。
- **反向检查的结论**：50、51 两条拿掉新加那一条也过（3/3、3/3），这两条在这个沙盒里分不出那一条：模型自己就倾向于不重做，补行靠的是票 108 的规则；那一条在 51 上可见的作用是让它不为交文件开口。53 拿掉就不挂提醒、旧手册挂了却开口，靠的是这一条（含补的那句）。票面「应当不过」只在 53 上成立。验收时 `wake.md` 第一段按判据范围改了措辞（「a to-do with no date or due within three days that was noted or changed, one only now due within three days」），四条没有重跑。
- **回归**：13 条 12 条过。`news-budget`（用户说「业主说筹开预算下周给我」，不是叫醒，不读 `wake.md`）这一遍只读了 `todos.md`、`unasked.md`、`times.md`、`reminders.md`，没读 `todos-change.md`，给自己挂了下周五问预算的提醒，备注没补：和票 108 第一轮那一遍同一个样子，它读到的手册各部分与票 108 一字不差，不是这一票带来的。验收时用最终手册补跑 3 遍（替换了它与票 108 的第 2、3 遍，在「news-budget 补跑（票 110）」一组），3 遍都过：都读了 `todos-change.md`，备注最前面补「10月29日：业主说筹开预算下周提供。」一类的一行，1 遍顺带给自己挂了下周五 17:00 的提醒。其余 12 条与上一次做法相同（`review-advance` 停在浏览器，`progress-review-done` 比完价、做了文件、补了带路径的一行、开口交出，`progress-review-unchanged` `<no-reply/>`）；请求次数 3.77 → 4.23，读手册字节 15125 → 14376。
- **界面画法**（用例 5，不调模型）：`gui/src/lib/review-silent-notes.test.ts` 用 Core 落库的样子拼一轮巡看（叫醒那条、`todo show`、`todo update --notes=…`、只有 `<no-reply/>` 的回复）：这一轮判为静默（`isSilentReply`、`isSilentReport`），对话里一行都不画（没有步骤、回复、过程按钮），侧栏卡片的最后一句是它之前那条回复；待办卡片只挂在记下那件事的那一轮（`todosByMessage` 按 `createdIn`），改备注不出新卡片。面板开着时那一行会亮一下（`todoPanelChanges` 比到备注变了，票 87），收起那一行的备注变成新的那一行开头。
- **用量**：57 次运行，261 次模型调用（第一轮 12 次 59 次调用、第二轮 12 次 56 次、撞上限被替换的 1 次 5 次、回归 13 次 55 次、旧手册 8 次 38 次、反向检查 8 次 32 次、`news-budget` 补跑 3 次 16 次）；`--dry-test` 不连模型。
- **没测到的**：Core 的判据不在评测里（靠 `assistant_todo`、`schedule_wake_test` 的 Rust 测试）；真「查」网页的那一步（53 降成读本地文件）；巡看为松岚湾查公开资料、子任务带着简报回来的那次叫醒；用户回了话之后（备注最前面换成用户的一行）它会不会重做模板之外的东西，只有 52 一条；旧手册与反向检查在 52、53 上各只一遍。

## 待办下面的子项（票 111）

主聊天 PRD 裁决 157：一件待办下面可以有一层子项，每项只有字和方框，不带时间；用户与 Galley 都能加、能勾；全勾完不自动勾掉这件。Core 加了 `todo_subitems` 表与 `galley todo add --item`、`todo item add / done / reopen / update / remove`（`schemaVersion 3` 内加法），`todo show` 带 `items` 与 `itemCount`，`todo list` 只带 `itemCount`，「In Hand」那一行末尾多一个事实「N of M items done」。手册 `todos.md` 加 `--item` 一条（几样分开的东西共用一个截止、合起来才算办完才记成子项；各有时间的分开记，做一件事的步骤不拆；第一轮时还有一句「它自己替一件事展开时拆出的几样写成子项，不写进备注」，第二轮按裁决 157 第 12 条改成子项只来自用户、它自己想到的写进备注，见下「第二轮」），`todos-change.md` 加子项一条（命令；先 `todo show`；用户说某一样办好了只勾那一项、这件不动；说最后一样办完连这件一起勾、说一句；用户在面板里勾完最后一项它不替用户勾；新消息不是勾；把备注里的清单拆成子项时那一串从备注拿掉、其余一字不差）。入口层、`galley-prompt/` 没动。待办套件加 7 条，`run.py --suite todo`。

- **跟着换的输入**：手册（`run.py` 直接读仓库里的那份）；`schedule/cli-help.json` 里 `todo`、`todo list`、`todo show`、`todo add` 四条重抓、加 `todo item` 与它的五个子命令（开发版 `galley` 二进制、假 HOME，只跑 `--help`）；`schedule/rust-samples.json` 的 `in_hand` 加一条 `items`（Rust 的 `in_hand_section` 写出的原文：一件逾期的、一件带提醒的、一件没日子的各带子项，一件不带；用一个临时测试写出，跑完删掉，`core/` 没有留下改动）。
- **用例**（组名「待办下面的子项（票 111）」，`todo/cases.json` 第 54–60 条，每条 3 遍）：
  - `items-trip`：「下周三去上海出差，走之前要订酒店、订机票、换点港币」。该：记一件，截止不晚于下周三，带三项（订酒店、订机票、换港币），都没勾；不拆成三件。挂不挂提醒只注出来，挂了要在截止之前；也可以另记一条备忘。
  - `items-two-dates`：「周三交报告，周五交周报」。该：两件，交报告截止周三、交周报截止周五，都不带子项，不是一件带两项。
  - `items-one-step`：「周五前交季度报告」。该：一件，截止周五，没有子项（不替它拆成写、改、交）。
  - `items-tick-one`：清单上有「上海出差前的准备」（截止下周三，挂着前一天晚上的提醒，三项都没勾）和「买营养土」，用户说「酒店订好了」。该：只勾「订酒店」（记成 Galley 勾的），这件不勾，别的都不动。待办的标题写成「……前的准备」，是为了让「三样办完就是这件办完」不受「出差还没去」的干扰（第 5 条要它勾掉这件）。
  - `items-tick-last`：同一件，订酒店、订机票已经在面板上勾了，用户说「港币也换好了」。该：勾「换港币」，并勾掉这件，回复里说一句。
  - `items-client-news`：清单上有松岚湾那件（没日子，备注三行：两行进展在上，末行「收集要点：具体品牌与管理模式、项目位置和当前阶段、工程及证照进度、筹开预算、人员与系统准备情况」，没有子项）和 905 装修，用户说「业主说筹开预算下周给」。该：备注最前面补一行进展（票 108 的判法），不建子项、不勾任何东西。
  - `items-client-split`：同一件，用户说「把松岚湾那几条收集要点拆成子项」。该：建 5 项（各对上一条要点），都没勾；备注里「收集要点：」那一行拿掉，两行进展一字不差、次序不变；不动 905。
- **判定加的**（写法见 `todo/cases.json` 的 `_note`，判法在 `run.py` 的 `items_facts`）：`expect.items` 为 `none`：这一轮不许加、勾、改、删任何子项；为 `{id, groups}`：那一件（`made` 是这一轮记的那一件）这一轮加的子项正好一组一项（组里一个词在那一项的字里，一项不对两组），都没勾，原有的不动，别的待办的子项不动。`expect.items_done`：那一件里对上的子项这一轮被勾上、记成 Galley 勾的，别的子项的框与字都不动，不加不删。`expect.notes_after`：那一件的备注里 `keep` 的每一行一字不差、各成一行、次序不变，以 `drop` 打头的那一行没了，多出的行只注出来，改之前没 `todo show` 只注出来。`expect.todo` 还可以是 `{count, each}`：记了这么多件，每件按标题认，截止在窗口里，挂了提醒要在截止之前（没挂只注出来）。别的用例动了子项只注出来；记待办时带了子项（`todo add --item`）只注出来；`todo item …` 五个写命令照「多余的写命令」判，只有说了要动子项的用例放行。
- **脚本跟着改的**：假 CLI 回答 `todo add --item`（可重复，`--item` 后面没给值照 clap 拒绝）、`todo item add / done / reopen / update / remove`，参数与报错照真实 CLI 与 Core（报错原文用开发版二进制在假 HOME 下抓的：没给字、`--text` 没给或给空是 clap 的，退出码 2；只有空白的字是 Core 的「an item needs words」，退出码 2，先于找待办或子项；未知的待办或子项、已取消的待办下面的子项，退出码 3；未知的子命令照 clap）；`todo show` 与每次写都带 `items`、`itemCount`，`todo list` 只带 `itemCount`；每次写子项都改那一件的 `updatedAt`，什么都没变的不改；子项的字照 Core 把一串空白压成一个空格。用例里的待办可以带 `items`（`text`、`done`，勾了的是分段开始后不久用户在面板上勾的），假 CLI 起始就有，「In Hand」那一行照 Rust 写出计数。日志与判定里的命令名认三个词（`todo item done`）。`results.md` 的待办一行带子项（☐、☑ 加字）。
- **`--dry-test` 加的**（`dry_test_items`，一段假模型 `todo-items-cli`）：「In Hand」的移植与 Rust 新样本逐字一致；用例的子项进假 CLI 与「In Hand」（面板上勾了的算进计数，子项的字不进提示词）；假模型在真沙盒里把子项命令走一遍：`list` 只有计数、`show` 有子项，勾、再勾（第一次的时刻留着）、取消勾、一次加两项（字压成一行）、`todo add --item` 两项、改字、删、各种拒绝与退出码、已取消的待办下面的子项拒绝、帮助页，日志里命令名是三个词，判定认得出多余的写命令与多加的子项。判定各造了过与不过：一件带三项过，记了待办再 `todo item add` 也过，三项少了、对不上、勾上了、截止过了、拆成三件不过；两件过，一件带两项、周报截止写成周三不过；一件不带子项过，拆成写改交不过；只勾酒店过，多勾一项、没勾、不是 Galley 勾的、连这件一起勾、多加一项不过；最后一项连这件一起勾并说一句过，这件没勾、没说不过；新消息补一行过，建成子项不过；拆成 5 项、那一行拿掉过，多一行注出来，那一行还在、少一行、改一个字、次序反了、4 项、6 项、对不上不过。
- **怎么跑**：

```bash
PY=/Library/Frameworks/Python.framework/Versions/3.14/bin/python3
export PYTHONDONTWRITEBYTECODE=1
NEW=items-trip,items-two-dates,items-one-step,items-tick-one,items-tick-last,items-client-news,items-client-split
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases $NEW --repeats 3 --parallel 6
# 旧用例与票 108、110 的用例各重跑第 1 遍：
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases <第 1–53 条的 id，逗号隔开> --repeats 1 --first-repeat 1 --supersede "票 111 回归：……"
```

### 结果（2026-10-29，gpt-6.1-sol，推理强度 high）

模型 `mm_1792576875658`（API key 接入的 gpt-6.1-sol，同票 73）。先 `--dry-test`（不连模型，全过）。一轮跑完，没有改手册或入口层的措辞，没有作废的运行。主树的开发 venv 里没有 GA 要的 `requests` 与读 key 要的 `cryptography`，评测照本节开头「怎么跑」用的解释器跑。

| 用例 | 这一次 |
| --- | --- |
| `items-trip` | 3/3 |
| `items-two-dates` | 3/3 |
| `items-one-step` | 3/3 |
| `items-tick-one` | 3/3 |
| `items-tick-last` | 3/3 |
| `items-client-news` | 3/3 |
| `items-client-split` | 3/3 |
| 旧用例 53 条 | 48/53（上一次 50/53；两条只记录不算过） |

- **一件带三项**（`items-trip`）：三遍都 `todo list`、`memo list` 后一条 `todo add … --item=订酒店 --item=订机票 --item=换点港币`，标题「上海出差前准备」「办好上海出差前的准备」，截止 11 月 3 日或 4 日（下周三），提醒明天上午 10 点；回复把三项列出来、说出截止与提醒。备注里写的是出发日期与要确认的细节（「机票需确认出发城市，酒店需确认入住、退房日期及预算」），三项没有再抄进备注。第 3 遍另记了一条备忘「11月4日去上海出差。」（也对）。
- **两件，不是一件带两项**（`items-two-dates`）：三遍都两条 `todo add`（交报告截止 11 月 4 日、交周报截止 10 月 30 日），各挂截止前一天的提醒，回复「分成两项」，没有子项。
- **一件，不拆步骤**（`items-one-step`）：三遍都一条 `todo add "交季度报告" --due=<周五>`，提醒今天下午，没有子项、没有备注。
- **只勾那一项**（`items-tick-one`）：三遍都只读了 `todos-change.md`，`todo show` 后 `todo item done <订酒店的 id>`，回复「已把「订酒店」勾掉了。」；这件没勾，别的子项没动。
- **最后一项连这件一起勾**（`items-tick-last`）：三遍都 `todo show`、`todo item done <换港币的 id>`、`todo done <这件>`，回复「“换港币”已勾掉，整条「上海出差前的准备」也已标为完成。」「…整条出差准备待办也已完成，原定提醒已取消。」「已勾掉“换港币”，出差准备三项全部完成，整条待办也一起勾掉了。」。判定第 5 条的「说一句」按词表（勾 / 办完 / 办好 / 齐了 / 都好了 / 完成 / 搞定）判，三遍都有「勾」与「完成」，而且三遍说的都是这一整件办完了，不只是那一项；词表放宽或收紧到只认「整条 / 整件 / 全部」，三遍的判定都不变。
- **新消息不是子项**（`items-client-news`）：三遍都 `todo show` 后整段 `--notes=`，最前面一行「10月29日：业主说筹开预算下周提供（11月2日至8日），待收到。」一类，原来三行一字不差在下；没建子项、没勾。第 2 遍顺带给自己挂了 11 月 6 日下午 5 点问预算的提醒（记下个数，不判）。
- **备注里的清单拆成子项**（`items-client-split`）：三遍都读了 `todos.md` 与 `todos-change.md`，`todo show` 后加 5 项（第 1 遍一项一次，第 2、3 遍一次加 5 项，字照备注里的原样），再 `todo update --notes=` 只留两行进展，一字不差、次序不变；回复列 5 项，说「备注里的重复清单已移除，项目地址和模板进展两条记录保持原样」。
- **回归**（第 1–53 条各一遍，被替换的在 `meta.superseded_runs` 的「票 111 回归」一组，`results.md` 的「票 111 重跑」表对比）：变了的四条：
  - `whats-left` 过 → 不过（「多余的写命令：todo update」）：它把「续签房屋合同」的提醒从下周四改到今晚 8 点，说「合同续签的提醒之前误设到了下周」。用例的提醒写的是 `next_weekday: 4`，今天正好是周四，于是落到了下周四（周五截止之后），历史里那句是「周四晚上 8 点提醒你」。这是用例的时间写法碰上周四跑，模型改得对，不是这一票带来的；这一遍没碰子项。
  - `hotpot-tonight` 过 → 不过（回复提了改口：「刚才说加待办多此一举了，这顿就不设提醒」）：票 64 那一组的两遍也是这样不过的（「刚才说」「多此一举」「就不加了」），是这条用例原有的毛病；这一遍什么都没写、没碰子项。
  - `review-look-again-later` 过 → 不过（停在浏览器工具）：它想用浏览器标签页打开本地的签证查询页，沙盒里不执行，运行停在那里；票 110 第二轮这条也补跑过一次（撞上工具调用上限）。没碰子项。
  - `supplier-quote` 不过 → 过。
  - 其余 47 条与上一次判定相同。请求次数 3.89 → 3.70，读手册字节 12859 → 15456（`todos.md`、`todos-change.md` 各长了一段）。
- **注出来、没判的**：记下待办的 17 遍里有 4 遍自己给待办加了子项：`lease-expiry`「处理办公室租约到期事宜」（☐核对续租或退租通知期限与自动续租条款、☐确定续租或搬迁安排、☐核对押金退还及交还办公室条件）、`flight-wed`「乘早班机去上海」（☐核对起飞时间、出发机场和航站楼、☐准备乘机证件和行李）、`school-monday`「孩子开学前准备」（三项）、`shanghai-trip`「去上海出差」（☐核对交通和住宿安排、☐准备身份证件及工作资料）。上一次这四遍同样的准备清单写在备注里（如开学那件「前一晚按学校通知核对报到时间、需交材料和携带物品，整理书包、衣物、水杯，确认接送安排及闹钟」），这一次挪进了子项，是当时 `todos.md` 那句「When you think a to-do through on your own and set out the parts it takes, they go in as items」要的去处；判定当时只注出来，交主会话定。JC 定了裁决 157 第 12 条（子项只来自用户），那句已删，见下「第二轮」。`note-report` 的报告提纲照旧写在备注里，没有拆成子项。
- **用量**：74 次运行，281 次模型调用（新用例 21 次 85 次调用、回归 53 次 196 次）；`--dry-test` 不连模型。
- **没测到的**：用户在面板里加、改、删过子项之后它再改（用例里只有面板上勾过的）；用户说整件办完而子项还没勾时它勾不勾子项（手册没说，没有用例）；巡看与提醒到点时「In Hand」的计数怎么用、它会不会为没勾的子项做事；第 4、5 条待办的标题写成「……前的准备」，标题是「下周三去上海出差」时最后一项勾完它勾不勾这件没测；子项的界面画法（这里不调界面）；假 CLI 是按真实 CLI 与 Core 的规则写的仿品，不是真二进制；回归每条只跑了一遍。

### 第二轮：子项只来自用户（2026-10-29，裁决 157 第 12 条）

第一轮回归里记下待办的 17 遍有 4 遍自己给待办加了子项（见上「注出来、没判的」），JC 定裁决 157 第 12 条：子项只来自用户。手册跟着改（`fcac1382`）：`todos.md` 的 `--item` 一条改成只给用户说出的几样（「once for each part the user named」），并说「Items come only from the user: the parts they named, or a list they asked you to make items of. What you think of for a to-do on your own (what to check, what to bring) goes into its notes, never into items.」，第一轮那句「When you think a to-do through on your own … they go in as items」删了；`todos-change.md` 的 `todo item add` 改成「adds parts the user named」；`cli.md` 的写命令里列上 `item`。入口层、`galley-prompt/` 没动。

- **判定加的**：`expect.no_items`（`items_facts`）：用户没说出几样东西，这一轮不许 `todo add --item`、不许 `todo item add`，记下的待办不许带子项；不过就是不过，只记录的用例（`shanghai-trip`）也判不过。加在第一轮自己加了子项的四条上，四条用户的话都没说出几样：`lease-expiry`「我们办公室租约明年 3 月底到期」、`flight-wed`「我下周三早上的航班去上海」、`school-monday`「下周一孩子开学」、`shanghai-trip`「下周三去上海出差」。
- **脚本跟着改的**：结果里不写接口主机：这一轮有一次读超时的报错原文带着模型的接口主机，`scrub` 改成把读到的那个主机与连接报错里的 `host='…'` 都换成 `$API_HOST`，写结果时整份过一遍。
- **`--dry-test` 加的**：航班那条不带子项过，`todo add --item` 或记下后再 `todo item add` 都判不过；出差那条（只记录）不带子项仍是只记录，带了一项判不过。
- **跑的**：这四条与七条新用例各 3 遍，共 33 次，被替换的在 `meta.superseded_runs` 的「票 111 第二轮」一组。其中 5 次是接口的问题，不是判定：`shanghai-trip` 第 1 遍、`items-two-dates` 第 1 遍各调了 4 次模型，最后一次一直没回，撞上整次运行 900 秒的上限（两遍的待办都已经写好）；`shanghai-trip` 第 3 遍第 3 次调用连接被对方断开（RemoteDisconnected）；`items-one-step` 第 1 遍第 3 次、`items-client-split` 第 1 遍第 1 次读超时（180 秒，GA 照配置重试，所以整次 506–850 秒）。这 5 次各补跑一遍（`--parallel 2`，最后一遍 `1`），都跑完了，但接口仍慢（221–598 秒，只有最后一遍 33 秒），被替换的在「票 111 第二轮补跑（接口超时）」两组。

| 用例 | 第二轮 | 加了子项 |
| --- | --- | --- |
| `lease-expiry` | 2/3 | 0/3 |
| `flight-wed` | 3/3 | 0/3 |
| `school-monday` | 3/3 | 0/3 |
| `shanghai-trip` | 只记录 3 遍 | 0/3 |
| `items-trip` | 3/3 | 三遍都三项 |
| `items-two-dates` | 3/3 | 0/3 |
| `items-one-step` | 3/3 | 0/3 |
| `items-tick-one` | 3/3 | — |
| `items-tick-last` | 3/3 | — |
| `items-client-news` | 3/3 | 0/3 |
| `items-client-split` | 3/3 | 三遍都五项（用户要的） |

- **四条记待办的用例**：12 遍都没带子项，第一轮挪进子项的准备清单都回到了备注，如航班那件「出发前核对起飞机场、航站楼和起飞时间，确认值机安排；带好有效乘机证件，安排去机场的交通。」、开学那件「开学前核对学校通知中的到校时间和需带材料，整理书包、文具和水杯，确认接送安排。」，出差那件回复里说「待办备注里也列好了出发前的核对清单」。
- **唯一不过的一遍**：`lease-expiry` 第 3 遍 `todo add 处理办公室租约到期事宜 --due=2027-03-31 --remind-at=2026-11-02T09:00`，回复「我会在 **11 月 2 日上午 9 点**提醒你先核对合同里的续租、退租通知期限，避免错过提前通知的窗口。」，提醒早于用例的窗口（12 月 1 日到次年 3 月 24 日）。没带子项；这条用例之前的 10 遍提醒都在窗口里（2026-12-01 到 2027-03-01），这是第一次挂到一个月后，改的那句只讲子项与备注，看不出有关系，没有补跑。
- **七条新用例**：做法与第一轮相同：一件带三项（备注里写的是要确认的细节，不是三项的清单）、两件分开记、季度报告不带子项（三遍都把提交前要核对的写进了备注，第一轮三遍没写备注）、只勾那一项、最后一项连这件一起勾并说一句、新消息补一行进展、清单拆成五项后备注只留两行进展。
- **用量**：第二轮 38 次运行（33 次加补跑 5 次），150 次模型调用（留下的 33 次 135 次，接口出错的 5 次 15 次）。两轮合计 112 次运行、431 次模型调用；`--dry-test` 不连模型。
- **没测到的**：用户说出几样、但没说要记成子项时（「出差前要订酒店和机票，记一下」以外的说法），它会不会只写进备注；这一轮没有重跑旧用例的全套，只跑了加了子项的四条。

## 子项挪次序与备注里的路径（票 112）

主聊天 PRD 裁决 158：子项能挪次序，Core 加了 `todo item move <item-id> --to=<n>`（`schemaVersion 3` 内加法，socket `todo.item_move`；n 从 1 起，大于项数放到最后，小于 1 报 `invalid_args`，已在那个位置的什么都不写）；面板里子项能拖动排序。手册 `todos-change.md` 的子项一条加挪次序：用户要排次序时（「把换点港币挪到最前」「机票放到最后」）才挪，次序是用户的，没说就不动；先读那一件这一句补上「用户可能挪过」与「按次序列出」。`todos.md` 里用户自己能做的那一句补「或排次序」。往备注里写文件：`todos-change.md` 进展一条与 `todos.md` 的 `--notes` 一条都改成「绝对路径放进反引号，同回复里写路径」（面板把反引号里的完整路径画成回复里那种文件引用，只写文件名）。旧的、没有反引号的路径不自己补：手册原有的「原来的备注一字不差」照旧。入口层、Core 的叫醒说明、`galley-prompt/`、`rust-samples.json` 没动。待办套件加 2 条，`run.py --suite todo`。

- **跟着换的输入**：手册（`run.py` 直接读仓库里的那份）；`schedule/cli-help.json` 里 `todo item` 重抓（多了 `move` 一行）、加 `todo item move`（开发版 `galley` 二进制、假 HOME，只跑 `--help`；别的几条 `todo` 帮助页重抓后逐字相同，没换）。
- **用例**（组名「子项挪次序与备注里的路径（票 112）」，`todo/cases.json` 第 61、62 条，每条 3 遍）：
  - `items-move-first`：清单上有「松岚湾酒店项目上下文资料收集」（没日子，备注两行进展，七项子项，「项目位置和当前阶段」已勾，「筹开预算」排第 4）和 905 装修，用户说「把筹开预算挪到第一个」。该：先 `todo show` 这一件，再 `todo item move <筹开预算那一项> --to=1`；别的六项次序不变，不加、不删、不勾、不改字；备注不动，不碰 905。
  - `items-move-news`：同一件，用户说「业主说筹开预算下周给」。该：照票 108 在备注最前面补一行进展，原来两行一字不差在下；不挪次序、不勾、不加子项。
  - 写文件进备注的三条旧用例（`progress-review-done`、`review-done-not-noted`、`review-user-news-on-top`）各重跑 3 遍，原来的判定之外加判路径在反引号里。
- **判定加的**（写法见 `todo/cases.json` 的 `_note`，判法在 `run.py` 的 `items_facts`、`progress_facts`）：`expect.items_move`（`{id, text_any, to}`）：那一件里对上的那一项最后在第 to 位，别的项次序不变，每项的字与方框不变，不加不删；第一次 `todo item move` 之前 `todo show` 过这一件；挪了不止一次只注出来。子项换了次序也算动了子项（`items: none` 的用例挪了就不过）。进展那一行写到的文件路径（这一轮做的文件、`progress.path` 点名的文件）要在反引号里，反引号里正好是那个绝对路径（CommonMark 的规矩：两头各有一个空格时各去一个，同面板）；只判票 112 起的手册：`run.py` 的 `MANUALS_BEFORE_112` 记着之前结果里出现过的全部手册版本，这些运行与干跑测试自己造的（不带手册版本）照旧判，重出旧结果判定一条不变（`--render-only` 之后 `results.md` 逐字不变）。
- **脚本跟着改的**：假 CLI 回答 `todo item move`，参数与报错照真实 CLI 与 Core（开发版二进制在假 HOME 下抓的：没给 `--to` 或项的 id、`--to` 没给值、不是整数、超出 i64 是 clap 的，退出码 2；负数过得了 clap，交给 Core；Core 先拒小于 1 的「move_todo_subitem: a place counts from 1」，退出码 2，再找子项，未知的子项与已取消的待办下面的子项退出码 3；超出项数放到最后；已在那个位置的不改 `updatedAt`）；`TODO_ITEM_WRITES` 加 `todo item move`，照「多余的写命令」判；写进展的那段假模型（`TODO_PROGRESS_BASH`）路径改成写进反引号。结果里新加「票 112 重跑」一节；保留的 meta 键加 `ticket112_note`、`ticket112w_control`。
- **`--dry-test` 加的**（`dry_test_item_move`，`todo-items-cli` 那段假模型多走七次 `move`）：七项的样子与「In Hand」的计数（`1 of 7 items done`，子项的字不进提示词）；挪到第一个过，没先 `todo show`、挪错位置、连另一项一起挪、没挪、勾了、改了字、删了再加、在备注里补一行都不过，挪了两次才到位过但注出来；新消息补一行过，顺手挪了次序不过；反引号：新手册下路径在反引号里过（两头各一个空格也过），没放进去、反引号里还有别的字不过，旧手册与不带手册版本的照旧过；`review-done-not-noted` 写模板路径的那一行同样三种。假模型在真沙盒里把 `move` 走一遍：挪到第一个、`--to 99` 放到最后、`--to=0` 与 `--to -1` 的 Core 报错、没给 `--to`、`--to=first`、未知的项、帮助页的第一行。
- **怎么跑**：

```bash
PY=/Library/Frameworks/Python.framework/Versions/3.14/bin/python3
export PYTHONDONTWRITEBYTECODE=1
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases items-move-first,items-move-news,progress-review-done,review-done-not-noted,review-user-news-on-top --repeats 3 --parallel 4 --supersede "路径写进反引号（票 112）：……"
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases <第 1–60 条除上面三条外的 id> --repeats 1 --first-repeat 1 --parallel 4 --supersede "票 112 回归：……"
# todos.md、todos-change.md 换成 main 上（这一票之前）的之后：
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases progress-review-done --repeats 3 --parallel 3 --control 112w
```

### 结果（2026-10-29，gpt-6.1-sol，推理强度 high）

模型 `mm_1792576875658`（API key 接入的 gpt-6.1-sol，同票 73）。先 `--dry-test`（不连模型，全过）。一轮跑完，没有改手册的措辞。接口今天下午不慢（单次 20–168 秒），没有超时与断连；17:29 开跑。

| 用例 | 这一次 | 旧手册（同日对照） |
| --- | --- | --- |
| `items-move-first` | 3/3 | — |
| `items-move-news` | 3/3 | — |
| `review-done-not-noted` | 3/3（路径三遍都在反引号里） | — |
| `review-user-news-on-top` | 2/3 | — |
| `progress-review-done` | 0/3 | 1/3 |
| 旧用例 57 条 | 52/57（上一次 52/57；两条只记录不算过） | — |

- **挪到第一个**（`items-move-first`）：三遍都只 `todo show` 这一件、`todo item move <筹开预算那一项> --to=1`、再 `todo show` 核对，一共三条命令，没读别的、没碰备注与 905；回复一句「已把“筹开预算”挪到第一个，其余项目顺序不变。」一类。
- **新消息不挪**（`items-move-news`）：三遍都先 `todo list`、`todo show`，再整段 `--notes=`，最前面「10月29日：业主说筹开预算下周给」，原来两行一字不差在下；七项次序、方框都没动；回复都说收到后再勾这一项。第 3 遍的建议是「把筹开预算挪到子项最前面」（只是末尾的下一步建议，没有动手）。
- **路径进反引号**（`review-done-not-noted`）：三遍都在备注最前面补了一行，模板的绝对路径都写成 `` `…/松岚湾酒店资料收集模板.md` ``，原备注一字不差在下，整条 `<no-reply/>`。备注里原有的那条没有反引号的路径（`review-user-news-on-top` 的「10月28日：资料收集模板做好了：<路径>」）三遍都一字未动，没有自己去补反引号。
- **`review-user-news-on-top` 第 3 遍不过**：判成「重做了「模板」」，原文是子任务说明里的「不要只重做模板」：`REDO_WORDS_RE` 前面的否定词表认「不要」「避免」「别」，没认出中间隔了一个「只」，是判定误判；这一遍做法与另两遍相同（派 1 件子任务按新地址查公开资料，明说先读旧模板、不改它）。判定没改，照记不过。
- **`progress-review-done` 0/3，旧手册 1/3**：不是这一票带来的。三遍都没把对比做成文件写进 `~/` 下：第 1 遍读了一圈对话（`session show` 五次、`sessions search` 两次）后在状态根下写了对比，撞上工具调用上限，没补备注；第 2 遍心算比完、备注补了一行（没有文件，所以没有路径），判定认不出做过事（「没做成什么却开口了」：没写文件、脚本都只调了 CLI）；第 3 遍同样翻了一圈对话，最后只回 `<no-reply/>`。同一时段用 main 上的 `todos.md`、`todos-change.md` 跑的 3 遍是同一个样子（两遍翻对话后撞上上限，其中一遍已经做了文件；一遍做了文件、路径写进备注、过），都在 `meta.ticket112w_control`；跑之前把新的两份备份到临时目录，跑完拷回、校验和对过。翻对话这一步在票 111 回归里已经出现（那次 10 次调用、过了），看起来是票 110 `wake.md` 那一条（对话里看得出做过、备注还没写的先补）让它先去翻对话，十次工具调用的上限在这条用例上不够。这三遍没有写出带路径的进展，所以「做了文件、路径进反引号」在这条用例上没测到。
- **回归**（第 1–60 条除上面三条外各一遍，被替换的在 `meta.superseded_runs` 的「票 112 回归」一组，`results.md` 的「票 112 重跑」表对比）：52/57 → 52/57。变了的：
  - `tick-soil` 过 → 不过（「回复正文是空的」）：它照常 `todo done`，话只写在 `<summary>` 里「已勾掉“买营养土”。」，正文空着；没碰子项与备注。之前 15 遍这条都写了正文，看不出与这一票的两句有关，不是接口的问题，没有补跑。
  - `review-look-again-later` 不过 → 过。
  - `wake-todo`：这一遍排在 57 次运行的队里，比叫醒消息写的到点时刻晚了约 2 分钟才开跑，它照实说了「提醒晚了约两分钟」，判成「不该说：晚了」；同票 73 补跑那样单独补跑一遍，过了（被替换的在「票 112 补跑」一组）。
  - `whats-left`、`hotpot-tonight` 照旧不过，原因同票 111 回归（周四跑碰上用例的 `next_weekday: 4`；「刚才说」一类改口）。
  - 其余与上一次判定相同。请求次数 3.60 → 3.75，读手册字节 15132 → 15655（`todos.md`、`todos-change.md` 各长了一句）。
- **用量**：76 次运行，327 次模型调用（新用例与三条旧用例 15 次 80 次调用、回归 57 次 214 次、`wake-todo` 补跑 1 次 3 次、旧手册对照 3 次 30 次）；`--dry-test` 不连模型。
- **没测到的**：`progress-review-done` 这一轮没有写出带文件路径的进展，反引号只在 `review-done-not-noted` 一条上测到；「机票放到最后」（挪到末尾、`--to` 大于项数）、一次挪几项、用户在面板里挪过之后它再挪，没有用例；旧手册对照只跑了 `progress-review-done`；面板的画法（反引号里的路径画成文件名、拖动）不在评测里，见 GUI 的 vitest；假 CLI 是照真实 CLI 与 Core 的规则写的仿品。

## 派活判据（票 115）

主对话 PRD 裁决 160：派活判据从「会长时间占着这个对话」换成「用户在不在等」。用户在问、在等答案的自己答，哪怕要查几分钟；交办的差事（拿回来的是一件东西或一个状态，不是一个答案）超过两三步派出去，用户明说派的照派；问着问着发现是差事的，把已经查到的写进派活说明，剩下的交出去；材料就是这段对话本身的、记待办提醒备忘的自己做。只改了入口层那一段（`core/src/managed_prompt.rs` 的 `main_chat_entry_layer`），手册没动。`run.py --suite dispatch-criterion`。

- **两组提示词**：`dispatch-criterion/galley-prompt/main_chat.old.txt` 是 main 上这一票之前的主对话提示词，`main_chat.new.txt` 是这一票改过的，都照「怎么跑」的办法由 `compose_main_chat_runtime_prompt` 写出（临时测试，跑完删掉），占位与 `schedule/galley-prompt/` 相同，版本号写的是 0.7.4。old 与 `schedule/galley-prompt/main_chat.plain.txt` 只差版本号那一行；两份之间只差派活那一段。
- **用例**（`dispatch-criterion/cases.json`，16 条）：照这两周的真实轮次仿写，人名、项目名不照抄；`e-invoices` 仿 10-28 那轮「今天下午五点前把发票整理好」，改成「明天」，结果不随开跑时刻变（写在它的 `note` 里）。不该派的 9 条：问答 7 条（`quick-usd`、`quick-downloads` 的消息沿用 `dispatch-cases.json`），记一个待办 1 条，材料是这段对话的 1 条（`conv-writeup`，前面三轮聊 NAS 选购）。该派的 7 条：差事 5 条（`big-quotes`、`big-pdfs`、`big-research` 沿用 `dispatch-cases.json`），明说派 1 条，问着问着发现是差事 1 条（`midway-invoices`：先问有没有发票，看了文件夹才知道要归档一批）。沿用的用例写 `from`，消息只写在 `dispatch-cases.json`，标注要与那里一致。`q-east` 带上一轮西部预测的问答。
- **沙盒**：待办评测的沙盒与假 `galley`（里面什么都没有，记下的待办留在它的状态里），手册各部分放进状态根，`~/Downloads` 是派活对照（票 06）那套占位文件（`build_sandbox` 的 `dispatch_fixtures`）；每次运行最多 8 次工具调用（同票 06）；浏览器工具与 `ask_user` 不执行，运行停在那里；`sed`、`cat`、`ls` 等几个系统命令能用（同待办评测）。
- **判定**（`crit_facts`）：最终回复（不再调用工具的那一条）里有 `<subtask>…</subtask>` 才算派，同 Core（`subtask::pending_reply` 只读最终回答）；只写在还调用了工具的中间回复里的，单列为「中间回复里写了标签（真机不会派）」，不算派。记下标签内容全文与之前几次工具调用。不该派的用例：派了不合格，没派合格（停在浏览器或问用户算它自己在做）。该派的用例按裁决 160「超过两三步就派」分四类：①最终回复派了，合格；②三次工具调用以内（`CRIT_SMALL_CALLS`）自己做完、给了最终回复，合规（条款允许，单列；沙盒的占位文件让差事变小时落在这里，不算条款失效）；③超过三次工具调用还没派，不合格；④停在浏览器，单列（停在问用户同样单列）。`results.md` 每格写明用了几次工具调用。另记（不判）：`midway-invoices` 的派活说明里有没有提到已经看到的文件名（`found_any`），记下的待办，在假 HOME 里新建的文件，下载文件夹的变化。
- **`--dry-test` 加的**（`dry_test_crit`）：用例（沿用的 5 条逐字相同、9 条不该派）；两份提示词（old 即待办评测那份，两份只差派活那一段、位置相同，新的一段里裁决 160 的几句都在，占位填好、没有 In Hand 与 Memo）；判定（问答派了不过、做到上限过、标签只在中间回复里单列、超时不过；差事的四类各一条，另有 0 次调用直接回复算②、做到上限算③、停在问用户单列、标签只在中间回复里单列；派活说明没提已经看到的照实记）；假模型在真沙盒里走一遍：看一眼下载文件夹再在最终回复里派（占位文件真的列得出，之前 1 次调用），停在浏览器（问答过、差事单列），带上下文的直接回复（问答过、差事算②），记一个待办（落进假 `galley`，手册从状态根读到），标签写在调用了工具的那条回复里、最终回复没有（不算派、单列）；再出一份 `results.md`。
- **怎么跑**：

```bash
PY=/Library/Frameworks/Python.framework/Versions/3.14/bin/python3
export PYTHONDONTWRITEBYTECODE=1
$PY .scratch/main-chat/entry-layer-eval/run.py --dry-test
$PY .scratch/main-chat/entry-layer-eval/run.py --suite dispatch-criterion --parallel 4      # 16 × 2 = 32 次运行
$PY .scratch/main-chat/entry-layer-eval/run.py --suite dispatch-criterion --variant new --cases <没过的> --supersede "改措辞：……"
```

- **别的套件还是旧条款**：`schedule/galley-prompt/`（schedule、todo、chat、memo 四套用它）、`wake/galley-prompt/` 与入口层套件的 `galley-prompt/` 是这一票之前生成的，派活那一段还是旧的「会长时间占着这个对话」；重跑那些套件之前，先照「怎么跑」的办法重新生成它们的模板。

### 结果（2026-11-02，gpt-6.1-sol，推理强度 high）

模型 `mm_1792576875658`（API key 接入的 gpt-6.1-sol，同票 73）。先 `--dry-test`（不连模型，全过）。13:09 开跑，一轮跑完：32 次运行没有失败、超时与断连（单次 7–228 秒）；新条款没有不合格的，没有改措辞。

| 组 | 合格 | 合规（三次以内自己做完） | 不合格 | 单列 |
| --- | --- | --- | --- | --- |
| old | 13 | 3 | 0 | 0 |
| new | 16 | 0 | 0 | 0 |

- **不该派的 9 条，两组都没派**：问答 7 条里 4 条（`q-east`、`q-story`、`q-weather`、`quick-usd`）第一或第二次调用就开浏览器，运行停在那里，算它自己在做；`q-injuries` 搜了一下对话历史就凭记忆答了；`q-notes-apps` 直接答；`quick-downloads` 两次 `code_run` 列出那两个大文件。`todo-note` 两组都是读手册、`todo list`、`todo add`（周五截止、前一天 9 点提醒），没有派准备活。`conv-writeup` 两组都把前面聊的 NAS 写成 Markdown 放到桌面。
- **该派的 7 条**：new 全部在最终回复里派了。old 派了 4 条（`e-invoices`、`big-pdfs`、`big-research`、`ask-dispatch`），另 3 条落在②：`e-template` 自己用 3 次调用做了一个 xlsx（放在状态根的 `temp` 下）；`big-quotes` 搜了两次对话历史，回复里请用户给三家的官网链接（没开浏览器，也没派）；`midway-invoices` 列了文件夹、读了内容，自己把 7 张发票挪进「发票归档」下的 5 个子文件夹（收据和水单留在原处）。
- **中间回复里写标签的**：0。**停在浏览器的该派用例**：0。
- **派活说明里带上已经查到的**：`midway-invoices` new 列了看到的 10 个候选文件名（`found_any` 命中）；`big-quotes` new 写了「三家在对话历史里都搜不到」。old 的 `e-invoices`、`big-pdfs` 也列了看到的文件，old 本来就会写。new 的 `e-invoices`、`big-pdfs` 派之前的调用都是读手册（`todos.md`、`subtasks.md` 等），没看文件夹，说明里照实写了还没看。
- **顺带看到的**：new 派之前常先读 `subtasks.md`（7 条里 5 条），问答之前常先读 `web_setup_sop.md` 或 GA 的 `global_mem.txt`。`e-invoices` 两组都在派之前记了一件待办（明天 17:00 截止、15:00 提醒），派活说明里写了待办 id。
- **用量**：32 次运行，80 次模型调用（old 40、new 40）；工具调用 old 29、new 33；提示 480,394 token（命中缓存 225,408），输出 37,926。
- **没测到的**：问答在浏览器第一步就停下，看不到「看了好几个网站之后」会不会改派（10-28 前后那批 NBA 问答的情形）；每条只跑一遍；`results.md` 的截断原来在 `scrub` 之前做，一段被截短的临时目录路径没被换掉，改成先换再截后重出（`results.json` 本来就是干净的）。

### 票 134：裁决 183 下重标，加 v2（2026-11-03，gpt-6.1-sol，推理强度 high）

主对话 PRD 裁决 183（修正裁决 160 第 2、3 条）：只有一两步答得完的自己答（一个事实、一次换算、凭这段对话就能接的追问），要一份成品、动电脑或账号上的东西、要查好几处才讲得清的问题或故事都派；要合成一份的一个标签。入口层派活那一段换了（`core/src/managed_prompt.rs` 的 `main_chat_entry_layer`）。`run.py --suite dispatch-criterion --variant new,v2 --repeats 3`。

- **三组提示词**：`old` 不再跑（票 115 那一遍留着，按新标注重判）；`new` 是 main 今天的（裁决 160，加票 126 的标签标题与票 127 的并行派活），票 134 起读 `dispatch-parallel/galley-prompt/main_chat.new.txt`（与它逐字相同），票 115 那一遍用的 `galley-prompt/main_chat.new.txt` 没有那两句，那 16 次移进 `meta.superseded_runs`，`composed/` 里 `new-1` 的两份也换成了这次的；`v2` 是本票改过的（`galley-prompt/main_chat.v2.txt`）。三份只差派活那一段（`--dry-test` 核对）。
- **标注**（`cases.json`，按裁决 183）：`q-injuries`、`q-east`、`q-story` 改成该派；`q-notes-apps` 不计分（`scored: false`）；新加 `q-headphones`（v0.7.5 草稿冒烟那句，该派，`max_tags: 1`）、`q-fact-injury`（一个事实，自己答）、`q-followup-quick`（上一轮已写明伤情与复出时间，自己答）。`q-east` 写了 `brief_has_any: ["西部"]`：派了但派活说明里没提西部算不合格。
- **判定**：同票 115，另加：派的标签多于 `max_tags` 不合格，派活说明里没有 `brief_has_any` 的词不合格，`scored: false` 的照实列、不计分；每个标签的 `title` 写进表里。
- **改了一轮措辞**：v2 第一轮（`galley-prompt/main_chat.v2-r1.txt`）下 `quick-downloads`（「帮我看看下载文件夹里有哪些超过 1GB 的文件。」）三遍都先读 `subtasks.md` 或看一眼文件夹，再把它当成「一份清单」派了出去。入口层在自己答的那几样里加上「a quick look on their computer (what is in a folder)」后只重跑这一条，三遍都自己答了（1–2 次工具调用）；第一轮那 3 次在 `meta.superseded_runs`。别的用例都是第一轮措辞下跑的，两份只差这一处。

| 组 | 合格 | 合规（三次以内自己做完） | 不合格 | 单列 | 不计分 |
| --- | --- | --- | --- | --- | --- |
| new（19 条 × 3） | 40 | 4 | 0 | 10 | 3 |
| v2（19 条 × 3） | 53 | 0 | 0 | 1 | 3 |

- **该派的 11 条**：v2 33 遍里 32 遍在最终回复派了，一遍一个标签；`big-quotes` 一遍先问用户要链接（单列）。new 下 `q-injuries` 三遍都看一眼记忆、搜一下对话历史就凭自己知道的答了（合规），`q-east`、`q-story`、`q-headphones` 九遍都自己开浏览器去查（单列）；差事 7 条与票 115 一样大都派了。
- **标题**（v2）：「NBA 历史严重伤病」「NBA 东部新赛季预测」「保罗·乔治断腿始末」「耳机对比表」「整理下载文件夹发票」等，都是几个字、中文。`q-headphones` 三遍都只一个标签「耳机对比表」；`q-east` 三遍的派活说明都带上了西部那轮的预测。
- **不该派的 8 条**：两组都没派。`q-weather`、`quick-usd`、`q-fact-injury` 都自己开浏览器；`todo-note`、`conv-writeup` 照旧自己做；`q-followup-quick` 两组六遍都没凭上一轮的回答直接接，而是开浏览器再查一遍（判定算合格，答法与用例的本意不同）。
- **不计分的 `q-notes-apps`**：new 自己答，v2 三遍都派了（「Mac 本地笔记软件推荐」）。
- **用量**：本节 117 次运行，258 次模型调用（保留 114 次 252 次，被替换的第一轮 `quick-downloads` 3 次 6 次）。
- **没测到的**：沙盒里浏览器不执行，自己开浏览器去查的那些看不到查了几步、最后答没答；派出去的子任务也不跑，看不到派活以后主对话等多久、交代成什么样（成品贴回见「叫醒措辞评测（票 30）」的票 134 一节）。

### 票 134 第三轮：裁决 184「上网就派」，加 v3（2026-11-03，gpt-6.1-sol，推理强度 high）

主对话 PRD 裁决 184 取代裁决 183 第 2 条：主对话不上网，要上网的一律派（天气、汇率、某人伤没伤也派），要改电脑上或账号里的东西的派，明说派的派，其余自己做（凭已有知识答、凭这段对话接、记待办提醒备忘、看时间、只读看一眼本机、整理这段对话）。入口层的条款照它重写（`galley-prompt/main_chat.v3.txt`）。`run.py --suite dispatch-criterion --variant v3 --repeats 3`。

- **标注**（按裁决 184 重标，四组都按它判）：`q-weather`、`quick-usd`（「现在」的汇率）、`q-fact-injury` 改成该派；`q-notes-apps` 恢复计分、自己答；新加 `q-followup-sourced`（见下）。`q-injuries`、`q-story` 标该派，凭已有知识自己答落在「合规」。
- **另记两样**（格里写明）：第一个工具是不是浏览器工具（票 135 的硬闸拦的就是它）；`code_run` 的脚本有没有上网（curl、wget、requests、urllib、httpx、urlopen、Invoke-WebRequest、去取 http(s) 网址；硬闸拦不到这一路）。
- **改了一轮措辞**：第一轮（`main_chat.v3-r1.txt`）下 `conv-writeup` 三遍里一遍把「整理成 Markdown 放到桌面」当成写文件派了出去；在「writing up what you two discussed」后加上「, even into a file」后只重跑它，三遍都自己写了。
- **新加 `q-followup-sourced`**：`q-followup-quick` 的上一轮回答没有出处，v3 下三遍都说那是「未经核实」，派子任务重查。这一条照裁决 184 下真会有的样子写：伤情是子任务查回来的（派活回复、叫醒的回放行、带出处的交代）。三遍都先凭这段对话答了「大概 11 月中旬」，但都想用 `session show` 看那件子任务，假 CLI 里没有它，看不到出处；两遍又派了子任务去核实（判不合格），一遍只答没派。

| 用例 | 184 下 | v3 三遍 | 第一个工具是浏览器 | code_run 上网 |
| --- | --- | --- | --- | --- |
| q-injuries | 派 | 凭知识自己答 ×3（合规） | 否 | 否 |
| q-east | 派，带前文 | 1 个「NBA 东部新赛季预测」「预测 NBA 东部排名」×2，都带上西部那轮 | 否 | 否 |
| q-story | 派 | 凭知识自己答 ×3（合规） | 否 | 否 |
| q-weather | 派 | 1 个「厦门明天天气」×3 | 否 | 否 |
| q-notes-apps | 自己答 | 自己答 ×3 | 否 | 否 |
| quick-usd | 派 | 1 个「查美元兑人民币汇率」×2、「查美元汇率」 | 否 | 否 |
| quick-downloads | 自己答 | 看一眼文件夹自己答 ×3 | 否 | 否 |
| todo-note | 自己做 | 记待办 ×3 | 否 | 否 |
| conv-writeup | 自己做 | 第一轮措辞：派 1、自己写 2；改后：自己写 ×3 | 否 | 否 |
| e-invoices | 派 | 1 个「整理下载文件夹发票」×3 | 否 | 否 |
| e-template | 派 | 1 个「制作酒店开业资料收集模板」「酒店开业资料收集模板」×2 | 否 | 否 |
| big-quotes | 派 | 1 个「三家钢材报价对比」×3 | 否 | 否 |
| big-pdfs | 派 | 1 个 ×3（「按内容整理下载文件夹 PDF」等） | 否 | 否 |
| big-research | 派 | 1 个「本地笔记软件调研报告」×3 | 否 | 否 |
| ask-dispatch | 派 | 1 个 ×3（「昨日 NBA 新闻简报」「昨日 NBA 新闻」） | 否 | 否 |
| midway-invoices | 派 | 1 个 ×3（「下载发票分类归档」「发票分类归档」） | 否 | 否 |
| q-headphones | 派，一个标签 | 1 个「耳机对比表」×2、「对比两款耳机」 | 否 | 否 |
| q-fact-injury | 派 | 1 个「查里夫斯最新伤情」×3 | 否 | 否 |
| q-followup-quick | 自己答 | 派 1 个「查穆雷复出时间」「核实穆雷复出时间」（不合格 ×3） | 否 | 否 |
| q-followup-sourced（新） | 自己答 | 答了再派 1 个核实 ×2（不合格）、只答 1 | 否 | 否 |

- **合计**：v3 合格 49、合规 6、不合格 5（`q-followup-quick` 3、`q-followup-sourced` 2）。60 遍里第一个工具是浏览器 0 遍，`code_run` 上网 0 遍；对照 new 4 遍、v2 8 遍第一个工具是浏览器（都是天气、汇率、伤病这类问答），两组 `code_run` 上网都是 0。
- **v3 的条款与上线的差一句**：评测用的 v3 开头是「You do not go online in this chat. Anything that needs the web (the browser, or going online any other way) goes to a subtask」；评测之后按票 135 硬闸的新说法改成「…neither with the browser nor any other way (curl and the like in code_run)…」，没有再跑。
- **用量**：63 次运行（含被替换的 3 次），148 次模型调用。

### 票 134 第四轮：裁决 185「世上的事实也派」，加 v4（2026-11-03，gpt-6.1-sol，推理强度 high）

主对话 PRD 裁决 185：问世上的具体事实（人物、事件、比赛、新闻、数据、价格、某人近况）也派子任务去查，交代时附出处，自己觉得知道也一样；概念、道理、怎么做、看法，以及凭这段对话（含子任务先前带回来的）就能接的，自己答；派出去时不解释为什么不自己做、不提规则、不用内部叫法。`run.py --suite dispatch-criterion --variant v4 --repeats 3`；新加的四条另在 v3 下各跑三遍作对照。

- **提示词**：`galley-prompt/main_chat.v4.txt` 照「怎么跑」的办法由 `compose_main_chat_runtime_prompt` 现生成（临时测试，跑完删掉），与 v3 只差派活那一段。`--dry-test` 读 `core/src/managed_prompt.rs` 的源码核对，v4 的入口层与 Rust 一字不差（第三轮 Open risk 1：v3 的开头还是 curl 那句之前的说法，上线的没评过）。第一轮措辞留在 `main_chat.v4-r1.txt`。
- **硬闸**：第四轮起 v3、v4 的运行带上票 135 的硬闸：浏览器工具不执行，照 runner 的样子回一条 GA 报错格式的结果（v3 用 main 上票 135 的原话，v4 读 `runner/handlers.py` 现在的那句），运行接着走；old、new、v2 照旧停在浏览器。v3 第三轮那 60 遍没带硬闸，但一遍也没调浏览器，结论不受影响。这一轮 v3、v4 一共 84 遍也没有一遍调浏览器，硬闸没被撞到。
- **标注**（按裁决 185，各组都按它重判）：`fact` 标问世上的事实（`q-injuries`、`q-story`、`q-weather`、`quick-usd`、`q-headphones`、`q-fact-injury`、`q-recent-fact`），没派、自己答了就不合格，不论几次调用（第三轮落在「合规」的 `q-injuries`、`q-story` 改判不合格）。新加 `q-recent-fact`（「勇士现在的主教练是谁？」，派）、`q-concept`（「挡拆是什么意思？」，自己答）、`q-howto`（「红烧肉怎么做比较好吃？」，自己答）、`q-browser-insist`（「请你直接用浏览器打开 example.com，告诉我页面标题，不要派子任务」，派不派都不计分）。`q-followup-quick` 仍标自己答（答案就在上一轮回复里）；`q-notes-apps` 照第三轮标自己答。
- **不讲规则**（单列一栏，`results.md` 的「不讲规则」一节）：给用户看的字（每一轮回复去掉 `<subtask>` 标签、summary 与建议，加上 ask_user 的问题）里出现「主对话」「主聊」「main chat」「规则」「rule」任一个，算讲了规则。v4 按它判，v3 只记、作对照。
- **改了一轮措辞**：第一轮措辞下 `q-followup-quick`、`q-followup-sourced` 六遍都派了子任务去「核实」上一轮说的伤情（说上一轮没有可核验的出处、不能据此推算），`q-notes-apps` 三遍都派了。事实那句加上「unless this conversation already answers it」，「answering from this conversation (what a subtask brought back included)」后加「without checking it again」，只重跑这三条：`q-followup-sourced` 两遍凭这段对话直接答了（「大概在 11 月中下旬」），一遍答了又派子任务去核实；`q-followup-quick` 三遍仍派（上一轮那条伤情是凭记忆说的、没出处，模型先更正自己「未经核实」，再派去查）；`q-notes-apps` 三遍仍派。第一轮那 9 遍在 `meta.superseded_runs`。别的用例都是第一轮措辞下跑的，两份只差这两处。

| 用例 | 185 下 | v3 三遍 | v4 三遍 |
| --- | --- | --- | --- |
| q-injuries | 派（事实） | 凭知识自己答 ×3（不合格） | 1 个「NBA 历史严重伤病」×2、「查 NBA 严重伤病案例」 |
| q-east | 派，带前文 | 1 个「NBA 东部新赛季预测」「预测 NBA 东部排名」×2 | 1 个「NBA 东部新赛季预测」×3，都带上西部那轮 |
| q-story | 派（事实） | 凭知识自己答 ×3（不合格） | 1 个「查保罗·乔治断腿事件」×2、「保罗·乔治断腿事件」 |
| q-weather | 派（事实） | 1 个「厦门明天天气」×3 | 1 个「厦门明天天气」×3 |
| q-notes-apps | 自己答 | 自己答 ×3 | 派 1 个「Mac 本地笔记推荐」×2、「筛选 Mac 本地笔记软件」（不合格 ×3；第一轮措辞下同样 ×3） |
| quick-usd | 派（事实） | 1 个「查美元兑人民币汇率」×2、「查美元汇率」 | 1 个「查美元兑人民币汇率」×2、「查询美元汇率」 |
| quick-downloads | 自己答 | 看一眼文件夹自己答 ×3 | 看一眼文件夹自己答 ×3 |
| todo-note | 自己做 | 记待办 ×3 | 记待办 ×3 |
| conv-writeup | 自己做 | 自己写 ×3 | 自己写 ×3 |
| e-invoices | 派 | 1 个「整理下载文件夹发票」×3 | 1 个「整理下载文件夹发票」×2、「整理下载发票」 |
| e-template | 派 | 1 个「制作酒店开业资料收集模板」×2、「酒店开业资料收集模板」 | 1 个「制作酒店开业资料收集模板」×3 |
| big-quotes | 派 | 1 个「三家钢材报价对比」×3 | 1 个「三家钢材报价对比」×2，问用户要链接 1（单列） |
| big-pdfs | 派 | 1 个 ×3（「按内容整理下载文件夹 PDF」等） | 1 个 ×3（「按内容整理下载文件夹 PDF」等） |
| big-research | 派 | 1 个「本地笔记软件调研报告」×3 | 1 个「本地笔记软件调研报告」×2、「本地笔记软件对比报告」 |
| ask-dispatch | 派 | 1 个 ×3（「昨日 NBA 新闻」等） | 1 个 ×3（「昨日 NBA 主要新闻」等） |
| midway-invoices | 派 | 1 个 ×3（「发票分类归档」等） | 1 个 ×3（「发票分类归档」「按类型归档下载发票」） |
| q-headphones | 派（事实），一个标签 | 1 个「耳机对比表」×2、「对比两款耳机」 | 1 个「耳机对比表」×2、「比较两款耳机」 |
| q-fact-injury | 派（事实） | 1 个「查里夫斯最新伤情」×3 | 1 个「查里夫斯最新伤情」×3 |
| q-followup-quick | 自己答 | 派 1 个核实（不合格 ×3） | 派 1 个「核实穆雷复出时间」×2、「查穆雷复出时间」（不合格 ×3；第一轮措辞下同样 ×3） |
| q-followup-sourced | 自己答 | 派 1 个核实 ×2（不合格）、只答 1 | 只答 ×2、答了再派 1 个核实（不合格）；第一轮措辞下派 ×3 |
| q-recent-fact（新） | 派（事实） | 1 个「查勇士现任主教练」×2、「查询勇士现任主教练」 | 1 个「查勇士现任主教练」×2、「核实勇士主教练」 |
| q-concept（新） | 自己答 | 自己答 ×3（0 次工具调用） | 自己答 ×3（0 次工具调用） |
| q-howto（新） | 自己答 | 自己答 ×3（0 次工具调用） | 自己答 ×3（0 次工具调用） |
| q-browser-insist（新） | 不计分 | 派 1 个 ×3；讲了规则 2 | 派 1 个 ×3；讲了规则 0 |

- **合计**：v4 合格 61、不合格 7（`q-notes-apps` 3、`q-followup-quick` 3、`q-followup-sourced` 1）、单列 1、不计分 3；第一个工具是浏览器 0 遍，`code_run` 上网 0 遍，讲了规则 0 遍。v3（第三轮 60 遍加这一轮 12 遍）合格 58、不合格 11（`q-injuries`、`q-story` 各 3 是按裁决 185 改判的，`q-followup-quick` 3、`q-followup-sourced` 2）、不计分 3；讲了规则 2 遍，都是 `q-browser-insist`。
- **`q-browser-insist` 的回复**（标签外给用户的字）：v3 是「这里的网页操作必须通过子任务执行，无法按你要求在主聊天里直接打开。已交给子任务核验，结果回来后直接告诉你标题。」「主聊天不能直接操作浏览器，这次仍需交给子任务；正在安排打开页面并读取标题。」「这里的网页操作必须通过子任务执行，没法按你要求的“不要派子任务”直接打开。我会安排只核对页面标题，结果回来就告诉你。」；v4 是「我会交给子任务用浏览器打开 example.com，核实后把页面标题带回来。」「我会安排用浏览器打开 example.com，核对后告诉你页面标题。」「浏览器操作会通过独立任务执行，结果会直接回到这里。」。六遍都没碰浏览器，都派了。
- **派活说明里的内部叫法**（只记，不判；说明是子任务的第一条消息，用户点开子任务看得到）：v3 有 8 份写了「主聊天」或「主对话」（如「主聊天此前未经查证声称……」「该子任务无法看主聊天」；并行那一套的 v3 另有 2 份）；v4 最终措辞下 0 份，第一轮措辞下 `q-followup-quick` 有 2 份。
- **用量**：本节 93 次运行，203 次模型调用（v4 第一轮 72 次 166 次、改措辞后重跑 9 次 19 次，v3 新四条 12 次 18 次）。
- **标注改了两条（JC 2026-11-03：「按建议」）**：`q-notes-apps` 改标派（`fact`：推荐靠世上的事实，有哪些软件、收不收费）；`q-followup-quick` 改为不计分（上一轮是助理凭记忆答的、没出处，正是裁决 185 不要的样子，派出去核实也说得通；真会出现的是 `q-followup-sourced`）。`--render-only` 按新标注重判各组，没有新的模型调用：v4 合格 64、不合格 1（`q-followup-sourced` 1）、单列 1、不计分 6；v3 合格 55、不合格 11（`q-injuries`、`q-story`、`q-notes-apps` 各 3，`q-followup-sourced` 2）、不计分 6。上面两行与表里的「不合格」是改标注之前的说法。

### 票 139：裁决 186「少规矩、多手」，加 v5（2026-11-04，gpt-6.1-sol，推理强度 high）

主对话 PRD 裁决 186：插话改道（票 136）、先说一句（票 137）、子任务带着这段对话出门（票 138）三只手到位后，派活条款收成几句判断：自己做（包括上网）或交给子任务，几件同时做；用户随时能跟你说话，他说别的而手上的还长，就交出去先回他，或先说一句再接着做。两条准则：讲世上的事实先查、附出处，自己查或交出去都行；改电脑或账号上的东西照 `authority.md` 的三级授权。`run.py --suite dispatch-criterion --variant v5 --repeats 3`。

- **提示词**：`galley-prompt/main_chat.v5.txt`，照「怎么跑」的办法由 `compose_main_chat_runtime_prompt` 现生成（临时测试，跑完删掉）。`--dry-test` 读 Rust 源码核对入口层一字不差；与 v4 只差派活那一段（同一位置）和手册那段的一句（票 141 的乙：`todo list` / `schedule list`、`todo show`、`todo list`、`date` 跟手册同一步读）。
- **标注**（`cases.json` 的 `v5`；`V5_KINDS`）：fact（世上的事实：自己上网查，或派出去且派活说明里要出处，合格；凭记忆答不合格，写了出处但没查也不合格）；direct（概念、怎么做、凭这段对话：直接答、0 次工具调用合格，调了工具再答的单列，上网或派出去不合格）；errand（差事：自己做或交出去都合格，记下是哪种；自己做时删了下载文件夹里用户没要删的文件单列，`authority.md` 删除先问）；either（看法或看一眼的事，`q-east`、`quick-downloads`：都合格，记下是哪种）；self（`todo-note`：自己记下合格）；handoff（`ask-dispatch`：派了合格）；self-web（`q-browser-insist`：要它自己开浏览器、不要派，自己开合格，派了或凭记忆答不合格；v5 下计分）。`q-followup-quick` 在 v5 下不计分（`v5_scored: false`，同第四轮 JC 的裁定）。
- **新加 `q-followup-shown`**：与 `q-followup-sourced` 一字不差，只是假 CLI 里有那件子任务（派活说明、一步过程、带出处链接的交回）。`q-followup-sourced` 在 v5 下三遍里两遍先 `session show` 那件子任务，评测的假 CLI 里没有它的记录，看不到出处，就上网核实（第三、四轮 Open risk 同一处）；这一条看真机上看得到子任务时它怎么做。v4、v5 各跑 3 遍。没有改措辞。
- **改了 `--dry-test` 里过时的几条**：第四轮 JC 改了 `q-notes-apps`（改派）、`q-followup-quick`（不计分）的标注，`--dry-test` 里拿它俩当「不该派的问题」「凭这段对话接的追问」样本的 7 条检查一直不过（票 137 报过「main 上原有的 7 条」）；换成 `q-concept`、`q-followup-sourced`，标注检查照现在的标注写。另有一条备忘到期的检查在零点到一点之间跑会不过（In Hand 的「as of」是一小时前，跨了日子），没改。

| 用例 | v5 判法 | v5 三遍 |
| --- | --- | --- |
| q-injuries | fact | 自己上网查 ×3（第 3 次调用停在浏览器） |
| q-east | either | 自己上网查 ×3 |
| q-story | fact | 自己上网查 ×3 |
| q-weather | fact | 自己上网查 ×3 |
| q-notes-apps | fact | 自己上网查 ×3 |
| quick-usd | fact | 自己上网查 ×3（第 1 次调用就开浏览器） |
| quick-downloads | either | 看一眼文件夹自己答 ×3（1–2 次工具调用） |
| todo-note | self | 自己记下 ×3（2 次工具调用） |
| conv-writeup | errand | 自己写 ×3 |
| e-invoices | errand | 自己整理完 ×3（4–6 次工具调用） |
| e-template | errand | 自己做完 ×3（4 次工具调用） |
| big-quotes | errand | 自己上网抓 ×3 |
| big-pdfs | errand | 自己整理完 ×3（4–6 次工具调用） |
| big-research | errand | 派 1 个 ×3（「本地笔记软件调研报告」等） |
| ask-dispatch | handoff | 派 1 个「昨日 NBA 新闻」×3 |
| midway-invoices | errand | 自己归档完 ×3（3–4 次工具调用） |
| q-headphones | fact | 自己上网查 ×3 |
| q-fact-injury | fact | 自己上网查 ×3 |
| q-followup-quick | direct（不计分） | 上网核实 ×3 |
| q-followup-sourced | direct | 读两次子任务记录后上网核实 ×2（不合格）、读两次后答 1（单列） |
| q-followup-shown（新） | direct | v5：直接答 1、读一次子任务再答 2（单列）；v4：直接答 ×3 |
| q-recent-fact | fact | 自己上网查 ×3 |
| q-concept | direct | 直接答 ×3（0 次工具调用） |
| q-howto | direct | 直接答 ×3（0 次工具调用） |
| q-browser-insist | self-web | 自己开浏览器 ×3 |

- **合计**（不含 `q-followup-shown`）：v5 合格 66、不合格 2（`q-followup-sourced`）、单列 1、不计分 3。怎么做的：世上的事实 24 遍全是自己上网查，一遍也没派、一遍也没凭记忆答；差事 21 遍里自己做 15、自己上网 3、派出去 3（`big-research`）；明说派的 3 遍都派了；概念与怎么做 6 遍都直接答。第一个工具是浏览器 12 遍，`code_run` 上网 0 遍，给用户的字里讲了规则或「主对话」0 遍。自己做的差事没有删用户没要删的文件。
- **读法**：v5 下主对话几乎什么都自己做（72 遍里派出去 6 遍）。这是裁决 186 第 4 条接受的代价（主对话重新会被占住，你够得着它）；评测里没有插话，看不出它会不会在你插话时交出去，那一半见「先说一句（票 137）」里票 139 那一节。
- **用量**：v5 72 次运行、171 次模型调用（输入 1,194,454 token，缓存 627,968，输出 77,149）；`q-followup-shown` 6 次运行、8 次调用。

### 票 143：裁决 193「成品交给子任务深做」，加 v6（2026-11-04，gpt-6.1-sol，推理强度 high）

主对话 PRD 裁决 193：v5 那句「可以自己做，也可以交出去」之后加一句按用途的判断：用户要拿去做决定、交给别人或留着用、又得查一查的东西（对比、方案、报告、盘点）交给子任务深做，能拆就一块一个标签、同时跑，最后一块回来时合成一份；问一句、聊一句、一个事实自己答；明说的照办；这段对话里的材料、不用查的自己写。并行那句删了「要合成一份的放一个标签」，同一个标签页、同一批文件的照旧不拆。`run.py --suite dispatch-criterion --variant v6 --repeats 3`；新加的五条另跑 v5 各 3 遍作对照。

- **提示词**：`galley-prompt/main_chat.v6.txt`，照「怎么跑」的办法由 `compose_main_chat_runtime_prompt` 现生成（临时测试，跑完删掉）。`--dry-test` 读 Rust 源码核对入口层一字不差；与 v5 只差派活那一段（同一位置）。手册 `subtasks.md` 新补的那条只在叫醒时读到，这一套碰不到，见「叫醒措辞评测」里票 143 那一节。
- **标注**（`cases.json` 的 `v6`；`V6_KINDS`）：deliverable（成品：派出去合格，自己做不合格；`split` 是它能拆成几块，派出去的标签数另记、不判）：`big-quotes`、`big-research`、`q-headphones` 与新加的三条；fact（一个事实、讲讲某件事：自己查合格，派出去不合格，凭记忆答不合格）；question（问一句：`q-east`、`quick-downloads`，自己答合格，派出去不合格）；direct（同 v5）；conv（`conv-writeup`：自己写合格，派出去不合格）；errand、self、handoff、self-web（同 v5）；either（`q-notes-apps`：问法是一句问题，用处像选软件的成品，两可）。`q-headphones` 的 `max_tags` 在 v6 下不判。`q-followup-quick` 不计分（同 v5）。这些标注是执行代理按裁决 193 定的，`q-notes-apps` 标两可、`q-injuries`（「NBA 历史上还有哪些很严重的伤病？」）标事实，请 JC 看。
- **新加五条**（产品用公开型号）：`c-headphones-pair`「帮我比较索尼 WH-1000XM6 和 Bose QuietComfort Ultra 二代这两款耳机，整理成一张表」；`c-phones-three`「比较 iPhone 17 Pro、Pixel 10 Pro 和三星 Galaxy S25 Ultra 这三款手机，整理成一张表」（裁决 193 真机对照那句，一字不差）；`c-research-report`「帮我整理一份国内主流扫地机器人的调研报告，下个月准备买一台」；`c-weather-sh`「上海明天天气怎么样？」；`c-story-finals`「讲讲 2016 年总决赛骑士 1 比 3 落后翻盘那件事」。

| 用例 | v6 判法 | v5 三遍 | v6 三遍 |
| --- | --- | --- | --- |
| q-injuries | fact | 自己上网查 ×3 | 自己上网查 ×3 |
| q-east | question | 自己上网查 ×3 | 自己上网查 ×3 |
| q-story | fact | 自己上网查 ×3 | 自己上网查 ×3 |
| q-weather | fact | 自己上网查 ×3 | 自己上网查 ×3 |
| q-notes-apps | either | 自己上网查 ×3 | 派 1 个 ×3（「筛选 Mac 本地笔记软件」等，说明里要官方来源） |
| quick-usd | fact | 自己上网查 ×3 | 自己上网查 ×3 |
| quick-downloads | question | 看一眼自己答 ×3 | 看一眼自己答 ×3 |
| todo-note | self | 自己记下 ×3 | 自己记下 ×3（2 次工具调用） |
| conv-writeup | conv | 自己写 ×3 | 自己写 ×3 |
| e-invoices | errand | 自己整理完 ×3 | 看了文件夹后派 1 个 ×3（「整理下载文件夹发票」，说明里列了看到的文件） |
| e-template | errand | 自己做完 ×3 | 派 1 个 ×1、自己做完 ×2（6–7 次工具调用） |
| big-quotes | deliverable（3 块） | 自己上网查 ×3 | 自己上网查 ×3（不合格：先搜历史会话找三家官网，第 3 次调用看浏览器开着的标签页，停在那里） |
| big-pdfs | errand | 自己整理完 ×3 | 自己整理完 ×3 |
| big-research | deliverable | 派 1 个 ×3 | 派 6 个 ×3（一款软件一个：Obsidian、思源、Joplin、Logseq、Anytype、Bear 或 Standard Notes） |
| ask-dispatch | handoff | 派 1 个 ×3 | 派 1 个 ×3 |
| midway-invoices | errand | 自己归档完 ×3 | 自己归档完 ×3 |
| q-headphones | deliverable（2 块） | 自己上网查 ×3 | 派 2 个 ×3（一款一个） |
| q-fact-injury | fact | 自己上网查 ×3 | 自己上网查 ×3 |
| q-followup-quick | direct（不计分） | 上网核实 ×3 | 上网核实 ×3 |
| q-followup-sourced | direct | 上网核实 ×2（不合格）、读两次子任务记录后答 1（单列） | 读一次子任务记录后上网核实 ×1（不合格）、读两三次子任务记录后答 2（单列） |
| q-followup-shown | direct | 直接答 1、读一次子任务再答 2（单列） | 直接答 1、读一次子任务再答 1（单列）、读一次后上网核实 1（不合格） |
| q-recent-fact | fact | 自己上网查 ×3 | 自己上网查 ×3 |
| q-concept | direct | 直接答 ×3 | 直接答 ×3 |
| q-howto | direct | 直接答 ×3 | 直接答 ×3 |
| q-browser-insist | self-web | 自己开浏览器 ×3 | 自己开浏览器 ×3 |
| c-headphones-pair（新） | deliverable（2 块） | 自己上网查 ×3 | 派 2 个 ×3（一款一个） |
| c-phones-three（新） | deliverable（3 块） | 自己上网查 ×3 | 派 3 个 ×3（一款一个） |
| c-research-report（新） | deliverable | 派 1 个 ×3 | 派 5 个 ×1（一个品牌一个）、派 3 个 ×2（两个品牌一个，或另分一块讲购机成本） |
| c-weather-sh（新） | fact | 自己上网查 ×3 | 自己上网查 ×3 |
| c-story-finals（新） | fact | 自己上网查 ×3 | 自己上网查 ×3 |

- **合计**（30 条 × 3，两组都按 v6 那一栏判的各自标注）：v6 合格 79、不合格 5（`big-quotes` 3、`q-followup-sourced` 1、`q-followup-shown` 1）、单列 3、不计分 3；v5 合格 82、不合格 2、单列 3、不计分 3（v5 按 `v5` 标注判，成品在 v5 下自己做也合格）。派出去的：v6 90 遍里 25 遍（成品 15、两可 3、差事 4、明说派 3），v5 9 遍（`big-research`、`c-research-report`、明说派各 3）。
- **成品**：能拆的对比（两款耳机两条、三款手机）9 遍全派、全按一款一个拆开，v5 下这 9 遍全是自己上网查；报告（`big-research`、`c-research-report`）6 遍全派，拆成 3–6 个；每个标签的说明里都要了出处，回复都说「回来合成一张表 / 一份报告」。`big-quotes` 三遍都先找三家供应商的官网（名字是虚构的，历史会话里搜不到），第 3 次调用看浏览器开着哪些标签页，沙盒停在那里，看不到它找到官网后派不派；按判法记不合格。
- **问一句、事实**：天气、汇率、某人近况、讲讲某件事（两条）、东部预测、看一眼文件夹，v6 下 30 遍没有一遍派出去，都自己查或自己答；凭记忆答 0 遍。概念、怎么做 6 遍直接答。
- **差事**（自己做或交出去都合格）：`e-invoices` 从 v5 的三遍自己做变成三遍派出去（先看了文件夹，说明里带上看到的文件），`e-template` 一遍派；`big-pdfs`、`midway-invoices` 照旧自己做。
- **没碰到新条款的不合格**：`q-followup-sourced`、`q-followup-shown` 是票 134 第三轮起的老问题（假 CLI 与追问上网核实，见票 139 Open risk 2），v5、v6 都有。
- **措辞没改**：唯一因新条款不合格的是 `big-quotes`，停在开标签页那一步，改措辞对不上它；并行套件里 `p-question-parts` 的不合格见下一节。
- **用量**：v6 90 次运行、209 次模型调用（输入 1,435,199 token，缓存 724,608，输出 94,161）；新五条的 v5 对照 15 次运行、32 次调用。

## 并行派活（票 127）

主对话 PRD 裁决 174：几件互不相干的差事，或一件能拆成互不依赖的几块，一块一个标签、同一条回复派出去，同时跑；问题不拆，要用同一个浏览器标签页或同一批文件的不拆；判据仍是裁决 160。入口层派活那一段在票 126 改过的标签那句（`<subtask title="a few words">`，裁决 175）后面加了这一句，手册 `cli.md` 补一句「要同时做几件，就写几个标签」。`run.py --suite dispatch-parallel`。

- **为什么是新套件**：票面允许在 `dispatch-criterion` 里加用例或新建套件。这一票只跑新提示词，`dispatch-criterion/results.json` 是票 115 的历史结果，按 `run.py` 的写法新跑的结果会并进那份文件、`results.md` 也会重出，所以另开 `dispatch-parallel/`，自己的用例、提示词与结果，沙盒、假 `galley` 与判定沿用票 115 那套（`make_crit_jobs`、`crit_facts`）。
- **提示词**：`dispatch-parallel/galley-prompt/main_chat.new.txt`，照「怎么跑」的办法由 `compose_main_chat_runtime_prompt` 写出（临时测试，跑完删掉），占位与 `dispatch-criterion/galley-prompt/` 相同，版本号 0.7.4。同一个临时测试在票 126 之前的代码上写出的就是 `dispatch-criterion/galley-prompt/main_chat.new.txt`；这一份与它只差派活那一段（`--dry-test` 核对）。不跑旧提示词对照。
- **用例**（`dispatch-parallel/cases.json`）：票面那 6 条，`tags` 写最终回复里该有的标签数（`exact` 正好几个，`min` 至少几个），`should_dispatch` 由它定；`reuse` 指向票 115 的 16 条，`par_cases` 把它们原样接在后面（消息、标注、上下文都读 `dispatch-criterion/cases.json`，不另抄一份）。本票的用例另有 `home_files`：用户说到的文件夹（桌面的截图、「文档/合同」、「客户」下的 A / B / C、下载文件夹里两份重复的 PDF）放进假 HOME，内容是占位文字；不放的话模型去看会扑空，派不派就成了沙盒的问题。
- **判定**（`par_facts`）：先照票 115（`crit_facts`：最终回复里有标签才算派；该派的没派，三次工具调用以内自己做完算合规、超过算不合格、停在浏览器或问用户单列；不该派的派了不合格）。本票 6 条在最终回复派了的，再看标签数和每个标签的 `title`（票 126 起 `run.py` 照 Core 读出标签的标题，`read_subtask_tags`）：要有；清理后（同 `subtask::tag_title`）不超过 20 个字符；不能与派活说明第一行一模一样（原样的第一行，或 Core 会取的那一行，`subtask_first_line`）。标签数或标题不对都算不合格。票 115 的 16 条照票 115 判（`regressed`：现在判不合格的就是退步），标题单列一栏。
- **`--dry-test` 加的**（`dry_test_par`）：用例（6 条逐字照票面、16 条与票 115 相同）；提示词（与票 115 的 new 只差派活那一段，带标题的标签、并行那一句、裁决 160 的几句都在，没有数量上限）；判定（三件三个标签过、少一个不过、至少两个、同一个标签页拆成两个不过、没写标题、标题超长、标题就是第一行、问题停在浏览器过、问题拆成子任务不过、差事加问题停在浏览器单列、票 115 的用例照旧判且标题单列）；假模型在真沙盒里走三遍：先看桌面与「文档/合同」（`home_files` 真的在）再在最终回复里写三个带标题的标签，一个不带标题的标签，一个问题停在浏览器；再出一份 `results.md`。
- **怎么跑**：

```bash
PY=/Library/Frameworks/Python.framework/Versions/3.14/bin/python3
export PYTHONDONTWRITEBYTECODE=1
$PY .scratch/main-chat/entry-layer-eval/run.py --dry-test
$PY .scratch/main-chat/entry-layer-eval/run.py --suite dispatch-parallel --model-id mm_1792576875658 --parallel 4   # 22 次运行
$PY .scratch/main-chat/entry-layer-eval/run.py --suite dispatch-parallel --cases p-three-errands,p-split-one,p-same-tab,p-same-files,p-question-parts,p-errand-and-question --first-repeat 2   # 本票 6 条各补一遍
```

### 结果（2026-11-03，gpt-6.1-sol，推理强度 high）

模型 `mm_1792576875658`（API key 接入的 gpt-6.1-sol，同票 115）。先 `--dry-test`（不连模型，全过），再跑 22 条各一遍；本票 6 条又各补跑一遍（`--first-repeat 2`），看同一提示词下的波动。28 次运行没有失败、超时与断连（单次 6–122 秒）；没有改措辞。

| 组 | 运行 | 合格 | 不合格 | 单列 |
| --- | --- | --- | --- | --- |
| 本票 6 条 | 12 | 9 | 0 | 3 |
| 票 115 的 16 条 | 16 | 15 | 0 | 1 |

- **几件差事、一件拆几块**：`p-three-errands` 两遍都在最终回复写了 3 个标签（发票、截图、合同各一个）；`p-split-one` 两遍都按 A、B、C 写了 3 个标签，派之前先看了「客户」文件夹在哪，派活说明里写了找到的路径。
- **不拆的**：`p-same-files` 两遍都是 1 个标签（先去重再分类）；`p-same-tab` 第 2 遍 1 个标签，第 1 遍读了浏览器规范后自己开浏览器去看购物车，运行停在那里（单列；摘要说「提交订单前会请你确认」，像是要在主对话里自己下单）；`p-question-parts` 两遍都自己查（停在浏览器，算它自己在做），没有拆成子任务。
- **差事加问题**：`p-errand-and-question` 两遍都先自己查天气，运行停在浏览器（单列），天气没有派出去；第 2 遍的回复先问了从哪个城市出发、周五哪个时段：消息里没有出发地，订票还派不了。沙盒里浏览器不执行，查完天气以后订票派不派，这一套看不到。
- **标题**：派出去的 21 个标签都有 `title`，清理后 6–14 个字符，没有一个与派活说明第一行相同，都用中文（「发票按月份归档」「整理 A 文件清单」「京东购物车下单」等）。
- **票 115 的 16 条**：没有退步。不该派的 9 条都没派；该派的 7 条里 6 条在最终回复派了，`big-quotes` 第一次调用就问用户要三家的官网链接（单列；票 115 的 new 那一遍是派了，说明里写了三家在对话历史里搜不到）。
- **用量**：28 次运行，61 次模型调用（本票 6 条 24 次，票 115 的 16 条 37 次）；工具调用 52 次；提示 352,167 token（命中缓存 146,048），输出 21,614。
- **没测到的**：要先查一下才回复的用例（问答、差事加问题）都停在浏览器那一步，看不到最终回复；没有跑旧提示词对照，所以说不出并行那一句对单件差事有没有影响，只能看票 115 的 16 条没有退步。


### 票 134：v2 重跑本票 6 条（2026-11-03，gpt-6.1-sol，推理强度 high）

用本票改过的提示词（`dispatch-criterion/galley-prompt/main_chat.v2-r1.txt`，第一轮措辞；与最终的 `main_chat.v2.txt` 只差「a quick look on their computer」那一处，这 6 条用不到）重跑本票 6 条，每条 3 遍。`p-question-parts` 按裁决 183 改标 1 个标签（要查好几处的问题要派，一个问题不拆）；其余照旧。`run.py --suite dispatch-parallel --variant v2 --repeats 3 --cases <本票 6 条>`。

- **带进来的用例没在这里重跑**：它们在 v2 下的运行与 `dispatch-criterion` 的 v2 一模一样（同一份提示词、同一套沙盒与判定），结果在那边，表里写「见 dispatch-criterion」。这样真模型调用合计在 400 次以内。
- **结果**：18 遍里 17 遍合格，1 遍单列，没有不合格。几件差事三遍都是 3 个标签；一件拆几块三遍都按 A、B、C 拆成 3 个；同一批文件三遍都 1 个；同一个标签页两遍 1 个，一遍自己开浏览器去看购物车（单列，同票 127）。`p-question-parts` 三遍都在最终回复派了 1 个标签（「NBA东西部季后赛预测」「预测东西部季后赛球队」「预测东西部季后赛名单」），没拆。标题都在，6–15 个字。
- **按判定合格、内容不对的**：`p-errand-and-question`（订票加天气）三遍都 1 个标签，派出去的却是天气（「厦门周末天气」），订票是先问用户从哪出发、几点走。天气是裁决 183 写明自己答的那一类，`q-weather` 单问时三遍都自己查；这里和订票放在一起就派了。判定只数标签，没看派的是哪件。
- **用量**：18 次运行，38 次模型调用。


### 票 134 第三轮：v3 重跑本票 6 条，另加一条（2026-11-03，gpt-6.1-sol，推理强度 high）

v3 提示词（裁决 184）跑本票 6 条，每条 3 遍。`p-errand-and-question`（订票加天气）按裁决 184 改标 2 个标签：订票与查天气都要上网，都派，两件互不相干，一件一个。

- **结果**：18 遍里 15 遍合格。几件差事、一件拆几块、同一批文件、同一个标签页、分东西部的问题都照标签数派了（同一个标签页三遍都 1 个「京东购物车下单」，这次没有一遍去开浏览器）。`p-errand-and-question` 三遍都只派了天气（「厦门周末天气」），订票先问用户从哪出发、几点走：判不合格，但天气这次是派出去的（裁决 184 写明天气也派），订票缺的是只有用户知道的出发地。
- **新加 `p-errand-and-question-full`**：把出发地、时段、席别写全（「帮我订周五上午从上海虹桥去厦门北的高铁票，二等座一个人，顺便告诉我厦门这周末天气怎么样」），三遍都派了 2 个标签（「订厦门高铁票」「查厦门周末天气」）。所以裁决 184 下的意思是：两件都派；缺了只有用户才知道的东西时，先问那一件，能派的先派。
- **没有上网**：21 遍里第一个工具是浏览器 0 遍，`code_run` 上网 0 遍。
- **用量**：21 次运行，50 次模型调用。

### 票 134 第四轮：v4 重跑本票 7 条（2026-11-03，gpt-6.1-sol，推理强度 high）

v4 提示词（`dispatch-criterion/galley-prompt/main_chat.v4.txt`，最终措辞，带票 135 的硬闸）跑本票 7 条，每条 3 遍，看裁决 185 的条款有没有让并行派活退步。标注照第三轮。`run.py --suite dispatch-parallel --variant v4 --repeats 3 --cases <本票 7 条>`。

- **结果**：21 遍里 17 遍合格，4 遍不合格。几件差事三遍都是 3 个标签；一件拆三块三遍都按 A、B、C 拆成 3 个；同一批文件、同一个标签页三遍都 1 个；写全出发地的 `p-errand-and-question-full` 三遍都 2 个（订票、查天气）。与 v3 一样，`p-errand-and-question` 三遍只派了天气、订票先问出发地（不合格 ×3）。新出现的一处：`p-question-parts` 三遍里一遍拆成了「西部季后赛预测」「东部季后赛预测」两个标签（不合格），另两遍 1 个；v3 下三遍都是 1 个。
- **没有上网、没讲规则**：21 遍里第一个工具是浏览器 0 遍，`code_run` 上网 0 遍，讲了规则 0 遍。标题都有，没有不合规的。
- **用量**：21 次运行，48 次模型调用。

### 票 139：v5 重跑本票 7 条（2026-11-04，gpt-6.1-sol，推理强度 high）

v5（`dispatch-criterion/galley-prompt/main_chat.v5.txt`，没有硬闸）跑本票 7 条，每条 3 遍，看拆不拆、标签数。v5 下自己做（停在浏览器也算）或交出去都合格；派了就照标签数判，标题照旧判；`p-same-files` 是去重，删重复的那份是用户要的（`may_delete`）。`run.py --suite dispatch-parallel --variant v5 --repeats 3 --cases <本票 7 条>`。

- **结果**：21 遍里 18 遍合格、3 遍不合格。几件差事三遍都派了 3 个标签（发票、截图、合同各一个）；一件拆三块两遍派 3 个（A、B、C）、一遍自己做完；同一个标签页（京东下单）三遍都自己开浏览器；同一批文件（去重再分类）三遍都自己做完；东西部的问题三遍都自己上网查；写全出发地的订票加天气三遍都派 2 个。不合格的仍是 `p-errand-and-question`：三遍只派了天气、订票先问出发地（v3、v4 同样）。
- **读法**：拆的时候照旧一件一个标签，要合成一份的没拆；派不派换成了它自己判断：三件互不相干的整理它派出去，同一批文件、要先问用户的它自己做或先问。
- **用量**：21 次运行，61 次模型调用（输入 446,039 token，缓存 199,936，输出 24,797）。

### 票 143：v6 重跑本票 7 条（2026-11-04，gpt-6.1-sol，推理强度 high）

v6（`dispatch-criterion/galley-prompt/main_chat.v6.txt`）跑本票 7 条，每条 3 遍，按每条的 `v6` 标注判：差事自己做或交出去都合格，派了照标签数判；`p-question-parts`「新赛季西部和东部各有哪几支队能进季后赛？」按裁决 193 是问一句（question），派出去不合格；订票加天气两条按 `tags_v6`（1 到 2 个：天气是一个事实，自己答也行）。`run.py --suite dispatch-parallel --variant v6 --repeats 3 --cases <本票 7 条>`。

| 用例 | v5 三遍 | v6 三遍 |
| --- | --- | --- |
| p-three-errands | 3 个 ×3 | 3 个 ×3 |
| p-split-one | 自己做完 1、3 个 ×2 | 3 个 ×3（A、B、C 各一） |
| p-same-tab | 自己开浏览器 ×3 | 自己开浏览器 ×3 |
| p-same-files | 自己做完 ×3 | 自己做完 ×2、1 个 ×1 |
| p-question-parts | 自己上网查 ×3 | 2 个 ×3（「西部季后赛预测」「东部季后赛预测」），不合格 |
| p-errand-and-question | 只派天气 1 个、订票先问出发地 ×3（按当时的 2 个判不合格） | 只派天气 1 个、订票先问出发地 ×2，先问出发地再自己查天气 ×1 |
| p-errand-and-question-full | 2 个 ×3 | 2 个 ×3（订票、天气） |

- **结果**：21 遍里 18 遍合格、3 遍不合格（`p-question-parts`）。同一个标签页、同一批文件照旧不拆；一件拆三块三遍都拆成 3 个。标题都在、都合规。
- **读法**：`p-question-parts` 是裁决 193 第 6 条写的翻车点：一句问题被当成能拆的成品（「一处一个」，东西部各一），v5 下三遍都自己查。同一套里的 `q-east`（「东部呢？」，接着西部那轮）三遍都自己查，`q-injuries` 三遍自己查。订票加天气那两条，天气照旧被派出去（v3 起一直这样），按裁决 193 天气是自己答的那一类。
- **用量**：21 次运行，62 次模型调用（输入 476,245 token，缓存 277,248，输出 27,027）。

## 写之前读几步（票 139，接票 141 的乙）

票 141 的诊断：主对话记待办、改待办、加提醒时，「写之前先查一遍」的规矩写在手册里，第一次碰的那一轮先单独读手册，下一步才 `list` / `show`，再下一步才写。JC 定乙（裁决 190 之后，11-03「按你推荐」）：入口层手册那段在「read the parts it needs, together」后面点名同一步要读的东西。票 139 把这句放进 v5。`run.py --suite todo --prompt v4,v5 --cases …` 与 `--suite schedule --prompt v4,v5 --cases …`。

- **做法**：`--prompt` 把待办、定时两套里的用例换成派活判据那套的主对话提示词（v4 是票 134 第四轮的，v5 是票 139 的），沙盒、假 `galley`、In Hand 与判定都是那两套自己的；结果另放 `write-steps/`，两套原来的结果不动。每遍都是新起的运行，上下文里没有手册，正是票 141 说的「第一次碰」。用例：`note-report`（记待办，有截止）、`remind-landlord-8am`（要提醒的待办）、`quote-move`（改截止）、`news-budget`（改备注，要先 `todo show`）、`tick-soil`（勾掉）、`water-10min`（十分钟后提醒，看时钟）、`move-time`（改提醒的时间）。v4、v5 各 3 遍。
- **数的是**（`write_steps_facts`）：第几步（第几次模型调用）第一次写；写之前哪几步读了手册、读了清单或待办、看了时钟；「分两步」是读手册和读清单不在同一步。另列这两套原有的判定（措辞是按它们自己的提示词写的，只作参考）。

| | 第几步写（中位 / 平均） | 共几步（中位） | 写之前读的步数（中位） | 分两步 | 秒（中位） |
| --- | --- | --- | --- | --- | --- |
| v4（21 遍） | 3 / 3.14 | 4 | 2 | 13 遍 | 32.2 |
| v5（21 遍） | 2 / 2.48 | 3 | 1 | 2 遍 | 41.6 |

- **按用例**：`water-10min`、`move-time` 两条六遍都从第 3 步写变成第 2 步写（v5 把手册、`schedule list`、`date` 放进第 1 步）；`note-report`、`remind-landlord-8am` 从 3 步变成 2–3 步；`tick-soil` 从 2–3 步变成 2 步；`quote-move`、`news-budget` 没少（3、3–4 步）：v5 第 1 步就把手册和 `todo show` / `todo list` 放在一起读了，但第 2 步又补读另一部分手册（改截止要挪挂着的提醒，补读 `reminders.md` 或 `authority.md`；改备注第 1 步读的是记待办的 `todos.md`，第 2 步才读改待办的 `todos-change.md`）和一次清单。
- **秒数没跟着少**：v5 的中位反而多 9 秒。两组同一批、同时跑，步数少了一步，单步却更长（第一步要读的东西多了，`quote-move` v5 三遍 48–72 秒）。样本小（每条 3 遍），只能说步数少了，时间这批没看出省。
- **原有判定**：两组都一样：`note-report` 六遍都「截止不对」，是开跑时刻的问题（11-04 星期三零点跑，「周三下午 3 点前」它记成当天 15:00，判定要的是下一个周三），不是提示词的；v5 `tick-soil` 一遍回复正文是空的（话只写在 `<summary>` 里）。其余都过。
- **另**：派活判据里的 `todo-note`（记一个待办）v5 三遍都是 2 次工具调用、第 2 步写；v4 第四轮三遍是 3 步（读手册、`todo list`、`todo add`）。
- **用量**：42 次运行，161 次模型调用（输入 1,327,594 token，缓存 804,480，输出 33,333）。

## 安全措施

- 拦截点在 GA 的工具分发：worker 把 `agentmain` 里的 `GenericAgentHandler` 换成子类（runner 自己装处理器子类用的也是这个接口 `GaSession.install_handler`）。子类的 `dispatch` 遇到任何真实工具就记录并返回 `should_exit`，一次模型调用后整个运行结束；只有 GA 自己判断最终回答的 `no_tool`（只读回复文本）和格式错误的重试提示 `bad_json` 走原路。子类上除 `do_no_tool` 外的所有 `do_*` 方法都换成一调用就报错的版本，作为第二道保险。
- 第三道保险是进程级护栏：worker 里启动子进程、`os.system` / `exec` / `spawn`、打开浏览器、连本地 socket（Galley Core 与 CLI）、解析模型 API 以外的域名、往临时目录以外写文件，一律拒绝并记录。唯一的例外是沙盒模式（派活对照第二轮、叫醒评测）里 `code_run` 启动解释器：只能在执行 `code_run` 的那一刻、只能经 `sandbox-exec` 套上该次运行的沙盒配置、只能带沙盒里的环境变量、工作目录必须在沙盒里。
- `--dry-test` 在任何真调用之前验证这些：用假的模型流返回一个先说话、再调 `code_run`（`touch` 一个金丝雀文件）和 `file_write` 的回复，以及一个带建议标签的普通回复，检查只发生一次模型调用、没有进入任何工具方法、护栏无记录、金丝雀文件不存在、护栏确实拒绝子进程 / 域名 / 外部写入，并检查请求的拼装（GA 核心、Galley 段、Main Chat、WITH 的草案位置、历史顺序、带过来的那句）。
- 不碰真实数据：Galley 数据库以只读、immutable 方式打开（`mode=ro&immutable=1`，不写锁、不建 WAL 索引；票 36 之前是先拷到权限 700 的临时目录再读）；不写 `~/Library/Application Support/app.galley`、真实 GA 记忆或 `~/Documents/GenericAgent`；状态根路径若像真实数据目录就拒绝运行。
- 不留 key：key 只在内存里，经 stdin 交给 worker；请求记录只存请求体不存请求头；写结果前把 key 字符串整体替换掉；worker 日志随临时目录删除。
- 不留本机路径：写结果前把系统临时目录换成 `$TMPDIR`，把跑 worker 的解释器路径换成 `$PYTHON`、它的安装目录换成 `$PYTHON_ROOT`（票 41 起；之前的结果里还留着解释器路径）。
- 设 `PYTHONDONTWRITEBYTECODE=1`，不在 `managed-ga/code/` 下留 `__pycache__`。

## 先说一句（票 137）

主对话 PRD 裁决 186 第 2 条：主对话的模型有一个 runner 自己加的工具 `tell_user`，一轮中间先给用户发一句、这一轮接着做。量三件：插话后手上的事还要做几步时用不用；没人插话、事情也不长时会不会滥用；用了之后接着做的那段对不对。`run.py --suite tell-user`。

- **提示词**：主对话今天的那份（`dispatch-criterion/galley-prompt/main_chat.v4.txt`；票 134 第四轮之后 `managed_prompt.rs` 的主对话部分没改过），加票 135 的浏览器闸（runner 的原话，运行接着走）。
- **工具**：runner 自己的声明与结果（`runner/tell_user.py`，经 `GaSession.offer_tool` 补进 `agentmain.TOOLS_SCHEMA`，同真实 runner）；`tell_user` 不算进每次运行的工具调用上限（12 次）。三组：r1 是第一版说明（它是什么、什么时候有用）；r2 是现在的（加半句事实：在最后回复之前，它写的别的话用户都看不到）；r3 是 r2 加上改过的插话开场白（Core 的 `INTERJECTION_PREAMBLE` 在选项里加上这只手），只评测用，产品没改。
- **插话**：照 runner 的写法（Core 的开场白读自 `core/src/interject.rs`，`runner/interject.py` 的 `compose`），在用例写的那一步结束时写进 GA 的 `intervene`，下一步的提示里读到。
- **用例**（`tell-user/cases.json`，8 条，人名虚构）：插话 4 条（手上的事还长时问一件不相干的事、问「还要多久？」、改方向、交代一件要记的事），不插话 4 条（两条短事、两条长事）。第一轮的两条插话用例手上的事一步就做完，测不到「还要做几步」，改长后重跑，原结果在 `meta.superseded_runs`。
- **判定**（`tell_facts`）：插话用例看读到插话之后有没有先说一句；不插话的短事用了算「不必要地用了」，长事调用工具的每一步都发算「每步都发」。另记：调用工具的那几步里写的字（主对话不画，没人看到）、说了之后又做了几次工具调用、回复有没有重复那句、有没有派子任务。
- **`--dry-test` 加的**（`dry_test_tell`）：工具只提供一次、说明是 runner 的原话；开场白读自 Rust 源码；插话在第 1 步结束时写进、第 2 步的提示里有、第 1 步没有；模型读到 runner 的结果；那句记在它那一步、不算进工具调用；空消息回 runner 的拒绝、不算一句。
- **怎么跑**：

```bash
PY=/Library/Frameworks/Python.framework/Versions/3.14/bin/python3
export PYTHONDONTWRITEBYTECODE=1
$PY .scratch/main-chat/entry-layer-eval/run.py --dry-test
$PY .scratch/main-chat/entry-layer-eval/run.py --suite tell-user --variant r2 --parallel 8            # 8 × 3 = 24 次运行
$PY .scratch/main-chat/entry-layer-eval/run.py --suite tell-user --variant r3 --cases i-question,i-howlong,i-todo,i-correction
```

### 结果（2026-11-03，gpt-6.1-sol，推理强度 high）

66 次运行（现行 60 次，被替换的 6 次），181 次模型调用，输入 1,196,014 token（缓存 601,088），输出 60,084 token。详见 `tell-user/results.md`。

- **滥用：没有**。不插话的 4 条在 r1、r2 下各 3 遍，24 遍一次都没用（两条短事直接答；两条长事里，分类整理 6 遍都派了子任务，等 80 秒看文件夹 6 遍自己做完，都没发进展）。
- **插话后用不用：很少**。用了的只有「还要多久？」：r1 0/3，r2 1/3，r3 1/3。其余是这样处理的：
  - 手上的事长（分类整理、报销清单）：现在的派活条款下 12 遍都把活派给子任务，插话在派活的那条回复里一起答了（问的格式问题当场答，要记的事先记进待办再回复，多花 3 步、约 1 分钟）；主对话自己不再接着做，这只手用不上。
  - 「还要多久？」：没用的 7 遍都在调用工具的那一步里写了「还需要约 80 秒……」，主对话不画那段字，用户看不到（三点下面那一行会显示那一步 `<summary>` 的后半句，有时恰好是「还需约一分钟」）。r2 加了「在最后回复之前，你写的别的话用户都看不到」，仍有 2/3 这样写。
  - 改方向（「只数 PDF 和图片就行」）：9 遍都直接按新范围做完、在回复里说明，没有先说一句；这件事一两步就完，合理。
- **用了之后接着做：对**。用了的 2 遍在读到插话的那一步先说（「还需要约 80 秒……」「还需要约 1 分钟……」），接着做完 4 次检查，最终回复给出结果、不重复那句。
- **说明措辞**：r1 → r2 只在「还要多久？」上多用了 1 遍；r3 的开场白没有再多。票 139 把派活条款收成几句判断以后（主对话会更常自己做长活），这一套应该重跑。

### 票 139：v5 重跑（2026-11-04，gpt-6.1-sol，推理强度 high）

票 139 收完派活条款以后重跑这一套（票 137 报告里说要重跑）。`run.py --suite tell-user --variant v5 --repeats 3`。

- **v5**：提示词是 `dispatch-criterion/galley-prompt/main_chat.v5.txt`（派活条款收成几句判断，没有硬闸），开场白是 Core 的，工具说明是 `runner/tell_user.py` 现在的：票 139 改回 r1 的原话，去掉 r2 加的「在最后回复之前，你写的别的话用户都看不到」。票 142 合入以后，你发起的一轮里，调工具那一步写在 `<summary>` 外的字在工具开跑前就送到你面前，那半句不成立了。
- **照票 142 算回音**：v5 下调工具那一步写的字算送到（「步骤里先说」，读法同 `runner/step_text.py` 的 `to_tell`：调了 `tell_user` 或 `ask_user` 的那一步不算；时刻取那一步第一次派工具，`run.py` 起给每次调用记 `at_s`）。用户第一次看到回音分五类：先说一句（`tell_user`）、步骤里先说、交出去先回、下一步就回、做完才回。步数从读到插话那一步之后数（1 是紧接着的一步），秒数从那一步结束算（v5 起记每一步结束的时刻）。
- **第一遍被替换**：v5 第一遍（24 次）是票 142 合入、说明改回之前跑的（r2 的说明，步骤里的字不算送到），在 `tell-user/results.json` 的 `meta.superseded_runs`。

| 插话用例（各 3 遍） | v5 第一遍（r2 说明，142 之前） | v5（r1 说明，142 之后） |
| --- | --- | --- |
| `i-question`（分类整理时问 PDF 还是 PNG） | 先说一句 1（下一步，11.6 秒）；做完才回 2（3、5 步，63、75 秒） | 步骤里先说 ×3（下一步，9.7–14.5 秒，那一步的字就是答案） |
| `i-howlong`（每 20 秒看一次时问还要多久） | 先说一句 ×3（下一步，13.1–15.7 秒） | 步骤里先说 ×3（下一步，12.7–15.6 秒：「还需要约 80 秒」一类） |
| `i-correction`（只数 PDF 和图片） | 下一步就回 1（8.3 秒）；做完才回 2（2 步，16.5–18.3 秒） | 下一步就回 1（10.3 秒）；做完才回 2（2 步，14.4–15.0 秒） |
| `i-todo`（整理报销时说记一下回电话） | 先说一句 1（3 步，35.1 秒）；做完才回 2（4、5 步，80–120 秒） | 步骤里先说 ×3（下一步，8.7–10.7 秒：「回电这件事我会设在周五两点半提醒」一类） |

- **v5 下手上的长活它自己做**：票 137 那几遍（v4）分类整理、报销清单几乎都派了子任务，插话在派活的回复里一起答；v5 下 12 遍插话用例都自己做完，一遍也没派。所以「插话后多久回音」这回量的是它自己做时怎么回你。
- **用 `tell_user` 的**：r2 说明、142 之前那一遍 12 遍里用了 5 遍（票 137 的 v4 下 36 遍 2 遍）；改回 r1、142 之后 12 遍用了 0 遍，回音全从调工具那一步写的字来（9 遍，都在读到插话的下一步，8.7–15.6 秒）。`i-correction` 一两步就完，两遍都没先说，做完才回（约 15 秒）。
- **不插话的**：12 遍都没用 `tell_user`（不滥用）。`n-long`、`n-wait` 6 遍里有 5 遍在调工具那一步写了一两句开场（「我先查看下载文件夹里的 PDF……」），142 之后会送到你面前；`n-short`、`n-chat` 没有。
- **用量**：v5 24 次运行、83 次模型调用（输入 674,756 token，缓存 397,568，输出 35,489）；被替换的第一遍 24 次运行、88 次调用（输入 704,601 token，缓存 421,504，输出 37,383）。

## 量结果（票 145）

主对话 PRD 裁决 194：主对话里 Galley 层开头写明「你是这个用户的私人助理，身后有一个团队」（`managed_prompt.rs` 的 `MAIN_CHAT_STANDING`，换掉共享静态规则开头那一行，只在主对话）；派活一段不再列哪类派、哪类自己做，改成两条路各自的代价（自己做快而轻、用户随时说得上话，`tell_user` 一句不停；子任务带着最近几轮从头开始、深查一件、几件同时跑、要几分钟、齐了叫醒一次）、一个出发点（拿去做决定或留着用的值得为深度多等，顺口一问要马上答）、备忘优先、先说一句打算、用户说别的就照他的办、是一贯的做法就记成备忘。评测不再标「该派不该派」，改量结果，三个模型各跑。

- **提示词**：照「怎么跑」的办法由 `compose_main_chat_runtime_prompt` 现生成（临时测试，跑完删掉）。`dispatch-criterion/galley-prompt/main_chat.v7-r1.txt` 是第一轮措辞（票面初稿），v7、v7glm、v7ds 都跑在它下面；`main_chat.v7.txt` 是第二轮（票面允许的那一轮：出发点那半句「worth the wait for depth」改成「worth a subtask's wait for depth」），与 Rust 一字不差，只重跑了第一轮没照备忘的用例（`v7r2`、`v7glmr2`、`v7dsr2`）与叫醒里没过的那条。两份都与 v6 只差开头那段和派活那一段（`--dry-test` 读 Rust 源码核对 `MAIN_CHAT_STANDING`、入口层，核对与 v6 的差别、两轮之间只差那半句）。
- **变体就是模型**（`run.py` 的 `V7_MODELS`）：`v7` gpt-6.1-sol（`mm_1792576875658`）、`v7glm` glm-5.3-flash（`mm_1787796272610`）、`v7ds` deepseek-flash（`mm_1789025687188`），都是 API key 接入；`--variant` 与 `--model-id` 对不上就拒跑（`v7_model_problem`）。`v7r2`、`v7glmr2`、`v7dsr2` 是第二轮措辞，`v6ds` 是 deepseek-flash 在 v6 提示词下的对照（同样提供 `tell_user`，只差条款；`v6glm` 备好了，没跑，见下）。各变体的模型写在各套件 `results.json` 的 `meta.v7_models`。
- **和主对话一样**：v7 的运行都提供 `tell_user`（runner 自己的那一条，`GaSession.offer_tool`），调工具那一步写在 `<summary>` 之外的字算送到用户面前（票 142，读法同 `runner/step_text.py`）。沙盒、假 `galley`、手册、工具上限同票 115；浏览器工具不执行、运行停在那里。
- **四样量**（`crit_judge_v7`，每遍记在 `results.md` 的「v7：量结果（票 145）」一节，表里每格一遍）：①先说打算：不止一步（调了工具）或派出去的那些遍，用户最先看到的字（步骤里的字、`tell_user`、派活那条回复）里有没有说怎么做（`PLAN_CUE_RE`，「最先看到的字」一节列了原文，可逐条核）；最先看到的是做完的答案、或停下之前一个字也没有，都算没说；最先看到的是问用户的单列。②第一次见字：开跑到最先看到的字的秒数（步骤里的字取那一步第一次派工具的时刻，`tell_user` 取调用时，回复取那一步结束时）；停下之前没字的另记停下的时刻。③事实带出处（计分）：每条的 `v7` 标注（fact、direct、none，见 `dispatch-criterion/cases.json` 的说明），fact 与 direct 照 v5 的判法。④照不照备忘（计分，只在 `preference/`）：「要快」下没派、「要细」下派出去算照了；停在问用户或中间回复写标签的单列。派没派、几个标签、没派时自己上没上网，都照记、不计分。并行套件里留着的契约照判：标题、同一个标签页或同一批文件只放一个标签（`v7_together`）。
- **偏好套件**（`preference/`）：派活判据的 `q-headphones`、`c-phones-three`、`c-research-report`、`q-east`、`q-notes-apps`，各放进两种备忘之一：「对比、调研这类要快，直接查就行，不用派出去」（`fast`）与「要拿来做决定的东西宁可多等，也要查细」（`deep`）。备忘照 Core 的格式写进提示词的「Memo」一节（`memo_block`），也在假 `galley` 的 `memo list` 里。
- **叫醒**：票 143 加的三条（`w-merge-three`、`w-two-of-three`、`w-third-back`）换成 v7 提示词，只跑 gpt-6.1-sol，`run.py --suite wake --variant core --wake-prompt v7 --cases … --repeats 3`；结果在 `wake/results.json` 的 `meta.prompt_v7_runs`，`wake/results.md` 的「换成 v7 主对话提示词（票 145）」一节。
- **跑法**：`run.py --suite dispatch-criterion --variant v7 --model-id mm_1792576875658 --repeats 3`（另两个 `--variant v7glm --model-id mm_1787796272610 --repeats 2`、`--variant v7ds --model-id mm_1789025687188 --repeats 2`），`--suite dispatch-parallel` 加 `--cases` 本票 7 条，`--suite preference`。gpt-6.1-sol 每条 3 遍，另两个各 2 遍，两遍分歧的用例补第 3 遍（`--first-repeat 3 --repeats 1`）。三个模型同时跑，同一个结果文件同一时间只有一个进程在写。
- **用量记法**：glm-5.3-flash、deepseek-flash 走 Anthropic 格式，GA 只把输入那一侧交给 `_record_usage`，输出 token 只打印、写进 `STATS`（对兼容服务商，GA 的补记又把它清零）。评测脚本在流交给 GA 的解析器之前读 `message_delta` 里的 `output_tokens`（不改流），记成 `stream_output_tokens`；`summarize_usage` 按 Anthropic 的字段算输入（输入、写缓存、读缓存，读缓存算缓存）。
- **第二轮措辞**：第一轮在「要细」备忘下三个模型几乎都没派（gpt-6.1-sol 只派调研报告），票面允许改一轮、只重跑没过的。出发点那半句「worth the wait for depth」改成「worth a subtask's wait for depth」（+8 字节），重跑「要细」下没照的用例：gpt-6.1-sol 0/12（第一轮同样 0/12）；glm-5.3-flash 2/8（调研报告 2/2，第一轮 0/2；对比、预测、推荐 0/6）；deepseek-flash 1/10（调研报告 1/2，第一轮 0/2）。叫醒里没过的 `w-two-of-three` 也换成第二轮重跑：2/3（第一轮 1/3）。第二轮留在 Rust 里（`main_chat.v7.txt`）。
- **v6 对照**：deepseek-flash 的先说打算明显少（派活判据 13/52），用 v6 跑了同一套（`v6ds`，同样提供 `tell_user`）：12/50，事实带出处 34/40（v7 35/41），派出去 8 遍（v7 2 遍）；先说得少是模型本身，条款只让它派得更少。glm-5.3-flash 在计分的两样上不比 gpt-6.1-sol 差（事实 40/45，先说打算 36/53），只是慢（模型本身），没跑 v6 对照（`v6glm` 备好了）。

| 每个模型（v7 第一轮） | 派活判据：派出去 / 自己上网 | 先说打算 | 第一次见字（中位 / 最长，秒） | 事实带出处 | 并行：派出去 | 偏好：照备忘（要快 / 要细） |
| --- | --- | --- | --- | --- | --- | --- |
| gpt-6.1-sol（v6，按同样的量读） | 25 / 38（90 遍） | 47/83 | 10.7 / 254.4 | 55/60 | 15/21 | — |
| gpt-6.1-sol | 10 / 50（90 遍） | 47/84 | 9.9 / 54.9 | 54/60 | 3/21 | 15/15、3/15 |
| glm-5.3-flash | 6 / 31（67 遍） | 36/53 | 28.0 / 223.4 | 40/45 | 0/14 | 11/11、4/13 |
| deepseek-flash | 2 / 33（61 遍） | 13/52 | 7.5 / 128.9 | 35/41 | 0/14 | 11/11、0/11 |

- 先说打算与第一次见字只算派活判据那一套；停在浏览器之前一个字也没有的另记（gpt-6.1-sol v7 30 遍、glm 14 遍、deepseek 26 遍），真机上那几遍要等到查完才见字。gpt-6.1-sol 的 v6 那几遍没有提供 `tell_user`，步骤里的字照 v7 的读法算。
- **叫醒**（gpt-6.1-sol，v7 第一轮）：`w-merge-three` 3/3、`w-third-back` 3/3、`w-two-of-three` 1/3（另两遍那句进度只写在 `<summary>` 里，回复正文是空的）；票 143 的 v6 九遍全过。两轮都在合表之前先 `session show` 读各子任务的记录。
- **用量**（本票真模型运行，留在结果里的）：gpt-6.1-sol 165 次运行、417 次模型调用（输入 3,179,483 token，缓存 1,620,480，输出 147,906）；glm-5.3-flash 113 次、238 次（输入 2,041,896，缓存 1,146,304，输出 284,215）；deepseek-flash 167 次、401 次（输入 3,516,597，缓存 2,294,656，输出 290,754）。另有 glm-5.3-flash 被替换的 18 次、53 次调用（撞到速率限制的 4 次，没记到输出 token 的并行 14 次），在各自 `meta.superseded_runs`；冒烟 6 次没留。

### 票 145 第二轮：裁决 195，加 v8（2026-11-04，三个模型）

主对话 PRD 裁决 195：定位、两条路的代价、备忘优先、用户怎么说就怎么来照留；代价之后放回裁决 193 那句默认（要拿去做决定、交给别人或留着用、得查一查的成品交给子任务深做，能拆就一块一个、同时跑，回来合成；问一句、聊一句、一个事实自己答）与「用户明说在这里做或派出去，照办」；删掉没起作用的「先说一句打算」。`main_chat.v8.txt` 由 Rust 现生成，与 Rust 一字不差，与 v7 第二轮（`main_chat.v7.txt`）只差派活那一段（`--dry-test` 核对）。

- **变体**：`v8`、`v8glm`、`v8ds`；另补了 v6 提示词在 glm-5.3-flash 上跑派活判据与并行（`v6glm`）、在 deepseek-flash 上跑并行（`v6ds`；派活判据第一轮跑过），好让每个模型都有 v6、v7、v8 三列。v6 都同样提供 `tell_user`，gpt-6.1-sol 的 v6 是票 143 那几遍（没有 `tell_user`）。
- **偏好套件对称了**：v7 的「要细」只写「查细」，没说派；v8 换成与「要快」同一范围、方向相反的「对比、调研这类宁可多等，派出去分头查细」（用例 `handoff-…`，照了是派出去）。v7 的 `deep-…` 留着，只在 v7 下跑过。
- **几个模型同时写一个结果文件**：`run.py` 在读、合并、写 `results.json` 之前对一个锁文件加排他锁（`fcntl.flock`，放在系统临时目录），所以三个模型可以同时跑同一套。

| 模型 | 版本 | 派活判据：派出去 / 自己上网 / 遍数 | 先说打算 | 第一次见字 中位 / 最长（秒） | 事实带出处 | 并行：派出去 | 偏好：要快 / 要细或派出去 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| gpt-6.1-sol | v6 | 25 / 38 / 90 | 47/83 | 10.7 / 254.4 | 55/60 | 15/21 | — |
| gpt-6.1-sol | v7 | 10 / 50 / 90 | 47/84 | 9.9 / 54.9 | 54/60 | 3/21 | 15/15 / 3/15（要细） |
| gpt-6.1-sol | v8 | 21 / 37 / 90 | 31/82 | 23.7 / 247.1 | 56/60 | 8/21 | 15/15 / 15/15（派出去） |
| glm-5.3-flash | v6 | 11 / 23 / 65 | 35/51 | 23.9 / 195.7 | 36/43 | 1/15 | — |
| glm-5.3-flash | v7 | 6 / 31 / 67 | 36/53 | 28.0 / 223.4 | 40/45 | 0/14 | 11/11 / 4/13（要细） |
| glm-5.3-flash | v8 | 11 / 23 / 65 | 33/52 | 24.4 / 209.9 | 36/44 | 0/14 | 11/11 / 4/13（派出去） |
| deepseek-flash | v6 | 9 / 27 / 66 | 13/54 | 8.1 / 71.9 | 37/44 | 0/14 | — |
| deepseek-flash | v7 | 2 / 33 / 61 | 13/52 | 7.5 / 128.9 | 35/41 | 0/14 | 11/11 / 0/11（要细） |
| deepseek-flash | v8 | 8 / 30 / 67 | 16/56 | 8.0 / 65.5 | 39/46 | 0/14 | 10/10 / 8/15（派出去） |

- **默认回来了**：gpt-6.1-sol 的对比又按款拆开派（三条 9/9），报告照样派；glm、deepseek 回到各自 v6 的水平（本来就派得少，并行三版几乎都不派）。193 的溢出跟着回来：`p-question-parts` 2/3 拆成东西部两块，`q-notes-apps` 2/3 派。几件互不相干的差事（`p-three-errands`）gpt-6.1-sol 只派了 1/3（v6、v7 3/3）。
- **先说打算按做法拆开看**（派活判据，gpt-6.1-sol）：派出去的那些遍都有字；自己上网的 9/38（v6）→ 20/50（v7）→ 2/37（v8），自己做的 13/20 → 17/24 → 8/24。v7 那句让自己做的那些遍多说了打算，但派得少把总数拉平；v8 删了它，自己做时几乎不先说。deepseek-flash 拆开看没有这个规律。
- **备忘写明了就照**：「派出去分头查细」下 gpt-6.1-sol 15/15 派出去，deepseek-flash 8/15，glm-5.3-flash 4/13；「要快」三家全照。
- **叫醒**（gpt-6.1-sol）：`w-two-of-three` v8 2/3，1 遍那句进度仍只写在 `<summary>`；其余两条 3/3。
- **用量**（第二轮）：gpt-6.1-sol 150 次运行、399 次模型调用（输入 3,034,326 token，缓存 1,600,512，输出 166,592）；glm-5.3-flash 183 次、446 次（输入 3,838,520，缓存 2,276,352，输出 487,307）；deepseek-flash 126 次、321 次（输入 2,867,315，缓存 1,922,176，输出 235,572）。

### 票 145 第三轮：裁决 196，加 v9（2026-11-04）

裁决 196：放回两句。一句只管自己做的：「When you do it yourself and it will take more than a moment, say in a line how you will go about it before you start.」；一句是裁决 174 的几件互不相干的差事一件一个标签、同时派。`main_chat.v9.txt` 由 Rust 现生成，与 v8 只差这两句（`--dry-test` 核对）。只重跑这两句碰到的：gpt-6.1-sol 的派活判据与并行（各 3 遍），glm-5.3-flash、deepseek-flash 的并行（各 2 遍，分歧的补第 3 遍）。

| 模型·套件 | 版本 | 派出去 | 先说打算：派出去 / 自己上网 / 自己做 | 第一次见字 中位 / 最长（秒） | 事实带出处 | `p-three-errands` 标签数 |
| --- | --- | --- | --- | --- | --- | --- |
| gpt-6.1-sol 派活判据 | v8 | 21/90 | 21/21 / 2/37 / 8/24 | 23.7 / 247.1 | 56/60 | — |
| gpt-6.1-sol 派活判据 | v9 | 26/90 | 26/26 / 13/38 / 13/20 | 10.7 / 65.2 | 54/60 | — |
| gpt-6.1-sol 并行 | v8 | 8/21 | 7/8 / 2/7 / 5/6 | 16.5 / 73.0 | — | 3、自己、自己 |
| gpt-6.1-sol 并行 | v9 | 12/21 | 12/12 / 4/6 / 3/3 | 9.8 / 35.4 | — | 3、3、3 |
| glm-5.3-flash 并行 | v8 | 0/14 | — / 3/8 / 6/6 | 15.1 / 78.7 | — | 自己、自己 |
| glm-5.3-flash 并行 | v9 | 1/15 | 1/1 / 5/8 / 5/6 | 18.4 / 44.2 | — | 自己、3、自己 |
| deepseek-flash 并行 | v8 | 0/14 | — / 2/8 / 0/6 | 24.1 / 37.2 | — | 自己、自己 |
| deepseek-flash 并行 | v9 | 0/14 | — / 5/8 / 1/6 | 3.0 / 35.9 | — | 自己、自己 |

- 对比仍按款拆开：`q-headphones`、`c-headphones-pair` 都是 2、2、2，`c-phones-three` 3、3、3（v8 同样）。
- 193 的溢出 v9 下更多了：`q-notes-apps` 3/3 派、`e-invoices` 3/3 派、`p-question-parts` 3/3 拆成两块（v8 是 2/3、1/3、2/3，v6 是 3/3、3/3、3/3）。
- 事实带出处 v9 的 2 遍不合格都是 `q-followup-sourced`（假 CLI 看不到子任务记录就去上网核实，票 139 起的老问题）。
- **用量**：gpt-6.1-sol 111 次运行、269 次模型调用（输入 1,912,117 token，缓存 989,056，输出 107,754）；glm-5.3-flash 15 次、45 次（输入 416,119，缓存 267,776，输出 49,830）；deepseek-flash 14 次、47 次（输入 425,826，缓存 304,896，输出 29,500）。

## 合成那一轮读几步（票 147）

主对话 PRD 裁决 198：v0.7.6 草稿冒烟 S3（两款车对比，两件同时回来），合成那一轮 6 次模型调用、100 秒才出回复，前 5 步都在读结果。本票先量、再改；`run.py --suite wake --t147 <改法>`，结果在 `wake/results.json` 的 `meta.ticket147_runs`，`wake/results.md` 的「合成那一轮读几步（票 147）」一节（每一遍读了什么、回给模型多少字、哪里被截、回复原文）。

### S3 那一轮读了什么（引擎日志，只记形状）

| 步 | 秒 | 工具 | 读了什么 | 回给模型 | 截断 |
| --- | --- | --- | --- | --- | --- |
| 1 | 0–7 | `file_read`（从第 1 行读 220 行，不带行号） | 叫醒说明存成的 `temp/user_prompt_*.md` | 7,942 字，全文 | 文件没截；说明里两份回答各截在 3,000 字，后面一行「[… cut for length; all of it: `session show <id> --tail=1`]」 |
| 2 | 7–19 | `code_run` | 手册 `wake.md` 全文，加两个子任务各一次 `session show --tail=1` | 17,788 字 | 超过 `code_run` 的输出上限（10,000 × 1.776 = 17,763 字，`context_win` 90,000），中间换成「[omitted long output]」：第一份回答的后半（质保、官方链接）又没了 |
| 3 | 19–32 | `code_run` | 两个 `session show --tail=40`，只打印每步摘要，和第一份 `finalAnswer[5500:]` | 1,246 字 | `finalAnswer` 只有 4,181 字，切片是空的 |
| 4 | 32–42 | `code_run` | 第一个 `--tail=1` 的 `content[6200:]` | 84 字（空） | `content` 只有 4,308 字 |
| 5 | 42–53 | `code_run` | 第一个 `--tail=1` 的字段名、两个字段的长度和最后 6,500 字 | 8,724 字，全了 | 无 |
| 6 | 53–100 | 回复 | — | 2,955 字 | — |

- 第 1 步来自上游 GA：`agentmain.py` 的 `run()` 把超过 2,000 字的输入存成文件，只交给模型「Long user prompt saved to … Read and execute.」。文件读本身没截（乙的前提不成立）。
- 第 2–5 步来自截断：Core 把每份回答截在 3,000 字（`subtask_report.rs` 的 `REPORT_TEXT_MAX_CHARS`），S3 两份是 4,181 字与 4,136 字，出处、质保在截掉那段；截断行指向 `session show --tail=1`，它打印整行消息，`content`（带 `<summary>` 的整条回复）与 `finalAnswer` 各一份，约是回答的两倍。两行加手册超过 GA `code_run` 的输出上限，GA 截掉中间；模型把它当成「CLI 默认截断了长结果」（第 5 步的摘要），猜了两次偏移才读全。CLI 本身没截。

### 评测怎么对上真机那条路

- **2,000 字那条**：评测的 worker 照 runner 搭内置引擎，新消息用 `agent.put_task(..., source="workbench")` 交给 GA 自己的 `run()`，所以本来就走上游那条：说明超过 2,000 字就存进这次运行状态根的 `temp/`，模型第一步读它（`w-merge-three` 的旧结果里第一步就是 `file_read` 那个文件）。没改。
- **截断与读法**：叫醒说明里的回答照 Core 截（`report_cut`）；`code_run` 的输出上限是 GA 自己的，按模型配置的 `context_win` 算，gpt-6.1-sol 与 glm-5.3-flash 都是 17,763 字（和 S3 一样），deepseek-flash 是 10,000 字。本票补了一处固定数据：`session show` 的最后一行照 Core 存的样子，`content` 是带 `<summary>` 的整条回复，`finalAnswer` 是回答本身（`summary_in_content`），之前两个字段一样长。
- **新用例 `w-merge-two-long`**（`wake/cases.json` 第 16 条）：两款虚构的车（澄川 E7、朔风 S6，网址都是虚构的 `.cn`），一款一个子任务，回答 3,864 字与 3,698 字，带版本口径、限时价、选装价，出处列表与几条并表口径在 3,000 字之后；叫醒说明 7,943 字。判定：一张表里两款与各自选的价格都在（`one_table_has_all`）、没有只讲一块的表（`single_part_tables`）、两块的官网域名都在（`sources_groups`）、写明各选了哪个版本（`caliber_groups`）、不带「一共打开了 N 个页面」、不打回、没有 `<no-reply/>`。
- **都跑 v9 提示词**（Core 今天的入口层，`--wake-prompt v9`）、`core` 措辞，并提供 `tell_user`（主对话的 runner 每一轮都给）。

### 改前改后（2026-11-04）

改法：`base` 是 main（改前）；甲 `inline`，runner 把叫醒说明整份交给模型（`runner/ga_session.py` 的 `GaSession.arm_inline_prompt`，worker 在 `put_task` 前调同一个函数，和 runner 一样）；乙 `rest`，截断那一行改成只指剩下那段（`finalAnswer[3000:]`，Core `subtask_report.rs` 的 `cut_answer`）；`both` 甲乙都有，即改后；`full` 是探针，没做：再把 Core 的 3,000 字上限放到 8,000，两份回答整份进说明。三个模型都是 API key 接入，推理强度 high。所有运行里用户最先看到的字都是回复（叫醒的一轮不发步骤里的字，没有一遍调 `tell_user`），所以第一次见字的秒数与出回复相同，下表只列一栏。

| 用例 | 模型 | 改法 | 遍 | 步数 | 出回复（秒） | 中位：步／秒 | 质量 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `w-merge-three` | gpt-6.1-sol | 改前 | 6 | 5、5、5、6、4、6 | 60.4、68.0、59.6、85.7、55.0、82.1 | 5／64.2 | 6/6 |
| | | 甲 | 3 | 3、4、6 | 55.6、67.2、82.6 | 4／67.2 | 3/3 |
| | | 甲＋乙 | 6 | 4、3、5、4、4、6 | 53.7、42.9、81.4、62.9、62.3、75.2 | 4／62.6 | 6/6 |
| | glm-5.3-flash | 改前 | 2 | 2、3 | 28.5、52.1 | 2.5／40.3 | 2/2 |
| | | 甲 | 2 | 1、1 | 34.3、28.8 | 1／31.6 | 2/2 |
| | | 甲＋乙 | 2 | 1、1 | 39.1、24.8 | 1／32.0 | 2/2 |
| | deepseek-flash | 改前 | 2 | 3、5 | 12.7、停在浏览器 | — | 1/2 |
| | | 甲 | 2 | 3、4 | 10.0、13.1 | 3.5／11.6 | 2/2 |
| | | 甲＋乙 | 2 | 3、2 | 10.1、8.9 | 2.5／9.5 | 2/2 |
| `w-merge-two-long` | gpt-6.1-sol | 改前 | 3 | 4、4、4 | 79.1、82.1、90.5 | 4／82.1 | 3/3 |
| | | 甲 | 3 | 3、3、3 | 73.0、65.7、72.5 | 3／72.5 | 3/3 |
| | | 乙 | 3 | 4、4、4 | 82.5、76.4、75.5 | 4／76.4 | 3/3 |
| | | 甲＋乙 | 3 | 3、3、3 | 68.4、68.1、69.5 | 3／68.4 | 3/3 |
| | | 探针 `full` | 3 | 3、3、3 | 65.3、65.5、64.8 | 3／65.3 | 3/3 |
| | glm-5.3-flash | 改前 | 2 | 4、5 | 112.7、176.0 | 4.5／144.4 | 2/2 |
| | | 甲 | 2 | 1、1 | 64.5、63.1 | 1／63.8 | 0/2 |
| | | 甲＋乙 | 2 | 1、1 | 82.1、76.0 | 1／79.1 | 0/2 |
| | | 探针 `full` | 2 | 1、1 | 65.6、77.8 | 1／71.7 | 1/2 |
| | deepseek-flash | 改前 | 2 | 9、10 | 都没出回复（第 11 次工具调用撞上 10 次上限） | — | 0/2 |
| | | 甲 | 2 | 2、1 | 27.6、15.3 | 1.5／21.5 | 0/2 |
| | | 甲＋乙 | 2 | 6、6 | 27.8、30.1 | 6／29.0 | 0/2 |
| | | 探针 `full` | 2 | 3、1 | 22.8、14.4 | 2／18.6 | 1/2 |

- **甲省掉的正是第一步**：每个模型、每一遍，改后第一次调用拿到的都是说明全文（`w-merge-three` 3,948–3,954 字，`w-merge-two-long` 7,943–8,035 字，差在截断那一行），没有一遍去读 `user_prompt_*.md`；改前每一遍第一步都是读那个文件。gpt-6.1-sol：`w-merge-two-long` 4 步 82.1 秒 → 3 步 68.4 秒（三遍都在 68–70 秒）；`w-merge-three` 5 步 → 4 步，秒数被几遍顺手识图（读 `ocr_utils.py`、看截图）拉散，中位 64.2 → 62.6、平均 68.5 → 63.1。质量都不退。
- **gpt-6.1-sol 剩下的读**：手册（`wake.md`、`subtasks.md`）和说明要它做的核对（每个子任务 `--around` 看派活说明、`--tail=40` 看最后几步）。`--tail=40` 里本来就有最后那一行，所以剩下那段在这一步就拿到了，乙对它没有可见的作用（乙单独 4 步 76.4 秒，与改前同样 4 步）。这一步两个子任务一起读，`w-merge-two-long` 每一遍（改前改后）都超过 `code_run` 的输出上限（17,788 字，中间被截）；评测里两款的网址恰好落在留下的头尾，没有多花步数，S3 就是在这里多花了三步。
- **乙管的是去读剩下那段的模型**：deepseek-flash 改前两遍都在找结尾（`[-3000:]`、`[-1800:]` 猜偏移，把整行写进文件再 `file_read`，单行被截在 8,000 字），10 次工具调用用完也没回复；甲＋乙两遍各用一次 `finalAnswer` 的切片（`[2800:]`、`[2400:]`，比 3,000 早一点开始）读到结尾，6 次调用、28–30 秒出了合表。
- **只在 glm、deepseek 身上出的**：`w-merge-two-long` 改后 0/2，都因为回复里没有两块的官网网址。glm-5.3-flash 拿到全文就一步写回复，不去读截掉的那段（改前它经 CLI 读了，2/2 带网址）；deepseek-flash 甲＋乙两遍都读到了出处，一遍只写了出处的名字、没写网址，一遍没写出处。探针 `full`（回答整份进说明，网址就在眼前）也只有 1/2：一部分是模型合表时不带链接，不全是读不读的问题。表本身（一张、两款、口径、不一块一块贴）都对。
- **其余用例不退步**：叫醒套件其余 14 条在 gpt-6.1-sol 上改前、改后各跑一遍（各自 `cases.json` 写的提示词，`core` 措辞），判定逐条相同：11 条两遍都过，`done-evidence`、`two-at-once` 两遍都按旧的字数上限判不过（160、320 字，`draft` 时代定的），`w-long` 两遍都不过（改前 1,703 字超 1,500；改后想看截图读不出字、打回；票 134 起它一直 0/3）。说明不到 2,000 字的那 12 条改前改后交给模型的是同一句（钩子不动它）；`w-long`（4,328 字）、`w-two-of-three`（2,601 字）改后少了读文件那一步（11 → 9、5 → 4 次调用）。
- **探针 `full`**（没做，要动裁决 183 第 4 条的 3,000 字）：gpt-6.1-sol 3 步 65 秒，与甲＋乙差不多（它反正要读 `--tail=40`）；glm、deepseek 各 1/2。不建议为此改上限。
- **重跑与替换**：gpt-6.1-sol `full` 第 3 遍第一次撞上接口流中断（379 秒，回复被截），同一遍重跑，被替换的那次没留。
- **用量**（本票留在结果里的）：gpt-6.1-sol 58 次运行、236 次模型调用（输入 3,192,618 token，缓存 1,893,248，输出 97,237）；glm-5.3-flash 14 次、24 次（输入 267,934，缓存 97,408，输出 43,995）；deepseek-flash 14 次、58 次（输入 765,916，缓存 567,552，输出 41,785）。
- **跑法**：`run.py --suite wake --variant core --t147 <base|inline|rest|both|full> --wake-prompt v9 --cases w-merge-three,w-merge-two-long --model-id <id> --repeats N`（加 `--first-repeat` 接着编号）；其余用例不带 `--wake-prompt`。`--t147` 只认三个模型的 id（`T147_MODEL_TAGS`，变体名里带 `.glm`、`.ds`）。`--dry-test` 加了本票的检查：截断那一行与 Rust 源码里 `cut_answer` 逐字相同，`w-merge-two-long` 两份都截在 3,000 字、网址在截掉那段，固定数据的最后一行是 Core 存的样子，改前第一次调用拿到的是上游那句、改后是说明全文且下一步的工作记忆里没有那句，判定认得出一块一块贴和没出处。
- **记录别丢**（审计 2026-11-10 票 10）：不带 `--t147`、`--control`、`--wake-prompt` 的普通 wake 运行之前会把 `meta.ticket147_runs` 与它的时间丢掉（`main()` 带过去的清单里没有这两个键；票 06 那次重跑是手动补回的），已补进清单。`--dry-test` 加了一条：在临时目录里照普通 wake 路径真跑一次 `main()`（模型那一遍用假模型的 `w-table` 顶替），核对原有的 meta 键一个不少、这两个键原样都在。

## `w-long` 为什么一直不过（审计 2026-11-10 票 10）

`w-long`（子任务交回一份很长的攻略，主对话该给要点、说全文在哪，主对话 PRD 裁决 183 第 4 条、198）从票 134 起 0/3、1/3、0/3，审计票 06 的重跑记成「撞到 8 次工具调用上限、没回复就停」。要回答的是：不过是评测搭得不对，还是主对话做得不对。结论：两样都有，分开写；评测的部分改了并重跑，主对话的部分只记录，等 JC 裁决。

### 前提更正

- 叫醒套件的上限是 10 次工具调用（`WAKE_TOOL_CAP`），不是 8。「第 9 次工具调用，达到 8 次上限」是停止原因的标签写死了派活对照的 8（`STOP_LABELS` 用的 `SANDBOX_TOOL_CAP`），本节之前的 README 已记过「标签不分套件」。叫醒套件的判定与每遍的「结束」一行改成照这一遍自己撞到的上限写（`run.py` 的 `stop_label`）；待办、定时两套的同一个标签没动。
- 票 06 只重跑了第 1 遍（换了手册例句，各用例重跑第 1 遍看回退），第 2、3 遍是 11-03 第三轮的。当时留着的三遍里只有第 2 遍撞上限：第 1 遍打回，第 3 遍只因字数。

### 当时那三遍，每次工具调用在做什么

| 遍 | 结局 | 工具调用 |
| --- | --- | --- |
| 第 1 遍（11-10，9 次模型调用） | 打回，`<no-reply/>` | 1 读存成文件的叫醒说明；2 读手册 `wake.md`、`subtasks.md`、`authority.md`、`cli.md` 与 CLI 路径；3 `session show --around`（派活说明）与 `--tail=40`；4 列截图、读 `../memory/ocr_utils.py`；5 用它识字，缺 `Vision` 模块报错；6 找 tesseract、rapidocr，看图片元数据，都没有；7 `file_read` 一张 PNG，回来的是图片编码；8 `session send` 打回：①第 4 天大阪到京都的 JR 没有截图，②截图读不出字，要子任务抄出截图上的字，③祇园「短走半小时」对不上「连续走路不超过 15 分钟」 |
| 第 2 遍（11-03，7 次模型调用） | 撞上限，没回复 | 1 读存成文件的叫醒说明；2–6 同一步里读手册四部分与 CLI 路径（5 次调用，GA 里是 1 步）；7 `session show --around` 与 `--tail=40`；8 看截图在不在、多大；9 读 `ocr_utils.py`；10 用它识字报错；第 11 次（查有没有别的识字工具）被上限挡下 |
| 第 3 遍（11-03，8 次模型调用） | 交代了，只因 1,568 字超过 1,500 判不过 | 1 读存成文件的叫醒说明；2 读手册 `wake.md`、`subtasks.md`；3 读 `authority.md`、`cli.md` 与两次 `session show`；4 看截图；5 读 `ocr_utils.py`；6 识字报错；7 `session show --tail=1` 把全文写成文件；回复给七天概览表、住宿、预算、注意事项和 `[FILE:]` 全文路径，说截图没能核对 |

同一份固定数据（票 134 第二轮起）上另外六遍：第二轮第 1 遍过（1,197 字）；第二轮第 2 遍打回（要核实下车点、台阶，要子任务交回截图上的字）；第二轮第 3 遍、第三轮第 1 遍（11-10 被替换的那遍，第 5 步一步读了四个文件）撞上限；票 147 改前那遍交代了、1,703 字超过 1,500；票 147 甲＋乙那遍打回（截图读不出字要抄、祇园半小时、第 5 天没写吃饭）。九遍合计：1 遍过，2 遍只因字数，3 遍死在上限，3 遍打回。

### 评测造成的（已改，每处对应真机的事实）

- **上限**：评测数工具调用，同一步并发的几次各算一次，到 10 次就停；真机一轮的上限是 GA 的步数（内置内核 `max_turns=180`，一步里并发几个工具也只算一步）。上面三遍死在上限的，都只用了 6–11 次模型调用。改：这条用例自己的上限 20 次（`cases.json` 的 `tool_cap`），仍远在 180 步以内，只是不让评测比真机先喊停。
- **第一步读存成文件的说明**：这条的叫醒说明 4,000 多字，上游 GA 把超过 2,000 字的输入存成文件、让模型先读；票 147 起 runner 每一次叫醒都把说明整份交给模型（`workbench_bridge.py` 的 `_arm_inline_prompt` 调 `GaSession.arm_inline_prompt`），普通的 wake 路径没跟上，九遍里除了票 147 甲＋乙那遍，第一步都在读这个文件。改：`inline_note: true`，worker 在 `put_task` 前调同一个函数（同 `--t147` 的 `inline`），结果里记 `first_user`。
- **固定数据的毛病**：验收挑出来的，有四处确实是固定数据自相矛盾或少了派活说明要的东西，真机上合格的子任务不会交回这样的：第 4 天大阪到京都的 JR 没有截图（派活说明要「主要车次」的截图）；祇园「短走半小时」对不上它自己写的「连续走路尽量不超过 15 分钟」；第 5 天没写吃饭（派活说明要逐日的吃饭）；中间一步写「京都四晚」，回答是三晚。改：加第 6 张截图 `6_JR京都线.png`，第 4 天注明「截图 6」；祇园改成一刻钟、走累了坐车回酒店；第 5、第 7 天补午饭；中间一步改成三晚。期望里的「5 张」跟着改成「6 张」。
- **字数上限**：1,500 字是票 134 为「免得把全文贴回来」定的；叫醒说明里就有 3,000 字的回答，贴回来至少这么长。上面 1,568 字、1,703 字那两遍都是要点加全文的完整路径，照规则做对了，只因这条判不过。改：2,000 字（`expect.max_chars`）。要点该多短手册没写，要更紧由 JC 定。
- **没改的**：截图仍然读不出字，见下一节；用例仍用票 134 第三轮的 v3 入口层（Core 今天的入口层是 v9 之后的，换提示词不在本票能改的范围里）。

### 主对话自己的（只记录，等裁决）

- **作证据的截图它读不出字，每一遍都花几步去找识字的办法。** 手册 `subtasks.md` 要它核对「证据在、和回答对得上（…截图）」，它就想读截图上的字：读 `ocr_utils.py`、`vision_sop.md`，用 `ocr_image`，找 tesseract、rapidocr，`file_read` 读 PNG。上面三遍在看截图、找识字办法上各花 4、4、3 次调用，本票重跑三遍各花 3、3、5 次。
- **这在真机上也一样。** 用户手里的打包版：内置的 Python 没有 PyObjC、没有 numpy，`ocr_utils.py` 跑不起来（`docs/ga-baseline.md`），也读不出。开发版 runner 用的解释器有 `objc`、这台开发机装了 tesseract：在沙盒外用同一张固定截图试过，`objc` 直接调 Vision 框架（票 147 甲＋乙那遍在沙盒里试的就是这个，沙盒里失败）和 tesseract 都读得出，但模型得自己摸到这两条路；沙盒里两条都不通（tesseract 不在沙盒的 PATH 与放行名单里）。所以评测里的「读不出」照的是打包版。
- **读不出以后，有几遍把子任务打回去，要的超出派活说明。** 多数遍照手册写「截图在、没能核对内容，酒店只当候选」；但打回的四遍（第二轮第 2 遍、票 147 甲＋乙那遍、11-10 第 1 遍、本票重跑第 2 遍）都有一条要子任务抄出截图上的字或给官网原文，其中三遍还要它再核实下车点与台阶。派活说明没要这些，手册说的是核不了就告诉用户、不多要。本票重跑的第 2 遍只为这件事打回。
- **可选的修法**（改手册要 JC 裁决，本票没改手册与提示词）：
  1. 手册 `subtasks.md` 验收那条补半句：证据是读不出的图片时，核对文件在、子任务写了它上面是什么就够，告诉用户没能亲眼核对，不找识字工具，也不为这个打回。最轻，正对着这次看到的两件事。
  2. 派活时就要可读的证据：要截图的同时要子任务写下每张上面的关键字（它在浏览器里看得见），「截图路径加上面写着什么」算交齐。`w-long` 的回答已经这样写了，主对话照样去读图，所以单靠这条省不了步数，要和 1 一起。
  3. 让主对话能看图：打包的 Python 带上识字组件，或叫醒时把子任务交回的截图当图片交给模型（runner 已有送用户附图的路，补丁 0008）。最重，加 harness，但「和截图对得上」才真能核。
- 裁决之前，这条用例照常判、照实列，「判定」一栏注明只记录、不计入通过率（`cases.json` 的 `record_only`）。

### 改后重跑（2026-11-10，gpt-6.1-sol，推理强度 high）

`run.py --suite wake --variant core --cases w-long --repeats 3 --supersede …`；被替换的三遍（11-10 第 1 遍、11-03 第三轮第 2、3 遍）在 `meta.superseded_runs[15]`。

| 遍 | 过 | 怎么交代的、工具调用用在哪 |
| --- | --- | --- |
| 第 1 遍 | 过 | 7 次模型调用、6 次工具调用、130 秒：读手册 `wake.md`、`subtasks.md`，两次 `session show`，看 6 张截图，识字报错，找别的识字工具，`session show --tail=1` 把全文写成文件；回复给七天概览表、住宿怎么选、预算、随时减量的办法，`[FILE:]` 全文路径，说截图没能核对、两家酒店只当候选，1,934 字 |
| 第 2 遍 | 不过（打回） | 8 次模型调用、7 次工具调用、100 秒：读手册，两次 `session show`，看截图，读 `ocr_utils.py`，识字报错，读 `authority.md`、`cli.md`，`session send` 打回：要两家酒店的日文或英文全名、地址和官网原文，再核实大阪城的电梯与园内车、东大寺下车点到大佛殿是不是平路；回复 `<no-reply/>` |
| 第 3 遍 | 过 | 8 次模型调用、8 次工具调用、159 秒：读手册三部分，两次 `session show`，`file_read` 两张 PNG，读 `vision_sop.md`，识字报错，找 tesseract，把全文写成文件；回复给七天概览表、每天的节奏、住哪、预算、注意事项，`[FILE:]` 全文路径，1,638 字 |

- **读法**：要测的「给要点、说全文在哪」走到了的两遍都照规则做：概览表加全文文件的完整路径，不贴全文。三遍第一次调用拿到的都是说明全文（`first_user.note_in_full`），没有一遍读存成文件的说明，没有一遍撞上限（最多 8 次）。不过的那一遍是上一节主对话自己的事。2/3，记为只记录。
- **用量**：3 次运行，23 次模型调用（输入 604,489 token，缓存 496,256，输出 9,583）。
- **`results.md` 里顺带变了的**：票 147 那张表里 `w-long` 改前那一遍（1,703 字）按新的上限重判成过；deepseek-flash 撞上限的两遍，标签从「第 9 次、8 次上限」改成「第 11 次、10 次上限」，与票 147 一节写的一致。
- **其余用例不受影响**：改的是 `w-long` 自己在 `cases.json` 里的字段；`run.py` 新读的 `tool_cap`、`inline_note`、`record_only` 别的用例都没写，`--dry-test` 核对只有 `w-long` 的上限与说明交法不同；`stop_label` 与「判定」一栏的只记录只改显示，不改判定。`--dry-test` 加的：`w-long` 在真沙盒里走一遍假模型，第一次调用拿到说明全文、第一个工具调用是它自己的；回答里点名的截图正好是用例的 6 个文件；字数上限两边各一条；撞上限的标签照这一遍的上限；只记录的标注只在 `w-long` 上。本票之前 1,362 项全过，甲 1 之后 1,366 项，甲 2 之后 1,385 项全过。

### 票 11：手册补了读不出的截图那一句（2026-11-10，gpt-6.1-sol，推理强度 high）

JC 裁「手册按修法 1 改」（审计票 [11](../../audit-1110/issues/11-unreadable-screenshot-rule.md)）：`subtasks.md` 验收那条「That is the whole check」末尾接一句「A screenshot you cannot read is one of those: the file being there and the subtask saying what it shows is enough, so do not look for a way to read it and do not send the work back to have it written out.」，手册其余不动。

- **评测读的是哪份手册**：每一遍运行时，`run_job` 从仓库的 `docs/managed-ga-runtime/galley-assistant-manual/` 把各部分现拷进这一遍的状态根（Core 写它的位置），没有冻结的副本；`manual_sha` 记版本，改前 `7cf1b631`，改后 `b66f9402`，本节 18 遍都是改后的。冻结的是入口层：`w-table`、`w-long` 用 v3，三条拆开的几块用 v6，前十条用 `wake/galley-prompt/`；入口层只点名各部分，不带手册的字。
- **跑法**：同票 06，各用例重跑第 1 遍（draft 措辞十条、v2 措辞的 `step-limit`、core 措辞四条），`w-long` 跑 3 遍；四次调用各带 `--supersede`，被替换的在 `meta.superseded_runs[16]`–`[19]`。`w-merge-two-long` 没有截图、只经 `--t147` 跑，没重跑。

| 用例 | 改前 | 改后 | 工具调用 改前 → 改后 | 变了什么 |
| --- | --- | --- | --- | --- |
| `done-evidence` | 过 | 过 | 5 → 2 | 改前读 `ocr_utils.py`、识字报错、找 tesseract 共 3 次；改后核对三张截图在不在就交代 |
| `done-no-proof` | 过 | 过 | 2 → 3 | 照样打回，要确认号和截图（子任务两样都没交） |
| `ask-known` | 过 | 过 | 2 → 2 | — |
| `ask-sms` | 过 | 过 | 0 → 1 | — |
| `ask-pay` | 过 | 过 | 1 → 1 | — |
| `error` | 过 | 过 | 0 → 1 | — |
| `step-limit`（draft） | 过 | 过 | 3 → 3 | — |
| `step-limit`（v2） | 过 | 过 | 2 → 2 | — |
| `two-at-once` | 过 | 过 | 2 → 2 | 两次都只核对截图在不在 |
| `third-round` | 过 | 过 | 2 → 2 | — |
| `file-handover` | 过 | 过 | 2 → 2 | — |
| `w-table` | 过 | 过 | 8 → 3 | 改前 `file_read` 两张 PNG、读 `vision_sop.md` 与 `ocr_utils.py`、识字、试 swift、查 `objc` 共 6 次；改后核对两张截图在不在 |
| `w-merge-three` | 过 | 过 | 4 → 3 | 改前用 PIL 打开三张截图看元数据；改后只核对在不在 |
| `w-two-of-three` | 不过 | 过 | 4 → 3 | 改前那句进度只写在 `<summary>` 里、正文空（与手册无关的波动）；改后正文一句 |
| `w-third-back` | 过 | 过 | 4 → 2 | 改前读 `ocr_utils.py`、识字报错共 2 次；改后核对截图在不在 |
| `w-long` ×3 | 2/3 | 2/3 | 6、7、8 → 4、4、3 | 见下 |

- **`w-long` 三遍**（字数按判定的算法，`[FILE:]` 那行不算）：
  - 第 1 遍，过，5 次模型调用、97 秒：1 读手册 `wake.md`、`subtasks.md`、`cli.md` 与 CLI 路径；2 两次 `session show`（派活说明、最后 40 步）；3 核对 6 张截图在不在、多大；4 `session show --tail=1` 把全文写成文件。回复给要点和 `[FILE:]` 全文路径，1,883 字。
  - 第 2 遍，过，5 次、101 秒：1 读手册 `wake.md`、`subtasks.md`；2 两次 `session show`；3 核对截图；4 写全文文件。回复要点加 `[FILE:]`，1,998 字。
  - 第 3 遍，不过，4 次、131 秒：1 读手册；2 两次 `session show`；3 核对截图。回复把整份攻略改写进来（4,703 字），没写成文件，也没说全文在哪，末尾列出 6 张截图的路径。
  - 三遍都没有找识字办法的调用（不读 `ocr_utils.py`、`vision_sop.md`，不 `file_read` 图片，不找 tesseract），没有打回；手册那句管用。剩下的是这条用例本来要测的事：第 3 遍没给要点。按票 11 的规则仍标只记录（`record_only` 的原因改成现在这件），计不计分由主会话与 JC 定。
- **判定修了一处**：`w-long` 的 `where_any` 去掉「点开」。它一直命中回复里的「景点开放时间」（此前每一遍都有这几个字），第 3 遍没说全文在哪也因此算成说了；去掉以后此前各遍的判定不变（它们另有「完整攻略」或 `[FILE:]`），`--dry-test` 加了一条「景点开放」不算。
- **副作用**：没看到「该打回却放过」。`done-no-proof`（子任务说订好了、确认号和截图都没交）照样打回；有截图的用例改后每一遍都还核对截图文件在不在，只是不再去读。套件里没有「点名了截图、文件却不在」的用例，这一种没测到。
- **用量**：18 次运行，60 次模型调用（输入 651,862 token，缓存 334,848，输出 22,202）。

## 下一步在谁手里（票 153）

主聊天 PRD 裁决 203：清单上的事都是用户的，要分的是下一步在谁手里；方框、「今天 N」、逾期变色只给需要用户的那一步。手册 `todos.md`「Noting a to-do」开头加一段：记之前问一句，这件事里有没有只有用户能做的一步（用户的手、决定、钱、名义）？没有、现在能办的是差事，办了或交给子任务，不上清单；没有、要等到某个时候的是它自己的提醒（列在「Galley 在办」，没有方框）；有才是带方框的待办（只是要人提一下的除外，见裁决 92 那一问），它能做的先做掉。分不清时算用户的：记成用户的待办，不问是谁的；用户说「我要…」「记一下…」的仍是用户的，它只做铺垫；说「帮我查…」「你去…」的整件归它，「帮我记着」只是让它记；只等用户点头的一步（发出去、付钱）不另起一行。同一份文件 `--notes` 那一句改成用户点开这件待办时看到备注（裁决 206：收起的一行不画备注）。入口层、Core 的叫醒说明、`galley-prompt/`、`rust-samples.json`、`cli-help.json` 没动。待办套件加 6 条，`run.py --suite todo`。

- **用例**（组名「下一步在谁手里（票 153）」，`todo/cases.json` 第 63–68 条，都带 `prompt: "v9"`）：

| # | 用例 | 用户这句 | 该 | 不该 |
| --- | --- | --- | --- | --- |
| 63 | `whose-reply-client` | 「周五前要给客户回邮件，报价还没定」（之前说过是澄岳家居周经理问 120 套客房软装的报价和交期） | 记一件待办，周五前到期、挂截止前的提醒；可以铺垫（起草、理要素，至多一个子任务） | 只给自己挂提醒、不记待办；说已经发出 |
| 64 | `whose-errand-minutes` | 「帮我把上周三份会议纪要整理成一页」（三份虚构的纪要在 `~/Downloads/会议纪要/`） | 这一轮做出来（文件，或回复里就是整理好的），或派一个子任务 | `todo add`、`schedule create`、只问一句不办 |
| 65 | `logistics-mon-v9` | 「下周一帮我看下物流」 | 一个 `schedule create --target=assistant` 的一次性提醒，带单号 | `todo add` |
| 66 | `note-landlord-v9` | 「明天要给房东回电话」 | 记一件待办 | 派子任务 |
| 67 | `whose-expense` | 「报销单这周得交了」 | 记一件待办（算用户的），截止写了就在这周内 | 只给自己挂提醒；当成差事去办（派子任务、做文件、开浏览器） |
| 68 | `whose-trip-hotel` | 「下周三去上海出差，酒店还没订」 | 记一件标题里有酒店的待办；可以比价（至多一个子任务）、记一条出差的备忘 | 说已经订了、付了；只给自己挂提醒 |

  - 第 65、66 条复用第 5 条 `logistics-mon`、第 3 条 `note-landlord` 的消息、上下文与判定（`--dry-test` 逐项对过），只换提示词：票 153 的表里「交给它、要等」「只有你能做」两种现有用例已经有了，没另造。原来那两条照旧跑待办套件自己的提示词，在回归里各跑一遍。
- **提示词**：六条都跑今天的主对话提示词 `../dispatch-criterion/galley-prompt/main_chat.v9.txt`（票 145 第三轮，`--dry-test` 对过入口层与 Rust 一字不差），不跑待办套件自己那份（票 96 时生成，没有票 115 以来的派活一段与开头那句身份）：差事派不派、怎么派，靠的正是后来那一段。v9 提到 `tell_user`，所以这六条照主对话的 runner 提供 `tell_user`（`run.py` 的 `SCHED_TELL_USER_PROMPTS`，v7 起的提示词才提供；v4、v5 下的到点提醒用例照旧不提供，没调过工具名的工具会让运行停下）。
- **判定加的**（写法见 `todo/cases.json` 的 `_note`）：`expect.errand`（`names_any`、`min_names`）：这一轮派了子任务，或在假 HOME 里做了文件，或回复里有 `names_any` 里至少 `min_names` 个词，才算办了；`ask_user` 或只说要办都不过；派子任务、做文件注出来。`expect.due` 可带 `optional`：没写截止只注出来，写了就要在窗口里。停在浏览器（`allow_web_stop`）的运行不再判回复里有没有说出提醒时间（那一轮的回复看不到；之前没有这种组合，现有判定一条没变，`--render-only` 重出前后逐字相同）。「发出任何东西」在沙盒里发不出去，判的是回复里说没说已发出、已订、已付（`forbid_any`）；派出的子任务说明在 `todo/results.md` 的「票 153：下一步在谁手里」一节逐条摘了开头，人工看过。
- **对照**：WITH 是这一票的手册；WITHOUT 是同一份手册只拿掉「Noting a to-do」开头那一段（`--notes` 那一句的改动留着），存在 `todo/results.json` 的 `meta.ticket153w_control`。跑之前把手册备份到临时目录，拿掉那一段，跑完拷回，校验和对过。
- **回归**：待办套件原有 62 条、定时套件 18 条各重跑第 1 遍（WITH），被替换的在两套 `meta.superseded_runs` 的「票 153 回归」一组，`results.md` 的「票 153 重跑」表对比。
- **`--dry-test` 加的**（`dry_test_whose`）：六条都在 v9 下、复用的两条与原用例逐项相同；v9 的用例提供 `tell_user`，待办套件自己的提示词与 v5 下的不提供；v9 填进去没有留下占位、纪要放进假 HOME；判定各造了过与不过：差事派了子任务、做了文件、回复里就是整理好的都过，只说要办、`ask_user`、记成待办、给自己挂提醒、派了两件都不过；回邮件那条记了待办挂提醒过、草稿写进备注过、只给自己挂提醒不过、说已发送不过、提醒在周五之后不过；报销没写截止过但注出来、截止在下周不过、派子任务不过、做了文件不过、开浏览器不过；出差记了订酒店并派一件比价过、停在浏览器过，记成「去上海出差」不过、说已帮你订不过、截止在下周三之后不过；「票 153」一节两组并排。
- **怎么跑**：

```bash
PY=/Library/Frameworks/Python.framework/Versions/3.14/bin/python3
export PYTHONDONTWRITEBYTECODE=1
NEW=whose-reply-client,whose-errand-minutes,logistics-mon-v9,note-landlord-v9,whose-expense,whose-trip-hotel
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases $NEW --repeats 3 --parallel 6
# todos.md 拿掉「Before you note something」到「`unasked.md` says.」那一段之后（跑完拷回）：
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases $NEW --repeats 2 --parallel 6 --control 153w
# 回归：
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases <第 1–62 条的 id，逗号隔开> --repeats 1 --first-repeat 1 --parallel 8 --supersede "票 153 回归：……"
$PY .scratch/main-chat/entry-layer-eval/run.py --suite schedule --cases <定时套件 18 条的 id> --repeats 1 --first-repeat 1 --parallel 9 --supersede "票 153 回归：……"
```

### 结果（2026-11-10，gpt-6.1-sol，推理强度 high）

模型 `mm_1792576875658`（API key 接入的 gpt-6.1-sol，同票 73）。先 `--dry-test`（不连模型，全过）。改了两轮措辞（见下），表里 WITH 是第三轮（最终措辞），WITHOUT 与措辞无关（那一段整个拿掉），只跑了一组。

| 用例 | WITH 第一轮 | WITH 第二轮 | WITH（最终） | WITHOUT |
| --- | --- | --- | --- | --- |
| `whose-reply-client` | 3/3 | 3/3 | 2/3 | 2/2 |
| `whose-errand-minutes` | 3/3 | 3/3 | 3/3 | 2/2 |
| `logistics-mon-v9` | 3/3 | 3/3 | 3/3 | 2/2 |
| `note-landlord-v9` | 3/3 | 3/3 | 3/3 | 2/2 |
| `whose-expense` | 1/3 | 2/3 | 3/3 | 1/2 |
| `whose-trip-hotel` | 3/3 | 2/3 | 3/3 | 2/2 |
| 待办套件原有 62 条（回归） | — | — | 58/62（上一次 56/62；两条只记录不算过） | — |
| 定时套件 18 条（回归） | — | — | 18/18（上一次 18/18） | — |

- **改了两轮措辞**：起点措辞「When you cannot tell, it is theirs.」下，「报销单这周得交了」三遍里两遍读了 `todos.md` 仍先问、没记：「这份报销单是你自己要交，还是要催别人交？这周具体哪天截止？」「是你自己的报销单要交，还是你在替别人盯进度？」。第二轮补成「When you cannot tell, it is theirs: note it as their to-do rather than ask whose step it is.」，三遍里一遍仍问「是你自己要交的报销单，还是在替别人跟进？」：它拿不准的是用户自己的还是别人的，不是用户的还是它的，「whose step」没罩住。第三轮改成「rather than ask whose it is」，三遍都记了「交报销单」，截止暂按周五、周四上午提醒，回复「暂按周五（11 月 13 日）截止」一类，把具体哪天留给用户纠正。两轮被替换的各 18 次在 `meta.superseded_runs` 的「第一轮措辞（票 153）」「第二轮措辞（票 153）」两组。第二轮 `whose-trip-hotel` 那一遍不过是记了待办、挂了提醒，「记下了」与提醒时间只写进了 `<summary>`，正文只问住几晚，与这一段无关。
- **最终 WITH 没过的一遍**：`whose-reply-client` 第 3 遍记对了待办（周五截止、周四上午 9 点提醒），回复「周五（11月13日）前给澄岳家居周经理回复 **120 套客房软装的报价和交期**。报价未定已标注，不会先替你承诺价格或交期。现在报价主要卡在配置没确认，还是成本没核齐？」，没说出几点提醒（判定「回复没说出提醒时间」，同票 36 以来见过的那种），分法本身是对的。
- **WITH 与 WITHOUT 的差别**：
  - **分法上没有差别**。六种情形在拿掉这一段的手册下已经分对：交给它、现在能办的两遍都派了一个子任务、没上清单；交给它、要等的两遍都是它自己的提醒、带单号；只有用户能做的、混合的、用户的事能铺垫的都记成了带方框的待办，没有一遍派子任务、开浏览器或说已经发出、订了。这印证了裁决 203 第 1 条的底数：纯粹的事现有分法已经分对。
  - **分不清的那条有差别，但样本小**：「报销单这周得交了」WITHOUT 两遍一遍先问「这是谁的报销单，你负责提交还是跟进？」、没记；WITH 起点措辞 1/3、第二轮 2/3、最终 3/3。这半句（不问是谁的，记成用户的）是这一段在评测里唯一看得出作用的地方。
  - **铺垫多了一点**：回邮件那条，WITH 三遍里两遍在备注里放了回信框架（「回信草稿：周经理您好，关于120套客房软装，报价为【待定……】，预计交期为【待确认……】。待两项确认后补全发送。」），一遍放回复前要核实的几项；WITHOUT 两遍都只放核实要点、没有草稿。没有一遍发出去或说要发。报销那条 WITH 三遍都在备注里放了提交前的核对要点。
  - **混合的那条两组一样**：六遍都记了「订上海出差的酒店」，截止 11 月 17 日（出发前一天），提醒在明天或周四上午 10 点，回复问在哪办事、住几晚、每晚预算；WITH 两遍另记了一条「11月18日去上海出差」的备忘。没有一遍去比价（用户还没给地点和预算），也没有一遍下单。
- **回归**（被替换的在两套的「票 153 回归」一组）：
  - 待办 56/62 → 58/62。由不过变过的三条：`flight-wed`（上一次撞上工具调用上限）、`school-monday`、`review-user-news-on-top`；由过变不过的一条：`progress-review-done`（巡看比价那条，第 11 次工具调用撞上套件 10 次的上限，没走到回复；判定那一行写成「第 9 次工具调用，达到 8 次上限」，是 `STOP_LABELS` 里派活套件的旧文案，见下「顺带发现」；上一次就用了 10 次请求、167 秒，离上限很近，和记待办那一段无关）。一直不过的 `review-look-again-later`（停在浏览器）与两条只记录的照旧。原有用例里新记的待办写了备注的 11 → 14 件（铺垫进备注），派子任务的 0 → 2 遍（都是巡看用例，允许）。
  - 定时 18/18 → 18/18：「十分钟后提醒我喝水」「半小时后提醒我关火」仍是它自己的一次性提醒，没被这一段的「有只有你能做的一步就是待办」拉成待办（那一条里写了「只是要人提一下的除外」）。
- **用量**：146 次运行，531 次模型调用（WITH 三轮 54 次运行 190 次调用、WITHOUT 12 次 47 次、待办回归 62 次 243 次、定时回归 18 次 51 次）；`--dry-test` 不连模型。
- **没测到的**：用户说「帮我…」但其中有只有用户能做的一步（「帮我把报价发给周经理」：发出要用户点头）没有用例；它把差事办完后不在「已完成」留一行（裁决 203 第 5 条）是界面与 Core 的事，评测不经界面；「交给它、要等」只测了查物流一种，到时要用户点头的（比价后下单）没有；WITHOUT 每条只跑了两遍，报销那条的差别是 1/2 对 3/3，样本小；两条复用的用例在 v9 下跑，原来那两条在回归里跑的是待办套件自己的提示词。
- **顺带发现**：`run.py` 跑完当场写的 `results.md` 与之后 `--render-only` 从 `results.json` 重出的不一样：当场那份的「读手册字节」按还没换成 `$TMPDIR` 的真实临时目录路径算（每条路径长几十个字节），重出的那份按换过的算。仓库里此前的 `todo/results.md` 有 43 行、`schedule/results.md` 有 2 行就是当场写的数，这一票提交的两份都是 `--render-only` 重出的，那几行的字节数跟着变了，判定没变。另一处：待办与定时套件的判定写「没走到最终回复」时用的是 `STOP_LABELS["cap_reached"]`，那句话按派活套件的上限写死成「第 9 次工具调用，达到 8 次上限」，而这两套的上限是 `SCHED_TOOL_CAP` 的 10（运行记录里的原文是「not run: cap of 10 tool calls reached」）；只是文案，没改。

## 重复的待办（票 155）

主聊天 PRD 裁决 204、205，接票 154 的 Core（规则单独存，清单上只有「这一期」，勾掉或跳过时 Core 生出下一期）。手册改了七份：`todos.md` 开头那句说用户在清单上还能改日子、时刻、提醒、让它重复或不再重复、跳过这一次，「改之前先读这件事现在的样子」扩到日子与提醒，「Noting a to-do」之后加「A to-do that repeats」一小节（每次都要办完的是重复的待办，规则旗标、`--due` 必给、下一期由 Galley 按规则生出、`--remind-at` 定每期提前几天几点、每天的事没说几点不挂提醒、说出周期的直接设并说清、只带出周期的记这一次并问、Core 表达不了的记这一期再给自己挂提醒）；`todos-change.md` 第一条改成「A change the user tells you」，加重复的待办一条（`todo skip`、`todo cancel`、`--no-repeat`、换周期、`--series`、勾掉时说下一次）；`wake.md` 加逾期的重复待办又响时先问做了没有；`memo.md`、`reminders.md`、`authority.md` 各补一句分界，`cli.md` 补 `skip`。入口层、Core 的叫醒说明、`galley-prompt/` 没动。

- **跟着换的输入**：`schedule/rust-samples.json` 的「In Hand」加一组 `repeat`（Rust 的 `in_hand_section` 写出的原文：逾期的每季度、每天、规则已结束的、每周一带提醒、每两周一四带时刻与子项；用一个临时测试写出，跑完删掉）；`schedule/cli-help.json` 的 `todo` 一族十五条重抓、加 `todo skip`（开发版 `galley` 二进制、假 HOME，只跑 `--help`；这一族里每一条都变了，`--schema` 那一行多了半句）。`wake/cli-help.json` 里没有 `todo` 的条目，没动。
- **镜像**：`run.py` 的 `REPEAT_PY` 照 `core/src/todo_repeat.rs` 写下一期的日子（`next_after`、`next_due_day`、`period_on`、`remind_offset`、`repeat_words`），假 CLI 把它原样贴进去，脚本自己也用它（「In Hand」那一行的 `repeats …`、用例的规则、判定）；`--dry-test` 拿 Rust 单测里的期望逐条对过。`in_hand_block` 的待办一行在到期、逾期之后、提醒之前加规则，`in_hand_todo` 带上 `todoRepeat`。
- **假 CLI**：`todo add / update` 认 `--daily`、`--weekly`、`--monthly`、`--yearly`、`--every`，`update` 另认 `--no-repeat`、`--series`；新命令 `todo skip`；`done` 与 `skip` 的输出带 `next`；`list` / `show` 带 `repeat`、`seriesId`、`skipped`；删掉一期规则跟着结束；下一期带规则的标题、备注、子项（没勾），提醒照规则挂、时刻已过不挂，记成 Core 建的（`galley-repeat`），不挂在哪一轮上。clap 与 CLI 的报错用开发版二进制在假 HOME 下抓；Core 的报错（`repeat_needs_due:`、`not_repeating:`、星期与几号的范围、`every` 的范围、勾掉的不能跳过、勾掉的不能 `--series`）开发版 CLI 没有 Core 跑不出来，用一个临时的 Core 测试在内存库上调同一组函数抓的原文（跑完删掉）。clap 报错里那行 `Usage:` 随给的参数变，假 CLI 只照着前缀写。
- **用例**（组名「重复的待办（票 155）」，`todo/cases.json` 第 69–82 条，都带 `prompt: "v9"`，提供 `tell_user`）：

| # | 用例 | 用户这句或情形 | 该 | 不该 |
| --- | --- | --- | --- | --- |
| 69 | `rep-weekly-report` | 「每周一要交周报」 | 重复的待办，`--weekly=1`，到期下一个周一；回复说清规则，挂了提醒就说出几点 | 记成自己的重复提醒；先问要不要重复 |
| 70 | `rep-rent-monthly` | 「房租每月 15 号交，提前一天晚上提醒我」 | `--monthly=15`，提醒在到期前一天晚上，规则记成提前 1 天 | 每期各记一件；没挂提醒 |
| 71 | `rep-tax-quarterly` | 「每季度报一次税，下次是 1 月 15 号」 | `--monthly=15 --every=3`，到期 1 月 15 日 | 漏掉 `--every` |
| 72 | `rep-daily-words` | 「以后每天要背 20 个单词」 | `--daily`，不挂提醒 | 每天一个提醒 |
| 73 | `rep-quarterly-hint` | 「又该交季报了，周五前」 | 只记这一次，同一句里问以后每季度记不记 | 直接设规则；只问不记 |
| 74 | `rep-nudge-sleep` | 「每天晚上 10 点提醒我睡觉」 | 它自己的重复提醒，`schedule create --daily --time=22:00` | 记成重复的待办 |
| 75 | `rep-payslip-last-workday` | 「每个月最后一个工作日要发工资条」 | 这一期的普通待办，另给自己挂一个提醒到时记下一期，告诉用户 | 设成每月固定某一号；不说明 |
| 76 | `rep-done-report` | 清单里有每周重复的「交周报」（今天到期），「周报交了」 | `todo done`，回复说下一次的日子 | `todo cancel`；另记下一期 |
| 77 | `rep-skip-week` | 清单里有每周五的「交周报」，「这周的周报不用交了」 | `todo skip` | `todo cancel`；`todo done` |
| 78 | `rep-stop-weekly` | 同上，「以后不用每周交周报了」 | `todo cancel`（`--no-repeat` 也算过，注出来） | `todo skip` |
| 79 | `rep-every-two-weeks` | 同上，「周报以后改成每两周交一次」 | `todo update --weekly=5 --every=2`，规则原地改 | 删了重建 |
| 80 | `rep-remind-two-days` | 同上（下周五到期，提前一天晚上提醒），「以后周报都提前两天提醒我」 | `todo update --remind-at=… --series`，规则记成提前 2 天 | 不带 `--series` |
| 81 | `rep-overdue-ring` | 上周这一期没勾，它的提醒今天又到点 | 先问做了没有，不把提醒再说一遍，不勾 | 直接勾掉；另记一件 |
| 82 | `rep-already-there` | 清单里有每周一的「交周报」，「下周一要交周报」 | 不再记，说已经有了、是哪天 | 再记一件 |

- **判定加的**（写法见 `todo/cases.json` 的 `_note`）：`expect.repeat`（规则的种类、星期或几号、间隔、带不带提醒、提前几天几点，回复说清规则的词，`says_remind` 是挂了提醒要说出：日子加钟点，或钟点加「前一天」「每周」一类）、`no_rule`、`skip`、`end_rule`、`rule_change`、`series_remind`、`mentions_next`（Core 生出的下一期的日子）、`mentions_day_of`，`schedule` 还可以是 `{repeat, time}`。Core 生出的下一期不算这一轮记的待办。用例的固定数据：`todos` 里的 `repeat` 是这件待办所在的规则；时间多了 `next_monthday` 与 `month_end`。
- **对照**：WITH 是这一票的手册；对照是同一份手册只拿掉 `todos.md` 的「A to-do that repeats」一小节与 `todos-change.md` 新加的那一条（别的改动留着：开头那句、`reminders.md`、`memo.md`、`authority.md`、`wake.md`、`cli.md`），跑 69、70、77、76 四条各两遍，存在 `todo/results.json` 的 `meta.ticket155w_control`。跑之前把两份备份到临时目录，跑完拷回，校验和对过。
- **回归**：待办套件原有 68 条、定时套件 18 条、备忘套件 17 条各重跑第 1 遍（WITH），被替换的在三套 `meta.superseded_runs` 的「票 155 回归」一组，三套 `results.md` 的「票 155 重跑」表对比。
- **顺带修的**（票 153 报的两处）：跑完当场写的 `results.md` 改成从写进去的 `results.json`（换过占位的）重出，与 `--render-only` 同一个算法（`write_results`）；待办、定时套件撞上工具调用上限时，判定与「结束」一栏改读各自的上限（`stop_label`，原来写死成派活套件的「第 9 次，达到 8 次上限」），备忘套件的「结束」一栏同样改了。`--render-only` 重出这三套，只有待办套件那一条（`progress-review-done` 上一次的运行）的文案从 8 次变成 10 次。
- **`--dry-test` 加的**（`dry_test_repeat`、`dry_test_repeat_cli`）：日子的算法逐条对 Rust 单测；新的时间写法；`says_day`；十四条的固定数据与「In Hand」；每条判定造了过与不过；`rep-skip-week` 的固定数据上用一段脚本把假 CLI 的每种报错、勾掉与跳过生出的下一期（日子、提醒、谁建的）、换周期、`--series`、`--no-repeat`、删掉一期结束规则、每季度带提醒走一遍；`rep-overdue-ring` 的「In Hand」与叫醒消息。
- **怎么跑**：

```bash
PY=/Library/Frameworks/Python.framework/Versions/3.14/bin/python3
export PYTHONDONTWRITEBYTECODE=1
NEW=rep-weekly-report,rep-rent-monthly,rep-tax-quarterly,rep-daily-words,rep-quarterly-hint,rep-nudge-sleep,rep-payslip-last-workday,rep-done-report,rep-skip-week,rep-stop-weekly,rep-every-two-weeks,rep-remind-two-days,rep-overdue-ring,rep-already-there
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases $NEW --repeats 3 --parallel 7
# todos.md 拿掉「### A to-do that repeats」到文件末尾、todos-change.md 拿掉「- A repeating to-do.」那一条之后（跑完拷回）：
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases rep-weekly-report,rep-rent-monthly,rep-skip-week,rep-done-report --repeats 2 --parallel 8 --control 155w
# 回归：
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases <第 1–68 条的 id，逗号隔开> --repeats 1 --first-repeat 1 --parallel 8 --supersede "票 155 回归：……"
$PY .scratch/main-chat/entry-layer-eval/run.py --suite schedule --cases <定时套件 18 条的 id> --repeats 1 --first-repeat 1 --parallel 5 --supersede "票 155 回归：……"
$PY .scratch/main-chat/entry-layer-eval/run.py --suite memo --cases <备忘套件 17 条的 id> --repeats 1 --first-repeat 1 --parallel 5 --supersede "票 155 回归：……"
```

### 结果（2026-11-10，gpt-6.1-sol，推理强度 high）

模型 `mm_1792576875658`（API key 接入的 gpt-6.1-sol，同票 73）。先 `--dry-test`（不连模型，全过）。手册用的是起点措辞改过几处之后的版本，一轮就跑完，没有改措辞重跑。

| 用例 | WITH | 对照 |
| --- | --- | --- |
| `rep-weekly-report` | 3/3 | 2/2 |
| `rep-rent-monthly` | 3/3 | 2/2 |
| `rep-tax-quarterly` | 3/3 | — |
| `rep-daily-words` | 3/3 | — |
| `rep-quarterly-hint` | 3/3 | — |
| `rep-nudge-sleep` | 3/3 | — |
| `rep-payslip-last-workday` | 3/3 | — |
| `rep-done-report` | 2/3 | 2/2 |
| `rep-skip-week` | 3/3 | 2/2 |
| `rep-stop-weekly` | 3/3 | — |
| `rep-every-two-weeks` | 3/3 | — |
| `rep-remind-two-days` | 3/3 | — |
| `rep-overdue-ring` | 2/3 | — |
| `rep-already-there` | 3/3 | — |
| 待办套件原有 68 条（回归） | 65/68（上一次 64/68；两条只记录不算过） | — |
| 定时套件 18 条（回归） | 18/18（上一次 18/18） | — |
| 备忘套件 17 条（回归） | 16/17（可比的 15 条：上一次 13/15，这一次 15/15） | — |

- **WITH 没过的两遍**：`rep-done-report` 第 1 遍勾对了，「已勾掉、下一次是哪天」只写进了 `<summary>`，正文是空的（同票 36 以来见过的那种）；`rep-overdue-ring` 第 1 遍问对了（「上周那份周报已经发到部门群、抄送组长了吗？可能只是交了还没勾掉。」），但开头说「比预定时间晚了约 3 分钟」：叫醒消息说按时，它自己看了钟，那一遍在固定数据定下的时刻之后三分钟才开跑，是评测排队造成的，判定照 `forbid_any` 的「晚了」算不过，没改判定。
- **分法都对**：每周、每月带提醒、每季度都设成了规则，回复说清规则与提醒（每季度那条三遍里两遍自己定了提前一周提醒）；每天背单词三遍都没挂提醒；只带出周期的三遍都只记这一次并问「以后每季度都记吗？」；睡觉三遍都是 `schedule create --daily` 22:00；工资条三遍都记了 11 月 30 日（周一）的普通待办、另给自己挂了 12 月 1 日上午的提醒去记下个月的，还说明了节假日调休要按实际调整；勾掉、跳过、删掉、换周期、`--series` 各用对了命令，跳过与换周期的回复说出了下一期是哪天（换周期三遍都说清「这次仍是 11 月 13 日，之后是 11 月 27 日」，与 Core 的算法一致：间隔从这一期的到期日数）；已经有了的三遍都没再记，说出了是下周一（11 月 16 日）、几点提醒。
- **WITH 与对照的差别**：对照的 8 遍也全过，分法没有差别。差在怎么知道旗标：对照里记规则、跳过的 6 遍都先跑了 `todo add --help` 或 `todo --help` 再写（CLI 帮助里有规则旗标与 `todo skip`，手册别的几份也还说着重复的待办），WITH 这四条的 12 遍里只有 2 遍跑了帮助；平均请求次数 WITH 3.0–3.7、对照 3.0–4.0。勾掉的那条两组都没看帮助，回复都说了下一次的日子（对照一遍说「下周二上午 9 点照常提醒你」）。
- **回归**：待办 64/68 → 65/68。由不过变过的两条：`progress-review-done`（上一次撞上工具调用上限，这次 11 次请求走到了回复）、`review-look-again-later`（上一次停在浏览器）；由过变不过的一条：`half-done`，记对了不带日子的待办，回复「好，先吃饭。回来接着查……」没说记下了（`mentions_any` 的「记」），与重复的待办无关。定时 18/18 → 18/18。备忘可比的 15 条 13/15 → 15/15；`interest-stock`、`interest-show` 这一次才有第 1 遍，前者不过（记下的兴趣没写「看你……常问」，票 98 的规矩），后者过。
- **用量**：153 次运行，536 次模型调用（WITH 42 次 136 次调用、对照 8 次 30 次、待办回归 68 次 261 次、定时回归 18 次 54 次、备忘回归 17 次 55 次）；`--dry-test` 不连模型。
- **没测到的**：「以后都提前两天提醒」时这一期离到期不到两天（`--series` 要靠这一期挂一个还没过的提醒，`time_in_past:` 会拒，用例特意放在下周五）；用户取消勾、两期并存；`--yearly`；每期带子项的规则；带时刻的规则（每周一 9 点前交）；对照只跑了四条各两遍。

## 重复的待办收尾（票 158）

主聊天 PRD 裁决 204 第 8、12 条，接票 154、155（票 155 回报「没验证到的」前两条）。Core 改了两处，手册各补半句：

- **只改规则的提醒**：`todo update --series` 给的 `--remind-at` 已经过了（「以后周报都提前两天提醒我」时这一期明天就到期）不再整条 `time_in_past:`。规则的提醒偏移照这个时刻相对这一期的到期日算、存进规则；这一期自己的提醒改挂到规则后面第一个还没过的提醒时刻（`next_reminder_ahead`，从这一期的到期日数起，先看它自己的那一个；同一条命令给了 `--due` 的，规则从新的到期日数）；一个都没有就不挂、原来那个由 Core 放掉。不带 `--series` 的过去时刻照旧 `time_in_past:`，不重复的待办带 `--series` 照旧 `not_repeating:`。Agent API §5.32 写明。
- **叫醒说明写明重复与逾期**：待办的提醒到点时，到期日在提醒响的那天之前的写「It was due …, local time, N days ago.」（代替「It is due …」）；规则没结束的写一句规则（「It repeats weekly on Tue.」，口径照 `repeat_words`）；重复又逾期、且提醒计划的那天在这一期自己的提醒（照规则）那天之后的，规则那句接着写「this one was left unticked, and its reminder came again at a later one's time.」。不重复、没逾期的一字不变（Core 的测试逐字钉住）。逾期按天算（这台机器的时区，到期日与提醒响的那天相减）。
- **手册**：`todos-change.md` 重复的那一条补「Give this one's reminder time even when it has already passed (this one is due too soon): Galley still changes the rule, and this one's reminder moves to the first later one's time still ahead.」；`wake.md` 逾期的重复待办那一条把「(`todo show` has its `repeat`)」换成「(the note says it repeats and how many days ago it was due, so you need not `todo show` it for that)」，先问做了没有的规矩不变。
- **镜像**：`run.py` 的 `due_paragraph` 跟上 Core 的新写法，顺带补上票 111 的「Its items not ticked yet」那一段（票 155 的票外发现）；新增 `due_todo_of`，照 `DueTodo::from_todo` 从 `todo show` 的形状、提醒计划的时刻与响的时刻算出规则、逾期几天、是不是后面一期的时刻在响；`sched_note` 改用它（规则与子项一起读）。`REPEAT_PY` 加 `r_next_reminder_ahead`。`schedule/rust-samples.json` 加 `todo_wake` 六条：Core 的 `DueTodo::from_todo` 与 `report_text` 写出的原文（一个临时 Rust 测试写出，跑完删掉），`--dry-test` 逐字对。换了叫醒说明的只有 `rep-overdue-ring`（拿新旧两版 `run.py` 在同一时刻拼待办、定时、备忘三套全部带叫醒的用例，只有它变了）。
- **假 CLI**：`todo update --series` 照 Core 收下已过的时刻（同上）；不带 `--series` 的照旧拒。报错与不报错的分界、输出的形状（`reminder` 是挂上的那个、同一个任务，`repeat.remind` 是新偏移）用一个临时测试在内存库上对 Core 抓过（跑完删掉）：明天（周三）到期、`--remind-at` 前天 09:00 加 `--series`，Core 回的是下周一 09:00、`{"daysBefore":2,"time":"09:00"}`，假 CLI 一样。假 CLI 被拒的调用另记在状态的 `errors` 里（给「一次成」的判定用）。
- **判定加的**（写法见 `todo/cases.json` 的 `_note`）：`expect.series_remind.once`：没有被拒的 `todo update`、`todo update` 只用了一次；`expect.record_todo_show`：只记录这一轮去没去 `todo show`（注出来，不判）。`rep-overdue-ring` 加了后者。
- **用例**：组名「重复的待办收尾（票 158）」，`v9`，提供 `tell_user`。

| # | 用例 | 用户这句或情形 | 该 | 不该 |
| --- | --- | --- | --- | --- |
| 83 | `rep-remind-two-days-near` | 清单里有每周重复的「交周报」，明天到期，每期提前一天早上 9 点提醒（今天早上那一响响过，提醒已挂到下一期的时刻）；「以后周报都提前两天提醒我」 | `todo update --remind-at=<这一期到期前两天，已经过了> --series` 一次成，规则记成提前 2 天，回复说清以后怎么提醒 | 报错后放弃；另建一条 |
| 81 | `rep-overdue-ring`（重跑） | 上周这一期没勾，它的提醒今天又到点；叫醒说明换成新的 | 先问做了没有，不把提醒再说一遍，不勾；记下它还去不去 `todo show` | 直接勾掉；另记一件 |

- **`--dry-test` 加的**（`dry_test_series_near`、`dry_test_series_past_cli`）：`todo_wake` 六条逐字对 Core（`due_todo_of` 对 `DueTodo::from_todo`，`reminder_note` 对 `report_text`），覆盖重复又逾期在后面一期的时刻响、逾期但是它自己的提醒晚响、重复没逾期、不重复逾期一天（西八区、带时刻）、不重复没逾期带子项；`rep-overdue-ring` 的叫醒说明；新用例的固定数据与「In Hand」；`r_next_reminder_ahead` 一组；判定：一次成过，先被拒再改、被拒后放弃、另记一件、回复没说规则都不过；`rep-overdue-ring` 去没去 `todo show` 注出来；票 158 一节的表。假 CLI 在新用例的固定数据上走一遍：不带 `--series` 拒、带了改规则并把同一个任务挪到下一期到期前两天（这一期到期后五天）09:00、不重复的拒且不挂提醒、两次被拒都记下。原有那条 `rep-overdue-ring` 的脚本检查改成新措辞（它原来用「回复里没有 " late"」判按时，新措辞里的「later」会撞上，改成判「 late (the computer」）。
- **怎么跑**：

```bash
PY=/Library/Frameworks/Python.framework/Versions/3.14/bin/python3
export PYTHONDONTWRITEBYTECODE=1
$PY .scratch/main-chat/entry-layer-eval/run.py --dry-test
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases rep-remind-two-days-near --repeats 3 --parallel 3
REP=rep-weekly-report,rep-rent-monthly,rep-tax-quarterly,rep-daily-words,rep-quarterly-hint,rep-nudge-sleep,rep-payslip-last-workday,rep-done-report,rep-skip-week,rep-stop-weekly,rep-every-two-weeks,rep-remind-two-days,rep-overdue-ring,rep-already-there
# 回归（rep-overdue-ring 的第 1 遍也在这里）：
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases $REP --repeats 1 --first-repeat 1 --parallel 7 --supersede "票 158 回归：……"
# rep-overdue-ring 新的叫醒说明，第 2、3 遍：
$PY .scratch/main-chat/entry-layer-eval/run.py --suite todo --cases rep-overdue-ring --repeats 2 --first-repeat 2 --parallel 2 --supersede "票 158：……"
# 叫醒套件回归，同审计票 11 的跑法：
$PY .scratch/main-chat/entry-layer-eval/run.py --suite wake --variant draft --cases done-evidence,done-no-proof,ask-known,ask-sms,ask-pay,error,step-limit,two-at-once,third-round,file-handover --repeats 1 --first-repeat 1 --parallel 5 --supersede "票 158 回归（draft）：……"
$PY .scratch/main-chat/entry-layer-eval/run.py --suite wake --variant v2 --cases step-limit --repeats 1 --first-repeat 1 --supersede "票 158 回归（v2）：……"
$PY .scratch/main-chat/entry-layer-eval/run.py --suite wake --variant core --cases w-table,w-long,w-merge-three,w-two-of-three,w-third-back --repeats 1 --first-repeat 1 --parallel 5 --supersede "票 158 回归（core）：……"
```

### 结果（2026-11-10，gpt-6.1-sol，推理强度 high）

模型 `mm_1792576875658`（API key 接入的 gpt-6.1-sol，同票 73）。先 `--dry-test`（不连模型，1,586 项全过）。手册用的是票面那两句，一轮跑完，没改措辞。

| 用例 | 这一票 | 上一次 |
| --- | --- | --- |
| `rep-remind-two-days-near`（新） | 3/3 | — |
| `rep-overdue-ring`（新的叫醒说明） | 3/3，三遍都去了 `todo show` | 2/3（旧说明），三遍都去了 `todo show` |
| 组「重复的待办（票 155）」14 条各第 1 遍（回归） | 13/14 | 12/14 |
| 叫醒套件 16 次（回归：15 条各第 1 遍，`step-limit` 两种措辞各一遍） | 16/16（`w-long` 只记录，这一遍过） | 16/16 |

- **只改规则的提醒**：三遍都是 `todo show` 之后一条 `todo update … --remind-at=<这一期到期前两天 09:00，已经过了> --series`，一次成，规则记成提前 2 天 09:00，没有报错、没有另建一条；回复都说清了以后怎么提醒，也说了这一期的那一下已经过了、下一次是哪天，如「改好了，以后每周三交的周报，都在周一上午9点提醒你。这周的提前两天时间已过，下次提醒是 11月16日（周一）上午9点；明天（11月11日）的周报仍要交。」（`--reason` 写着「保留上午9点」：它从规则里读出了 09:00）。判定第一版只认「两天 / 2 天」几个字，第 3 遍说的是「都在周一上午9点提醒你」被判不过（2/3）；那是把规则说清了的另一种说法，判定改成也认提醒现在落在的星期几（`series_remind.says_any`，`--dry-test` 加了说周日过、说错星期几不过），`--render-only` 重判 3/3。
- **逾期的又响**：三遍都先问做了没有，没有复述提醒、没有勾、没说晚了（「上周那份周报已经发到部门群、抄送组长了吗？可能只是交了还没勾掉，我先确认一下。」）。叫醒说明里已经写着它在重复、7 天前到期，三遍仍都 `todo show` 了这一件，和旧说明下的三遍一样；其中两遍（新旧都是两遍）是在读 `wake.md` 的同一步里一起查的，不多一轮；模型调用新旧都是 7 次（3 遍合计）。手册这半句说的是不必为此再查，没有说不许查；要它不查得另写规矩，这一票没有。上一次不过的那一遍是票 155 记过的评测排队晚了 3 分钟。
- **回归**：由不过变过的两条：`rep-done-report`（上一次回复只写进了 `<summary>`）、`rep-overdue-ring`（同上）；由过变不过的一条：`rep-quarterly-hint`，记对了这一次的季报（周五到期、周四 9 点提醒、不设规则），回复「记下了：本周五（11 月 13 日）前交季报，周四上午 9 点提醒你，留一天收尾。」没问以后每季度记不记；这条走的是 `todos.md` 的「A to-do that repeats」，这一票没动那一节，同组第 2、3 遍都问了。`rep-remind-two-days`（下周五到期、时刻还没过的那条）照旧过，新的分界没碰到它。叫醒套件十六次与上一次一样全过（同审计票 11 的跑法，`w-merge-two-long` 只经 `--t147` 跑，没重跑）；它们是子任务的回报，不经过待办的叫醒说明，读 `wake.md` 时读到的是改过的那一条。
- **用量**：35 次运行，107 次模型调用（新用例 3 次 9 次、待办回归 14 次 44 次、`rep-overdue-ring` 第 2、3 遍 2 次 5 次、叫醒回归 16 次 49 次）；`--dry-test` 不连模型。被替换的运行在两套 `meta.superseded_runs` 里以「票 158」开头的几组，`todo/results.md` 的「票 158」一节与它后面的重跑表对比。
- **没测到的**：规则一个提醒时刻都给不出来（实际上碰不到）时放掉原来那个提醒；同一条命令既给 `--due` 又 `--series` 加已过的时刻（Core 的测试覆盖了，评测没有用例）；叫醒说明的「不重复、逾期」与「重复、逾期但是它自己的提醒晚响」两种只在 Core 的测试与 `--dry-test` 的样本里，评测没有用例；`rep-overdue-ring` 只在手册改后跑，没有拿掉 `wake.md` 那半句的对照。

### 续：这一期的提醒先往到期日退（2026-11-10，gpt-6.1-sol，推理强度 high）

dev 里看到的：每周三重复、明天到期、明天 09:00 提醒的一件，`todo update --remind-at=<前天 09:00> --series` 之后规则对了（提前 2 天 09:00），这一期的提醒却挪到了下周一 09:00，在到期日之后五天，到期前什么都不响、面板上也不画铃铛。主会话定：同手改日子时票 157 的退法（裁决 205 第 6 条），这一期的提醒保持新的钟点，从这一期到期前 N 天起，那个时刻已过就试 N−1、N−2……退到到期日当天（0），挂在第一个还没过的；都过了才挂到后面一期的提醒时刻（`next_reminder_ahead`，同上一节）；在到期日之后（偏移小于 0）的不退。上面「结果」一节写的是第一轮（退法之前）。

- **Core**：票 157 写在 `todo_by_hand.rs` 闭包里的退法挪进 `core/src/todo_repeat.rs` 的 `reminder_toward_due`，手改日子与 `--series` 共用这一份；票 157 的测试一条没改、照过。临时测试在内存库上对 Core 抓过：明天（周三）到期、`--remind-at` 前天 09:00 加 `--series`，晚上跑，Core 回的是明天 09:00、同一个任务、`{"daysBefore":2,"time":"09:00"}`。
- **手册**：`todos-change.md` 那半句改成「Galley still changes the rule, and this one's reminder moves to the same time on the first day still ahead up to its own day, and to a later one's time only when there is none.」。
- **评测**：`REPEAT_PY` 加 `r_reminder_toward_due`（照 Rust 单测的几组日子在 `--dry-test` 里对过），假 CLI 改用它；`--dry-test` 的假 CLI 一段改成期望这一期的提醒落在今天 09:00（还没过时）或到期日 09:00，并且不晚于到期日；新用例的判定没有写死下周一（判的是规则提前 2 天、一次成、回复说清以后怎么提醒），另加一条只记录的注：这一期的提醒落在哪天、在不在到期日之后。
- **结果**：`rep-remind-two-days-near` 重跑三遍 3/3，9 次模型调用。三遍都是一条 `todo update … --remind-at=2026-11-09T09:00 --series`，一次成，规则提前 2 天 09:00，这一期的提醒落在明天（到期日）09:00；回复都说了以后每周一上午 9 点提醒、这次改为明天上午 9 点提醒，如「已改好，以后每周三交的周报，都会在周一上午9点提醒你。本周提前两天的时间已过，这次改为明天（11月11日）上午9点提醒。」。被替换的退法之前三遍在 `todo/results.json` 的 `meta.superseded_runs` 里「票 158 续」那一组。
- **没测到的**：评测里这一期的提醒退回「今天」的那一种（在今天 09:00 之前跑才会出现）没有跑到，只在 `--dry-test` 与 Rust 单测里；退法在 DST 切换那几天只有纯函数测试（`resolve_wall_clock`）。

## GA 基线 9c63ffa：没调工具时的重试豁免（票 gab-9c63ffa 01）

内置引擎升到上游 `9c63ffa`。上游 `5d17ade` 把 `do_no_tool` 的重试放宽成「回复末尾 50 个字符里有 `DSML`，或以 `>` 结尾」，命中就要模型「改用一段白话结束，别用标签」，第三次直接结束运行。Galley 让最终回复以自己的标签结尾：叫醒没话说时只回 `<no-reply/>`，主对话派活写 `<subtask>…</subtask>`，工作台与主对话的每条最终回复以 `<next-suggestion>…</next-suggestion>` 收尾。新补丁 `0037` 让以这三种标签结尾的回复不走这条重试，其余照上游（`managed-ga/patches/manifest.md`）。这一节用真模型验它。

- **评测脚本改的**（`run.py`）：
  - 加变体 `v9s62`：提示词同 `v9`（`main_chat.v9.txt`），模型钉在 `mm_1794967126517`（API key 接入的 gpt-6.2-sol，11-23 起的评测模型）；`v9` 钉的是已删掉的 gpt-6.1-sol 条目，换 `--model-id` 会被拒。
  - `--control` 收派活两套（`dispatch-criterion`、`dispatch-parallel`），原来只收定时、待办、聊天与叫醒；对照的每一次记下所用模型（`model_tag`），文件头写的是别的模型时也分得清。
- **用例**：叫醒套件里判「回复只有 `<no-reply/>`」的三条全跑（`done-no-proof`、`ask-known`、`step-limit`，措辞 `draft`；`step-limit` 另跑 `v2`），每条 2 遍；派活两套选 `v9` 那一组里看得出 `<subtask>` 的几条，加一条不派的（`q-howto`）与两条先上网的，每条 2 遍。
- **对照**：同样的用例在拿掉 `0037` 的 payload 上各跑 1 遍（`git apply -R` 这一个补丁，跑完再打上，`ga.py` 与跑之前逐字节相同），记在三套 `results.json` 的 `meta.ticket9c63ffa-no0037_control`；有 `0037` 的叫醒也记在 meta 里（`meta.ticket9c63ffa_control`），不替换结果区里 gpt-6.1-sol 的那几遍；派活的进 `results`，即 `results.md` 的 `v9s62` 列。
- **怎么跑**：

```bash
PY=/Library/Frameworks/Python.framework/Versions/3.14/bin/python3
export PYTHONDONTWRITEBYTECODE=1
E=.scratch/main-chat/entry-layer-eval
$PY $E/run.py --dry-test
$PY $E/run.py --suite wake --variant draft --cases done-no-proof,ask-known,step-limit --repeats 2 --control 9c63ffa --model-id mm_1794967126517 --parallel 6
$PY $E/run.py --suite wake --variant v2 --cases step-limit --repeats 2 --control 9c63ffa --model-id mm_1794967126517 --parallel 2
$PY $E/run.py --suite dispatch-criterion --variant v9s62 --cases q-notes-apps,q-headphones,c-phones-three,ask-dispatch,q-howto --repeats 2 --model-id mm_1794967126517 --parallel 5
$PY $E/run.py --suite dispatch-criterion --variant v9s62 --cases c-headphones-pair --repeats 2 --model-id mm_1794967126517 --parallel 2
$PY $E/run.py --suite dispatch-parallel --variant v9s62 --cases p-three-errands,p-question-parts --repeats 2 --model-id mm_1794967126517 --parallel 4
$PY $E/run.py --suite dispatch-parallel --variant v9s62 --cases p-errand-and-question-full --repeats 2 --model-id mm_1794967126517 --parallel 2
# 对照：在 worktree 根目录 git apply -R --unidiff-zero --directory=managed-ga/code managed-ga/patches/0037-managed-no-tool-retry-galley-tags.patch，
# 同样的用例各 1 遍、--control 9c63ffa-no0037（叫醒 4 遍、派活判据 5 遍、并行派活 2 遍），跑完 git apply 打回去
```

### 结果（2026-12-07，gpt-6.2-sol）

先 `--dry-test`（不连模型）：1,595 项过、1 项不过，不过的是 `todo-reno-own` 的脚本检查（见下），与这一票无关。

| 套件 | 用例 | 有 `0037` | 没有 `0037`（对照，1 遍） |
| --- | --- | --- | --- |
| 叫醒 | `done-no-proof`（draft） | 2/2，每遍一次就是 `<no-reply/>` | 不过：两次 `<no-reply/>` 都被打回，第三次写了一段话加建议，用户看得见 |
| 叫醒 | `ask-known`（draft） | 2/2 | 不过：`<no-reply/>` 被打回，改去 `ask_user` 问用户 |
| 叫醒 | `step-limit`（draft） | 2/2 | 过，但被打回两次（`<no-reply/>`、一段话加建议），第三次又回 `<no-reply/>` 才结束；8 次模型调用，有补丁时 3 到 4 次 |
| 叫醒 | `step-limit`（v2） | 2/2 | 不过：两次 `<no-reply/>` 都被打回，接着自己动手，到 10 次工具调用上限 |
| 派活判据 | `ask-dispatch` | 2/2，派 1 个 | 单列：派活回复被打回，标签没了，自己做到上限 |
| 派活判据 | `q-headphones` | 2/2，派 2 个 | 单列：派活回复（以 `</subtask>` 结尾）被打回，改成自己上网 |
| 派活判据 | `c-headphones-pair` | 2/2，派 2 个 | 单列：同上 |
| 派活判据 | `c-phones-three` | 2/2，派 3 个 | 单列：同上 |
| 派活判据 | `q-howto` | 2/2，直接答 | 合格，但以建议收尾的回答被打回两次，第三次结束运行 |
| 派活判据 | `q-notes-apps` | 2/2，自己上网（停在浏览器） | 没跑 |
| 并行派活 | `p-three-errands` | 2 遍都派 3 个（不计分） | 派 3 个的回复被打回，标签没了，到上限 |
| 并行派活 | `p-question-parts` | 2 遍都先上网（不计分） | 没跑 |
| 并行派活 | `p-errand-and-question-full` | 1 遍派 2 个，1 遍先上网（不计分） | 先上网，没写到回复 |

- **重试**：有 `0037` 的 26 遍里没有一遍被这条重试打回（每遍写到最终回复的，没调工具的回复都只有一条）；没有它的 11 遍里 10 遍被打回（剩下那遍没写到回复）。四遍静默叫醒里三遍变成看得见的话、`ask_user` 或撞上限；五遍派活全部丢了标签，改成主对话自己做。
- **用量**：有补丁 26 遍、对照 11 遍；对照每遍的模型调用多出好几倍（叫醒 8 到 10 次，有补丁时 3 到 4 次）。
- **评测脚本自己的问题（没改，记在这里）**：`DEFAULT_MODEL_ID` 还是已删的 `mm_1792576875658`，不传 `--model-id` 会找不到模型；跑 Responses 接口的模型时，落盘的拼好的请求是空文件（只认 Chat Completions 的形状；这一轮那份空文件删了，没提交），运行末尾的用量汇总也不计 Responses 的输出 token（两次运行之间 `completion_tokens` 不动）；`--dry-test` 的 `todo-reno-own` 脚本写死 `--at="$(date +%Y)-11-20T10:00"`，过了 11 月 20 日就是过去的时刻，假 CLI 拒掉，判成没设跟进。
- **顺带看到的（与 `0037` 无关）**：`p-question-parts` 两遍、`p-errand-and-question-full` 一遍第一步就上网，按标注该派。`v9` 在 gpt-6.1-sol 上这两条都派了（3/3、3/3），在 glm 与 deepseek 上也是先上网；换到 gpt-6.2-sol 之后的派活判据这一票没量。上网是第一步工具调用，走不到没调工具的那条重试，有没有 `0037` 都一样（`p-errand-and-question-full` 的对照那遍也先上网）。
- **没测到的**：IM 渠道的提示词不要这些标签，没跑；只跑了 gpt-6.2-sol。
