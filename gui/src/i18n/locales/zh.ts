export const zhCopy = {
  gitReview: {
    openChanges: "查看工作区改动",
    closeChanges: "关闭工作区改动",
    title: "工作区改动",
    chooseRepository: "选择仓库",
    changeRepository: "切换仓库",
    chooseHint: "选择一个本地 Git 仓库，查看未提交改动。",
    fromFile: "查看所属仓库改动",
    resizePanel: "调整阅读面板宽度",
    baseline: (head: string) => `相对最近一次提交 · ${head}`,
    baselineCommit: (id: string, subject: string) => `相对 ${id} · ${subject}`,
    baselineShort: (id: string) => `相对 ${id}`,
    unborn: "尚无提交 · 已跟踪文件按新增显示",
    chooseBaseline: "选择比较基线",
    baselineMenu: "比较基线",
    baselineHead: "最近一次提交",
    baselineHeadHint: "工作区相对 HEAD 的未提交改动",
    recentCommits: "较早的提交",
    recentCommitsHint: "选一个提交作为基线，可以看到 Agent 提交之后的累计改动",
    noCommits: "没有可选的提交。",
    loadingCommits: "正在读取提交…",
    invalidBase: "所选提交已不在此仓库中，请重新选择基线。",
    tracked: "已跟踪文件的改动",
    untracked: "未跟踪文件",
    untrackedHint: "未跟踪列表省略 Git 忽略项、隐藏目录和系统数据目录。",
    selectFile: "选择改动文件",
    status: {
      added: "新增",
      modified: "修改",
      deleted: "删除",
      type_changed: "类型变化",
      conflicted: "冲突",
      untracked: "未跟踪",
    },
    untrackedContent: "未跟踪文件 · 当前内容",
    netChanges: "已暂存与未暂存的净变化",
    sinceBaseline: "相对所选基线的累计变化（含已提交与未提交）",
    unified: "单列显示",
    split: "双列显示",
    previous: "上一处改动",
    next: "下一处改动",
    contextHint: "仅显示改动及相邻上下文",
    changePosition: (index: number, total: number) =>
      index > 0 ? `第 ${index} / ${total} 处改动` : `共 ${total} 处改动`,
    hunkAt: (line: number) => `第 ${line} 行起`,
    layout: "差异布局",
    loading: "正在读取改动…",
    clean: "此仓库没有未提交改动或可列出的未跟踪文件。",
    notRepository: "此路径不在 Git 工作区内。请选择其他仓库。",
    unavailable: "未找到 Git，请安装 Git 后重试。",
    timeout: "读取超时，请稍后刷新或选择较小的仓库。",
    tooLarge: "改动或文件超过预览上限，请使用外部工具查看。",
    encoding: "内容不是可预览的 UTF-8 文本。",
    changed: "仓库状态已变化，请刷新后重新查看。",
    failed: "无法读取仓库，请检查路径及访问权限后重试。",
    binary: "二进制文件不提供文本差异预览。",
    submodule: "子模块发生变化。可选择子模块目录，查看其内部改动。",
    conflicted: "此文件存在未解决的合并冲突，请使用合并工具查看。",
    unsupported: "此文件类型暂不支持预览。",
    unchanged: "此文件已无可显示的差异，请刷新文件列表。",
    metadataOnly: "文件内容未变，仅属性发生变化。",
    renderFailed: "无法显示此差异，请使用外部工具查看。",
  },
  localFiles: {
    resizeHint: "拖动调整宽度，双击恢复默认比例",
    imageUnavailable: "图片无法预览",
    preview: "预览 Markdown",
    previewText: "预览文件",
    previewImage: "预览图片",
    previewTitle: "文件预览",
    locate: "在文件夹中显示",
    copyPath: "复制路径",
    /** 回复下的文件卡片（主聊天票 74）：文件已不在时写在文件名后面，卡片变淡。 */
    cardMissing: "已移走或删除",
    openDefault: "用默认应用打开",
    refresh: "刷新",
    diskContent: "显示打开或刷新时的文件内容",
    missing: "文件不存在或已移动。可复制路径检查位置。",
    permission: "没有权限读取此文件。",
    tooLarge: "文件超过预览上限（文本 2 MiB、图片 10 MiB），无法在此预览。可在文件夹中找到并打开。",
    encoding: "此文件不是可预览的 UTF-8 文本。",
    unsupported: "无法预览或打开此路径。请使用完整的本地文件路径。",
    failed: "文件操作未能完成，请检查文件是否可访问。",
    loading: "正在读取文件…",
    empty: "此文件为空。",
    lines: (count: number) => `${count} 行`,
    tableRows: (rows: number, columns: number) => `${rows} 行 × ${columns} 列`,
    tableTruncated: (shown: number, total: number) =>
      `表格只显示前 ${shown} 行，共 ${total} 行。`,
    tableFallback: "此文件未按规整的分隔格式解析，以纯文本显示。",
    jsonPretty: "已格式化显示；磁盘上的文件为单行 JSON。",
    imageSize: (width: number, height: number) => `${width} × ${height}`,
  },
  common: {
    close: "关闭",
    cancel: "取消",
    back: "返回",
    continue: "继续",
    choose: "选择",
    save: "保存",
    remove: "移除",
    restore: "恢复",
    done: "完成",
    deletePermanently: "永久删除",
    more: "更多",
  },
  language: {
    button: "Language",
    aria: "选择界面语言",
    system: "跟随系统",
    zh: "简体中文",
    en: "English",
    current: (name: string) => `当前${name}`,
  },
  theme: {
    aria: "选择外观主题",
    system: "跟随系统",
    light: "浅色",
    dark: "深色",
    currentLight: "当前浅色",
    currentDark: "当前深色",
  },
  app: {
    unconfiguredModel: "未配置模型",
    externalModelHint: "修改 mykey.py 后重启 Galley 生效",
    chooseGAFolderTitle: "选择 GenericAgent 仓库目录",
    restoreTimeout: "历史会话恢复超时",
    bridgeStartupTimeout:
      "Galley 运行时启动超时。请重试；如果持续出现，请重启 Galley。",
    minimize: "最小化",
    maximize: "最大化",
    restoreWindow: "向下还原",
    separatorResetHint: "双击恢复默认布局",
  },
  firstClose: {
    title: "Galley 可以在后台继续工作",
    bodyMac:
      "收进菜单栏后，已接入的渠道保持在线、后台任务继续运行，有需要你的事会通知你。要彻底退出，随时可以从菜单栏的 Galley 图标选择 Quit Galley。",
    bodyWindows:
      "收进系统托盘后，已接入的渠道保持在线、后台任务继续运行，有需要你的事会通知你。要彻底退出，随时可以从托盘的 Galley 图标选择 Quit Galley。",
    keep: "保持后台运行（推荐）",
    quit: "退出 Galley",
    footnote: "以后可在 设置 → 通用 中修改这个行为。",
  },
  // Sign in with ChatGPT (.scratch/chatgpt-siwc ticket 04). The button,
  // the first sign-in notice and the usage link follow OpenAI's SIWC UI
  // guidelines; 「用 ChatGPT 登录」 is the Chinese for "Continue with
  // ChatGPT".
  chatgptPlan: {
    continueWithChatGPT: "用 ChatGPT 登录",
    title: "使用你的 ChatGPT 订阅",
    body: "Galley 里符合条件的请求，会用你 ChatGPT 订阅或额度余额里的用量完成。",
    waiting: "在浏览器里完成登录…",
    waitingHint: "浏览器里报错了？点「取消」，再登录一次。",
    accessDenied: "你在浏览器里取消了授权。",
    usageNotGranted:
      "授权时没有同意使用 ChatGPT 订阅的额度，再试一次时记得勾上。",
    temporary: "暂时连不上 ChatGPT，稍后再试。",
    failed: (detail: string) => `没能用 ChatGPT 登录：${detail}`,
    notEligible:
      "已用 ChatGPT 登录，但这个 ChatGPT 订阅不能在 Galley 里使用（支持 Plus / Pro）。可以改选一个用密钥的服务商。",
    testFailed: (detail: string) =>
      `已用 ChatGPT 登录，但测试连接没有通过：${detail}`,
    manageUsage: "管理用量",
    planLabel: "ChatGPT 订阅",
    usingPlan: "使用 ChatGPT 订阅",
    signedOutRevokeUnconfirmed:
      "已退出登录；远端撤销未确认，可在 ChatGPT 设置里断开 Galley。",
    noticeTitle: "你正在使用 ChatGPT 订阅",
    noticeBody:
      "Galley 里符合条件的用量会计入你的 ChatGPT 订阅，可以在 ChatGPT 设置里管理用量。",
    noticeAction: "知道了",
    // In the conversation (PRD ruling 7): the engine's plan errors.
    usageLimitTitle: "已达到用量上限",
    usageLimitBody: "检查你的 ChatGPT 订阅，或你给 Galley 设的上限。",
    signInExpired: "ChatGPT 登录已失效，需要重新登录。",
    signInInSettings: "去设置登录",
    accountNotEligible:
      "这个 ChatGPT 账号的订阅不能在 Galley 里使用（支持 Plus / Pro），可以改选一个用密钥的服务商。",
    openSettings: "去设置",
  },
  sidebar: {
    newConversation: "新对话",
    /** agent 开的、不在项目里的对话收成的一组（裁决 32）。 */
    otherSources: "其他来源",
    search: "搜索",
    projects: "项目",
    newProject: "新建项目",
    scheduled: "定时",
    scheduledNeedsAction: (count: number) => `${count} 项定时任务需要处理`,
    thinking: "思考中",
    waitingForYou: "等你回复",
    /** 标题右端的来源徽标（工作台对话 PRD 裁决 8）：Galley 自己经 CLI 开的（助理、聊天软件渠道）。 */
    galleyCreated: "Galley 创建",
    /** 其余经 Galley CLI 开的：提示只写名字，读屏多说一个「创建」。 */
    cliCreated: "Galley CLI",
    cliCreatedAria: "Galley CLI 创建",
    scheduledCreated: "定时任务创建",
    newReplyTitle: "有新回复",
    emptySessions: "你的对话会出现在这里。",
    // The managed runtime's empty list, the one place the workbench is
    // named (sidebar/SidebarAssistant's SidebarAssistantEmptyHint, main
    // chat PRD ruling 121).
    emptyWorkbench: "工作台：你另开的对话会出现在这里。",
    bucketPinned: "置顶",
    bucketToday: "今天",
    bucketWeek: "本周",
    bucketMonth: "本月",
    bucketRecent: "最近",
    bucketEarlier: "更早",
    stepSummary: (index: number, summary: string) =>
      `第 ${index} 步 · ${summary}`,
    cancelledSummary: (summary: string) => `已中止 · ${summary}`,
    // 最近一次运行停在步数上限（#29，仅内存态，重启后回到完成态）。
    pausedSummary: (summary: string) => `已暂停 · ${summary}`,
    // Shown in place of a summary that is really leaked tool-call
    // markup (#22). Keep in sync with the runner's fixed marker
    // (workbench_bridge.TURN_PROTOCOL_FAILURE_SUMMARY) — the GUI
    // exact-matches that string to localize rows the runner wrote.
    turnProtocolFailure: "回合协议错误：工具调用未能送达",
    archiveRunningTitle: "归档正在运行的对话？",
    archiveRunningBody: (title: string) =>
      `「${title}」仍在运行。归档不会停止它，但它会从侧栏消失，你将看不到后续进展。`,
    archiveRunningConfirm: "仍要归档",
    replyDone: "回复完成",
    // 系统通知标题：本次运行停在 GA 的单次步数上限，没有完成（#29）。
    // 与 replyDone 同一开关、同一节流键。
    stepLimitReached: "已达步数上限",
    errored: "出错",
    rename: "重命名",
    pin: "置顶",
    unpin: "取消置顶",
    addToProject: "加入项目",
    // 会话已在某个项目里时，菜单项叫「移到项目」（toast 也分加入 / 移到）。
    moveToProject: "移到项目",
    noProjects: "还没有项目",
    // 「加入项目」子菜单底部：建一个项目，并把这条会话移进去。
    newProjectForSession: "新建项目…",
    removeFromProject: "从项目移除",
    archive: "归档",
    newConversationInProjectTitle: (projectName: string) =>
      `在 ${projectName} 里新建对话`,
    newProjectConversation: "新建项目对话",
    showAll: "查看全部",
    archived: "已归档",
    editProject: "编辑项目",
    deleteProject: "删除项目",
    // 截断列表的末行（2026-10-09）：项目组只露最近 5 个对话，项目分区只露
    // 30 天内的项目；「显示更多」把其余接在后面，展开后这一行移到最末变成「收起」。
    showMore: "显示更多",
    showLess: "收起",
    moreProjects: "更多项目",
    showMoreSessionsAria: (count: number) => `再显示 ${count} 个对话`,
    showMoreProjectsAria: (count: number) => `再显示 ${count} 个项目`,
    archiveProjectSessions: "归档全部对话",
    archiveProjectSessionsTitle: (projectName: string, count: number) =>
      `归档「${projectName}」里的 ${count} 个对话？`,
    archiveProjectSessionsBody: (runningCount: number) =>
      runningCount > 0
        ? `归档后它们从侧栏消失，可在「已归档」里恢复。其中 ${runningCount} 个仍在运行，归档不会停止它们，但你将看不到后续进展。`
        : "归档后它们从侧栏消失，可在「已归档」里恢复。",
  },
  /** 子任务（主聊天票 06a，裁决 25、52、53）：主对话把要跑很久的活派出去，
   * 每个子任务一张卡片，挂在派活的那条回复下面。界面只说「子任务」，
   * 不说「派活」「标签」；用户在子任务里说过一句话，它就成了普通对话。 */
  subtask: {
    /** 卡片的无障碍名、通知正文的类别名。 */
    label: "子任务",
    /** 卡片里答提问时的输入框与发送按钮：只在叫醒没送到时出现（裁决 101）。 */
    replyPlaceholder: "回复…",
    send: "发送",
    /** 已删除的子任务：卡片右边不写字，这句在标题的悬停与卡片的无障碍名里（裁决 179）。 */
    gone: "这个子任务已经删除",
    /** 卡片右边的短词（裁决 179，票 130）：没派出去的写「没有开始」，原因全文
     * （下面两句与「没能启动：……」）在悬停与无障碍名里；在问你借侧栏的
     * 「等你回复」，出错写 failedBare，没跑完写 didNotFinish。 */
    notStartedBare: "没有开始",
    notStartedEmpty: "没有开始：Galley 没写要做什么",
    notStartedUnclosed: "没有开始：Galley 没写完要做什么",
    couldNotStart: (detail: string) => `没能启动：${detail}`,
    couldNotStartBare: "没能启动",
    failed: (message: string) => `出错：${message}`,
    failedBare: "出错",
    didNotFinish: "没有跑完",
    /** 子任务第一条消息（Galley 写的说明）上方的来源图标，提示与读屏同一句（工作台对话 PRD 裁决 8）。 */
    galleyCreated: "Galley 创建",
    /** 子任务在问你时，顶栏身份行的第二行（裁决 30）；侧栏助手卡片的第二行
     * 2026-11-03 起不写，那一行由子任务行自己说（裁决 176 第 5 条）。子任务
     * 出错不再算要你处理的事，哪里都不写（裁决 177 第 3 条，原「子任务出错」
     * 一键随之删去）。 */
    sidebarWaiting: "子任务在问你",
    /** 侧栏助理区、助手卡片下面的子任务行（裁决 176、177，票 128）：每行的
     * 无障碍名，在问你的接状态字（侧栏的「等你回复」）。 */
    sidebarRowLabel: (title: string, state?: string) =>
      state ? `子任务：${title}，${state}` : `子任务：${title}`,
    /** 同一块：在跑的超过 5 件时，末尾那一行，点了打开待办面板（裁决 176 第 2 条、177）。 */
    sidebarMore: (count: number) => `还有 ${count} 件在办`,
    /** 系统通知标题：在问你、出错一律通知；完成只在跑了 2 分钟以上时通知。 */
    notifyAsking: "子任务在问你",
    notifyDone: "子任务完成",
    notifyFailed: "子任务出错",
    /** 打开的子任务在问、提问已交给 Galley 时，提问下面那一行（裁决 102），
     * 后面跟「回到 Galley」按钮。叫醒那一轮还在跑：它在决定替你答还是来问你。 */
    withGalleyWorking: "Galley 正在处理这个问题",
    /** 同上，它已在你们的对话里问你。 */
    withGalleyAsked: "Galley 正在问你这个问题",
  },
  /** 助手（主聊天 PRD 裁决 60–65，票 18）：内置运行时的主对话在界面上
   * 是一个叫 Galley 的人。侧栏顶上一张助手卡片（IM 会话列表里的一行），
   * 开着它时主区顶栏是它的身份行；底下仍是那一条主对话。「主对话」「主聊天」
   * 是内部用语，不进界面：这条对话没有自己的名字，名字就是 Galley；非把它
   * 当物件说不可时写「和 Galley 的对话」（裁决 173）。外置运行时没有助手。 */
  assistant: {
    /** 助手的名字：侧栏卡片、主区顶栏的身份行、子任务面包屑、⌘K 共用。 */
    name: "Galley",
    /** 子任务开在主区时，标题前面包屑「Galley ›」的无障碍名。 */
    backTo: "回到 Galley",
    /** 卡片第二行：它在问你时接问题原文，前缀用琥珀色；取不到原文时只写
     * 侧栏的「等你回复」。 */
    askPrefix: "等你回复：",
    /** 卡片第二行：助手没开着、输入框里有没发出的字或图时，前缀用品牌色。 */
    draftPrefix: "草稿：",
    /** 卡片第二行：最后一句是你说的。 */
    youPrefix: "你：",
    /** 卡片第二行：图片（附件、回复里的图、只有图的草稿）。 */
    image: "[图片]",
    /** 卡片第二行：只有引用、没有自己的话的草稿或消息（票 07）。 */
    quote: "[引用]",
    /** 卡片第二行：别的附件与回复里的 `[FILE:路径]`，name 是文件名。 */
    file: (name: string) => `[文件] ${name}`,
    /** 卡片名字右边的时间：昨天的消息只写这个词。 */
    timeYesterday: "昨天",
    /** 卡片第二行：你发起的一轮在跑、主对话不在屏上时它在写字（裁决 134、
     * 135）；叫醒的一轮只在对话里有三点气泡时（裁决 107、110）。 */
    typing: "正在输入…",
    /** 主对话末尾三点气泡的读屏文字（裁决 107、110）。 */
    typingLabel: "Galley 正在输入",
    /** 卡片第二行：你发起的一轮在跑时（裁决 134、135）；主对话不在屏上时
     * 它写字换成 typing，满 1 分钟起写 workingMinutes。 */
    working: "正在工作…",
    /** n 是整分钟数，向下取整。 */
    workingMinutes: (n: number) => `正在工作 · ${n} 分钟`,
    /** 三点气泡下面那行小字：还没派出过工具（你答完它的提问后也回到这句）。 */
    progressThinking: "思考中",
    /** 同一行：它正在写字。 */
    progressWriting: "正在写回复",
  },
  topbar: {
    newConversation: "新对话",
    statusGroupLabel: "运行状态",
    utilityGroupLabel: "视图与设置",
    settingsShortcut: (shortcut: string) => `设置 · ${shortcut}`,
    openSettings: "打开设置",
    supervisorSopTooltip: "Supervisor SOP",
    openSupervisorSop: "打开 Supervisor SOP 设置",
    /** 顶栏最左的侧栏开关，只在有主对话时出现（票 08）。 */
    collapseSidebar: "收起侧栏",
    expandSidebar: "展开侧栏",
    /** 收起时开关上的计数徽标，读作提示与无障碍名称。 */
    sidebarNeedsYou: (count: number) => `${count} 个对话在等你`,
    /** 顶栏的待办按钮，有主对话时每条对话的顶栏都有（票 45、46，裁决 93、95）；你一件事都没有时写在按钮上的字（票 106，裁决 152）。 */
    todo: "待办",
    /** 待办按钮的提示与无障碍名称，也是它自成一组时那一组的名字：面板有「待办」「备忘」两页（票 103，裁决 148 第 4 条，同 memo.tabsLabel）。 */
    todoLabel: "待办与备忘",
    /** 有今天到期与逾期的待办时，按钮的提示与无障碍名称（数字只数今天的待办）。 */
    todoWithToday: (count: number) => `待办与备忘 · 今天 ${count}`,
    /** 胶囊写你的事的第一行（票 104，裁决 150）：随时组那一件没有时间，写组名。按钮只在第一件是今天组的时候展开成胶囊（票 106，裁决 152），这一条眼下画不出来，`todoCapsule` 照留。 */
    todoAnytime: "随时",
    /** 胶囊的无障碍名称，标题被截时也是悬停提示：写全第一行。 */
    todoWithFirst: (when: string, title: string) =>
      `待办与备忘 · ${when} · ${title}`,
    display: {
      tooltip: "显示",
      aria: "显示设置",
      width: "阅读宽度",
      fontSize: "字号",
      theme: "主题",
    },
    conversationWidth: {
      aria: "选择阅读宽度",
      compact: "紧凑",
      wide: "宽松",
    },
    conversationFontSize: {
      aria: "选择对话字号",
      smallShort: "小",
      standardShort: "标准",
      largeShort: "大",
    },
    browserControlPending: "浏览器控制 · 待解锁",
    browserControlChecking: "浏览器控制 · 检测中",
    browserControlError: "浏览器控制 · 需检查",
    browserControlPendingTitle: "解锁浏览器控制",
    browserControlConnectedTitle: "浏览器控制已可用",
    browserControlNoTabsTitle: "浏览器控制已连接，暂无网页",
    browserControlOfflineTitle: "已配置，浏览器未打开",
    browserControlErrorTitle: "浏览器控制需要检查",
    // 按桥报的 errorKind 分组：badge 是顶栏短标签，title 是 popover 标题；
    // 桥自己的中文 error 原文做 popover 的明细行。
    browserControlErrors: {
      missingDependency: {
        badge: "浏览器控制 · 缺少组件",
        title: "浏览器控制缺少运行组件",
        state: "缺少组件",
      },
      portInUse: {
        badge: "浏览器控制 · 端口被占用",
        title: "浏览器控制的端口被其他程序占用",
        state: "端口被占用",
      },
      unreachable: {
        badge: "浏览器控制 · 连接中断",
        title: "浏览器控制服务连接中断",
        state: "连接中断",
      },
      startFailed: {
        badge: "浏览器控制 · 未能启动",
        title: "浏览器控制服务没能启动",
        state: "未能启动",
      },
    },
    /** 标题下那一行（顶栏菜单与 设置 → 浏览器控制 的错误卡共用），替代桥自己的
     * 中文原句：只给有下一步可做的两类；连接中断、未能启动只有「正在自动重试。」。
     * 端口是 TMWebDriver 固定的两个（runner/managed_browser_bridge.py
     * 的 DRIVER_PORT 与它的下一个）。 */
    browserControlErrorDetails: {
      missingDependency: "重新安装 Galley 可修复。",
      portInUse: "关掉占用 18765 或 18766 端口的程序。",
    },
    browserControlPopover: {
      name: "浏览器",
      connected: "已连接",
      tabCount: (count: number) => `${count} 个标签页`,
      noTabs: "暂无网页",
      offlineHint: "打开装了插件的浏览器后自动连接。",
      offlineState: "未连接",
      checking: "正在检测",
      errorState: "需检查",
      retrying: "正在自动重试。",
      settings: "设置…",
    },
    channelsSetup: "设置 Channels",
    channelsConnecting: "Channels 正在连接",
    channelsWaitingScan: "Channels 等待扫码",
    channelsConnected: "Channels 已连接",
    channelsIdle: "Channels 已暂停",
    channelsNeedsAttention: "Channels 需要处理",
    channelsConnectingBadge: "Channels · 连接中",
    channelsWaitingScanBadge: "Channels · 扫码",
    channelsNeedsAttentionBadge: "Channels · 需处理",
    channelsPopover: {
      loadFailed: "读取 Channels 状态失败",
      restart: "重启 Channels",
      settings: "设置…",
    },
    configureModels: "配置模型",
    bundledNeedsModel: "内置内核还没有可用模型",
    openModelsForBundled: "打开模型设置，为内置内核配置模型",
    usingExternalGA: "使用你接入的 GenericAgent",
    usingExternalGAAria: "正在使用外部 GA",
    connectExternalGA: "接入外部 GA",
    chooseExistingGAFolder: "选择已有的 GenericAgent 目录",
    openRuntimeForExternal: "打开运行环境设置，接入外部 GA",
    updateAvailableBadge: "新版本",
    updateDownloadingBadge: "新版本 · 下载中",
    updateInstallingBadge: "新版本 · 安装中",
    updateReadyBadge: "新版本 · 就绪",
    updateAvailableTooltip: "发现新版本，点击查看",
    updateDownloadingTooltip: "正在下载新版本",
    updateReadyTooltip: "新版本已就绪，点击重启升级",
    updateNewVersionTitle: (version: string) => `新版本 v${version}`,
    updateDownloadingTitle: "正在下载新版本",
    updateCurrentVersion: (version: string) => `当前版本 v${version}`,
    moreConversationActions: (title: string) => `${title} · 更多对话操作`,
    /** 标题菜单第一项：⌘K 面板只搜这个对话（票 28，裁决 77）。 */
    findInChat: "查找聊天记录…",
    rename: "重命名",
    /** 主对话标题菜单的最后一项，弹出设置里那个按住 5 秒的确认框（票 28）。 */
    resetMainChat: "重置和 Galley 的对话…",
  },
  browserControlAttention: {
    message: "让 Galley 用你已登录的浏览器办事：查资料、填表单、操作网页后台。",
    action: "解锁浏览器控制",
  },
  browserControl: {
    folderName: "tmwd_cdp_bridge",
    developerMode: "开发者模式",
    // Edge 中文界面叫「开发人员模式」；开关位置未在真机核对，Edge 的提示不提位置。
    developerModeEdge: "开发人员模式",
    loadUnpacked: "加载已解压的扩展程序",
    browserLabel: "浏览器",
    browserOther: "其他",
    stepOpen: (browser: string) => `打开 ${browser} 扩展页`,
    stepOpenHintPrefix: "打开后，把右上角的「",
    stepOpenHintSuffix: "」开关打开。",
    stepOpenHintNoPositionPrefix: "打开后，把「",
    stepOpenHintNoPositionSuffix: "」开关打开。",
    stepOpenOther: "打开扩展管理页",
    stepOpenOtherHintPrefix:
      "在浏览器地址栏输入下面的地址（多数 Chromium 浏览器都能打开），再把「",
    extensionsAddress: "chrome://extensions",
    copyAddress: "复制地址",
    openExtensions: "打开扩展页",
    stepDrag: "拖入 Galley 插件",
    stepDragHintPrefix: "点「定位文件夹」，把",
    stepDragWholePrefix: "整个 ",
    stepDragWholeSuffix: " 文件夹",
    stepDragHintSuffix: "拖进扩展页窗口即可安装。",
    stepDragReloadHint:
      "已经装过的：Galley 更新后，在扩展页找到 Galley Browser Bridge，点 ↻ 重新加载。",
    showFolder: "定位文件夹",
    copyPath: "复制路径",
    copied: "已复制",
    preparingPath: "正在准备插件…",
    retryPrepare: "重新准备",
    stepPrepareFailed: "Galley 未能准备插件文件夹。请重试，或重新安装 Galley。",
    stepTest: "测试连接",
    stepTestHint:
      "插件装好后，Galley 会自动检测到连接。没反应时，在该浏览器打开任意网页（或点「打开测试页」），再点「测试连接」。",
    // 修复卡里没有「测试连接」（验证过后它在状态卡下的维护行），提示不提它。
    stepTestHintRepair:
      "插件装好后，Galley 会自动检测到连接。没反应时，在该浏览器打开任意网页（或点「打开测试页」）。",
    stepTestHintRepairOther:
      "插件装好后，Galley 会自动检测到连接。没反应时，在该浏览器打开任意网页。",
    stepTestHintOther:
      "插件装好后，Galley 会自动检测到连接。没反应时，在该浏览器打开任意网页，再点「测试连接」。",
    openTestPage: "打开测试页",
    troubleShow: "遇到问题？",
    troubleDragFailsPrefix: "拖拽无效时，点扩展页的「",
    troubleDragFailsSuffix: "」，选择上面的文件夹。",
    openGuide: "查看官方图文安装步骤",
    openGuideTitle: "打开官方 Chrome 图文安装步骤",
    showFolderFallback: "无法自动定位文件夹，请复制路径后在文件管理器中打开。",
    openExtensionsFallback: (url: string) =>
      `无法自动打开扩展页，请在浏览器地址栏输入 ${url}`,
    openTestPageFallback: (url: string) =>
      `无法自动打开测试页，请在刚才安装插件的浏览器地址栏输入 ${url}`,
    openGuideFallback: (url: string) => `无法自动打开图文指南，请访问 ${url}`,
    notConnectedStatus: "还没检测到插件，装好后会自动连上。",
    connectingStatus: "正在连接浏览器控制服务…",
    offlineStatus: "浏览器未连接",
    offlineStatusDetail: "打开装了插件的浏览器后会自动连上。",
    connectedStatus: "已连接浏览器",
    connectedNoTabsStatus: "已连接，暂无网页",
    connectedNoTabsStatusDetail: "在浏览器里打开任意网页就能用了。",
    connectedStatusDetail: (tabCount: number) =>
      tabCount > 0 ? `检测到 ${tabCount} 个可操作标签页` : "",
    connectedScope:
      "Galley 只在你交代的任务里读取和操作这个浏览器，沿用你的登录态。读网页时，它能看到你打开的所有标签页的标题和网址。",
    reinstallOrRepair: "重新安装或修复插件",
    test: "测试连接",
    testing: "正在测试…",
    // 手动「测试连接」的结果（探测结果的 kind），出错时原文另起一行做明细。
    testPassed: "测试通过",
    testScriptFailed: "插件已连接，但网页脚本测试失败",
    testNoResult: "浏览器控制测试没有返回结果",
    testException: "浏览器控制测试出错",
    runDemo: "新建测试对话",
    runDemoTitle: "新建一条对话，让 Galley 打开浏览器搜索天气",
    demoPrompt:
      "请打开百度，搜索今天的天气，并告诉我结果。不要用代码或外部 API 查询。",
    tabSubtitle: "让 Galley 读取和操作你的浏览器，并沿用你的登录态",
  },
  composer: {
    askAnything: "问点什么…",
    continueConversation: "继续…",
    /** 主对话的占位（裁决 71 第 5 条）：空闲与在跑时都是这句，不写 /btw。 */
    writeMessage: "发消息…",
    ghostAcceptHint: "按 → 填入",
    // 运行停在步数上限时替换模型建议的幽灵文字；须与
    // conversation.stepLimitTail 里引号中的词一致。
    stepLimitContinue: "继续",
    ghostSrDescription: (suggestion: string) =>
      `下一步建议：${suggestion}。按 → 填入输入框。`,
    replyToContinue: "回复，或选择上方候选",
    replyOpen: "回复上方提问",
    /** 打开的子任务在问、提问已交给 Galley 时，输入框停用，占位说去哪答（裁决 102）。
     * 不写「主对话」：那是内部用语，界面叫它 Galley。 */
    answerWithGalley: "在和 Galley 的对话里回答",
    byTheWay: "/btw 顺便问一句，不打断任务…",
    send: "发送",
    sendWithEnter: "发送 · Enter",
    stop: "停止",
    stopping: "停止中…",
    enterHint: "Enter 发送 · Shift+Enter 换行",
    dragToReferenceHint: "拖入任意文件或文件夹，发给 AI",
    newlineHint: "Shift+Enter 换行",
    /** 消息队列（galley#19/#20）：运行中 Enter 不再被闸，改为排队。 */
    queueEnterHint: "Enter 排队 · 本轮结束后自动发送",
    stoppingQueueHint: "正在停止，排队的消息会自动发出",
    queueStripLabel: (count: number) => `排队中 · ${count}`,
    queueJump: "立即执行",
    queueJumpTooltip: "打断当前任务，优先执行这条",
    queueRemove: "删除",
    queueEditTooltip: "取回编辑（从队列移除并填回输入框）",
    imageOnlyFallback: "请看这张图片。",
    pastedImage: "已粘贴图片",
    addMenuTooltip: "添加文件或提示词",
    addFilesOrImages: "文件或图片…",
    addFiles: "文件…",
    addFolders: "文件夹…",
    removeImage: "移除图片",
    // 输入框上方的引用条（Telegram 细节票 07）：每段一行，× 移除。
    removeQuote: "移除引用",
    /** 引用条的读屏名。 */
    quotesLabel: "引用",
    /** 引用满了还点「引用」时的提示。 */
    quoteLimit: (limit: number) => `最多引用 ${limit} 段，先移除一段再引用`,
    dropToAttach: "拖放以添加图片或文件",
    dropFilesOnly: "拖放以添加文件（当前运行时不支持图片）",
    cannotSwitchRunning: "运行中无法切换模型",
    switchLlm: "切换模型",
    reasoningEffort: {
      tooltip: "调整推理强度",
      ariaFollowing: "调整推理强度 · 跟随模型配置",
      ariaOverride: "调整推理强度 · 本会话覆盖",
      default: "默认",
    },
    configureModels: "配置模型",
    configureModelBeforeSending: "先配置模型",
    willCreateIn: (projectName: string) => `将创建到 ${projectName}`,
    clearProjectContext: "改为普通新对话（不放入项目）",
    savedPrompts: {
      menuItem: "常用提示词…",
      replaceDraftTitle: "替换当前草稿？",
      replaceDraftBody: (title: string) =>
        `当前输入框已有内容。用「${title}」替换它？`,
      replaceDraftAction: "替换",
      managerTitle: "常用提示词",
      usePrompt: "填入输入框",
      previewPrompt: "查看",
      backToLibrary: "返回",
      fullPrompt: "完整提示词",
      copyTitleSuffix: "（副本）",
      sectionPresets: "预设",
      sectionCustom: "自定义",
      addCustom: "新增",
      newPrompt: "新提示词",
      customPrompt: "自定义提示词",
      presetPrompt: "预设提示词",
      editPrompt: "编辑",
      titleLabel: "标题",
      bodyLabel: "内容",
      titlePlaceholder: "简短标题",
      bodyPlaceholder: "写下要预填到输入框的提示词",
      copyAsCustom: "复制为自定义",
      moveUp: "上移",
      moveDown: "下移",
      deleteCustom: "删除",
      emptyCustom:
        "还没有自定义提示词。点「新增」创建一个，或从上方预设复制一个。",
      savePrompt: "保存",
      createPrompt: "创建",
      presets: {
        summarizeMaterial: {
          title: "整理长文",
          description: "把长材料提炼成结构化摘要",
          body: "请把下面的材料整理成结构化摘要。保留关键事实、结论、待办和需要追问的问题；不要过度改写原意：\n\n[粘贴材料或文件路径]",
        },
        informationCheck: {
          title: "事实查证",
          description: "核对说法，给出结论、依据和存疑处",
          body: "请查证下面的问题。优先使用原始来源和可靠资料，必要时交叉验证多个来源。最后按「结论 / 依据 / 分歧或不确定处 / 来源」整理：\n\n[写下要查证的问题]",
        },
        localFiles: {
          title: "整理本地文件",
          description: "读你电脑上的文件夹，先给方案再动手",
          body: "请查看下面这个文件夹，读一遍里面的内容，找出最值得整理的部分。先给出整理方案——怎么分类、会移动或改动哪些文件——等我确认后再实际动手：\n\n[粘贴文件夹路径]",
        },
        translatePolish: {
          title: "翻译润色",
          description: "翻译或润色，保留原意与语气",
          body: "请翻译或润色下面的内容，保留原意、语气和结构。先给改写后的版本，再列出关键调整：\n\n[粘贴内容，并说明目标语言或风格]",
        },
        webExtraction: {
          title: "网页信息抓取",
          description: "开真实浏览器翻页、读登录后的页面",
          body: "请用浏览器打开下面的网页，把我要的信息读出来、整理成结构化结果。需要翻页、点进详情页或读取登录后才能看到的内容时，先说明打算怎么做；不要提交、发布、购买或删除任何东西：\n\n[写下网址，以及要提取什么]",
        },
        reviewDraft: {
          title: "审阅草稿",
          description: "挑出草稿里的问题，给修改建议",
          body: "请审阅下面的草稿，优先指出事实错误、逻辑漏洞、表达含混、风险和可以直接改进的地方。先给高优先级问题，再给修改建议：\n\n[粘贴内容或文件路径]",
        },
        multiSourceResearch: {
          title: "多源调研对比",
          description: "查多个来源，交叉核对后整理成对比",
          body: "请就下面这个题目做一轮调研。查多个来源，交叉核对彼此矛盾的地方，最后整理成一张对比表，并标出结论、分歧和还不确定的部分。列出用到的来源：\n\n[写下要调研的题目或要对比的对象]",
        },
        tableCleanup: {
          title: "整理表格",
          description: "清洗表格数据，识别异常和重复",
          body: "请整理下面的表格、CSV、列表或文件。识别字段含义、异常值、重复项和可汇总的维度，最后给出清理后的结构和下一步建议：\n\n[粘贴数据或文件路径]",
        },
        preflightChecklist: {
          title: "执行前检查清单",
          description: "动手前先列风险、遗漏和需确认处",
          body: "请在我执行下面这件事前做一次检查。列出风险、遗漏、前置条件、不可逆动作和建议确认的问题；不要替我执行，只给检查清单：\n\n[写下准备执行的事情]",
        },
      },
    },
  },
  epigraph: {
    regionLabel: "题词",
    askAction: "解读这句题词",
    explainPrompt: (quote: string, cite: string, original: string) =>
      `${cite}写道：“${quote}”（原文：${original}）\n\n请用平实的语言解释：这句话在说什么？它针对什么问题或立场提出？它与今天的 AI / 大语言模型又有什么关联或启发？`,
  },
  empty: {
    globalPlaceholder: "交代什么？",
    projectPlaceholder: (projectName: string) =>
      `在 ${projectName} 里交代什么？`,
  },
  command: {
    label: "命令面板",
    search: "搜索对话或输入命令…",
    searchLLM: "搜索模型…",
    newConversation: "新对话",
    newProject: "新建项目",
    groupRecentSessions: "最近会话",
    groupActions: "操作",
    inConversationContent: "在对话内容中",
    switchLLM: "切换模型",
    current: (name: string) => `当前：${name}`,
    resetLayout: "恢复默认布局",
    openSettings: "打开设置",
    /** 直接打开设置 → 智能体接入，两种运行时都有（裁决 106，票 54）。 */
    openAgent: "智能体接入",
    reviewChanges: "查看仓库改动",
    /** 内置运行时（有主对话时）打开助理的待办（票 37）。 */
    openTodo: "待办",
    back: "返回",
    mainMenu: "主菜单",
    yourMessage: "你的提问",
    agentReply: "Agent 回复",
    noMatch: "没有匹配项。",
    notFound: "没找到。",
    askDirectly: "Enter 直接发问？",
    noLLMs: "没有可用的模型配置。",
    // 只搜一个对话（⌘F、标题菜单的「查找聊天记录」，票 28）：输入框前的范围
    // 标签、占位文字、标签上 × 的无障碍名，与不到两个字时的提示。
    scopeThisChat: "在这个对话里",
    findInThisChat: "查找这个对话…",
    dropScope: "改为搜索全部",
    findHint: "输入至少两个字开始查找",
  },
  settings: {
    title: "设置",
    // label: English tab name, the sidebar sub-label (term anchor) in the
    // Chinese UI. helper: sidebar primary label. title: page header,
    // the same Chinese name as the sidebar (2026-10-07). Feedback and
    // About headers use their own copy (feedback.title / the wordmark).
    tabs: {
      general: { label: "General", helper: "通用", title: "通用" },
      runtime: { label: "Runtime", helper: "运行环境", title: "运行环境" },
      models: { label: "Models", helper: "模型", title: "模型" },
      agent: { label: "Agent", helper: "智能体接入", title: "智能体接入" },
      im: { label: "Channels", helper: "聊天软件", title: "聊天软件" },
      phone: { label: "Phone", helper: "手机", title: "手机" },
      browser: {
        label: "Browser Control",
        helper: "浏览器控制",
        title: "浏览器控制",
      },
      shortcuts: { label: "Shortcuts", helper: "快捷键", title: "快捷键" },
      feedback: { label: "Feedback", helper: "报告问题" },
      about: { label: "About", helper: "关于" },
    },
    phone: {
      subtitle: "在 iPhone 上查看和继续这台电脑上的对话",
      pairTitle: "配对手机",
      pairDescription:
        "用 iPhone 上的 Galley 扫一次码，之后就能在手机上查看和继续这里的对话。",
      showCode: "显示配对码",
      hideCode: "收起配对码",
      qrAlt: "配对二维码",
      scanSteps: [
        "在 iPhone 上打开 Galley，扫描这个二维码。",
        "扫码后手机就会连上这台电脑，以后打开 Galley 都会自动连上。",
      ],
      qrExpiry: "配对码 10 分钟内有效。",
      scanWarning:
        "这个二维码等于这台电脑的使用权：只用自己的手机扫，不要截图或发给别人。",
      badgeOnline: "已连接",
      badgeIdle: "未连接",
      badgeConnecting: "正在连接",
      onlineTitle: (count: number) => `${count} 台手机在线`,
      idleTitle: "没有手机在线",
      connectingTitle: "暂时连不上网络",
      connectingDetail: "正在重试。连上之前，手机连不到这台电脑。",
      lastConnected: (time: string) => `上次连接 ${time}`,
      autoConnectHint: "手机打开 Galley 时会自动连上",
      addTitle: "添加手机",
      addDescription: "再显示一次配对码，已配对的手机不受影响",
      unpairTitle: "解除配对",
      unpairDescription: "断开所有手机，之后每台都要重新扫码",
      unpair: "解除配对",
      unpairDialogTitle: "解除所有手机的配对？",
      unpairDialogBody:
        "所有已配对的手机会立即断开，现在的配对码随之作废。之后每台手机都要扫描新的配对码才能再连上。",
      pairFailed: (detail: string) => `无法显示配对码：${detail}`,
      pairingNotSaved: (detail: string) =>
        `配对没能保存，手机没有连上：${detail}`,
      unpairFailed: (detail: string) => `解除配对失败：${detail}`,
      backgroundHintTitle: "关闭窗口后 Galley 会退出",
      backgroundHintBody:
        "退出后手机就连不上这台电脑。打开「关闭窗口时保持后台运行」，关窗后 Galley 会留在菜单栏 / 托盘里继续运行。",
      backgroundHintAction: "打开",
    },
    general: {
      subtitle: "外观、语言与应用行为",
      appearanceSectionTitle: "外观与语言",
      themeRowTitle: "主题",
      themeRowDescription: "界面明暗外观",
      fontSizeRowTitle: "对话字号",
      fontSizeRowDescription: "对话区文字大小",
      widthRowTitle: "阅读宽度",
      widthRowDescription: "对话区内容宽度",
      languageRowTitle: "语言",
      languageRowDescription: "界面显示语言",
      systemPreferenceHint: (resolved: string) => `跟随系统 · ${resolved}`,
      launchSectionTitle: "启动",
      launchAtLogin: "开机自动启动",
      launchAtLoginDescription:
        "登录系统后，Galley 在菜单栏 / 托盘里后台待命，不弹出窗口；已连接的渠道和远程指挥随开机可用。",
      launchAtLoginError: (detail: string) => `无法更新开机自启设置：${detail}`,
      launchAtLoginUnavailable: "无法读取开机自启状态，暂时不能在这里切换。",
      notificationsSectionTitle: "通知",
      notifyReplyDoneTitle: "回复完成时通知",
      notifyReplyDoneDescription:
        "窗口在后台时，你发起的对话回复完成或等你回答时，会发送系统通知",
      notifySoundTitle: "通知提示音",
      notifySoundDescription:
        "系统通知附带提示音，完成、等待处理与失败使用不同音效",
      notificationsPermissionHint:
        "Galley 的系统通知权限未开启，请在系统设置中允许 Galley 发送通知。",
      behaviorSectionTitle: "应用行为",
      keepInBackgroundTitle: "关闭窗口时保持后台运行",
      keepInBackgroundDescription:
        "关闭窗口后 Galley 收进菜单栏 / 托盘继续运行，渠道和后台任务不中断；关闭此项则关窗即退出。",
      autoDownloadUpdatesTitle: "自动下载更新",
      autoDownloadUpdatesDescription:
        "发现新版本时在后台自动下载；关闭后仅提示，不主动下载。",
      updateProxyPrefixTitle: "更新加速地址",
      updateProxyPrefixDescription:
        "连不上 GitHub 时填一个加速前缀，检查和下载更新都经它转发；留空则直连。",
      updateProxyPrefixInvalid: "地址要以 https:// 开头，且不带 ? 或 #。",
    },
    runtime: {
      subtitle: "选择用哪个内核运行，排查运行问题",
      runtimeMode: "运行模式",
      bundledGA: "内置内核",
      recommended: "推荐",
      active: "正在使用",
      usingBundledGA: "正在使用内置内核",
      activeModelDetail: (model: string) => `默认模型 · ${model}`,
      needsModel: "需要先配置模型",
      bundledReady: "内置内核已可用",
      externalGA: "外部 GA",
      externalPath: "外部 GA 路径",
      pathHint: "选择包含 agentmain.py 的 GenericAgent 目录，或粘贴路径后回车",
      healthDescription: "重新探测 Python 解释器、检查运行环境与必要文件。",
      runHealthCheck: "跑一次 Health Check",
      setupAssistant: "设置向导",
      setupAssistantDescription: "重新走一遍首次设置，现有对话会保留",
      setupAssistantRunningBlock: "有对话正在运行，暂时不能打开设置向导",
      bundledPythonDetail: "Galley 内置 · 已附带全部依赖，零配置可用",
      useExternalPython: "使用外部 Python…",
      externalPythonHint: "外部 Python · 换了解释器后，点下方「跑一次 Health Check」重新探测",
      useBundledPython: "改回 Galley 内置 Python",
      advancedDiagnostics: "高级诊断",
      kernelVersion: "内核版本",
      models: "模型",
      memorySop: "记忆与 SOP",
      complete: "完整",
      notLoaded: "未加载",
      notConfigured: "未配置",
      keysOnDemand: "密钥按需读取",
      diagPatches: "补丁",
      diagCode: "代码",
      diagPrompts: "提示词",
      diagState: "状态目录",
      patchCount: (count: number) => `${count} 个补丁`,
      modelCount: (count: number) => `${count} 个模型`,
      missingCriticalFiles: (count: number) => `缺 ${count} 个关键文件`,
      diagnosticsNote:
        "诊断只显示路径、版本和密钥是否已保存，不会显示密钥本身。",
      configFile: "模型配置文件",
      more: "更多",
      connectExternalGA: "接入外部 GA",
      switchToBundledGA: "切换到内置内核",
      switchToExternalGA: "切换到外部 GA",
      runningSessionsBlock: "有对话正在运行，结束后才能切换运行模式。",
      externalReady: "外部 GA 已可用",
      needsGAPath: "需要先选择 GA 路径",
      pathSet: "已设置路径",
      externalPathMissing: "外部 GA 路径不存在，重新选择后才能切换",
      choose: "选择",
      validPath: "路径有效",
      agentmainVisible: "agentmain.py 可见",
      pathMissingAgentmain:
        "路径存在，但没有 agentmain.py。仍会保存，请确认这是 GA 目录。",
      pathNotFound: "路径不存在 · 不会保存",
      checking: "检查中…",
      genericAgentVersion: "GenericAgent 版本",
      currentVersion: "当前版本",
      verifiedVersion: "已验证版本",
      aligned: "已对齐",
      selfUpdated: "你已自行升级",
      gaVersionUnknown: "未知",
      commitCompatibilityNote:
        "与已验证版本不同的提交可能有兼容问题；遇到异常先跑一次 Health Check。",
      pendingPackage: "待打包",
      uninitialized: "未初始化",
      notGenerated: "未生成",
      // 「更多」最后一行与它的确认弹窗（2026-10-14，主聊天票 15、裁决 59；
      // 弹窗两个列表用 JC 同日定的 A 版）。
      resetMainChat: {
        title: "重置和 Galley 的对话",
        description: "清空和 Galley 的对话与它的长期记忆，回到刚装好时",
        runningBlock: "有对话正在运行，结束后才能重置",
        dialogTitle: "重置和 Galley 的对话？",
        dialogBody:
          "和 Galley 的对话会清空，从问候重新开始；它记住的关于你的事、学会的做事方法也会清掉，回到刚装好时。",
        deletesLabel: "会删除",
        deletes: [
          "这段对话的聊天记录，包括它派出去、还没变成普通对话的子任务和附件",
          // 待办是这条对话的副产品（主聊天票 39 的数据层，票 42 的文案）。
          "待办里你要办的事和挂在上面的提醒（它自己要回头查的提醒和例行留着）",
          // 备忘也是这条对话的副产品（主聊天票 95 的数据层，票 97 的文案）。
          "备忘里它记下的关于你的事",
          "它的长期记忆（所有对话和 IM 共用，其他对话里的它也会一起忘）",
          "迁移前的自动备份",
        ],
        keepsLabel: "不会删除",
        keeps: [
          "其他对话和 IM 里接回的对话（还在侧栏里，它以后翻历史仍可能读到）",
          "它替你做出来的文件",
          "内核的运行日志（30 天后自动清掉，这之前它翻历史仍可能读到）",
          "模型、渠道和其他设置",
        ],
        unrecoverable: "已经发给模型服务商的内容收不回来。",
        hold: "按住 5 秒重置",
        holdHint: "要按住不放",
        resetting: "正在重置…",
        failedRunning: "有对话正在运行，结束后才能重置。",
        failed: "没能重置和 Galley 的对话。",
        copyDetails: "复制详情",
        copied: "已复制",
      },
    },
    models: {
      subtitle: "为 Galley 配置模型服务商和模型",
      externalNotice:
        "当前使用外部 GA。这里的模型只用于内置内核，不影响外部 GA。",
      noProviders: "还没有模型服务商。",
      addProvider: "添加",
      addProviderAria: "添加模型服务商",
      editProvider: "编辑服务商",
      provider: "模型服务商",
      chooseProvider: "选择服务商",
      openaiPresetDescription: "官方 API",
      anthropicPresetDescription: "官方 API",
      customPresetLabel: "自定义",
      customPresetDescription: "任意 OpenAI 或 Anthropic 兼容接口",
      customProtocolAria: "接口协议",
      openaiCompatibleProtocol: "OpenAI 兼容",
      anthropicCompatibleProtocol: "Anthropic 兼容",
      chatgptCodexPresetDescription: "用 ChatGPT 订阅（Plus / Pro）的额度",
      deepseekPresetDescription: "DeepSeek 官方接口",
      kimiCodingPresetDescription: "Kimi for Coding 套餐",
      minimaxPresetDescription: "MiniMax 官方接口",
      openrouterPresetDescription: "一个密钥调用多家模型",
      siliconflowPresetDescription: "聚合国产与开源模型",
      xiaomiMimoPresetDescription: "小米 MiMo Token 套餐",
      zhipuGlmPresetDescription: "智谱 GLM 官方接口",
      getApiKey: "获取 API Key",
      // The small text after a provider's name: how it is reached
      // (SIWC decision 15). Not 「OpenAI 官方」: plan usage is not the
      // official API's pay-as-you-go billing.
      chatgptPlanConnection: "ChatGPT 订阅",
      officialApiConnection: "官方 API",
      signOutChatGPT: "退出登录",
      apiKey: "API Key",
      apiUrl: "API 地址",
      model: "模型",
      fetchList: "读取模型列表",
      fetchModelList: "读取模型列表",
      modelsFoundPickHint: (count: number) =>
        `已找到 ${count} 个模型，可从右侧选择`,
      browseDetectedModels: "浏览读到的模型",
      modelListManualFallback:
        "没有读到模型列表也可以继续，手动填写模型名后保存即可。",
      selectedModelOutsideList: (model: string) =>
        `当前会保存 ${model}。它不在刚读到的列表里，也可以作为手动模型继续使用。`,
      providerName: "服务商显示名称",
      providerNamePlaceholder: "可自定义；方便在列表中识别",
      leaveKeyBlank: "留空会继续使用已保存的密钥",
      leaveExistingKey: "留空表示不修改已保存的密钥",
      noAuthKeyHint: "本地端点（如 Ollama）无需鉴权，可留空",
      noAuthActive: "此服务商无需鉴权；填入密钥可随时启用鉴权",
      noAuthEditPlaceholder: "无需鉴权，留空即可",
      noAuthBadge: "无鉴权",
      noAuthConfirmTitle: "确认无需鉴权？",
      noAuthConfirmBody:
        "未填写 API Key。保存后，Galley 会以无鉴权方式调用该端点（适用于 Ollama 等本地服务）。如果该服务商需要密钥，请返回填写。",
      noAuthConfirmAction: "确认保存",
      clearApiKey: "清除密钥",
      clearKeyDialogTitle: "清除已保存的密钥？",
      clearKeyDialogBody:
        "清除后该服务商将以无鉴权方式调用，本地保存的密钥会被删除；重新填入密钥可随时恢复。",
      showApiKey: "显示 API Key",
      hideApiKey: "隐藏 API Key",
      autoTestingConnection: "正在测试连接…",
      retryConnectionTest: "重新测试",
      modelTestCostHint: "模型测试只发一句话，通常用 1 到 16 个输出 token",
      connectionLatency: (message: string, latencyMs: number) =>
        `${message} · ${latencyMs} ms`,
      errorUnauthorized: "401 未授权：API Key 不正确，或无权访问此模型。",
      errorForbidden: "403 权限不足：此密钥无权访问该服务商或模型。",
      errorRateLimited: "429 请求过多：稍后重试，或检查额度和限流设置。",
      errorNotFound: "404 未找到：API 地址或模型名可能不匹配。",
      errorServer: (status: number) =>
        `${status} 服务异常：服务暂时不可用，稍后再试。`,
      errorTimeout: "连接超时：服务未及时响应，请检查网络或代理。",
      errorNetwork: "网络不可达：请检查 API 地址、网络或代理。",
      errorUnknownWithDetail: (detail: string) => `连接失败：${detail}`,
      modelName: "模型名",
      modelNamePlaceholder: "例如 anthropic/claude-sonnet-4.5",
      displayName: "显示名称",
      displayNamePlaceholder: "可选；默认使用模型名",
      filterModels: "筛选模型",
      closeProviderEditor: "关闭模型服务商编辑",
      closeModelEditor: "关闭模型编辑",
      editProviderAction: "编辑",
      deleteProviderAction: "删除",
      editModel: "编辑模型",
      removeModel: "移除模型",
      removeModelInlineConfirm: "移除这个模型？",
      editorBlockedHint: "先保存或关闭当前编辑",
      loadFailed: "读取模型配置失败",
      retryLoad: "重试",
      setupComplete: "配置完成",
      foundModels: (count: number) => `找到 ${count} 个模型`,
      connectedNoModels: "连接成功，但没有返回模型列表",
      actionFailed: "操作失败",
      myModels: "我的模型",
      myModelsSubtitle: "你在对话里能切换的模型，按顺序排列，第一个为默认。",
      myModelsEmpty: "还没有添加模型，到下面「服务商」里添加一个。",
      myModelsEmptyNoProviders: "添加服务商后，这里会列出可用的模型。",
      providersLabel: "服务商",
      enabledFromProvider: "已添加：",
      enabledModelsCount: (count: number) => `${count} 个模型`,
      noEnabledModels: "还没有添加模型",
      sessionModelScopeTitle: "生效范围",
      sessionModelScopeHint:
        "新模型立即用于新对话；已启动的对话重启 Galley 后生效。",
      defaultModel: "默认",
      defaultModelStatus: "默认模型",
      dragToReorder: (name: string) => `拖动调整 ${name} 的顺序`,
      moveUpAction: "上移",
      moveDownAction: "下移",
      saveService: "保存",
      saveAndEnableModel: "保存并添加模型",
      providerCreatedToastMessage:
        "已接入模型服务商，并添加 1 个模型；可以继续在这个服务商下添加模型。",
      checkService: "检查服务商",
      keyNeedsResave: "这个服务商的密钥需要重新保存。",
      addManually: "手动添加",
      availableModels: "可添加模型",
      notInProviderList: "服务商未列出",
      noMatchingModels: "没有匹配的模型。",
      visibleOptionsHint: (count: number) =>
        `已显示前 ${count} 个，继续输入可缩小范围。`,
      setDefault: "设为默认（移到顶部）",
      enabled: "已添加",
      enable: "添加",
      manualAddModel: "手动添加模型",
      autoDefaultHint: "保存后会自动作为默认模型",
      saveModel: "保存",
      enableModel: "添加模型",
      testModel: "测试模型",
      advancedConfig: "高级配置",
      advancedConfigUsingRecommended: "使用推荐值",
      advancedConfigSetCount: (count: number) => `${count} 项已自定义`,
      restoreRecommended: "恢复推荐值",
      maxRetries: "重试次数",
      readTimeout: "读取超时",
      maxRetryAfter: "重试等待上限",
      maxRetryAfterInfo:
        "服务商要求稍后重试时，最多等待这么久再自动重发；超过则直接报错。部分中转站会要求等待超过 60 秒，可按需调大。",
      secondsSuffix: "秒",
      trimKeepPrefix: "裁剪时保留开头",
      messagesSuffix: "条",
      trimKeepPrefixInfo:
        "上下文超限触发硬裁剪时，最前面的 N 条消息（如任务说明、项目背景）不会被裁掉。0 为不保留（默认）。",
      streamResponse: "流式返回",
      apiMode: "API 模式",
      apiModeChat: "Chat",
      apiModeResponses: "Responses",
      reasoningEffort: "推理强度",
      reasoningEffortInfo:
        "不设置时不发送该参数，由服务商决定实际强度：OpenAI 系通常为 medium，Claude 由自适应思考按难度分配。Claude 协议上 xhigh 与 max 是同一档（都映射为最高档）。第三方兼容端点是否支持该参数取决于其实现。",
      reasoningDefault: "由服务商决定",
      reasoningFollowDefaults: (tier: string | null) =>
        tier ? `跟随默认（${tier}）` : "跟随默认（未设置）",
      reasoningProviderDecides: "不设置，由服务商决定",
      followDefaults: "跟随默认",
      overrideCount: (count: number) => `${count} 项覆盖`,
      followDefaultsAll: "全部跟随默认",
      promoteToDefaults: "设为所有模型的默认",
      promoteToDefaultsInfo:
        "把这个模型的网络设置和推理强度写进「默认高级配置」，之后所有没单独设置的模型都会跟随；其他模型已有的单独覆盖不受影响。",
      defaultsSectionTitle: "默认高级配置",
      defaultsCardTitle: "推理强度、重试与超时",
      editDefaults: "编辑默认配置",
      defaultsSectionHint:
        "未单独设置的模型跟随此默认；每个模型可在编辑器里单独覆盖。改动对新对话生效。",
      reasoningNone: "none",
      reasoningMinimal: "minimal",
      reasoningLow: "low",
      reasoningMedium: "medium",
      reasoningHigh: "high",
      reasoningXHigh: "xhigh",
      reasoningMax: "max",
      thinkingType: "思考模式",
      thinkingAdaptive: "自适应",
      thinkingDisabled: "关闭",
      claudeCodePassthrough: "Claude Code 兼容透传",
      claudeCodePassthroughInfo:
        "Claude Code 透传类中转必须开启；官方 Anthropic 通常不需要。",
      keyNeedsResaveShort: "缺少密钥",
      keyStatusUnknownShort: "密钥状态未知",
      codexLoginNeededShort: "需要登录",
      codexLoginStatusUnknownShort: "登录状态未知",
      codexLoginNeeded: "需要重新登录 ChatGPT。",
      codexSignedOut: "已退出登录",
      connectionUsable: "连接可用",
      modelUsable: "模型可用",
      connectionUsableCanSave: "连接可用，可以继续保存",
      deleteProviderDialogTitle: "删除模型服务商？",
      deleteProviderDialogBody: (name: string, modelCount: number) =>
        modelCount > 0
          ? `这会删除 ${name}，同时移除 ${modelCount} 个已添加的模型，并删除 Galley 本地保存的 API Key。`
          : `这会删除 ${name}，并删除 Galley 本地保存的 API Key。`,
      deleteProviderDialogAction: "删除服务商",
      cannotUndo: "此操作无法撤销。",
    },
    shortcuts: {
      subtitle: "目前只能查看，暂不支持自定义",
      navigation: "导航",
      openCommandPalette: "搜索 / 命令面板",
      findInConversation: "在当前对话里查找",
      findInConversationNote: (palette: string) =>
        `没有打开对话时同 ${palette}`,
      newConversation: "新对话",
      toggleSidebar: "收起 / 展开侧栏",
      // 外部 GA 没有主对话，侧栏不可收起（票 08）。
      toggleSidebarNote: "使用外部 GA 时不生效",
      openSettings: "打开设置",
      composer: "输入框",
      sendMessage: "发送消息",
      newline: "换行（不发送）",
      acceptSuggestion: "填入下一步建议（输入框为空时）",
      conversation: "对话",
      jumpQuestion: "跳到上 / 下一条提问",
      fontSizeStep: "放大 / 缩小对话字号",
      fontSizeReset: "恢复标准字号",
      nativeEditingMac: "焦点在输入框时不生效（macOS 文本编辑原生快捷键保留）",
      nativeEditing: "焦点在输入框时不生效（保留原生文本编辑快捷键）",
      overlays: "浮层",
      closeOverlay: "关闭当前浮层或退出编辑状态",
      moveList: "在命令面板 / 列表中上下选择",
      submitProjectDialog: "在项目对话框中提交",
    },
    feedback: {
      title: "报告问题",
      subtitle: "把 Bug 或建议提交到 GitHub",
      intro:
        "点击后会打开 GitHub 提交表单。「报告 Bug」会自动填入下方的环境信息，提交前可以在页面上检查、修改全部内容。",
      reportBug: "报告 Bug",
      requestFeature: "提功能建议",
      attachSectionTitle: "将随 Bug 报告附上",
      envNote: "只含版本与状态，不含路径、用户名等敏感内容",
      copyEnv: "复制",
      copied: "已复制",
      healthLoading: "健康检查加载中…",
      healthUnavailable: "健康检查不可用，本次报告将不包含",
    },
    about: {
      subtitle: "极简 harness 的本地全能 AI 助理",
      version: "版本",
      links: "链接",
      origin:
        "Galley 最初是 GenericAgent 的 workbench；名字前两个字母 GA，是对它的致意。",
      gaKernelDetail: (commit: string, date?: string) =>
        date ? `内核 ${commit} · ${date}` : `内核 ${commit}`,
      typesetting: "版式",
      typesettingDetail:
        "正文以 Newsreader 与苹方、雅黑排印；等宽用 JetBrains Mono。",
      epigraphSource: "——《哲学研究》§43",
      alsoBy: "JC Wang 的更多作品",
      subsageDetail: "AI Agent 原生订阅管家 · subsage.top",
      filmDetail: "IMAX 胶片电影资料库 · 15perf70mm.com",
      madeBy: "由 JC Wang 开发 · MIT License",
    },
    agent: {
      subtitle: "让其他 Agent 用命令行操作 Galley",
      discoveryFile: "CLI 路径文件",
      discoveryDescription:
        "Galley 启动时把 CLI 的绝对路径写进这个文件，Supervisor SOP 第一步读它来定位 `galley`。",
      agentSop: "Supervisor SOP",
      sopDescription:
        "复制给你在用的其他 Agent，让它学会操作 Galley 里的对话。",
      sopCapabilities: [
        "继续已有对话",
        "新开一个对话",
        "用项目并行跑一组对话，最后统一汇总",
      ],
      tryPrompts: "可以这样说",
      promptExamples: [
        "看看 Galley 现在有哪些对话在跑，分别进展到哪了。",
        "继续最近那个客户拜访计划的对话，补充要求：把会议议程和后续跟进清单也整理出来。",
        "开一个 Galley 对话，检查这个仓库的测试失败原因。先不要改文件，只给结论。",
        "帮我规划上海到杭州两天一夜周末游。先列出计划和需要确认的信息，再整理交通、住宿和行程方案，最后汇总推荐。",
      ],
      copyExample: "复制这句话",
      sopLoading: "加载中…",
      sopCopy: "复制 SOP",
      sopCopying: "复制中…",
      sopCopied: "已复制",
      sopFailed: (reason: string) => `复制失败：${reason}`,
      sopLoadFailed: (reason: string) => `读取 SOP 失败：${reason}`,
      advanced: "高级选项",
      cliShortcut: "命令行快捷入口",
      cliDescription:
        "可选。安装后，你和脚本都能在终端直接用 `galley`。Supervisor SOP 不依赖它。",
      pathInstallHintMac: "macOS 会请求一次系统权限。",
      pathUnsupportedWindows:
        "Windows 暂不支持一键安装。要在终端里直接用 `galley`，可以把这个目录加入 PATH：",
      pathUnsupportedGeneric:
        "当前平台暂不支持一键安装。Supervisor SOP 不依赖它。",
      pathInstalled: "已安装：",
      pathBusy: "等待系统授权…",
      pathRemove: "移除命令",
      pathReplace: "替换命令",
      pathInstall: "安装 galley 命令",
      pathAuth: "等待系统授权…",
      pathOccupied: "已被占用，当前指向：",
      pathInstallFailed: "安装 galley 命令失败",
      pathRemoveFailed: "移除 galley 命令失败",
      pathAuthLaunchFailed: "无法打开系统授权框",
      apiDocs: "API 文档",
      apiDescription:
        "自己写脚本、Skill 或接入别的 Agent 时看这里，含 schemaVersion 版本说明。",
      openApiDocs: "查看 Agent API 文档",
      readyForAgent: "可以发给 Agent 了",
      openFailed: (reason: string) => `打开失败：${reason}`,
      cliBinaryNotFoundPackaged:
        "安装包里没有找到 galley 命令，请重新安装 Galley 或报告问题。",
      cliBinaryNotFound: (searched: string) =>
        `没找到 galley 二进制（${searched}）。dev 模式可重启 pnpm tauri dev，或运行 cd core && cargo build -p galley-cli。`,
    },
    im: {
      subtitle: "在聊天软件里和 Galley 对话",
      wechatTitle: "微信",
      feishuTitle: "飞书",
      setupSteps: [
        "用手机微信扫描二维码完成接入。",
        "接入完成后，直接在微信里给 Galley 发消息。",
        "保持 Galley 运行，微信入口会持续可用。",
      ],
      textCommands: [
        { command: "/new", description: "开始新对话" },
        { command: "/stop", description: "停止当前任务" },
        { command: "/status", description: "查看运行状态和当前模型" },
        { command: "/llm", description: "查看可用模型" },
        { command: "/llm n", description: "切换到第 n 个模型" },
        { command: "/help", description: "查看全部命令" },
      ],
      wechatTextCommandsTitle: "微信文本命令",
      wechatTextCommandsHint: "在微信聊天里直接发送这些文本命令。",
      feishuSetupSections: [
        {
          title: "飞书开放平台 · 准备应用",
          steps: [
            {
              parts: [
                { text: "打开 " },
                { text: "飞书开放平台", emphasis: true },
                { text: "，创建 " },
                { text: "企业自建应用", emphasis: true },
                { text: "。" },
              ],
            },
            {
              parts: [
                { text: "添加 " },
                { text: "机器人", emphasis: true },
                { text: " 能力。" },
              ],
            },
            {
              parts: [
                { text: "进入 " },
                { text: "权限管理 → 开通权限", emphasis: true },
                { text: "，搜索并开通以下权限。" },
              ],
            },
            {
              parts: [
                { text: "复制 " },
                { text: "App ID", code: true },
                { text: " 和 " },
                { text: "App Secret", code: true },
                { text: "。" },
              ],
            },
          ],
        },
        {
          title: "Galley 设置 · 填入 App ID 和 App Secret",
          steps: [
            {
              parts: [
                { text: "把 " },
                { text: "App ID", code: true },
                { text: " 和 " },
                { text: "App Secret", code: true },
                { text: " 粘贴到下面。" },
              ],
            },
            {
              parts: [
                { text: "点击 " },
                { text: "保存", emphasis: true },
                { text: "，然后启动 Galley 飞书服务。" },
              ],
            },
          ],
        },
        {
          title: "Galley 设置 · 启动服务",
          steps: [
            {
              parts: [
                { text: "点击 " },
                { text: "启动飞书服务", emphasis: true },
                { text: "。" },
              ],
            },
            {
              parts: [
                { text: "看到 " },
                { text: "服务已启动", emphasis: true },
                { text: " 后，回到飞书开放平台继续配置长连接和事件。" },
              ],
            },
          ],
        },
        {
          title: "飞书开放平台 · 配置长连接和事件",
          steps: [
            {
              parts: [
                { text: "进入 " },
                { text: "事件与回调", emphasis: true },
                { text: "。" },
              ],
            },
            {
              parts: [
                { text: "打开 " },
                { text: "回调配置", emphasis: true },
                { text: "，订阅方式选择 " },
                { text: "使用长连接接收事件", emphasis: true },
                { text: " 并保存。" },
              ],
            },
            {
              parts: [
                { text: "打开 " },
                { text: "事件配置", emphasis: true },
                { text: "，确认使用 " },
                { text: "长连接", emphasis: true },
                { text: "。" },
              ],
            },
            {
              parts: [
                { text: "点击 " },
                { text: "添加事件", emphasis: true },
                { text: "，添加 " },
                { text: "im.message.receive_v1", code: true },
                { text: "。" },
              ],
            },
          ],
        },
        {
          title: "飞书开放平台 · 发布应用",
          steps: [
            {
              parts: [
                { text: "进入 " },
                { text: "版本管理与发布", emphasis: true },
                { text: "。" },
              ],
            },
            {
              parts: [
                { text: "填写 " },
                { text: "版本信息", emphasis: true },
                { text: "，点击 " },
                { text: "保存", emphasis: true },
                { text: "。" },
              ],
            },
            {
              parts: [
                { text: "点击 " },
                { text: "确认发布", emphasis: true },
                { text: "，让组织内成员可以使用机器人。" },
              ],
            },
          ],
        },
        {
          title: "飞书客户端 · 开始对话",
          steps: [
            {
              parts: [
                { text: "在 " },
                { text: "飞书客户端", emphasis: true },
                { text: " 搜索机器人并发消息。" },
              ],
            },
            {
              parts: [
                { text: "如果没有回复，检查长连接、事件、权限和发布状态。" },
              ],
            },
          ],
        },
      ],
      feishuPermissions:
        "im:message, im:message:send_as_bot, contact:user.id:readonly, im:message.p2p_msg:readonly",
      feishuPermissionItems: [
        {
          name: "im:message",
          description: "获取与发送单聊、群组消息",
        },
        {
          name: "im:message:send_as_bot",
          description: "以应用身份发送消息",
        },
        {
          name: "contact:user.id:readonly",
          description: "获取用户 ID",
        },
        {
          name: "im:message.p2p_msg:readonly",
          description: "接收用户发给机器人的单聊消息",
        },
      ],
      copyFeishuPermissions: "复制全部",
      feishuPermissionsCopied: "已复制",
      feishuTextCommandsTitle: "飞书文本命令",
      feishuTextCommandsHint: "在飞书聊天里直接发送这些文本命令。",
      notConnected: "未接入",
      starting: "正在接入",
      waitingScan: "等待扫码",
      reconnecting: "正在重连",
      running: "已接入",
      expired: "接入已失效",
      error: "异常",
      stopped: "已暂停",
      notStarted: "未启动",
      notConnectedHint: "接入后，微信会变成 Galley 的一个聊天入口。",
      startingHint: "Galley 正在准备微信入口。",
      waitingScanHint: "用手机微信扫描二维码完成接入。",
      runningHint: "微信入口已可用，可以直接在微信里给 Galley 发消息。",
      expiredHint: "微信接入已失效，需要重新接入。",
      errorHint: "微信接入异常，可以重试。",
      stoppedHint: "已暂停接收微信消息。",
      feishuNotConnectedHint:
        "先保存 App ID 和 App Secret 并启动飞书服务，再回到飞书开放平台配置长连接和事件。",
      feishuStartingHint: "正在启动飞书服务。",
      feishuReconnectingHint: "飞书连接正在重试。",
      feishuRunningHint: "飞书入口已可用，可以直接在飞书里给 Galley 发消息。",
      feishuRunningUnboundHint:
        "服务已启动。回到飞书开放平台完成第 4–6 节，然后在飞书私聊机器人发送配对码。",
      feishuErrorHint:
        "接入异常。检查 App ID / App Secret、权限、长连接、事件和应用发布状态后重试。",
      feishuStoppedHint:
        "App Secret 已保存。先点击启动飞书服务，再回到飞书开放平台配置长连接和事件。",
      feishuPausedHint: "已暂停接收飞书消息。",
      connect: "接入微信",
      save: "保存",
      resumeReceiving: "恢复接收",
      feishuStartService: "启动飞书服务",
      feishuServiceStarted: "服务已启动",
      openFeishuConsole: "打开飞书开放平台",
      feishuSetupCollapsed: "查看飞书配置步骤",
      feishuChangeCredentials: "更换 App ID / App Secret 或查看配置步骤",
      changeBotTokenOrSteps: "更换 Bot Token 或查看配置步骤",
      feishuAppIdChangeUnbinds: "换应用会解绑当前使用者，需要重新配对。",
      feishuAppIdLabel: "App ID",
      feishuAppSecretLabel: "App Secret",
      feishuAppIdPlaceholder: "cli_xxxxxxxxxxxxxxxx",
      feishuAppSecretPlaceholder: "粘贴 App Secret",
      feishuSecretSavedPlaceholder: "已保存，留空保持不变",
      feishuConfigLoading: "正在读取飞书配置…",
      reconnect: "重新接入",
      retry: "重试",
      regenerateQr: "重新生成二维码",
      pauseReceiving: "暂停接收",
      disconnect: "解除接入",
      working: "处理中…",
      scanHint: "打开手机微信扫一扫，扫描这个二维码完成接入。",
      qrAlt: "微信接入二维码",
      noQrYet: "二维码生成中…",
      lastError: "错误详情",
      errorTitles: {
        botTokenInvalid: "Bot Token 无效或已被重置",
        feishuCredentialsInvalid: "App ID 或 App Secret 不正确",
        intentDisabled: "没有打开 MESSAGE CONTENT INTENT",
        // 拉丁字母开头的平台名（Telegram / Discord）前后留空格，微信、飞书不留。
        network: (platform: string) =>
          `连不上${/^[A-Za-z]/.test(platform) ? " " : ""}${platform}，检查网络或代理`,
        qrExpired: "二维码已过期，重新生成后再扫",
        runtimeMissing: "内置内核缺少运行组件，重新安装 Galley 可修复",
        alreadyRunning: "另一个 Galley 正在运行这个渠道",
      },
      disconnectDialogTitle: "解除微信接入？",
      disconnectDialogBody:
        "这会停止微信接入并清空接回的对话，下次接入要重新扫码；不会退出你手机上的微信。",
      feishuDisconnectDialogTitle: "解除飞书接入？",
      feishuDisconnectDialogBody:
        "这会停止飞书接入，删除已保存的 App ID 和 App Secret，解绑使用者，并清空接回的对话。下次接入要重新填写并配对。",
      restartChannelsDialogTitle: "重启全部渠道？",
      restartChannelsDialogBody:
        "这会重启所有已启用的渠道，可能中断当前回复；不会退出登录。",
      staleConfigTitle: "渠道正在使用旧模型配置",
      staleConfigBody: "模型配置已更新，重启后新回复会使用最新配置。",
      openModels: "先去配置模型",
      modelRequired:
        "渠道会使用 Galley 已配置的模型。接入前，需要先在 设置 → 模型 里配置一个可用模型。",
      ownerBindWaitingTitle: "等待绑定使用者",
      ownerBoundLabel: "已绑定使用者",
      ownerBoundAt: "绑定于",
      ownerUnbind: "解绑",
      ownerSecurityNote: (others: string) =>
        `Galley 是私人助理：出于安全考虑，机器人只响应绑定的使用者，其他人（${others}）的消息会被忽略，也不会收到回复。`,
      feishuBindWaitingLead: "在飞书私聊中向机器人发送配对码：",
      feishuBindWaitingAfterCode:
        "发送配对码的人将成为机器人唯一响应的使用者。",
      feishuOwnerScope: "包括群聊里 @ 它的成员",
      feishuOwnerScopeAdvice:
        "建议在飞书开放平台把应用可用范围设置为仅自己，进一步收窄暴露面。",
      feishuUnbindDialogTitle: "解绑飞书使用者？",
      feishuUnbindDialogBody:
        "解绑后机器人立即停止响应当前使用者。若服务正在运行，会自动重启并生成新的配对码，在飞书私聊中发送新码即可重新绑定。",
      telegramTitle: "Telegram",
      telegramSetupSteps: [
        "在 Telegram 打开 {link}，发送 `/newbot` 创建机器人并获取 Bot Token。",
        "把 Bot Token 粘贴到下面并保存。",
        "启动服务，然后私聊机器人发送配对码完成绑定。",
      ],
      telegramNotConnectedHint:
        "先从 @BotFather 获取 Bot Token，保存后启动服务。",
      telegramStartingHint: "正在启动 Telegram 服务。",
      telegramReconnectingHint: "Telegram 连接正在重试。",
      telegramRunningHint:
        "Telegram 入口已可用，可以直接在 Telegram 里给 Galley 发消息。",
      telegramErrorHint:
        "接入异常。检查 Bot Token 与网络环境（需要能访问 Telegram）后重试。",
      telegramStoppedHint: "Bot Token 已保存。点击启动服务即可接入。",
      telegramPausedHint: "已暂停接收 Telegram 消息。",
      telegramBotTokenLabel: "Bot Token",
      telegramBotTokenPlaceholder: "123456789:ABC…",
      telegramTokenSavedPlaceholder: "已保存，留空保持不变",
      telegramStartService: "启动 Telegram 服务",
      telegramConfigLoading: "正在读取 Telegram 配置…",
      telegramTextCommandsTitle: "Telegram 文本命令",
      telegramTextCommandsHint:
        "在 Telegram 聊天里直接发送这些文本命令。输入 / 也可以从命令菜单选。",
      telegramLlmCommandDescription: "查看并切换模型",
      telegramBindWaitingLead: "在 Telegram 私聊中向机器人发送配对码：",
      telegramBindWaitingAfterCode:
        "发送配对码的人将成为机器人唯一响应的使用者。",
      telegramOwnerScope: "包括群组里的成员",
      telegramUnbindDialogTitle: "解绑 Telegram 使用者？",
      telegramUnbindDialogBody:
        "解绑后机器人立即停止响应当前使用者。若服务正在运行，会自动重启并生成新的配对码，在 Telegram 私聊中发送新码即可重新绑定。",
      telegramDisconnectDialogTitle: "解除 Telegram 接入？",
      telegramDisconnectDialogBody:
        "这会停止 Telegram 接入，删除已保存的 Bot Token，解绑使用者，并清空接回的对话。下次接入要重新粘贴 Token 并配对。",
      discordTitle: "Discord",
      discordSetupSteps: [
        "在 {link} 新建应用，进入 Bot 页复制 Token。",
        "同页打开 `MESSAGE CONTENT INTENT` 开关。",
        "在 OAuth2 页勾选 `bot` 作用域和 Administrator 权限，用生成的邀请链接把机器人加进你的 Server。",
        "启动服务后，私聊机器人发送配对码完成绑定；再到频道里 @ 它激活。",
      ],
      discordConnectedSteps: [
        "@ 提及机器人激活频道；每个频道/子区是独立的对话上下文。",
        "激活后你在该频道的发言都会交给 Galley，结果回复在同一频道。",
        "保持 Galley 运行，Discord 入口会持续可用。",
      ],
      discordNotConnectedHint:
        "先在 Developer Portal 建应用拿到 Bot Token，保存后启动服务。",
      discordStartingHint: "正在启动 Discord 服务。",
      discordReconnectingHint: "Discord 连接正在重试。",
      discordRunningHint:
        "Discord 入口已可用。在 Server 频道里 @ 提及机器人即可激活该频道。",
      discordErrorHint:
        "接入异常。检查 Bot Token、MESSAGE CONTENT INTENT 是否开启，以及网络环境（需要能访问 Discord）后重试。",
      discordStoppedHint: "Bot Token 已保存。点击启动服务即可接入。",
      discordPausedHint: "已暂停接收 Discord 消息。",
      discordBotTokenLabel: "Bot Token",
      discordBotTokenPlaceholder: "MTA1…",
      discordTokenSavedPlaceholder: "已保存，留空保持不变",
      discordStartService: "启动 Discord 服务",
      discordConfigLoading: "正在读取 Discord 配置…",
      discordTextCommandsTitle: "Discord 频道与文本命令",
      discordTextCommandsHint:
        "@ 提及用于激活频道；其余命令在已激活的频道里直接发送。",
      discordChannelCommands: [
        { command: "@机器人", description: "激活该频道或子区" },
        { command: "退出频道", description: "退出当前频道或子区" },
      ],
      discordBindWaitingLead: "在 Discord 私聊中向机器人发送配对码：",
      discordBindWaitingAfterCode:
        "配对只在私聊中生效；发送配对码的人将成为机器人唯一响应的使用者。",
      discordOwnerScope: "包括同一 Server 里的成员",
      discordChannelVisibilityNote:
        "机器人在频道里的回复、生成的文件与完成报告，对该频道所有可见成员公开；私密内容请放在只有你可见的频道。",
      discordChannelScopeNote:
        "频道一旦激活，你在该频道的全部发言都会交给 Galley，重启后依然生效；发送「退出频道」即可退出，子区同样适用。",
      discordUnbindDialogTitle: "解绑 Discord 使用者？",
      discordUnbindDialogBody:
        "解绑后机器人立即停止响应当前使用者。若服务正在运行，会自动重启并生成新的配对码，在 Discord 私聊中发送新码即可重新绑定。",
      discordDisconnectDialogTitle: "解除 Discord 接入？",
      discordDisconnectDialogBody:
        "这会停止 Discord 接入，删除已保存的 Bot Token，解绑使用者，并清空接回的对话和已激活的频道。下次接入要重新粘贴 Token 并配对。",
    },
  },
  onboarding: {
    modelWelcome: "配置好模型就能开始，大约一分钟。",
    advanced: "高级",
    connectExistingButton: "接入已有 GenericAgent",
    startUsingGalley: "开始使用 Galley",
    attachTitle: "接入已经安装的 GenericAgent",
    attachSubtitle: "指向本地 GA 目录 · Galley 用它启动 GA。",
    gaPathLabel: "GA 路径",
    foundGA: "找到 GA 安装",
    agentmainVisible: "agentmain.py 可见",
    pathMissingAgentmain:
      "路径存在但未找到 agentmain.py — 确认这是 GA 安装目录？",
    pathNotFound: "路径不存在",
    checking: "检查中…",
    downloadGuide: "查看教程：下载 GA",
    folderGuide: "查看教程：选对 GA 目录",
    healthTitle: "检查 GA 运行环境",
    healthSubtitle: "全部通过后进入主界面 · Galley 不修改你的 GA。",
    rerunChecks: "重新检查",
    enterGalley: "进入 Galley",
    backToSettings: "返回设置",
    continueWithCurrentModel: "继续使用当前模型",
    useGAVenv: "改用 GA venv 并重新检查",
    tutorialDownloadGA: "查看教程：下载 GA",
    tutorialChooseFolder: "查看教程：选对目录",
    tutorialMyKey: "查看教程：配置 API 密钥",
    tutorialMemory: "查看：为什么是警告",
    tutorialAssets: "查看教程：重装 GA",
    tutorialPython: "查看教程：在 GA 目录创建 venv",
    openFullGuide: "查看完整教程",
  },
  health: {
    title: "Health Check",
    fixIssues: (count: number) => `修复 ${count} 个问题后继续`,
    checkingLast: "正在检查最后一项…",
    allPassed: "全部检查通过",
    passedPill: "all passed",
    failedPill: (count: number) => `${count} failed`,
    passedRatio: (passed: number, total: number) =>
      `${passed} / ${total} passed`,
    gaPathExists: "GA 路径存在",
    agentmainVisible: "agentmain.py 可见",
    mykeyExists: "mykey.py 存在",
    memoryVisible: "memory/ 目录可见",
    assetsVisible: "assets/ 目录可见",
    pythonInterpreter: "Python 解释器",
    bundledPython: "Galley 内置 Python",
    loadablePython: "查找能加载 GA 的 Python",
    llmConnection: "模型连接测试",
    llmConnectionDetail: "真实测试，最多 1 个输出 token",
    entryModule: "内核入口",
    llmConfigFile: "LLM 配置文件",
    memoryStore: "记忆存储",
    resourcesDir: "内核资源",
    bundledPythonDetail: (version: string) =>
      `CPython ${version} · 已附带全部依赖`,
    runtimeReadyDetail: (count: number) => `已加载 ${count} 个模型配置`,
    llmConnectionPassed: "测试消息已返回",
    llmConnectionSkipped: "运行环境未通过，未发送测试消息",
    noLoadablePython:
      "在常见路径未找到能加载 GA 的 Python · 请先在 GA 目录把依赖装到一个 .venv 里",
  },
  conversation: {
    system: "系统",
    sideQuestion: "侧问",
    narration: "Galley",
    // 线程尾：最近一次运行停在单次步数上限（不写数字：计划模式上限不同）。
    // 写法「状态 · 动作」，状态词与通知标题同句。
    stepLimitTail: "已达步数上限 · 回复「继续」接着跑",
    result: "结果",
    diffLinesAdded: (n: number) => `+${n} 行`,
    diffLinesRemoved: (n: number) => `−${n} 行`,
    diffNewFile: "新文件",
    diffNoChange: "无变更",
    running: "运行中",
    completed: "已完成",
    failed: "失败",
    denied: "已拒绝",
    /** 只列标签页的浏览器步骤（`web_scan` 的 tabs_only、扩展的标签页
     *  列表命令）没读任何页面，工具条预览报标签页数而不是网站。 */
    browserTabCount: (count: number) => `${count} 个标签页`,
    /** #22：模型经第三方代理把工具调用当纯文本吐出时，正文只剩
     *  原始 markup。散文渲染换成这行说明 + 折叠原文。 */
    turnProtocolFailureLead:
      "回合协议错误：这一轮的工具调用被当作纯文本返回，未能送达引擎。",
    turnProtocolFailureRaw: "原始输出",
    step: (index: number) => `第 ${index} 步`,
    /** GA 的兜底口径（基线 f06d550 以前 ga.py 的 turn_end_callback；
     *  现在只剩整段回答这一种兜底，ga.py:578）。模型漏写 <summary> 时
     *  GA 会把整段回答当摘要，Galley 抑制该回声后用这两句占位，避免步号
     *  后空一片。
     *  基线 f06d550 以前 GA 从不产出空 summary；之后只调工具、清洗后
     *  没有字的回复不写 summary（ga.py:579 的 if raw），裸步号不再只是
     *  Galley 自己造出来的形态。两个分支照旧都必须有词可填。工具步的回声就是它的旁白：自 2026-09-23
     *  起旁白本身做步骤行文字，stepCalledTools 只在旁白清洗后为空时
     *  兜底。只调了一个工具、且它在 tools 里有名字时不用这句，写它的
     *  名字（step-heading.ts 的 stepToolsLine，2026-11-03）。 */
    stepDirectAnswer: "直接回答了用户问题",
    stepCalledTools: (names: string[]) =>
      names.length === 1 ? `调用了 ${names[0]}` : `调用了 ${names.length} 个工具`,
    /** 完成 run 的折叠头（conversation-run-fold）。时长不复用
     *  minutesSeconds——那句是进行时口径（thinking 计时器专用）。
     *  「用时」前缀是防误读装置：「2 步 · 16 秒」套进中文时长短语的
     *  数字+单字量词韵律模板，扫一眼会读成「2 分 16 秒」；插入标签词
     *  打断模板（zh 特有问题，en 的 "steps" 一词天然打断）。 */
    foldSteps: (n: number) => `${n} 步`,
    foldStepsLive: (n: number) => `已完成 ${n} 步`,
    foldDurationSeconds: (sec: number) => `用时 ${sec} 秒`,
    foldDurationMinutes: (minutes: number, sec: number) =>
      `用时 ${minutes} 分 ${sec} 秒`,
    foldAskUser: (n: number) => `${n} 次提问`,
    foldDenied: (n: number) => `${n} 次拒绝`,
    foldExpand: "展开过程",
    foldCollapse: "收起过程",
    /** 主对话里没有回答的一轮（中止、出错、停在步数上限，裁决 159）：
     *  回复的位置只剩一行「中途停下 · N 步」，点开是过程卡片。三种退出
     *  原因都不落库，重载后只知道「没有回答」，所以只用一个对三种都
     *  成立的词；步数照 foldSteps。 */
    stoppedPartway: "中途停下",
    thinking: "思考中…",
    answering: "正在回答…",
    runWorking: "工作中",
    sendReceived: "已收到",
    sendGettingReady: "正在准备",
    sendWorking: "正在处理",
    /** thinking 计时器。sec 是预格式化的字符串（"12.3"），因为
     *  toFixed(1) 的 "12.0" 过数字插值会缩成 "12"，形态会在整秒
     *  瞬间抖动。2026-08-12 起 0 秒立即起跳、0.1 秒精度；原「已」
     *  前缀和「仍在运行」随 3 秒门槛一起删除——跳动的十分位本身
     *  就是活性证明，不再需要安抚性文案。 */
    seconds: (sec: string) => `${sec} 秒`,
    minutesSeconds: (minutes: number, sec: number) =>
      `${minutes} 分 ${sec} 秒`,
    // 用户消息发送时间（2026-09-28）。time 是已格式化的时刻（「09:10」）；
    // 更早的日期由 lib/message-time.ts 直接拼出，不走这里。
    messageTimeToday: (time: string) => `今天 ${time}`,
    messageTimeYesterday: (time: string) => `昨天 ${time}`,
    copy: "复制",
    copySelection: "复制选中",
    // 选中文字浮出的第二颗：把所选以 Markdown 引用放进输入框（Telegram
    // 细节票 02）。
    quoteSelection: "引用",
    copied: "已复制",
    // 主对话里一条气泡的消息菜单里的「删除」（主对话票 32、38，裁决 83、85）。
    // 菜单项不能点时，下面一行写原因。点了不弹确认：气泡立刻藏起，底部提示条
    // 给 5 秒「撤销」，提示条走了才真删；Core 拒绝时气泡放回，出一条错误提示。
    deleteMessage: {
      menuItem: "删除",
      blockedRunning: "它正在回复，回完才能删",
      blockedAsking: "它在等你回答，答完才能删",
      blockedSubtasks: "这条回复派出了子任务，暂时不能删",
      deleted: "已删除一条消息",
      deletedCount: (n: number) => `已删除 ${n} 条消息`,
      undo: "撤销",
      failedTitle: "没能删除这条消息",
      failedTitleCount: (n: number) => `有 ${n} 条消息没能删除`,
      failedBusy: "Galley 正在回复或在等你回答，这会儿删不了。",
      failedSubtasks: "这条回复派出了子任务，暂时不能删。",
      failed: "已放回原处。",
    },
    // Telemetry tooltips. The meter says "约" because its number is
    // converted from GA's char budget by a ×3 heuristic, while input /
    // output come straight from the provider — same unit, different
    // precision, and the marker is what keeps them apart.
    telemetryInputTip: (total: string) => `输入 ${total} tokens`,
    telemetryInputCachedTip: (total: string, cached: string) =>
      `输入 ${total} tokens · 其中 ${cached} 命中缓存`,
    telemetryOutputTip: (total: string) => `输出 ${total} tokens`,
    telemetryContextTip: (used: string, limit: string, percent: string) =>
      `上下文 约 ${used} / ${limit} tokens（${percent}）`,
    // Answers the question the meter actually provokes — not "what is
    // this number" but "why is it 60x smaller than ↑". Naming the missing
    // part closes that on the spot. Rendered at the lowest ink step: it is
    // read-once information sitting in a tooltip that reopens constantly.
    telemetryContextNote: "不含系统提示与工具定义",
    wrapCode: "自动换行",
    scrollCode: "横向滚动",
    // Long-block fold footer (CodeBlock, 24+ lines).
    moreLines: (count: number) => `还有 ${count} 行`,
    collapseCode: "收起",
    image: "图片",
    imageLink: "图片链接",
    previewImage: "预览图片",
    previousImage: "上一张图片",
    nextImage: "下一张图片",
    saveImage: "保存图片…",
    openImageInBrowser: "在浏览器中打开",
    openOriginalImageFile: "打开原始文件",
    save: "保存",
    saved: "已保存",
    collapse: "收起",
    expandFull: "展开全文",
    expandLines: (count: number) => `展开（共 ${count} 行）`,
    /** 你那侧气泡上方的来源图标（工作台对话 PRD 裁决 8）：Galley 自己经 CLI 写的（助理、聊天软件渠道）。 */
    galleyCreated: "Galley 创建",
    galleyCreatedAria: "Galley 创建的消息",
    /** 其余经 Galley CLI 写的：提示只写名字。 */
    cliCreated: "Galley CLI",
    cliCreatedAria: "Galley CLI 创建的消息",
    /** 定时任务开的会话的第一条消息（不经 CLI，Core 自己开的），同侧栏那一行的时钟，提示与读屏同一句。 */
    scheduledCreated: "定时任务创建",
    questionIndex: "提问索引",
    questionEmpty: "（空消息）",
    railStatusRunning: "进行中",
    railStatusWaiting: "等你回应",
    jumpToQuestion: (index: number) => `跳到第 ${index} 条提问`,
    jumpToQuestionCluster: (first: number, last: number, count: number) =>
      `第 ${first} 到 ${last} 条提问组，共 ${count} 条，点击跳到第 ${first} 条`,
    questionCluster: (first: number, last: number, count: number) =>
      `第 ${first} 到 ${last} 条提问，共 ${count} 条`,
    scrollLatest: "回到最新",
    waitingForYou: "等你回复",
    askedYou: "曾向你提问",
    fillCandidate: "填入输入框",
    chosenOption: "你选的",
  },
  tools: {
    web_scan: "读取网页",
    web_execute_js: "执行网页脚本",
    file_read: "读取文件",
    file_write: "写入文件",
    file_patch: "修改文件",
    code_run: "运行代码",
    update_working_checkpoint: "保存关键上下文",
    start_long_term_update: "写入长期记忆",
    tell_user: "给你发消息",
  },
  errors: {
    runtimeTitle: "工具执行失败",
    bridgeTitle: "Galley 错误",
    businessTitle: "操作未能完成",
    sendFailed: "发送失败",
    stopFailed: "停止指令未送达 Agent，请重试",
    managedModelsLoadFailed:
      "模型配置读取失败，已保留当前界面。打开 设置 → 模型 可重试。",
    bridgeCrashed: "Bridge 进程崩溃",
    /** 一个对话的运行进程退出、又没留下错误输出时的正文（toast 与子任务
     * 卡片的「出错：」后）：内置运行时叫它内核，外置叫 GA。 */
    bridgeExited: (kind: "managed" | "external", code: number | null) => {
      const engine = kind === "managed" ? "内核" : "GA ";
      return code === null
        ? `${engine}意外退出（没有退出码）。`
        : `${engine}意外退出（退出码 ${code}）。`;
    },
    bridgeFailed: "Bridge 启动失败",
    externalMyKeyImportFailed: (moduleName: string | null) =>
      moduleName
        ? `外部 GA 的 mykey.py 依赖 ${moduleName}，但当前 Python 没有这个包。请在 设置 → 运行环境 跑 Health Check，或切到你的 GA venv。`
        : "外部 GA 的 mykey.py 导入失败。请在 设置 → 运行环境 跑 Health Check，或切到你的 GA venv。",
    llmConfig: {
      title: "模型配置可能有问题",
      brief: "首次发送失败，通常是 API key 或配置问题。",
    },
    network: {
      title: "网络无法连接",
      brief: "请求未能到达模型服务商，可能是超时或 DNS 问题。",
    },
    quota: {
      title: "API 配额耗尽",
      brief: "可切换其他模型继续。",
    },
    copyDetails: "复制详情",
    copiedDetails: "已复制",
    managedModelUnavailable:
      "内置内核没有可用模型。在 设置 → 模型 添加模型，或重填 API Key。",
    managedRuntimeInvalid: "Galley 内置运行时不完整。请重新安装或更新 Galley。",
    gaPathInvalid:
      "接入的 GenericAgent 路径不可用。到 设置 → 运行环境 重选 GA 目录。",
  },
  toasts: {
    conversationUpdated: "对话已更新",
    movedTo: (projectName: string) => `已移到 ${projectName}`,
    addedTo: (projectName: string) => `已加入 ${projectName}`,
    viewProject: "查看项目",
    removedFromProject: (projectName: string) => `已从 ${projectName} 移除`,
    removedFromAnyProject: "已从项目移除",
    switchedRuntime: (kind: "managed" | "external") =>
      kind === "managed" ? "已切换到内置内核" : "已切换到外部 GA",
    runtimeSwitchKept: "原对话已保留，可切回查看。",
    savedPath: "已保存路径配置",
    restartForExisting: "重启 Galley 才能让现有对话生效",
    savedPythonSetting: "已保存 Python 设置",
    savedForExternal: "切换到外部 GA 后生效",
    modelConfigSaved: "模型配置已保存",
    modelConfigSavedMessage: "新对话立即生效；已启动的对话重启 Galley 后生效。",
    modelConfigSavedExternalMessage: "已保存，切回内置内核后生效。",
    modelConfigSavedChannelsMessage: "已启用的渠道重启后使用新模型配置。",
    modelConfigSavedChannelsSuffix: "已启用的渠道重启后使用新模型配置。",
    restartChannels: "重启全部渠道",
    channelsRestarted: "渠道已重启",
    channelsRestartedMessage: "已启用的渠道已重新启动。",
    channelsRestartFailed: "重启渠道失败",
    channelsRestartNone: "没有已启用的渠道。",
    channelsRestartPartial: "部分渠道重启失败",
    channelsRestartPartialMessage: (restarted: number, failures: string) =>
      `已重启 ${restarted} 个渠道；${failures}`,
    channelsRestartFailureItem: (platform: string, reason: string) =>
      `${platform}：${reason}`,
    channelsRestartFailureSeparator: "；",
    browserControlReady: "浏览器控制已连接",
    browserControlReadyMessage: "新建对话，让 Galley 用浏览器查天气。",
    tryBrowserControl: "试一试",
    modelSelectionChanged: "已切换到默认模型",
    modelSelectionChangedMessage:
      "此对话之前使用的模型已不可用，Galley 将改用默认模型。",
    appUpdated: "Galley 已更新",
    appUpdatedMessage: "已更新到最新版本。",
    imageSaved: "图片已保存",
    imageSavedMessage: "已保存到本地。",
    imageSaveFailed: "保存失败",
    imageSaveFailedMessage: "Galley 没能保存这张图片。",
    imageOpenFailed: "打开失败",
    imageOpenFailedMessage: "Galley 没能打开这张图片。",
    imageBlocked: "图片发送受限",
    imageBlockedSideOrReply:
      "/btw 和回复 Agent 提问暂不支持图片。请先发送普通消息。",
    imageBlockedQueue:
      "运行中暂不支持带图排队。等本轮结束后再发送图片，文字可先排队。",
    imageBlockedExternal:
      "当前模型后端无法接收图片，请移除图片后发送，或切换到支持图片的模型。",
    imageTooLarge: "图片过大，单张上限 10 MB。",
    imageTooMany: "最多添加 4 张图片，移除一张再继续。",
    imageUnsupported: "不支持的图片格式，请粘贴或选择 PNG / JPEG / WebP。",
    textDropBlocked: "不支持拖入文本",
    textDropBlockedMessage: "拖入的文字或链接无法接收，请改用复制粘贴。",
    archived: "已归档",
    archivedCount: (count: number) => `已归档 ${count} 个对话`,
    deleteFailed: "删除失败",
    deleteFailedMessage: "Galley 没能从本地数据库删除这个对话。请稍后再试。",
  },
  projects: {
    fallbackProject: "项目",
    newProject: "新建项目",
    editProject: "编辑项目",
    name: "名称",
    projectName: "项目名",
    workspaceFolder: "项目文件夹",
    chooseFolder: "选择文件夹",
    clearFolder: "清除",
    workspacePlaceholder: "未选择",
    chooseWorkspaceFolderTitle: "选择项目文件夹",
    // 文件夹字段下的说明（2026-10-09）：选了文件夹 = 内置内核的项目模式，
    // 会在文件夹里建 project_memory.md、草稿与产物落在这里；外置 GA 没有
    // Galley 状态根，项目模式被跳过，文件夹只给「改动」认仓库。
    folderHintNone:
      "选一个文件夹，项目里的对话会共享一份项目记忆，AI 也会把草稿和产物放进去。不选就只在侧栏里归类对话。",
    folderHintChosen:
      "项目里的对话会共享这个文件夹里的 project_memory.md 作为项目记忆（没有会自动新建），AI 也会把草稿和产物放在这里。",
    folderHintExternal:
      "外置 GA 不启用项目记忆，文件夹只用来识别仓库、查看改动。",
    filterArchive: "按标题或摘要过滤…",
    archivedTitle: "已归档",
    earlierTitle: "更早",
    deleteAllArchived: "永久删除所有归档",
    create: "创建",
    select: "多选",
    selected: (count: number) => `已选 ${count} 个对话`,
    selectAll: "全选",
    clearSelection: "取消全选",
    noMatches: "无匹配",
    hits: (shown: number, total: number) => `${shown} / ${total} 命中`,
    earlierCount: (count: number) => `${count} 个 30 天前的对话`,
    noEarlier: "暂无早期对话",
    noEarlierEmpty: "30 天前还没有对话。",
    noMatchingConversations: "没有匹配的对话。",
    archivedCountLabel: (count: number) => `${count} 个对话`,
    noArchived: "暂无对话",
    noArchivedConversations: "没有已归档的对话。",
    turns: (count: number) => `${count} 步`,
    deleteProject: "删除项目",
    deleteProjectHint: "里面的对话不会被删除，确认时可以一并归档",
    deleteProjectTitle: (name: string) => `删除项目「${name}」？`,
    deleteProjectCannotUndo: "项目删除后无法恢复。",
    // 删除确认框的「同时归档」勾选项（2026-10-08）：默认勾上；下面一行
    // 说当前选择的后果。不勾时对话脱离项目，回到时间分组。
    deleteProjectArchiveSessions: (count: number) =>
      `同时归档里面的 ${count} 个对话`,
    deleteProjectArchiveBody: (runningCount: number) =>
      runningCount > 0
        ? `归档后可以在「已归档」里恢复，但不会再回到这个项目。其中 ${runningCount} 个仍在运行，归档不会停止它们，但你将看不到后续进展。`
        : "归档后可以在「已归档」里恢复，但不会再回到这个项目。",
    deleteProjectKeepBody:
      "对话会回到侧栏，按最后活动时间排进今天、本周等分组。",
    cannotUndo: "此操作无法撤销。",
    deleteProjectAction: "删除项目",
    permanentlyDeleteConversation: "永久删除这个对话？",
    permanentlyDeleteConversationBody: (title: string) =>
      `「${title}」连同它的所有对话记录将被永久删除。`,
    permanentlyDeleteSelectedTitle: (count: number) =>
      `永久删除选中的 ${count} 个对话？`,
    permanentlyDeleteSelectedBody:
      "这些对话连同它们的所有消息和工具调用记录将被永久删除。",
    permanentlyDeleteCount: (count: number) => `永久删除 ${count} 个`,
    emptyArchive: (count: number) => `清空归档（${count}）`,
    emptyAllTitle: "永久删除所有归档？",
    emptyAllBody: (count: number) =>
      `将永久删除 ${count} 个已归档对话，包括它们的所有消息和工具调用记录。`,
    emptyAllAction: (count: number) => `永久删除 ${count} 个对话`,
    acknowledgeCannotUndo: "我了解此操作无法撤销",
    restoreSelectedAction: (count: number) => `恢复已选的 ${count} 个对话`,
    deleteSelectedAction: (count: number) => `永久删除已选的 ${count} 个对话`,
    archiveSelected: "归档",
    pinned: "已置顶",
  },
  scheduled: {
    title: "定时任务",
    count: (count: number) => `共 ${count} 个`,
    empty: "还没有定时任务。",
    emptyHint: "定时任务会在设定时间自动开一个新会话执行 Prompt。",
    exampleDigestTitle: "晨间简报",
    exampleDigestPrompt:
      "搜集「你关注的主题」的最新动态和新闻，整理成一份简明的晨间简报。",
    exampleDownloadsTitle: "下载文件夹整理",
    exampleDownloadsPrompt:
      "整理我的下载文件夹：按类型归档到子文件夹，列出超过 30 天没打开过的大文件和安装包，建议哪些可以删除。",
    exampleArchiveTitle: "月度归档",
    exampleArchivePrompt:
      "把上个月新增的截图和文档按「2026-06」这样的月份文件夹归档，并输出一份归档清单。",
    runsOnlyWhileRunning: "仅在 Galley 运行时触发；错过的时间当天内补跑一次。",
    autostartHint: "Galley 未设为开机自动启动，电脑重启后定时任务不会触发。",
    autostartEnable: "设为开机自动启动",
    newTask: "新建定时任务",
    editTask: "编辑定时任务",
    promptLabel: "Prompt",
    promptPlaceholder: "到点后发给新会话的第一条消息…",
    projectLabel: "项目",
    noProject: "不归入项目",
    modelLabel: "模型",
    defaultModel: "默认模型",
    repeatLabel: "重复",
    repeatDaily: "每天",
    repeatWeekly: "每周",
    repeatMonthly: "每月",
    timeLabel: "时间",
    weekdayLabel: (isoDay: number) => "一二三四五六日"[isoDay - 1] ?? "?",
    weekdaysRequired: "每周至少选择一天",
    monthdaysRequired: "每月至少选择一天",
    monthlyClampHint: "不足该日期的月份会在当月最后一天触发",
    repeatSummaryDaily: (time: string) => `每天 ${time}`,
    repeatSummaryWeekly: (days: string, time: string) => `每周${days} ${time}`,
    repeatSummaryMonthly: (days: string, time: string) =>
      `每月 ${days} 日 ${time}`,
    repeatSummaryOnce: (time: string) => `一次 ${time}`,
    nextFire: (time: string) => `下次 ${time}`,
    previewFirst: (time: string) => `首次触发：${time}`,
    previewNext: (time: string) => `下次触发：${time}`,
    previewImmediate: (time: string) =>
      `保存后将立即触发一次 · 下次触发：${time}`,
    reminderNotifyTitle: "提醒",
    fireFailedNotifyTitle: "定时任务触发失败",
    fireFailedNotifyBody: (prompt: string) =>
      `「${prompt}」未能创建会话，打开 Galley 查看。`,
    lastRunNone: "尚未运行",
    lastRunFailed: "上次触发失败",
    lastRun: (time: string) => `上次 ${time}`,
    openLastRun: "打开上次运行的会话",
    enableAria: (prompt: string) => `启用定时任务：${prompt}`,
    runNow: "立即运行一次",
    edit: "编辑",
    delete: "删除",
    deleteTitle: "删除这个定时任务？",
    deleteBody: "它产出的会话会保留在时间线里。",
    create: "创建",
  },
  /** 助理的待办与回复下的提醒卡片（主聊天票 37，裁决 84、86）：内置运行时
   * 侧栏书眉第二个图标与 ⌘K 打开列表，三组「接下来」「在办」「最近做完」；
   * 它在一条回复里建的提醒，卡片挂在那条回复下面。 */
  todo: {
    title: "待办",
    // 待办面板的组（主聊天票 42，裁决 91）：你要办的按今天、以后、随时各成一组，上面不再挂「你的事」（裁决 98）。
    groupAssistant: "Galley 在办",
    groupRoutine: "例行",
    groupDone: "已完成",
    /** 「已完成」超过上限没列出的件数。 */
    doneOmitted: (count: number) => `还有 ${count} 件没有列出`,
    // 全空时一句、一个例子、一个按钮；名字只在按钮上出现一次（票 46，裁决 95 第 5 条）。
    empty: "要办的事，说一声就记在这里。",
    emptyExample: "比如「周三下午 3 点前要交季度报告」",
    emptyTalk: "跟 Galley 说",
    /** 列表最后一行小字（scheduled-tasks 票 14 的条件；主聊天裁决 96 挪到最后、可关）。
     * 错过的提醒在打开 Galley 后补发（票 33），所以说「要先打开」，不说「不会响」。
     * 后面跟的按钮沿用 scheduled.autostartEnable。 */
    autostartHint: "电脑重启后，要先打开 Galley，提醒才会响。",
    /** 那一行末尾的 ×：关掉后本机不再出现。 */
    autostartHintClose: "不再提示",
    /** 悬停一行出现：把这件事引用进主对话的输入框。 */
    talkAbout: "说说这件",
    /** 悬停有提醒的待办出现：只去掉提醒，待办不动。 */
    cancelReminder: "取消提醒",
    /** 你没做完的待办那一行的「⋯」与右键菜单里的「删除」，和删了以后底部的撤销提示条
     * （主聊天票 88，裁决 132）：不确认，这一行立刻离开；提示条 5 秒（悬停或聚焦时暂停）
     * 走了才交给 Core，5 秒内连删几件合成一条，「撤销」全部放回。标题过长时截短加省略号。 */
    deleteTodo: {
      menuItem: "删除",
      deleted: (title: string) => `已删除「${title}」`,
      deletedCount: (n: number) => `已删除 ${n} 件待办`,
      undo: "撤销",
    },
    /** 在重复的那一期（主聊天票 157，裁决 204 第 6 条），「⋯」与右键菜单里「删除」上面的
     * 「跳过这一次」：照删除的做法，不确认，这一行立刻离开，提示条 5 秒走了才交给 Core，
     * Core 随之生出下一期；5 秒内连跳几件合成一条，「撤销」全部放回。 */
    skipTodo: {
      menuItem: "跳过这一次",
      skipped: (title: string) => `已跳过「${title}」`,
      skippedCount: (n: number) => `已跳过 ${n} 件待办`,
      undo: "撤销",
    },
    /** 同一处的「不再重复」：立刻交给 Core，这一期留成普通待办，不出撤销提示条
     * （在改日期的浮层里把「重复」选回去就是撤销）。 */
    stopRepeat: "不再重复",
    /** 打开的待办（主聊天票 107，裁决 153）最下面一行「10月28日记下 · 在对话里查看」：
     * 日子照备忘页的写法（今天、昨天、几月几日），不写星期。 */
    notedOn: (day: string) => `${day}记下`,
    notedToday: "今天",
    notedYesterday: "昨天",
    /** 打开后最下面那一行与「⋯」菜单里：跳回记下它的那句，原来点标题做的事。 */
    viewInChat: "在对话里查看",
    /** 打开后时间那一行的悬停提示（主聊天票 156，裁决 205）：点了打开改日期的浮层。
     * 此前（票 107）是「改时间跟 Galley 说」，点了同「说说这件」。也是浮层的无障碍名。 */
    dateHint: "改日期",
    /** 没有日子也没有提醒的事打开后，时间那一行的位置多的那一行：点了打开同一个浮层。 */
    addDate: "添加日期",
    /** 改日期的浮层（票 156）：快捷项、小月历、时刻、提醒、重复。 */
    date: {
      today: "今天",
      tomorrow: "明天",
      nextMonday: "下周一",
      noDate: "不定日子",
      time: "时刻",
      remind: "提醒",
      repeat: "重复",
      /** 时刻那一格旁边那颗按钮：清掉时刻，只留日子。 */
      noTime: "不设",
      noRemind: "不提醒",
      /** 提醒的选单：当天、提前 1 / 2 / 3 天、提前 1 周；读出来不在选单里的照实写。 */
      remindDays: (daysBefore: number) =>
        daysBefore === 0
          ? "当天"
          : daysBefore === 7
            ? "提前 1 周"
            : daysBefore > 0
              ? `提前 ${daysBefore} 天`
              : `到期后 ${-daysBefore} 天`,
      /** 提醒那一行时间输入的无障碍名。 */
      remindTime: "提醒的时刻",
      /** 刚选的提醒因为时刻已经过了没挂上（主聊天票 157）：提醒那一行下面一行小字，
       * 同「改规则跟 Galley 说」的样子；下一次改动或关掉浮层就不在了。重复的那一期不写。 */
      remindPassed: "这个时刻已经过了，没有挂提醒",
      repeatNone: "不重复",
      repeatDaily: "每天",
      repeatWeekly: "每周",
      repeatMonthly: "每月",
      repeatYearly: "每年",
      /** 规则不是那四种之一时，只读的那一句下面的小字。 */
      repeatTalk: "改规则跟 Galley 说",
      monthTitle: (year: number, month: number) => `${year}年${month}月`,
      weekdayHead: (isoDay: number) => "一二三四五六日"[isoDay - 1] ?? "",
      /** 月历一格的无障碍名。 */
      dayName: (year: number, month: number, day: number) =>
        `${year}年${month}月${day}日`,
      previousMonth: "上个月",
      nextMonth: "下个月",
      /** 规则写成字，照 Core repeat_words 的口径：「每 2 周的周一·四」「每 3 个月的 15 日」。 */
      rule: {
        daily: (every: number) => (every === 1 ? "每天" : `每 ${every} 天`),
        weekly: (every: number, days: string) =>
          every === 1 ? `每周${days}` : `每 ${every} 周的周${days}`,
        monthly: (every: number, days: string) =>
          every === 1 ? `每月 ${days} 日` : `每 ${every} 个月的 ${days} 日`,
        yearly: (every: number) => (every === 1 ? "每年" : `每 ${every} 年`),
        weekday: (isoDay: number) => "一二三四五六日"[isoDay - 1] ?? "?",
        monthday: (day: number) => String(day),
        joinDays: "·",
        /** 时间那一行的短写法（主聊天票 159，裁决 207 第 2 条）：间隔是 1、至多一个星期或日子、
         * 且与这一期的到期日一致时只写这几个字，前面的到期日已经说了是哪天。悬停、无障碍名与
         * 浮层里只读的那一句照旧写全。 */
        short: {
          daily: "每天",
          weekly: "每周",
          monthly: "每月",
          yearly: "每年",
        },
      },
    },
    /** 打开后没有备注时画的那一行：点了就是加。 */
    addNotes: "添加备注",
    /** 就地改的两个输入框的无障碍名。 */
    editTitle: "标题",
    editNotes: "备注",
    /** 待办下面的子项（主聊天票 111，裁决 157）：界面上不起名字，只写「添加一项」与计数。
     * 计数在时间那一行末尾，勾了几项 / 一共几项，带「项」字，免得「2/5」读成 2 月 5 日。 */
    itemCount: (done: number, total: number) => `${done}/${total} 项`,
    /** 打开后子项最后一行：点了变成输入框，回车存下并接着开一个空的。 */
    addItem: "添加一项",
    /** 加一项与改一项那两个输入框、子项行尾 × 的无障碍名。 */
    newItem: "新的一项",
    editItem: "这一项",
    deleteItem: "删除这一项",
    /** 子项左边把手的无障碍名与悬停提示（主聊天票 112，裁决 158），照模型设置那一颗的句式。 */
    dragItem: (text: string) => `拖动调整「${text}」的位置`,
    /** 删了一项以后的撤销提示条，照删待办（票 88）：5 秒走了才交给 Core，连删几项合成一条。 */
    deleteItems: {
      deleted: (text: string) => `已删除「${text}」`,
      deletedCount: (n: number) => `已删除 ${n} 项`,
      undo: "撤销",
    },
    // 待办第二行：一个时间，不写「截止」；提醒是铃铛加时刻（裁决 97）。
    overdueDays: (days: number) => `逾期 ${days} 天`,
    /** 今天有时刻的截止已经过了。 */
    overdueAt: (when: string) => `逾期 · ${when}`,
    /** 铃铛的悬停文字与无障碍名称。 */
    reminderAt: (when: string) => `提醒 ${when}`,
    reminderPaused: (when: string) => `提醒 ${when} · 已暂停`,
    /** 重复的这一期，提醒正好是规则记的那个时铃铛后面的字（主聊天票 159，裁决 207 第 3 条）：
     * 不写日子，写离到期日多远；当天的只写钟点。不是一律只写钟点：「和截止同一天只写钟点」
     * 是现有的规矩，前一天的提醒只写「09:00」会被读成当天。悬停与无障碍名照旧是带日子的全句。 */
    reminderBefore: (daysBefore: number, clock: string) =>
      daysBefore === 0
        ? clock
        : daysBefore === 1
          ? `前一天 ${clock}`
          : daysBefore === 7
            ? `提前 1 周 ${clock}`
            : `提前 ${daysBefore} 天 ${clock}`,
    /** 重复的那一期，时间那一行的重复记号的悬停文字与无障碍名（主聊天票 157）：规则用
     * todo.date.rule 写成的字。 */
    repeats: (rule: string) => `重复：${rule}`,
    /** 例行的下次时刻。 */
    nextAt: (when: string) => `下次 ${when}`,
    /** 只有日期的截止。 */
    dayToday: "今天",
    dayTomorrow: "明天",
    dayYesterday: "昨天",
    stateScheduled: "待提醒",
    /** 到点开一个新对话的任务。 */
    stateScheduledSession: "待运行",
    statePaused: "已暂停",
    stateFired: "已提醒",
    stateFiredSession: "已运行",
    stateCancelled: "已取消",
    /** 回复下待办卡片上取消了的待办：你在面板里删的、让 Galley 删的都写「已删除」
     * （主聊天票 88，裁决 132 第 5 条：一件事一个词）；提醒卡片照旧写「已取消」。 */
    stateDeleted: "已删除",
    /** 回复下待办卡片上被跳过的那一期（主聊天票 157）：样子同「已删除」，只换字。 */
    stateSkipped: "已跳过",
    stateRunning: "正在工作",
    stateAsking: "等你回复",
    stateFailed: "出错",
    stateStepLimit: "停在步数上限",
    stateStopped: "没有跑完",
    stateDone: "已完成",
    cancel: "取消",
    /** 卡片与面板里勾掉、取消勾、取消提醒没成功时写在那一行下面。 */
    actionFailed: "没能完成，再试一次。",
    actionGone: "这件事已经不在了。",
    timeToday: (time: string) => `今天 ${time}`,
    timeTomorrow: (time: string) => `明天 ${time}`,
    timeYesterday: (time: string) => `昨天 ${time}`,
    /** 卡片的无障碍名前缀。 */
    reminder: "提醒",
  },
  /** 备忘（主聊天票 95、97，裁决 140、142）：它记下的关于你的事。待办面板的第二个页签、
   * 回复下的备忘卡片。 */
  memo: {
    /** 面板 header 的第二个页签；第一个沿用 todo.title「待办」。 */
    tab: "备忘",
    /** 两个页签的无障碍名。 */
    tabsLabel: "待办与备忘",
    // 空状态一句加一个例子，照待办页的写法；不放按钮（header 里有「+」）。
    // 写名字不写「它」：面板也开在工作台旁边，「它」没有先行词（文案规范「Galley」一行）。
    empty: "值得记住的事，Galley 会记在这里。",
    emptyExample: "比如「我不吃香菜」",
    /** 有期限的备忘那一行右边：日子照待办的截止写（今天、明天、周五、11月1日）。 */
    until: (day: string) => `到 ${day}`,
    // 回复下的卡片：「记下了 · 你不吃香菜」「改为 · …」「不再记 · …」，一次改动一张。
    cardNoted: "记下了",
    cardChanged: "改为",
    cardDropped: "不再记",
    /** 卡片右边：备忘还在、过了期限不在「备忘」页上（票 99，裁决 144 第 2 条）；不在了的写
     * todo.stateDeleted「已删除」。 */
    stateExpired: "已过期",
    /** 删了以后的撤销提示条，照待办的删除（票 88）；「⋯」与右键菜单里的「删除」沿用 todo.deleteTodo.menuItem。 */
    deleteMemo: {
      deleted: (text: string) => `已删除「${text}」`,
      deletedCount: (n: number) => `已删除 ${n} 条备忘`,
      undo: "撤销",
    },
  },
  updates: {
    check: "检查更新",
    restart: "重启并更新",
    download: "下载更新",
    retry: "重试",
    manualDownload: "手动下载",
    setProxyPrefix: "设置加速地址",
    checking: "正在检查",
    devNoChannel: "开发版未连接更新通道",
    upToDate: "已是最新版本",
    preparing: "正在下载更新",
    installing: "正在安装更新",
    readyAfterTasks: "当前任务结束后再重启",
    foundVersion: (version: string) => `发现新版本 v${version}`,
    downloadingVersion: (version: string) => `新版本 v${version}`,
    readyVersion: (version: string) => `v${version} 已下载，重启 Galley 后生效`,
    readyVersionAfterTasks: (version: string) =>
      `v${version} 已下载，当前任务结束后再重启`,
    preparedUpdateMissing: "更新包已失效，请重新检查更新。",
    noUpdateAvailable: "没有可安装的新版本。",
    invalidEndpoint: "更新通道配置有误，请检查 GALLEY_UPDATER_ENDPOINT。",
    channelUnavailable: "更新通道暂时不可用，请稍后重试。",
    invalidManifest: "更新通道数据异常，已停止更新检查。",
    platformUnavailable: "当前平台暂时没有可用的更新包。",
    networkUnavailable: "暂时无法连接更新通道，请稍后重试。",
    downloadFailed: "下载更新失败，请稍后重试。",
    signatureInvalid: "更新包校验失败，已停止安装。",
    installFailed: "安装更新失败，请重新检查更新。",
    checkFailed: "更新检查失败。",
  },
};
