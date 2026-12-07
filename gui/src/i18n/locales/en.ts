import type { AppCopy } from "@/i18n/types";

/** The to-do date popover's month title and day names (main chat ticket
 * 156). */
const EN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const enCopy: AppCopy = {
  gitReview: {
    openChanges: "View worktree changes",
    closeChanges: "Close worktree changes",
    title: "Worktree changes",
    chooseRepository: "Choose repository",
    changeRepository: "Switch repository",
    chooseHint: "Choose a local Git repository to review uncommitted changes.",
    fromFile: "Review changes in this repository",
    resizePanel: "Resize reading panel",
    baseline: (head: string) => `Compared with latest commit · ${head}`,
    baselineCommit: (id: string, subject: string) =>
      `Compared with ${id} · ${subject}`,
    baselineShort: (id: string) => `Compared with ${id}`,
    unborn: "No commits yet · tracked files shown as additions",
    chooseBaseline: "Choose comparison baseline",
    baselineMenu: "Baseline",
    baselineHead: "Latest commit",
    baselineHeadHint: "Uncommitted changes in the worktree relative to HEAD",
    recentCommits: "Earlier commits",
    recentCommitsHint:
      "Pick a commit as the baseline to see everything changed since it, including what the Agent already committed",
    noCommits: "No commits to choose from.",
    loadingCommits: "Reading commits…",
    invalidBase:
      "The chosen commit is no longer in this repository. Pick a baseline again.",
    tracked: "Tracked file changes",
    untracked: "Untracked files",
    untrackedHint: "Untracked files exclude Git-ignored entries, hidden directories, and system data directories.",
    selectFile: "Select changed file",
    status: {
      added: "Added",
      modified: "Modified",
      deleted: "Deleted",
      type_changed: "Type changed",
      conflicted: "Conflict",
      untracked: "Untracked",
    },
    untrackedContent: "Untracked file · current contents",
    netChanges: "Combined staged and unstaged changes",
    sinceBaseline: "Everything changed since the chosen baseline, committed or not",
    unified: "Unified view",
    split: "Split view",
    previous: "Previous change",
    next: "Next change",
    contextHint: "Changes and surrounding context only",
    changePosition: (index, total) =>
      index > 0
        ? `Change ${index} of ${total}`
        : `${total} change${total === 1 ? "" : "s"}`,
    hunkAt: (line) => `From line ${line}`,
    layout: "Diff layout",
    loading: "Reading changes…",
    clean: "No uncommitted changes or listed untracked files in this repository.",
    notRepository:
      "This path is outside a Git worktree. Choose another repository.",
    unavailable: "Git was not found. Install Git and try again.",
    timeout: "Reading timed out. Refresh later or choose a smaller repository.",
    tooLarge:
      "The changes or file exceed the preview limit. Use an external tool to review them.",
    encoding: "This content is not previewable UTF-8 text.",
    changed: "The repository state changed. Refresh to review it again.",
    failed:
      "Unable to read the repository. Check its path and permissions, then retry.",
    binary: "Text diffs are unavailable for binary files.",
    submodule:
      "This submodule changed. Choose its directory to review changes inside it.",
    conflicted:
      "This file has unresolved merge conflicts. Use a merge tool to review them.",
    unsupported: "Preview is unavailable for this file type.",
    unchanged: "This file no longer has a visible diff. Refresh the file list.",
    metadataOnly: "Only file properties changed; the contents are unchanged.",
    renderFailed:
      "Unable to display this diff. Use an external tool to review it.",
  },
  localFiles: {
    resizeHint: "Drag to resize; double-click to restore the default split",
    imageUnavailable: "Image preview unavailable",
    preview: "Preview Markdown",
    previewText: "Preview file",
    previewImage: "Preview image",
    previewTitle: "File preview",
    locate: "Show in folder",
    copyPath: "Copy path",
    cardMissing: "Moved or deleted",
    openDefault: "Open with default app",
    refresh: "Refresh",
    diskContent: "File content at the time of opening or refreshing",
    missing: "File not found or moved. Copy the path to check its location.",
    permission: "Permission to read this file was denied.",
    tooLarge:
      "This file exceeds the preview limit (2 MiB for text, 10 MiB for images). Show it in its folder to open it externally.",
    encoding: "This file is not previewable UTF-8 text.",
    unsupported: "Cannot preview or open this path. Use a full local file path.",
    failed: "The file operation failed. Check that the file is accessible.",
    loading: "Reading file…",
    empty: "This file is empty.",
    lines: (count) => `${count} line${count === 1 ? "" : "s"}`,
    tableRows: (rows, columns) => `${rows} rows × ${columns} columns`,
    tableTruncated: (shown, total) =>
      `Showing the first ${shown} of ${total} rows.`,
    tableFallback:
      "This file did not parse as a regular delimited table; shown as plain text.",
    jsonPretty: "Formatted for reading; the file on disk is single-line JSON.",
    imageSize: (width, height) => `${width} × ${height}`,
  },
  common: {
    close: "Close",
    cancel: "Cancel",
    back: "Back",
    continue: "Continue",
    choose: "Choose",
    save: "Save",
    remove: "Remove",
    restore: "Restore",
    done: "Done",
    deletePermanently: "Permanently delete",
    more: "More",
  },
  language: {
    button: "Language",
    aria: "Choose interface language",
    system: "System",
    zh: "简体中文",
    en: "English",
    current: (name) => `Currently ${name}`,
  },
  theme: {
    aria: "Choose appearance theme",
    system: "System",
    light: "Light",
    dark: "Dark",
    currentLight: "Currently light",
    currentDark: "Currently dark",
  },
  app: {
    unconfiguredModel: "No model configured",
    externalModelHint: "Restart Galley after editing mykey.py",
    chooseGAFolderTitle: "Choose GenericAgent repository folder",
    restoreTimeout: "Restoring the conversation timed out",
    bridgeStartupTimeout:
      "Galley runtime did not finish starting. Try again; if it keeps happening, restart Galley.",
    minimize: "Minimize",
    maximize: "Maximize",
    restoreWindow: "Restore down",
    separatorResetHint: "Double-click to reset layout",
  },
  firstClose: {
    title: "Galley can keep working in the background",
    bodyMac:
      "Tucked into the menu bar, connected channels stay online and background tasks keep running — Galley notifies you when something needs you. To quit completely, choose Quit Galley from the menu bar icon anytime.",
    bodyWindows:
      "Tucked into the system tray, connected channels stay online and background tasks keep running — Galley notifies you when something needs you. To quit completely, choose Quit Galley from the tray icon anytime.",
    keep: "Keep running in background (recommended)",
    quit: "Quit Galley",
    footnote: "You can change this anytime in Settings → General.",
  },
  chatgptPlan: {
    continueWithChatGPT: "Continue with ChatGPT",
    title: "Use your ChatGPT plan",
    body: "Complete eligible requests in Galley with usage included in your ChatGPT plan or credits balance.",
    waiting: "Finish signing in in your browser…",
    waitingHint: "Seeing an error in the browser? Cancel and sign in again.",
    accessDenied: "You cancelled the authorization in your browser.",
    usageNotGranted:
      "You didn't allow use of your ChatGPT plan. When you try again, keep that permission checked.",
    temporary: "Couldn't reach ChatGPT. Try again in a moment.",
    failed: (detail) => `Couldn't sign in with ChatGPT: ${detail}`,
    notEligible:
      "Signed in, but this ChatGPT plan can't be used in Galley (Plus and Pro are supported). Choose a provider that uses an API key instead.",
    testFailed: (detail) =>
      `Signed in with ChatGPT, but the connection test failed: ${detail}`,
    manageUsage: "Manage usage",
    planLabel: "ChatGPT plan",
    usingPlan: "Using your ChatGPT plan",
    signedOutRevokeUnconfirmed:
      "Signed out. ChatGPT didn't confirm the revocation; you can disconnect Galley in your ChatGPT settings.",
    noticeTitle: "You're using your ChatGPT plan.",
    noticeBody:
      "Eligible usage in this app uses your ChatGPT plan. Manage usage in your ChatGPT settings.",
    noticeAction: "Got it",
    usageLimitTitle: "Usage limit reached",
    usageLimitBody: "Review your plan or this app's limit in ChatGPT settings.",
    signInExpired: "Your ChatGPT sign-in is no longer valid. Sign in again.",
    signInInSettings: "Sign in in Settings",
    accountNotEligible:
      "This ChatGPT account's plan can't be used in Galley (Plus and Pro are supported). Use a provider with an API key instead.",
    openSettings: "Open Settings",
  },
  sidebar: {
    newConversation: "New chat",
    otherSources: "Other sources",
    search: "Search",
    projects: "Projects",
    newProject: "New project",
    scheduled: "Scheduled",
    scheduledNeedsAction: (count: number) =>
      count === 1
        ? "1 scheduled item needs attention"
        : `${count} scheduled items need attention`,
    thinking: "Thinking",
    waitingForYou: "Waiting for you",
    galleyCreated: "Created by Galley",
    cliCreated: "Galley CLI",
    cliCreatedAria: "Created through Galley CLI",
    scheduledCreated: "Created by scheduled task",
    newReplyTitle: "New reply",
    emptySessions: "Your conversations will appear here.",
    // The managed runtime's empty list, naming the workbench
    // (SidebarAssistantEmptyHint).
    emptyWorkbench: "Workbench: conversations you start will appear here.",
    bucketPinned: "Pinned",
    bucketToday: "Today",
    bucketWeek: "This week",
    bucketMonth: "This month",
    bucketRecent: "Recent",
    bucketEarlier: "Earlier",
    stepSummary: (index, summary) => `Step ${index} · ${summary}`,
    cancelledSummary: (summary: string) => `Stopped · ${summary}`,
    pausedSummary: (summary: string) => `Paused · ${summary}`,
    turnProtocolFailure: "Turn protocol error: tool call not delivered",
    archiveRunningTitle: "Archive a running conversation?",
    archiveRunningBody: (title: string) =>
      `"${title}" is still running. Archiving won't stop it, but it will disappear from the sidebar and you won't see its progress.`,
    archiveRunningConfirm: "Archive anyway",
    replyDone: "Reply finished",
    stepLimitReached: "Step limit reached",
    errored: "Error",
    rename: "Rename",
    pin: "Pin",
    unpin: "Unpin",
    addToProject: "Add to project",
    moveToProject: "Move to project",
    noProjects: "No projects yet",
    newProjectForSession: "New project…",
    removeFromProject: "Remove from project",
    archive: "Archive",
    newConversationInProjectTitle: (projectName) =>
      `New chat in ${projectName}`,
    newProjectConversation: "New chat",
    showAll: "Show all",
    archived: "Archived",
    editProject: "Edit project",
    deleteProject: "Delete project",
    showMore: "Show more",
    showLess: "Show less",
    moreProjects: "More projects",
    showMoreSessionsAria: (count) =>
      `Show ${count} more ${count === 1 ? "chat" : "chats"}`,
    showMoreProjectsAria: (count) =>
      `Show ${count} more ${count === 1 ? "project" : "projects"}`,
    archiveProjectSessions: "Archive all conversations",
    archiveProjectSessionsTitle: (projectName, count) =>
      `Archive ${count} ${count === 1 ? "conversation" : "conversations"} in "${projectName}"?`,
    archiveProjectSessionsBody: (runningCount) =>
      runningCount === 0
        ? "Archived conversations leave the sidebar and can be restored from Archived."
        : runningCount === 1
          ? "Archived conversations leave the sidebar and can be restored from Archived. 1 is still running: archiving won't stop it, but you won't see its progress."
          : `Archived conversations leave the sidebar and can be restored from Archived. ${runningCount} are still running: archiving won't stop them, but you won't see their progress.`,
  },
  subtask: {
    label: "Subtask",
    replyPlaceholder: "Reply…",
    send: "Send",
    gone: "This subtask was deleted",
    notStartedBare: "Not started",
    notStartedEmpty: "Not started: the instructions were empty",
    notStartedUnclosed: "Not started: the instructions were cut off",
    couldNotStart: (detail: string) => `Could not start: ${detail}`,
    couldNotStartBare: "Could not start",
    failed: (message: string) => `Failed: ${message}`,
    failedBare: "Failed",
    didNotFinish: "Did not finish",
    galleyCreated: "Created by Galley",
    sidebarWaiting: "A subtask is asking you",
    sidebarRowLabel: (title, state) =>
      state ? `Subtask: ${title}, ${state}` : `Subtask: ${title}`,
    sidebarMore: (count) => `${count} more in progress`,
    notifyAsking: "A subtask is asking you",
    notifyDone: "Subtask done",
    notifyFailed: "Subtask failed",
    withGalleyWorking: "Galley is handling this question",
    withGalleyAsked: "Galley is asking you this question",
  },
  assistant: {
    name: "Galley",
    backTo: "Back to Galley",
    askPrefix: "Waiting for you: ",
    draftPrefix: "Draft: ",
    youPrefix: "You: ",
    image: "[Image]",
    quote: "[Quote]",
    file: (name) => `[File] ${name}`,
    timeYesterday: "Yesterday",
    typing: "Typing…",
    typingLabel: "Galley is typing",
    working: "Working…",
    workingMinutes: (n) => `Working · ${n} min`,
    progressThinking: "Thinking",
    progressWriting: "Writing the reply",
  },
  topbar: {
    newConversation: "New chat",
    statusGroupLabel: "Operational status",
    utilityGroupLabel: "View and settings",
    settingsShortcut: (shortcut) => `Settings · ${shortcut}`,
    openSettings: "Open Settings",
    supervisorSopTooltip: "Supervisor SOP",
    openSupervisorSop: "Open Supervisor SOP settings",
    collapseSidebar: "Hide sidebar",
    expandSidebar: "Show sidebar",
    sidebarNeedsYou: (count) =>
      count === 1 ? "1 chat needs you" : `${count} chats need you`,
    todo: "To-do",
    todoLabel: "To-do and memos",
    todoWithToday: (count) => `To-do and memos · Today ${count}`,
    todoAnytime: "Anytime",
    todoWithFirst: (when, title) => `To-do and memos · ${when} · ${title}`,
    display: {
      tooltip: "Display",
      aria: "Display settings",
      width: "Width",
      fontSize: "Text size",
      theme: "Theme",
    },
    conversationWidth: {
      aria: "Choose reading width",
      compact: "Compact",
      wide: "Wide",
    },
    conversationFontSize: {
      aria: "Choose conversation text size",
      smallShort: "Small",
      standardShort: "Standard",
      largeShort: "Large",
    },
    browserControlPending: "Browser Control · Unlock",
    browserControlChecking: "Browser Control · Checking",
    browserControlError: "Browser Control · Needs attention",
    browserControlPendingTitle: "Unlock Browser Control",
    browserControlConnectedTitle: "Browser Control ready",
    browserControlNoTabsTitle: "Browser Control connected, no page open",
    browserControlOfflineTitle: "Set up, browser not open",
    browserControlErrorTitle: "Browser Control needs attention",
    browserControlErrors: {
      missingDependency: {
        badge: "Browser Control · Missing component",
        title: "Browser Control is missing a component",
        state: "Missing component",
      },
      portInUse: {
        badge: "Browser Control · Port in use",
        title: "Another program is using Browser Control's port",
        state: "Port in use",
      },
      unreachable: {
        badge: "Browser Control · Connection lost",
        title: "Lost the connection to Browser Control",
        state: "Connection lost",
      },
      startFailed: {
        badge: "Browser Control · Couldn't start",
        title: "Browser Control couldn't start",
        state: "Couldn't start",
      },
    },
    browserControlErrorDetails: {
      missingDependency: "Reinstalling Galley fixes it.",
      portInUse: "Quit the program using port 18765 or 18766.",
    },
    browserControlPopover: {
      name: "Browser",
      connected: "Connected",
      tabCount: (count: number) => `${count} ${count === 1 ? "tab" : "tabs"}`,
      noTabs: "no pages open",
      offlineHint: "Connects when you open the browser with the extension.",
      offlineState: "Not connected",
      checking: "Checking",
      errorState: "Needs attention",
      retrying: "Retrying automatically.",
      settings: "Settings…",
    },
    channelsSetup: "Set up Channels",
    channelsConnecting: "Channels connecting",
    channelsWaitingScan: "Scan to connect Channels",
    channelsConnected: "Channels connected",
    channelsIdle: "Channels paused",
    channelsNeedsAttention: "Channels needs attention",
    channelsConnectingBadge: "Channels · Connecting",
    channelsWaitingScanBadge: "Channels · Scan",
    channelsNeedsAttentionBadge: "Channels · Needs attention",
    channelsPopover: {
      loadFailed: "Couldn't read Channels status",
      restart: "Restart Channels",
      settings: "Settings…",
    },
    configureModels: "Set up model",
    bundledNeedsModel: "Bundled engine needs a model",
    openModelsForBundled: "Open Models to set up the bundled engine",
    usingExternalGA: "Using your connected GenericAgent",
    usingExternalGAAria: "Using external GA",
    connectExternalGA: "Connect external GA",
    chooseExistingGAFolder: "Choose an existing GenericAgent folder",
    openRuntimeForExternal: "Open Runtime to connect external GA",
    updateAvailableBadge: "Update",
    updateDownloadingBadge: "Update · Downloading",
    updateInstallingBadge: "Update · Installing",
    updateReadyBadge: "Update · Ready",
    updateAvailableTooltip: "New version found · View details",
    updateDownloadingTooltip: "Downloading the new version",
    updateReadyTooltip: "Update ready · Restart to apply",
    updateNewVersionTitle: (version: string) => `New version v${version}`,
    updateDownloadingTitle: "Downloading the new version",
    updateCurrentVersion: (version: string) => `Current version v${version}`,
    moreConversationActions: (title) => `${title} · More conversation actions`,
    findInChat: "Find in chat…",
    rename: "Rename",
    resetMainChat: "Reset your chat with Galley…",
  },
  browserControlAttention: {
    message:
      "Let Galley use your signed-in browser: look things up, fill in forms, work in web dashboards.",
    action: "Unlock Browser Control",
  },
  browserControl: {
    folderName: "tmwd_cdp_bridge",
    developerMode: "Developer mode",
    developerModeEdge: "Developer mode",
    loadUnpacked: "Load unpacked",
    browserLabel: "Browser",
    browserOther: "Other",
    stepOpen: (browser) => `Open ${browser} extensions page`,
    stepOpenHintPrefix: "Once open, turn on the ",
    stepOpenHintSuffix: " toggle in the top-right.",
    stepOpenHintNoPositionPrefix: "Once open, turn on the ",
    stepOpenHintNoPositionSuffix: " toggle.",
    stepOpenOther: "Open the extensions page",
    stepOpenOtherHintPrefix:
      "Enter the address below in the browser address bar (most Chromium browsers accept it), then turn on the ",
    extensionsAddress: "chrome://extensions",
    copyAddress: "Copy address",
    openExtensions: "Open extensions page",
    stepDrag: "Drag in the Galley extension",
    stepDragHintPrefix: "Click Reveal folder, then drag ",
    stepDragWholePrefix: "the whole ",
    stepDragWholeSuffix: " folder",
    stepDragHintSuffix: " into the extensions page to install it.",
    stepDragReloadHint:
      "Already installed? After a Galley update, find Galley Browser Bridge on the extensions page and click ↻ to reload it.",
    showFolder: "Reveal folder",
    copyPath: "Copy path",
    copied: "Copied",
    preparingPath: "Preparing the extension…",
    retryPrepare: "Prepare again",
    stepPrepareFailed:
      "Galley could not prepare the extension folder. Try again, or reinstall Galley.",
    stepTest: "Test the connection",
    stepTestHint:
      "Once the extension is installed, Galley detects the connection on its own. If nothing happens, open any webpage in that browser (or click Open test page), then click Test connection.",
    stepTestHintRepair:
      "Once the extension is installed, Galley detects the connection on its own. If nothing happens, open any webpage in that browser (or click Open test page).",
    stepTestHintRepairOther:
      "Once the extension is installed, Galley detects the connection on its own. If nothing happens, open any webpage in that browser.",
    stepTestHintOther:
      "Once the extension is installed, Galley detects the connection on its own. If nothing happens, open any webpage in that browser, then click Test connection.",
    openTestPage: "Open test page",
    troubleShow: "Having trouble?",
    troubleDragFailsPrefix: "If dragging does not work, click ",
    troubleDragFailsSuffix:
      " on the extensions page and choose the folder above.",
    openGuide: "View the official visual install steps",
    openGuideTitle: "Open the official Chrome visual install steps",
    showFolderFallback:
      "Could not show the folder automatically. Copy the path and open it manually.",
    openExtensionsFallback: (url) =>
      `Could not open the extensions page automatically. Enter ${url} in the browser address bar.`,
    openTestPageFallback: (url) =>
      `Could not open the test page automatically. Enter ${url} in the browser where you installed the extension.`,
    openGuideFallback: (url) =>
      `Could not open the visual guide automatically. Visit ${url}.`,
    notConnectedStatus:
      "No extension detected yet. It connects on its own once installed.",
    connectingStatus: "Connecting to the browser control service…",
    offlineStatus: "Browser not connected",
    offlineStatusDetail:
      "Open the browser that has the extension and it connects on its own.",
    connectedStatus: "Browser connected",
    connectedNoTabsStatus: "Connected, no webpages",
    connectedNoTabsStatusDetail: "Open any webpage in the browser and it is ready.",
    connectedStatusDetail: (tabCount) =>
      tabCount === 1
        ? "1 operable tab detected"
        : tabCount > 0
          ? `${tabCount} operable tabs detected`
          : "",
    connectedScope:
      "Galley reads and operates this browser only for tasks you give it, using your signed-in sessions. When it reads a page, it can see the titles and URLs of all your open tabs.",
    reinstallOrRepair: "Reinstall or repair extension",
    test: "Test connection",
    testing: "Testing…",
    testPassed: "Test passed",
    testScriptFailed: "The extension is connected, but the page script test failed",
    testNoResult: "The browser control test returned no result",
    testException: "The browser control test hit an error",
    runDemo: "New test chat",
    runDemoTitle:
      "Create a chat that asks Galley to open the browser and search for weather",
    demoPrompt:
      "Open Bing, search for today's weather, and tell me the result. Do not use code or external APIs.",
    tabSubtitle:
      "Let Galley read and operate your browser, using your existing login state",
  },
  composer: {
    askAnything: "Ask anything…",
    continueConversation: "Continue…",
    writeMessage: "Message…",
    ghostAcceptHint: "→ to fill in",
    stepLimitContinue: "Continue",
    ghostSrDescription: (suggestion: string) =>
      `Suggested next step: ${suggestion}. Press right arrow to fill it in.`,
    replyToContinue: "Reply, or choose an option above",
    replyOpen: "Reply to the question above",
    answerWithGalley: "Answer in your chat with Galley",
    byTheWay: "/btw to ask alongside without interrupting the task…",
    send: "Send",
    sendWithEnter: "Send · Enter",
    stop: "Stop",
    stopping: "Stopping…",
    enterHint: "Enter sends · Shift+Enter for a new line",
    dragToReferenceHint: "Drop any file or folder here to send it to the AI",
    newlineHint: "Shift+Enter for a new line",
    queueEnterHint: "Enter queues · runs after the current task",
    stoppingQueueHint: "Stopping — your queued message will be sent automatically",
    queueStripLabel: (count) => `Queued · ${count}`,
    queueJump: "Run now",
    queueJumpTooltip: "Interrupt the current task and run this first",
    queueRemove: "Remove",
    queueEditTooltip: "Take back to edit (removes from the queue)",
    imageOnlyFallback: "Please look at this image.",
    pastedImage: "Pasted image",
    addMenuTooltip: "Add files or prompts",
    addFilesOrImages: "Files or images…",
    addFiles: "Files…",
    addFolders: "Folders…",
    removeImage: "Remove image",
    removeQuote: "Remove quote",
    quotesLabel: "Quotes",
    quoteLimit: (limit) =>
      `Up to ${limit} quotes — remove one to quote another`,
    dropToAttach: "Drop to add images or files",
    dropFilesOnly: "Drop to add files (images aren't supported on this runtime)",
    cannotSwitchRunning: "Can't switch models while running",
    switchLlm: "Switch model",
    reasoningEffort: {
      tooltip: "Adjust reasoning effort",
      ariaFollowing: "Adjust reasoning effort · following the model",
      ariaOverride: "Adjust reasoning effort · session override",
      default: "Default",
    },
    configureModels: "Configure models",
    configureModelBeforeSending: "Set up a model first",
    willCreateIn: (projectName) => `Will be created in ${projectName}`,
    clearProjectContext: "Switch to a plain new chat (not in the project)",
    savedPrompts: {
      menuItem: "Saved prompts…",
      replaceDraftTitle: "Replace the current draft?",
      replaceDraftBody: (title) =>
        `The input already has text. Replace it with "${title}"?`,
      replaceDraftAction: "Replace",
      managerTitle: "Saved prompts",
      usePrompt: "Fill input",
      previewPrompt: "Preview",
      backToLibrary: "Back",
      fullPrompt: "Full prompt",
      copyTitleSuffix: " (copy)",
      sectionPresets: "Presets",
      sectionCustom: "Custom",
      addCustom: "Add",
      newPrompt: "New prompt",
      customPrompt: "Custom prompt",
      presetPrompt: "Preset prompt",
      editPrompt: "Edit",
      titleLabel: "Title",
      bodyLabel: "Content",
      titlePlaceholder: "Short title",
      bodyPlaceholder: "Write the prompt to prefill into the input",
      copyAsCustom: "Copy as custom",
      moveUp: "Move up",
      moveDown: "Move down",
      deleteCustom: "Delete",
      emptyCustom: "No custom prompts yet. Add one, or copy a preset above.",
      savePrompt: "Save",
      createPrompt: "Create",
      presets: {
        summarizeMaterial: {
          title: "Summarize material",
          description: "Distill long material into a structured summary",
          body: "Turn the material below into a structured summary. Preserve key facts, conclusions, follow-ups, and questions to ask next; do not over-rewrite the original meaning:\n\n[Paste material or a file path]",
        },
        informationCheck: {
          title: "Check facts",
          description: "Verify a claim, with conclusion and evidence",
          body: "Verify the question below. Prefer primary sources and reliable references; cross-check multiple sources when needed. End with: conclusion, evidence, disagreements or uncertainty, and sources:\n\n[Write the question to verify]",
        },
        localFiles: {
          title: "Organize local files",
          description: "Read a folder on your computer, plan before acting",
          body: "Look through the folder below, read what's in it, and find what's most worth organizing. Give the plan first — how you'd group things, which files would move or change — and wait for my confirmation before actually doing it:\n\n[Paste a folder path]",
        },
        translatePolish: {
          title: "Translate or polish",
          description: "Translate or polish, keeping meaning and tone",
          body: "Translate or polish the content below while preserving the meaning, tone, and structure. Give the revised version first, then list the key adjustments you made:\n\n[Paste content, and specify target language or style]",
        },
        webExtraction: {
          title: "Pull from a web page",
          description:
            "Drive a real browser through pages, incl. logged-in ones",
          body: "Open the page below in the browser and read out the information I need into a structured result. When you need to paginate, click into detail pages, or read content only visible after login, say how you'll do it first; do not submit, publish, purchase, or delete anything:\n\n[Write the URL, and what to extract]",
        },
        reviewDraft: {
          title: "Review draft",
          description: "Surface a draft's problems, with fixes",
          body: "Review the draft below. Prioritize factual errors, logic gaps, unclear wording, risks, and direct improvements. Lead with high-priority issues, then suggested changes:\n\n[Paste content or a file path]",
        },
        multiSourceResearch: {
          title: "Research and compare",
          description: "Check several sources, cross-check, compare",
          body: "Research the topic below. Check several sources, cross-check where they disagree, and lay it out as a comparison table with the conclusion, the disagreements, and what's still uncertain marked. List the sources you used:\n\n[Write the topic to research, or the things to compare]",
        },
        tableCleanup: {
          title: "Organize table",
          description: "Clean table data, flag anomalies and duplicates",
          body: "Organize the table, CSV, list, or file below. Identify field meanings, anomalies, duplicates, and useful grouping dimensions. End with a cleaned structure and recommended next steps:\n\n[Paste data or a file path]",
        },
        preflightChecklist: {
          title: "Preflight checklist",
          description: "List risks and gaps before you act",
          body: "Before I do the task below, run a check. List risks, omissions, prerequisites, irreversible actions, and questions I should confirm. Do not execute it for me; only give the checklist:\n\n[Write what you are about to do]",
        },
      },
    },
  },
  epigraph: {
    regionLabel: "Epigraph",
    askAction: "Ask about this epigraph",
    explainPrompt: (quote: string, cite: string, original: string) =>
      `${cite}: "${quote}" (original: ${original})\n\nIn plain language: what is this line saying? What problem or position is it responding to? And how does it relate to today's AI / large language models?`,
  },
  empty: {
    globalPlaceholder: "What should Galley do?",
    projectPlaceholder: (projectName) =>
      `What should Galley do in ${projectName}?`,
  },
  command: {
    label: "Command palette",
    search: "Search conversations or type a command…",
    searchLLM: "Search models…",
    newConversation: "New chat",
    newProject: "New project",
    groupRecentSessions: "Recent sessions",
    groupActions: "Actions",
    inConversationContent: "In conversation content",
    switchLLM: "Switch model",
    current: (name) => `Current: ${name}`,
    resetLayout: "Reset window layout",
    openSettings: "Open Settings",
    openAgent: "Agent",
    reviewChanges: "Review repository changes",
    openTodo: "To-do",
    back: "Back",
    mainMenu: "Main menu",
    yourMessage: "Your message",
    agentReply: "Agent reply",
    noMatch: "No matches.",
    notFound: "No match found.",
    askDirectly: "Ask directly with Enter?",
    noLLMs: "No models configured.",
    scopeThisChat: "In this chat",
    findInThisChat: "Find in this chat…",
    dropScope: "Search everywhere",
    findHint: "Type two or more characters to find",
  },
  settings: {
    title: "Settings",
    tabs: {
      general: { label: "General", helper: "通用", title: "General" },
      runtime: { label: "Runtime", helper: "运行环境", title: "Runtime" },
      models: { label: "Models", helper: "模型", title: "Models" },
      agent: { label: "Agent", helper: "智能体接入", title: "Agent" },
      im: { label: "Channels", helper: "Messaging", title: "Channels" },
      phone: { label: "Phone", helper: "Phone", title: "Phone" },
      browser: {
        label: "Browser Control",
        helper: "Browser control",
        title: "Browser Control",
      },
      shortcuts: { label: "Shortcuts", helper: "快捷键", title: "Shortcuts" },
      feedback: { label: "Feedback", helper: "报告问题" },
      about: { label: "About", helper: "关于" },
    },
    phone: {
      subtitle:
        "Read and continue this computer's conversations on your iPhone",
      pairTitle: "Pair a phone",
      pairDescription:
        "Scan a code once with Galley on your iPhone, then read and continue these conversations from your phone.",
      showCode: "Show pairing code",
      hideCode: "Hide pairing code",
      qrAlt: "Pairing QR code",
      scanSteps: [
        "Open Galley on your iPhone and scan this code.",
        "Your phone then connects to this computer, and again whenever you open Galley on it.",
      ],
      qrExpiry: "This code works for 10 minutes.",
      scanWarning:
        "This code gives access to this computer. Scan it only with your own phone, and don't screenshot or share it.",
      badgeOnline: "Connected",
      badgeIdle: "Not connected",
      badgeConnecting: "Connecting",
      onlineTitle: (count: number) =>
        count === 1 ? "1 phone online" : `${count} phones online`,
      idleTitle: "No phone online",
      connectingTitle: "Can't reach the network right now",
      connectingDetail:
        "Retrying. Until then, your phone can't reach this computer.",
      lastConnected: (time: string) => `Last connected ${time}`,
      autoConnectHint: "Your phone connects when you open Galley on it",
      addTitle: "Add a phone",
      addDescription:
        "Shows the pairing code again. Paired phones stay paired.",
      unpairTitle: "Unpair",
      unpairDescription: "Disconnects every phone. Each one has to scan again.",
      unpair: "Unpair",
      unpairDialogTitle: "Unpair all phones?",
      unpairDialogBody:
        "Every paired phone disconnects now and the current pairing code stops working. Each phone has to scan a new code to connect again.",
      pairFailed: (detail: string) =>
        `Couldn't show the pairing code: ${detail}`,
      pairingNotSaved: (detail: string) =>
        `Couldn't save the pairing, so the phone didn't connect: ${detail}`,
      unpairFailed: (detail: string) => `Couldn't unpair: ${detail}`,
      backgroundHintTitle: "Closing the window quits Galley",
      backgroundHintBody:
        "Once Galley quits, your phone can't reach this computer. Turn on “Keep running when the window closes” to keep Galley in the menu bar / tray.",
      backgroundHintAction: "Turn on",
    },
    general: {
      subtitle: "Appearance, language, and app behavior",
      appearanceSectionTitle: "Appearance & language",
      themeRowTitle: "Theme",
      themeRowDescription: "Light or dark interface",
      fontSizeRowTitle: "Conversation text size",
      fontSizeRowDescription: "Text size in the conversation area",
      widthRowTitle: "Reading width",
      widthRowDescription: "Width of the conversation column",
      languageRowTitle: "Language",
      languageRowDescription: "Interface display language",
      systemPreferenceHint: (resolved) => `Follows system · ${resolved}`,
      launchSectionTitle: "Startup",
      launchAtLogin: "Launch at login",
      launchAtLoginDescription:
        "Galley starts in the background (menu bar / tray) when you sign in — no window pops up. Connected channels and remote supervision are ready from boot.",
      launchAtLoginError: (detail) => `Could not update launch at login: ${detail}`,
      launchAtLoginUnavailable:
        "Couldn't read the launch-at-login state, so it can't be changed here for now.",
      notificationsSectionTitle: "Notifications",
      notifyReplyDoneTitle: "When a reply finishes",
      notifyReplyDoneDescription:
        "System notification when a conversation you started finishes its reply or waits for your answer while the window is in the background",
      notifySoundTitle: "Notification sound",
      notifySoundDescription:
        "Play a sound with system notifications — completion, waiting-for-you, and failure each use a distinct tone",
      notificationsPermissionHint:
        "Notifications are not enabled for Galley. Allow them in system settings to receive these alerts.",
      behaviorSectionTitle: "App behavior",
      keepInBackgroundTitle: "Keep running when the window closes",
      keepInBackgroundDescription:
        "Closing the window keeps Galley in the menu bar / tray, so channels and background tasks stay alive. Turn off to quit when the window closes.",
      autoDownloadUpdatesTitle: "Download updates automatically",
      autoDownloadUpdatesDescription:
        "New versions download in the background when found. Turn off to be notified only — nothing downloads until you ask.",
      updateProxyPrefixTitle: "Update proxy prefix",
      updateProxyPrefixDescription:
        "If GitHub is unreachable, enter a proxy prefix; update checks and downloads go through it. Leave empty to connect directly.",
      updateProxyPrefixInvalid: "The address must start with https:// and contain no ? or #.",
    },
    runtime: {
      subtitle: "Choose the engine that runs Galley, and troubleshoot it",
      runtimeMode: "Runtime Mode",
      bundledGA: "Bundled engine",
      recommended: "Recommended",
      active: "Active",
      usingBundledGA: "Using the bundled engine",
      activeModelDetail: (model: string) => `Default model · ${model}`,
      needsModel: "Set up a model first",
      bundledReady: "Bundled engine is ready",
      externalGA: "External GA",
      externalPath: "External GA folder",
      pathHint:
        "Choose the GenericAgent folder that contains agentmain.py, or paste a path and press Enter",
      healthDescription:
        "Run a full Health Check: re-detect Python, verify the runtime, and check required files.",
      runHealthCheck: "Run Health Check",
      setupAssistant: "Setup Assistant",
      setupAssistantDescription:
        "Run first-time setup again · conversations stay in place",
      setupAssistantRunningBlock:
        "Setup Assistant is unavailable while a conversation is running",
      bundledPythonDetail: "Bundled with Galley · all dependencies included",
      useExternalPython: "Use external Python…",
      externalPythonHint:
        "External Python · Run Health Check below after changing it",
      useBundledPython: "Use Galley's bundled Python",
      advancedDiagnostics: "Advanced diagnostics",
      kernelVersion: "Engine version",
      models: "Models",
      memorySop: "Memory / SOP",
      complete: "Complete",
      notLoaded: "Not loaded",
      notConfigured: "Not configured",
      keysOnDemand: "API keys are read on demand",
      diagPatches: "Patch stack",
      diagCode: "Code",
      diagPrompts: "Prompts",
      diagState: "State",
      patchCount: (count: number) => `${count} patch${count === 1 ? "" : "es"}`,
      modelCount: (count: number) => `${count} model${count === 1 ? "" : "s"}`,
      missingCriticalFiles: (count: number) =>
        `${count} critical file${count === 1 ? "" : "s"} missing`,
      diagnosticsNote:
        "Diagnostics only show paths, versions, and whether keys are saved, never the keys themselves.",
      configFile: "Model config file",
      more: "More",
      connectExternalGA: "Connect external GA",
      switchToBundledGA: "Switch to bundled engine",
      switchToExternalGA: "Switch to external GA",
      runningSessionsBlock:
        "A conversation is running. You can switch the runtime mode after it finishes.",
      externalReady: "External GA is ready",
      needsGAPath: "Choose a GA folder first",
      pathSet: "Path set",
      externalPathMissing:
        "The external GA folder no longer exists. Choose it again to switch.",
      choose: "Choose",
      validPath: "Path is valid",
      agentmainVisible: "agentmain.py visible",
      pathMissingAgentmain:
        "The path exists, but agentmain.py was not found. Galley will save it; confirm this is the GA folder.",
      pathNotFound: "Path not found · Not saved",
      checking: "Checking…",
      genericAgentVersion: "GenericAgent version",
      currentVersion: "Current version",
      verifiedVersion: "Verified version",
      aligned: "Aligned",
      selfUpdated: "Self-updated",
      gaVersionUnknown: "unknown",
      commitCompatibilityNote:
        "A commit other than the verified one may have compatibility issues. If something breaks, run Health Check first.",
      pendingPackage: "pending package",
      uninitialized: "not initialized",
      notGenerated: "not generated",
      resetMainChat: {
        title: "Reset your chat with Galley",
        description:
          "Clear your chat with Galley and what it remembers, back to a fresh install",
        runningBlock: "A conversation is running; reset after it finishes",
        dialogTitle: "Reset your chat with Galley?",
        dialogBody:
          "Your chat with Galley is emptied and starts over from its greeting. What it remembers about you and the ways of working it has learned are cleared too, back to a fresh install.",
        deletesLabel: "Deleted",
        deletes: [
          "This chat's messages, including its attachments and the subtasks it sent out that haven't become ordinary conversations",
          "Your to-dos and the reminders on them (its own reminders and routines stay)",
          "Its memos: what it noted about you",
          "Its long-term memory (shared by every conversation and IM chat, so it forgets in those too)",
          "The automatic backups made before data migrations",
        ],
        keepsLabel: "Kept",
        keeps: [
          "Other conversations and the IM chats it picked back up (they stay in the sidebar, and it may still read them when it looks back through history)",
          "Files it made for you",
          "The engine's logs (deleted automatically after 30 days; until then it may still read them when it looks back through history)",
          "Models, channels and other settings",
        ],
        unrecoverable:
          "What was already sent to model providers can't be taken back.",
        hold: "Hold 5 s to reset",
        holdHint: "Keep holding",
        resetting: "Resetting…",
        failedRunning:
          "A conversation is running. You can reset after it finishes.",
        failed: "Couldn't reset your chat with Galley.",
        copyDetails: "Copy details",
        copied: "Copied",
      },
    },
    models: {
      subtitle: "Configure model providers and models for Galley",
      externalNotice:
        "External GA is active. Models here are only used by the bundled engine; external GA is unaffected.",
      noProviders: "No model providers yet.",
      addProvider: "Add",
      addProviderAria: "Add model provider",
      editProvider: "Edit provider",
      provider: "Model provider",
      chooseProvider: "Choose provider",
      openaiPresetDescription: "Official API",
      anthropicPresetDescription: "Official API",
      customPresetLabel: "Custom",
      customPresetDescription: "Any OpenAI- or Anthropic-compatible endpoint",
      customProtocolAria: "API protocol",
      openaiCompatibleProtocol: "OpenAI-compatible",
      anthropicCompatibleProtocol: "Anthropic-compatible",
      chatgptCodexPresetDescription: "Use your ChatGPT plan (Plus / Pro)",
      deepseekPresetDescription: "DeepSeek official API",
      kimiCodingPresetDescription: "Kimi for Coding plan",
      minimaxPresetDescription: "MiniMax official API",
      openrouterPresetDescription: "One key for many models",
      siliconflowPresetDescription: "Chinese & open-model hub",
      xiaomiMimoPresetDescription: "Xiaomi MiMo token plan",
      zhipuGlmPresetDescription: "Zhipu GLM official API",
      getApiKey: "Get API Key",
      chatgptPlanConnection: "ChatGPT plan",
      officialApiConnection: "Official API",
      signOutChatGPT: "Sign out",
      apiKey: "API Key",
      apiUrl: "API URL",
      model: "Model",
      fetchList: "Read model list",
      fetchModelList: "Read model list",
      modelsFoundPickHint: (count) =>
        `Found ${count} models, pick one on the right`,
      browseDetectedModels: "Browse detected models",
      modelListManualFallback:
        "You can keep going without a returned model list: enter the model name manually and save.",
      selectedModelOutsideList: (model) =>
        `Galley will save ${model}. It was not in the returned list, but you can keep it as a manual model.`,
      providerName: "Provider display name",
      providerNamePlaceholder:
        "Optional custom name; helps identify it in the list.",
      leaveKeyBlank: "Leave the key blank to keep the saved one",
      leaveExistingKey: "Leave blank to keep the existing key",
      noAuthKeyHint:
        "Local endpoints (such as Ollama) need no auth — leave blank",
      noAuthActive:
        "This provider uses no API key; enter one to enable auth any time",
      noAuthEditPlaceholder: "No auth required — leave blank",
      noAuthBadge: "No auth",
      noAuthConfirmTitle: "Confirm no authentication?",
      noAuthConfirmBody:
        "No API key was entered. After saving, Galley will call this endpoint without authentication (for local services such as Ollama). If the provider needs a key, go back and enter it.",
      noAuthConfirmAction: "Save anyway",
      clearApiKey: "Clear key",
      clearKeyDialogTitle: "Clear the saved key?",
      clearKeyDialogBody:
        "After clearing, this provider is called without authentication and the locally saved key is deleted; enter a key again to restore auth any time.",
      showApiKey: "Show API Key",
      hideApiKey: "Hide API Key",
      autoTestingConnection: "Testing connection…",
      retryConnectionTest: "Retry test",
      modelTestCostHint:
        "Model tests send one short message and usually use 1 to 16 output tokens",
      connectionLatency: (message, latencyMs) => `${message} · ${latencyMs} ms`,
      errorUnauthorized:
        "401 Unauthorized: the API Key is invalid or cannot access this model.",
      errorForbidden:
        "403 Forbidden: this key cannot access the provider or model.",
      errorRateLimited:
        "429 Rate limited: try again later, or check quota and rate limits.",
      errorNotFound: "404 Not found: the API URL or model name may not match.",
      errorServer: (status) =>
        `${status} service error: the model service is temporarily unavailable.`,
      errorTimeout:
        "Connection timed out: the model service did not respond in time.",
      errorNetwork:
        "Network error: check the API URL, network connection, or proxy.",
      errorUnknownWithDetail: (detail) => `Connection failed: ${detail}`,
      modelName: "Model name",
      modelNamePlaceholder: "e.g. anthropic/claude-sonnet-4.5",
      displayName: "Display name",
      displayNamePlaceholder: "Optional; defaults to the model name",
      filterModels: "Filter models",
      closeProviderEditor: "Close model provider editor",
      closeModelEditor: "Close model editor",
      editProviderAction: "Edit",
      deleteProviderAction: "Delete",
      editModel: "Edit model",
      removeModel: "Remove model",
      removeModelInlineConfirm: "Remove this model?",
      editorBlockedHint: "Save or close the current edit first",
      loadFailed: "Couldn't load model settings",
      retryLoad: "Retry",
      setupComplete: "Setup complete",
      foundModels: (count) => `Found ${count} models`,
      connectedNoModels: "Connected, but no model list was returned",
      actionFailed: "Action failed",
      myModels: "Your Models",
      myModelsSubtitle:
        "Models you can switch between in chat, in order — the first is the default.",
      myModelsEmpty: "No models yet — add one from a provider below.",
      myModelsEmptyNoProviders: "Models you add from a provider will show up here.",
      providersLabel: "Providers",
      enabledFromProvider: "Added:",
      enabledModelsCount: (count) => `${count} model${count === 1 ? "" : "s"}`,
      noEnabledModels: "No models added yet",
      sessionModelScopeTitle: "Scope",
      sessionModelScopeHint:
        "New models apply to new conversations immediately; already-started conversations update after a Galley restart.",
      defaultModel: "Default",
      defaultModelStatus: "Default model",
      dragToReorder: (name) => `Drag to reorder ${name}`,
      moveUpAction: "Move up",
      moveDownAction: "Move down",
      saveService: "Save",
      saveAndEnableModel: "Save and add model",
      providerCreatedToastMessage:
        "Provider connected and 1 model added; you can keep adding models under this provider.",
      checkService: "Check provider",
      keyNeedsResave: "This provider needs its API key saved again.",
      addManually: "Add manually",
      availableModels: "Available models",
      notInProviderList: "Not listed by provider",
      noMatchingModels: "No matching models.",
      visibleOptionsHint: (count) =>
        `Showing the first ${count}; keep typing to narrow the list.`,
      setDefault: "Set as default (move to top)",
      enabled: "Added",
      enable: "Add",
      manualAddModel: "Add model manually",
      autoDefaultHint: "Saved models become the default automatically",
      saveModel: "Save",
      enableModel: "Add model",
      testModel: "Test model",
      advancedConfig: "Advanced",
      advancedConfigUsingRecommended: "Recommended values",
      advancedConfigSetCount: (count) =>
        `${count} custom setting${count === 1 ? "" : "s"}`,
      restoreRecommended: "Restore recommended",
      maxRetries: "Retries",
      readTimeout: "Read timeout",
      maxRetryAfter: "Max retry wait",
      maxRetryAfterInfo:
        "When the provider asks to retry later, wait at most this long before resending; longer waits fail immediately. Some relays ask for more than 60 seconds — raise as needed.",
      secondsSuffix: "sec",
      trimKeepPrefix: "Keep leading messages on trim",
      messagesSuffix: "msgs",
      trimKeepPrefixInfo:
        "When an over-limit context is hard-trimmed, the first N messages (e.g. task briefs, project background) are kept. 0 keeps none (default).",
      streamResponse: "Stream response",
      apiMode: "API mode",
      apiModeChat: "Chat",
      apiModeResponses: "Responses",
      reasoningEffort: "Reasoning effort",
      reasoningEffortInfo:
        "When unset the parameter is not sent and the provider picks the actual effort: OpenAI-family APIs usually default to medium, Claude allocates adaptively by difficulty. On the Claude protocol xhigh and max are the same top tier. Whether third-party compatible endpoints support the parameter depends on their implementation.",
      reasoningDefault: "Provider decides",
      reasoningFollowDefaults: (tier) =>
        tier ? `Following defaults (${tier})` : "Following defaults (unset)",
      reasoningProviderDecides: "Unset (provider decides)",
      followDefaults: "Following defaults",
      overrideCount: (count) => `${count} override${count === 1 ? "" : "s"}`,
      followDefaultsAll: "Follow defaults for all",
      promoteToDefaults: "Use as default for all models",
      promoteToDefaultsInfo:
        "Writes this model’s network settings and reasoning effort into the default advanced settings, so every model without its own value follows them. Other models’ existing overrides are untouched.",
      defaultsSectionTitle: "Default advanced settings",
      defaultsCardTitle: "Reasoning, retries and timeouts",
      editDefaults: "Edit defaults",
      defaultsSectionHint:
        "Models without their own value follow these defaults; each model can override them in its editor. Changes apply to new conversations.",
      reasoningNone: "none",
      reasoningMinimal: "minimal",
      reasoningLow: "low",
      reasoningMedium: "medium",
      reasoningHigh: "high",
      reasoningXHigh: "xhigh",
      reasoningMax: "max",
      thinkingType: "Thinking",
      thinkingAdaptive: "Adaptive",
      thinkingDisabled: "Disabled",
      claudeCodePassthrough: "Claude Code passthrough",
      claudeCodePassthroughInfo:
        "Claude Code passthrough relays need this on; official Anthropic usually does not.",
      keyNeedsResaveShort: "Key missing",
      keyStatusUnknownShort: "Key status unknown",
      codexLoginNeededShort: "Sign-in needed",
      codexLoginStatusUnknownShort: "Sign-in status unknown",
      codexLoginNeeded: "Sign in to ChatGPT again.",
      codexSignedOut: "Signed out",
      connectionUsable: "Connection works",
      modelUsable: "Model works",
      connectionUsableCanSave: "Connection works; you can keep saving",
      deleteProviderDialogTitle: "Delete model provider?",
      deleteProviderDialogBody: (name, modelCount) =>
        modelCount > 0
          ? `This will delete ${name}, remove ${modelCount} added model${modelCount === 1 ? "" : "s"}, and delete the API Key saved locally by Galley.`
          : `This will delete ${name} and delete the API Key saved locally by Galley.`,
      deleteProviderDialogAction: "Delete provider",
      cannotUndo: "This cannot be undone.",
    },
    shortcuts: {
      subtitle: "View only for now — shortcuts can't be changed yet",
      navigation: "Navigation",
      openCommandPalette: "Search / command palette",
      findInConversation: "Find in the open chat",
      findInConversationNote: (palette) =>
        `With no chat open, the same as ${palette}.`,
      newConversation: "New chat",
      toggleSidebar: "Hide / show sidebar",
      toggleSidebarNote: "Not available with an external GA.",
      openSettings: "Open Settings",
      composer: "Input",
      sendMessage: "Send message",
      newline: "New line without sending",
      acceptSuggestion:
        "Fill in the suggested next step (when the input is empty)",
      conversation: "Conversation",
      jumpQuestion: "Jump to previous / next question",
      fontSizeStep: "Larger / smaller conversation text",
      fontSizeReset: "Reset conversation text size",
      nativeEditingMac:
        "Does not apply while the input is focused; native text editing shortcuts are preserved.",
      nativeEditing:
        "Does not apply while the input is focused; native text editing shortcuts are preserved.",
      overlays: "Overlays",
      closeOverlay: "Close the current overlay or leave edit mode",
      moveList: "Move through command palette and list items",
      submitProjectDialog: "Submit a project dialog",
    },
    feedback: {
      title: "Report an Issue",
      subtitle: "File a bug or a feature request on GitHub",
      intro:
        "Opens the GitHub issue form in your browser. “Report a bug” pre-fills the environment info below; you can review and edit everything on the page before submitting.",
      reportBug: "Report a bug",
      requestFeature: "Request a feature",
      attachSectionTitle: "Attached to your bug report",
      envNote: "Versions and statuses only — no paths, usernames, or other sensitive content",
      copyEnv: "Copy",
      copied: "Copied",
      healthLoading: "Running health checks…",
      healthUnavailable: "Health checks unavailable — omitted from this report",
    },
    about: {
      subtitle: "A lightweight local AI assistant",
      version: "Version",
      links: "Links",
      origin:
        "Galley started as a workbench for GenericAgent. The first two letters of our name are a quiet bow to where we came from.",
      gaKernelDetail: (commit: string, date?: string) =>
        date ? `Engine ${commit} · ${date}` : `Engine ${commit}`,
      typesetting: "Typesetting",
      typesettingDetail:
        "Body set in Newsreader with PingFang and Microsoft YaHei; monospace in JetBrains Mono.",
      epigraphSource: "— Philosophical Investigations, §43",
      alsoBy: "More by JC Wang",
      subsageDetail: "Your AI Agent's Subscription Memory · subsage.top",
      filmDetail: "IMAX Film Database · 15perf70mm.com",
      madeBy: "Built by JC Wang · MIT License",
    },
    agent: {
      subtitle: "Let other Agents operate Galley from the command line",
      discoveryFile: "Discovery file",
      discoveryDescription:
        "Galley writes the absolute CLI path here on startup. Galley Supervisor SOP reads it first to locate `galley`.",
      agentSop: "Galley Supervisor SOP",
      sopDescription:
        "Copy it to another Agent you use so it learns to drive Galley sessions.",
      sopCapabilities: [
        "Continue an existing session",
        "Start one focused session",
        "Run a Project-backed group of sessions, then synthesize the results",
      ],
      tryPrompts: "Try Saying",
      promptExamples: [
        "Show me which Galley sessions are running and where each one stands.",
        "Continue the recent client-visit planning session. Add this requirement: also prepare the meeting agenda and follow-up checklist.",
        "Start a Galley session to investigate why this repo's tests are failing. Do not change files yet; report conclusions only.",
        "Plan a two-day weekend trip from Shanghai to Hangzhou. Start with the plan and open questions, then organize transportation, lodging, itinerary options, and a final recommendation.",
      ],
      copyExample: "Copy this prompt",
      sopLoading: "Loading…",
      sopCopy: "Copy SOP",
      sopCopying: "Copying…",
      sopCopied: "Copied",
      sopFailed: (reason) => `Copy failed: ${reason}`,
      sopLoadFailed: (reason: string) => `Couldn't read the SOP: ${reason}`,
      advanced: "Advanced options",
      cliShortcut: "CLI shortcut",
      cliDescription:
        "Optional. Once installed, you and your scripts can run `galley` from the terminal. Galley Supervisor SOP does not depend on it.",
      pathInstallHintMac: "macOS will ask for system permission once.",
      pathUnsupportedWindows:
        "One-click install is not available on Windows. To run `galley` from a terminal, add this folder to PATH:",
      pathUnsupportedGeneric:
        "One-click command installation is not supported on this platform. Galley Supervisor SOP does not depend on it.",
      pathInstalled: "Installed: ",
      pathBusy: "Waiting for authorization…",
      pathRemove: "Remove command",
      pathReplace: "Replace command",
      pathInstall: "Install galley command",
      pathAuth: "Waiting for authorization…",
      pathOccupied: "is already occupied and currently points to:",
      pathInstallFailed: "Couldn't install the galley command",
      pathRemoveFailed: "Couldn't remove the galley command",
      pathAuthLaunchFailed: "Couldn't open the system authorization prompt",
      apiDocs: "API docs",
      apiDescription:
        "Use this when writing scripts, Skills, or another Agent integration, including schemaVersion notes.",
      openApiDocs: "Open Agent API docs",
      readyForAgent: "Ready to send to an Agent",
      openFailed: (reason) => `Open failed: ${reason}`,
      cliBinaryNotFoundPackaged:
        "The galley command is not in this install. Reinstall Galley or report an issue.",
      cliBinaryNotFound: (searched) =>
        `Could not find the galley binary (${searched}). In dev mode, restart pnpm tauri dev, or run cd core && cargo build -p galley-cli.`,
    },
    im: {
      subtitle: "Talk with Galley from your messaging apps",
      wechatTitle: "WeChat",
      feishuTitle: "Feishu",
      setupSteps: [
        "Scan the QR code with WeChat on your phone.",
        "After connecting, send Galley a message directly in WeChat.",
        "Keep Galley running to keep the WeChat entry available.",
      ],
      textCommands: [
        { command: "/new", description: "Start a new chat" },
        { command: "/stop", description: "Stop the current task" },
        { command: "/status", description: "Show status and current model" },
        { command: "/llm", description: "List available models" },
        { command: "/llm n", description: "Switch to model n" },
        { command: "/help", description: "Show all commands" },
      ],
      wechatTextCommandsTitle: "WeChat text commands",
      wechatTextCommandsHint: "Send these text commands directly in WeChat.",
      feishuSetupSections: [
        {
          title: "Feishu Open Platform · Prepare app",
          steps: [
            {
              parts: [
                { text: "Open " },
                { text: "Feishu Open Platform", emphasis: true },
                { text: " and create an " },
                { text: "internal app", emphasis: true },
                { text: "." },
              ],
            },
            {
              parts: [
                { text: "Add the " },
                { text: "bot", emphasis: true },
                { text: " capability." },
              ],
            },
            {
              parts: [
                { text: "Go to " },
                { text: "Permissions → Enable permissions", emphasis: true },
                { text: ", then search for and enable these permissions." },
              ],
            },
            {
              parts: [
                { text: "Copy the " },
                { text: "App ID", code: true },
                { text: " and " },
                { text: "App Secret", code: true },
                { text: "." },
              ],
            },
          ],
        },
        {
          title: "Galley Settings · Enter App ID and App Secret",
          steps: [
            {
              parts: [
                { text: "Paste the " },
                { text: "App ID", code: true },
                { text: " and " },
                { text: "App Secret", code: true },
                { text: " below." },
              ],
            },
            {
              parts: [
                { text: "Click " },
                { text: "Save", emphasis: true },
                { text: ", then start the Galley Feishu service." },
              ],
            },
          ],
        },
        {
          title: "Galley Settings · Start service",
          steps: [
            {
              parts: [
                { text: "Click " },
                { text: "Start Feishu service", emphasis: true },
                { text: "." },
              ],
            },
            {
              parts: [
                { text: "After " },
                { text: "Service running", emphasis: true },
                {
                  text: " appears, return to Feishu Open Platform to configure long connection and events.",
                },
              ],
            },
          ],
        },
        {
          title: "Feishu Open Platform · Configure long connection and events",
          steps: [
            {
              parts: [
                { text: "Open " },
                { text: "Events and Callbacks", emphasis: true },
                { text: "." },
              ],
            },
            {
              parts: [
                { text: "Open " },
                { text: "Callback configuration", emphasis: true },
                { text: ", set the subscription mode to " },
                {
                  text: "Use long connection to receive events",
                  emphasis: true,
                },
                { text: ", then save." },
              ],
            },
            {
              parts: [
                { text: "Open " },
                { text: "Event configuration", emphasis: true },
                { text: " and confirm " },
                { text: "long connection", emphasis: true },
                { text: " is selected." },
              ],
            },
            {
              parts: [
                { text: "Click " },
                { text: "Add event", emphasis: true },
                { text: " and add " },
                { text: "im.message.receive_v1", code: true },
                { text: "." },
              ],
            },
          ],
        },
        {
          title: "Feishu Open Platform · Publish app",
          steps: [
            {
              parts: [
                { text: "Open " },
                { text: "Version Management and Publishing", emphasis: true },
                { text: "." },
              ],
            },
            {
              parts: [
                { text: "Fill in " },
                { text: "version information", emphasis: true },
                { text: ", then click " },
                { text: "Save", emphasis: true },
                { text: "." },
              ],
            },
            {
              parts: [
                { text: "Click " },
                { text: "Confirm publish", emphasis: true },
                { text: " so members in the organization can use the bot." },
              ],
            },
          ],
        },
        {
          title: "Feishu client · Start chatting",
          steps: [
            {
              parts: [
                { text: "Find the bot in the " },
                { text: "Feishu client", emphasis: true },
                { text: " and send a message." },
              ],
            },
            {
              parts: [
                {
                  text: "If there is no reply, check long connection, events, permissions, and publishing.",
                },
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
          description: "Read and send direct and group messages",
        },
        {
          name: "im:message:send_as_bot",
          description: "Send messages as the app",
        },
        {
          name: "contact:user.id:readonly",
          description: "Read user IDs",
        },
        {
          name: "im:message.p2p_msg:readonly",
          description: "Receive direct messages sent to the bot",
        },
      ],
      copyFeishuPermissions: "Copy all",
      feishuPermissionsCopied: "Copied",
      feishuTextCommandsTitle: "Feishu text commands",
      feishuTextCommandsHint: "Send these text commands directly in Feishu.",
      notConnected: "Not connected",
      starting: "Connecting",
      waitingScan: "Waiting for scan",
      reconnecting: "Reconnecting",
      running: "Connected",
      expired: "Connection expired",
      error: "Issue",
      stopped: "Paused",
      notStarted: "Not started",
      notConnectedHint: "After setup, WeChat becomes a chat entry for Galley.",
      startingHint: "Galley is preparing the WeChat entry.",
      waitingScanHint: "Scan the QR code with WeChat on your phone to connect.",
      runningHint:
        "WeChat is connected. Message Galley from WeChat while Galley is running.",
      expiredHint: "The WeChat connection expired. Scan again to reconnect.",
      errorHint: "The WeChat connection has an issue. You can retry.",
      stoppedHint: "Receiving WeChat messages is paused.",
      feishuNotConnectedHint:
        "Save the App ID and App Secret and start the Feishu service first, then return to Feishu Open Platform to configure long connection and events.",
      feishuStartingHint: "Starting the Feishu service.",
      feishuReconnectingHint: "The Feishu connection is retrying.",
      feishuRunningHint:
        "Feishu is connected. Message Galley directly in Feishu.",
      feishuRunningUnboundHint:
        "Service running. Return to Feishu Open Platform to finish sections 4–6, then DM the bot the pairing code in Feishu.",
      feishuErrorHint:
        "Connection problem. Check App ID / App Secret, permissions, long connection, events, and app publishing, then retry.",
      feishuStoppedHint:
        "App Secret saved. Start the Feishu service first, then return to Feishu Open Platform to configure long connection and events.",
      feishuPausedHint: "Receiving Feishu messages is paused.",
      connect: "Connect WeChat",
      save: "Save",
      resumeReceiving: "Resume receiving",
      feishuStartService: "Start Feishu service",
      feishuServiceStarted: "Service running",
      openFeishuConsole: "Open Feishu Open Platform",
      feishuSetupCollapsed: "View Feishu setup steps",
      feishuChangeCredentials: "Change App ID / App Secret or view setup steps",
      changeBotTokenOrSteps: "Change Bot Token or view setup steps",
      feishuAppIdChangeUnbinds:
        "Switching apps unpairs the current owner; you will need to pair again.",
      feishuAppIdLabel: "App ID",
      feishuAppSecretLabel: "App Secret",
      feishuAppIdPlaceholder: "cli_xxxxxxxxxxxxxxxx",
      feishuAppSecretPlaceholder: "Paste App Secret",
      feishuSecretSavedPlaceholder: "Saved — leave blank to keep it",
      feishuConfigLoading: "Loading Feishu config…",
      reconnect: "Reconnect",
      retry: "Retry",
      regenerateQr: "Regenerate QR code",
      pauseReceiving: "Pause receiving",
      disconnect: "Disconnect",
      working: "Working…",
      scanHint: "Open WeChat on your phone and scan this QR code to connect.",
      qrAlt: "WeChat connection QR code",
      noQrYet: "Generating QR code…",
      lastError: "Error details",
      errorTitles: {
        botTokenInvalid: "The Bot Token is invalid or was reset",
        feishuCredentialsInvalid: "The App ID or App Secret is incorrect",
        intentDisabled: "MESSAGE CONTENT INTENT is not turned on",
        network: (platform) =>
          `Can't reach ${platform} — check your network or proxy`,
        qrExpired: "The QR code expired — generate a new one and scan again",
        runtimeMissing:
          "The bundled engine is missing a component — reinstalling Galley fixes it",
        alreadyRunning: "Another Galley is already running this channel",
      },
      disconnectDialogTitle: "Disconnect WeChat?",
      disconnectDialogBody:
        "This stops WeChat and clears the resumed conversation; connecting again needs a new scan. It will not log you out of WeChat on your phone.",
      feishuDisconnectDialogTitle: "Disconnect Feishu?",
      feishuDisconnectDialogBody:
        "This stops Feishu, deletes the saved App ID and App Secret, unpairs the owner, and clears the resumed conversation. Connecting again means entering them and pairing again.",
      restartChannelsDialogTitle: "Restart all channels?",
      restartChannelsDialogBody:
        "This restarts every enabled channel. It may interrupt the current reply, but will not log you out.",
      staleConfigTitle: "Channels are using an outdated model config",
      staleConfigBody:
        "The model config changed. Restart so new replies use the latest config.",
      openModels: "Configure models first",
      modelRequired:
        "Channels use Galley's configured models. Add a usable model in Models before connecting.",
      ownerBindWaitingTitle: "Waiting for owner pairing",
      ownerBoundLabel: "Paired owner",
      ownerBoundAt: "Paired at",
      ownerUnbind: "Unpair",
      ownerSecurityNote: (others) =>
        `Galley is a personal assistant: for security, the bot only responds to its paired owner. Messages from anyone else (${others}) are ignored without a reply.`,
      feishuBindWaitingLead: "DM the bot this pairing code in Feishu:",
      feishuBindWaitingAfterCode:
        "Whoever sends the code becomes the only user the bot responds to.",
      feishuOwnerScope: "including group members who @ it",
      feishuOwnerScopeAdvice:
        "Tip: in the Feishu developer console, set the app's availability scope to just yourself to shrink exposure further.",
      feishuUnbindDialogTitle: "Unpair the Feishu owner?",
      feishuUnbindDialogBody:
        "The bot immediately stops responding to the current owner. If the service is running, it restarts with a fresh pairing code — DM the new code to pair again.",
      telegramTitle: "Telegram",
      telegramSetupSteps: [
        "Open {link} in Telegram, send `/newbot` to create a bot and get its Bot Token.",
        "Paste the Bot Token below and save it.",
        "Start the service, then DM the bot the pairing code to pair.",
      ],
      telegramNotConnectedHint:
        "Get a Bot Token from @BotFather first, save it, then start the service.",
      telegramStartingHint: "Starting the Telegram service.",
      telegramReconnectingHint: "Telegram connection is retrying.",
      telegramRunningHint:
        "Telegram is connected. Message Galley directly in Telegram.",
      telegramErrorHint:
        "Connection problem. Check the Bot Token and your network (Telegram must be reachable), then retry.",
      telegramStoppedHint:
        "Bot Token saved. Click Start to bring the service up.",
      telegramPausedHint: "Receiving Telegram messages is paused.",
      telegramBotTokenLabel: "Bot Token",
      telegramBotTokenPlaceholder: "123456789:ABC…",
      telegramTokenSavedPlaceholder: "Saved — leave blank to keep it",
      telegramStartService: "Start Telegram service",
      telegramConfigLoading: "Loading Telegram config…",
      telegramTextCommandsTitle: "Telegram text commands",
      telegramTextCommandsHint:
        "Send these text commands directly in Telegram. You can also type / to pick from the command menu.",
      telegramLlmCommandDescription: "List and switch models",
      telegramBindWaitingLead: "DM the bot this pairing code in Telegram:",
      telegramBindWaitingAfterCode:
        "Whoever sends the code becomes the only user the bot responds to.",
      telegramOwnerScope: "including members of a group",
      telegramUnbindDialogTitle: "Unpair the Telegram owner?",
      telegramUnbindDialogBody:
        "The bot immediately stops responding to the current owner. If the service is running, it restarts with a fresh pairing code — DM the new code to pair again.",
      telegramDisconnectDialogTitle: "Disconnect Telegram?",
      telegramDisconnectDialogBody:
        "This stops Telegram, deletes the saved Bot Token, unpairs the owner, and clears the resumed conversation. Connecting again means pasting the token and pairing again.",
      discordTitle: "Discord",
      discordSetupSteps: [
        "Create an application in the {link}, open its Bot page and copy the token.",
        "On the same page, turn on the `MESSAGE CONTENT INTENT` switch.",
        "On the OAuth2 page, check the `bot` scope and the Administrator permission, then use the generated invite link to add the bot to your server.",
        "Start the service, DM the bot the pairing code to pair, then @-mention it in a channel to activate.",
      ],
      discordConnectedSteps: [
        "@-mention the bot to activate a channel; every channel/thread is its own conversation context.",
        "Once activated, everything you say in that channel goes to Galley, and replies come back in the same channel.",
        "Keep Galley running to keep the Discord entry available.",
      ],
      discordNotConnectedHint:
        "Create an app in the Developer Portal to get a Bot Token first, save it, then start the service.",
      discordStartingHint: "Starting the Discord service.",
      discordReconnectingHint: "Discord connection is retrying.",
      discordRunningHint:
        "Discord is connected. @-mention the bot in a server channel to activate that channel.",
      discordErrorHint:
        "Connection problem. Check the Bot Token, that MESSAGE CONTENT INTENT is on, and your network (Discord must be reachable), then retry.",
      discordStoppedHint: "Bot Token saved. Click Start to bring the service up.",
      discordPausedHint: "Receiving Discord messages is paused.",
      discordBotTokenLabel: "Bot Token",
      discordBotTokenPlaceholder: "MTA1…",
      discordTokenSavedPlaceholder: "Saved — leave blank to keep it",
      discordStartService: "Start Discord service",
      discordConfigLoading: "Loading Discord config…",
      discordTextCommandsTitle: "Discord channel and text commands",
      discordTextCommandsHint:
        "An @-mention activates a channel; the rest are sent as plain text in an activated channel.",
      discordChannelCommands: [
        { command: "@bot", description: "Activate this channel or thread" },
        {
          command: "退出频道",
          description: "Leave the current channel or thread",
        },
      ],
      discordBindWaitingLead: "DM the bot this pairing code in Discord:",
      discordBindWaitingAfterCode:
        "Pairing only works in a DM; whoever sends the code becomes the only user the bot responds to.",
      discordOwnerScope: "including members of the same server",
      discordChannelVisibilityNote:
        "In a channel, the bot's replies, generated files and completion reports are visible to every member who can see that channel — keep private work in a channel only you can see.",
      discordChannelScopeNote:
        "Once a channel is activated, everything you say there goes to Galley, across restarts too; send 退出频道 to leave (it works in threads as well).",
      discordUnbindDialogTitle: "Unpair the Discord owner?",
      discordUnbindDialogBody:
        "The bot immediately stops responding to the current owner. If the service is running, it restarts with a fresh pairing code — DM the new code to pair again.",
      discordDisconnectDialogTitle: "Disconnect Discord?",
      discordDisconnectDialogBody:
        "This stops Discord, deletes the saved Bot Token, unpairs the owner, and clears the resumed conversation and activated channels. Connecting again means pasting the token and pairing again.",
    },
  },
  onboarding: {
    modelWelcome: "Set up a model and you're ready — about a minute.",
    advanced: "Advanced",
    connectExistingButton: "Connect existing GenericAgent",
    startUsingGalley: "Start using Galley",
    attachTitle: "Connect an existing GenericAgent",
    attachSubtitle:
      "Point Galley to your local GA folder · Galley starts GA from it.",
    gaPathLabel: "GA Folder",
    foundGA: "Found GA installation",
    agentmainVisible: "agentmain.py visible",
    pathMissingAgentmain:
      "The path exists, but agentmain.py was not found. Is this the GA folder?",
    pathNotFound: "Path not found",
    checking: "Checking…",
    downloadGuide: "Open guide: download GA",
    folderGuide: "Open guide: choose the GA folder",
    healthTitle: "Check GA runtime",
    healthSubtitle:
      "All checks must pass first · Galley does not modify your GA.",
    rerunChecks: "Re-run checks",
    enterGalley: "Enter Galley",
    backToSettings: "Back to Settings",
    continueWithCurrentModel: "Continue with current model",
    useGAVenv: "Use GA venv and re-check",
    tutorialDownloadGA: "Open guide: download GA",
    tutorialChooseFolder: "Open guide: choose the right folder",
    tutorialMyKey: "Open guide: configure API key",
    tutorialMemory: "Why this is only a warning",
    tutorialAssets: "Open guide: reinstall GA",
    tutorialPython: "Open guide: create a venv in the GA folder",
    openFullGuide: "Open full guide",
  },
  health: {
    title: "Health Check",
    fixIssues: (count) =>
      `Fix ${count} issue${count === 1 ? "" : "s"} to continue`,
    checkingLast: "Checking the last item…",
    allPassed: "All checks passed",
    passedPill: "all passed",
    failedPill: (count) => `${count} failed`,
    passedRatio: (passed, total) => `${passed} / ${total} passed`,
    gaPathExists: "GA folder exists",
    agentmainVisible: "agentmain.py visible",
    mykeyExists: "mykey.py exists",
    memoryVisible: "memory/ folder visible",
    assetsVisible: "assets/ folder visible",
    pythonInterpreter: "Python interpreter",
    bundledPython: "Galley bundled Python",
    loadablePython: "Find Python that can load GA",
    llmConnection: "Model connection test",
    llmConnectionDetail: "Real test, max 1 output token",
    entryModule: "Engine entry",
    llmConfigFile: "LLM config file",
    memoryStore: "Memory storage",
    resourcesDir: "Engine resources",
    bundledPythonDetail: (version) =>
      `CPython ${version} · all dependencies included`,
    runtimeReadyDetail: (count) =>
      `${count} model config${count === 1 ? "" : "s"} loaded`,
    llmConnectionPassed: "Test message returned",
    llmConnectionSkipped: "Runtime check did not pass; no test message sent",
    noLoadablePython:
      "No Python found that can load GA. Install GA dependencies into a .venv in the GA folder first.",
  },
  conversation: {
    system: "System",
    sideQuestion: "Side question",
    narration: "Galley",
    stepLimitTail: "Step limit reached · reply “Continue” to keep going",
    result: "Result",
    diffLinesAdded: (n: number) => `+${n} lines`,
    diffLinesRemoved: (n: number) => `−${n} lines`,
    diffNewFile: "new file",
    diffNoChange: "no change",
    running: "Running",
    completed: "Done",
    failed: "Failed",
    denied: "Denied",
    browserTabCount: (count) => `${count} tab${count === 1 ? "" : "s"}`,
    turnProtocolFailureLead:
      "Turn protocol error: this turn's tool call came back as plain text and never reached the engine.",
    turnProtocolFailureRaw: "Raw output",
    step: (index) => `Step ${index}`,
    stepDirectAnswer: "Answered the question directly",
    stepCalledTools: (names) =>
      names.length === 1 ? `Called ${names[0]}` : `Called ${names.length} tools`,
    foldSteps: (n) => (n === 1 ? "1 step" : `${n} steps`),
    foldStepsLive: (n) => (n === 1 ? "1 step done" : `${n} steps done`),
    foldDurationSeconds: (sec) => `${sec}s`,
    foldDurationMinutes: (minutes, sec) => `${minutes}m ${sec}s`,
    foldAskUser: (n) => (n === 1 ? "1 question" : `${n} questions`),
    foldDenied: (n) => (n === 1 ? "1 denial" : `${n} denials`),
    foldExpand: "Show steps",
    foldCollapse: "Hide steps",
    stoppedPartway: "Stopped partway",
    thinking: "Thinking…",
    answering: "Answering…",
    runWorking: "Working",
    sendReceived: "Received",
    sendGettingReady: "Getting ready",
    sendWorking: "Working on it",
    seconds: (sec) => `${sec}s`,
    minutesSeconds: (minutes, sec) => `${minutes}m ${sec}s`,
    // User message send time (2026-09-28). `time` is the formatted clock
    // time ("9:10 AM"); older dates come whole from lib/message-time.ts.
    messageTimeToday: (time) => `Today ${time}`,
    messageTimeYesterday: (time) => `Yesterday ${time}`,
    copy: "Copy",
    copySelection: "Copy selection",
    quoteSelection: "Quote",
    copied: "Copied",
    // Delete in a main chat bubble's message menu (main chat tickets 32,
    // 38). No confirm: the bubble goes at once, the toast offers Undo for
    // five seconds, and only then is it deleted; a refusal puts it back.
    deleteMessage: {
      menuItem: "Delete",
      blockedRunning: "Wait until it finishes replying",
      blockedAsking: "Answer its question first",
      blockedSubtasks:
        "This reply started subtasks, so it can't be deleted for now",
      deleted: "Message deleted",
      deletedCount: (n: number) => `${n} messages deleted`,
      undo: "Undo",
      failedTitle: "Couldn't delete this message",
      failedTitleCount: (n: number) => `Couldn't delete ${n} messages`,
      failedBusy:
        "Galley is replying or waiting for your answer, so this can't be deleted right now.",
      failedSubtasks:
        "This reply started subtasks, so it can't be deleted for now.",
      failed: "It's back where it was.",
    },
    // Telemetry tooltips. The meter is prefixed "~" because its number is
    // converted from GA's char budget by a ×3 heuristic, while input /
    // output come straight from the provider — same unit, different
    // precision, and the marker is what keeps them apart.
    telemetryInputTip: (total: string) => `Input ${total} tokens`,
    telemetryInputCachedTip: (total: string, cached: string) =>
      `Input ${total} tokens · ${cached} from cache`,
    telemetryOutputTip: (total: string) => `Output ${total} tokens`,
    telemetryContextTip: (used: string, limit: string, percent: string) =>
      `Context ~${used} / ${limit} tokens (${percent})`,
    // Answers the question the meter actually provokes — not "what is
    // this number" but "why is it 60x smaller than ↑". Naming the missing
    // part closes that on the spot. Rendered at the lowest ink step: it is
    // read-once information sitting in a tooltip that reopens constantly.
    telemetryContextNote: "Excludes system prompt and tools",
    wrapCode: "Wrap",
    scrollCode: "Scroll",
    moreLines: (count: number) => `${count} more lines`,
    collapseCode: "Collapse",
    image: "Image",
    imageLink: "Image link",
    previewImage: "Preview image",
    previousImage: "Previous image",
    nextImage: "Next image",
    saveImage: "Save image…",
    openImageInBrowser: "Open in browser",
    openOriginalImageFile: "Open original file",
    save: "Save",
    saved: "Saved",
    collapse: "Collapse",
    expandFull: "Expand",
    expandLines: (count) => `Expand (${count} lines)`,
    galleyCreated: "Created by Galley",
    galleyCreatedAria: "Message created by Galley",
    cliCreated: "Galley CLI",
    cliCreatedAria: "Message created through Galley CLI",
    scheduledCreated: "Created by scheduled task",
    questionIndex: "Question index",
    questionEmpty: "(empty message)",
    railStatusRunning: "in progress",
    railStatusWaiting: "waiting for you",
    jumpToQuestion: (index) => `Jump to question ${index}`,
    jumpToQuestionCluster: (first, last, count) =>
      `Questions ${first} to ${last}, ${count} total. Click to jump to question ${first}`,
    questionCluster: (first, last, count) =>
      `Questions ${first} to ${last}, ${count} total`,
    scrollLatest: "Scroll to latest",
    waitingForYou: "Waiting for your reply",
    askedYou: "Asked you",
    fillCandidate: "Fill into the composer",
    chosenOption: "Your pick",
  },
  tools: {
    web_scan: "Read webpage",
    web_execute_js: "Run webpage script",
    file_read: "Read file",
    file_write: "Write file",
    file_patch: "Modify file",
    code_run: "Run code",
    update_working_checkpoint: "Save key context",
    start_long_term_update: "Write long-term memory",
    tell_user: "Message you",
  },
  errors: {
    runtimeTitle: "Tool execution failed",
    bridgeTitle: "Galley error",
    businessTitle: "Action could not be completed",
    sendFailed: "Send failed",
    stopFailed: "Stop didn't reach the agent — please try again",
    managedModelsLoadFailed:
      "Loading model config failed; keeping the current screen. Open Settings → Models to retry.",
    bridgeCrashed: "Bridge process crashed",
    bridgeExited: (kind, code) => {
      const engine = kind === "managed" ? "The engine" : "GA";
      return code === null
        ? `${engine} quit unexpectedly (no exit code).`
        : `${engine} quit unexpectedly (exit code ${code}).`;
    },
    bridgeFailed: "Bridge failed to start",
    externalMyKeyImportFailed: (moduleName) =>
      moduleName
        ? `External GA's mykey.py depends on ${moduleName}, but the current Python does not have it. Run Health Check in Settings > Runtime, or switch to your GA venv.`
        : "External GA's mykey.py failed to import. Run Health Check in Settings > Runtime, or switch to your GA venv.",
    llmConfig: {
      title: "Model configuration may be wrong",
      brief:
        "The first send failed. This is usually an API key or configuration issue.",
    },
    network: {
      title: "Network connection failed",
      brief:
        "The request could not reach the model provider. It may be a timeout or DNS issue.",
    },
    quota: {
      title: "API quota exhausted",
      brief: "Switch to another model to continue.",
    },
    copyDetails: "Copy details",
    copiedDetails: "Copied",
    managedModelUnavailable:
      "The bundled engine has no usable model. Add a model in Models or re-enter the API Key.",
    managedRuntimeInvalid:
      "Galley's bundled runtime is incomplete. Reinstall or update Galley.",
    gaPathInvalid:
      "The connected GenericAgent folder is unavailable. Choose the GA folder again in Settings > Runtime.",
  },
  toasts: {
    conversationUpdated: "Conversation updated",
    movedTo: (projectName) => `Moved to ${projectName}`,
    addedTo: (projectName) => `Added to ${projectName}`,
    viewProject: "View project",
    removedFromProject: (projectName) => `Removed from ${projectName}`,
    removedFromAnyProject: "Removed from project",
    switchedRuntime: (kind) =>
      kind === "managed"
        ? "Switched to the bundled engine"
        : "Switched to external GA",
    runtimeSwitchKept:
      "Existing conversations are kept; switch back anytime to view them.",
    savedPath: "Path settings saved",
    restartForExisting:
      "Restart Galley to apply this to existing conversations",
    savedPythonSetting: "Python setting saved",
    savedForExternal: "Takes effect after switching to external GA",
    modelConfigSaved: "Model config saved",
    modelConfigSavedMessage:
      "New conversations apply it immediately; running ones update after a Galley restart.",
    modelConfigSavedExternalMessage:
      "Saved. Takes effect after switching back to the bundled engine.",
    modelConfigSavedChannelsMessage:
      "Enabled channels use the new model config after restart.",
    modelConfigSavedChannelsSuffix:
      "Enabled channels use the new model config after restart.",
    restartChannels: "Restart all channels",
    channelsRestarted: "Channels restarted",
    channelsRestartedMessage: "Enabled channels restarted.",
    channelsRestartFailed: "Could not restart channels",
    channelsRestartNone: "No enabled channels.",
    channelsRestartPartial: "Some channels failed to restart",
    channelsRestartPartialMessage: (restarted, failures) =>
      `Restarted ${restarted} ${restarted === 1 ? "channel" : "channels"}; ${failures}`,
    channelsRestartFailureItem: (platform, reason) => `${platform}: ${reason}`,
    channelsRestartFailureSeparator: "; ",
    browserControlReady: "Browser Control connected",
    browserControlReadyMessage:
      "Start a chat where Galley checks the weather in your browser.",
    tryBrowserControl: "Try it",
    modelSelectionChanged: "Switched to the default model",
    modelSelectionChangedMessage:
      "The model this conversation used is no longer available; Galley will switch to the default.",
    appUpdated: "Galley updated",
    appUpdatedMessage: "Galley is now on the latest version.",
    imageSaved: "Image saved",
    imageSavedMessage: "Saved locally.",
    imageSaveFailed: "Save failed",
    imageSaveFailedMessage: "Galley could not save this image.",
    imageOpenFailed: "Open failed",
    imageOpenFailedMessage: "Galley could not open this image.",
    imageBlocked: "Images are not available here",
    imageBlockedSideOrReply:
      "/btw and replies to Agent questions do not support images yet. Send a normal message first.",
    imageBlockedQueue:
      "Queued messages are text-only while a run is in progress. Send images after this run finishes; text can queue now.",
    imageBlockedExternal:
      "The current model backend cannot receive images. Remove the image before sending, or switch to a model that supports images.",
    imageTooLarge: "Image is too large. The limit is 10 MB per image.",
    imageTooMany: "You can attach up to 4 images. Remove one to add another.",
    imageUnsupported:
      "Unsupported image format. Please paste or pick a PNG, JPEG, or WebP image.",
    textDropBlocked: "Text can't be dropped here",
    textDropBlockedMessage:
      "Dragged text or links can't be received. Use copy & paste instead.",
    archived: "Archived",
    archivedCount: (count) => `Archived ${count} conversations`,
    deleteFailed: "Delete failed",
    deleteFailedMessage:
      "Galley could not delete the conversation from the local database. Try again in a moment.",
  },
  projects: {
    fallbackProject: "Project",
    newProject: "New project",
    editProject: "Edit project",
    name: "Name",
    projectName: "Project name",
    workspaceFolder: "Project folder",
    chooseFolder: "Choose folder",
    clearFolder: "Clear",
    workspacePlaceholder: "None selected",
    chooseWorkspaceFolderTitle: "Choose project folder",
    folderHintNone:
      "Pick a folder and the project's chats share one project memory; the AI also keeps drafts and outputs there. Without one, the project only groups chats in the sidebar.",
    folderHintChosen:
      "The project's chats share project_memory.md in this folder as their project memory (created if missing); the AI also keeps drafts and outputs here.",
    folderHintExternal:
      "With an external GA, project memory is off; the folder only identifies the repository for reviewing changes.",
    filterArchive: "Filter by title or summary…",
    archivedTitle: "Archived",
    earlierTitle: "Earlier",
    deleteAllArchived: "Permanently delete all archived conversations",
    create: "Create",
    select: "Select",
    selected: (count) => `${count} selected`,
    selectAll: "Select all",
    clearSelection: "Clear selection",
    noMatches: "No matches",
    hits: (shown, total) => `${shown} / ${total} matches`,
    earlierCount: (count) =>
      `${count} conversation${count === 1 ? "" : "s"} older than 30 days`,
    noEarlier: "No earlier conversations",
    noEarlierEmpty: "No conversations older than 30 days.",
    noMatchingConversations: "No matching conversations.",
    archivedCountLabel: (count) =>
      `${count} conversation${count === 1 ? "" : "s"}`,
    noArchived: "No conversations",
    noArchivedConversations: "No archived conversations.",
    turns: (count) => `${count} step${count === 1 ? "" : "s"}`,
    deleteProject: "Delete project",
    deleteProjectHint:
      "Conversations inside are kept; you can archive them when you confirm",
    deleteProjectTitle: (name) => `Delete project "${name}"?`,
    deleteProjectCannotUndo: "Deleting the project can't be undone.",
    deleteProjectArchiveSessions: (count) =>
      count === 1
        ? "Also archive its 1 conversation"
        : `Also archive its ${count} conversations`,
    deleteProjectArchiveBody: (runningCount) =>
      runningCount === 0
        ? "Archived conversations can be restored from Archived, but won't return to this project."
        : runningCount === 1
          ? "Archived conversations can be restored from Archived, but won't return to this project. 1 is still running: archiving won't stop it, but you won't see its progress."
          : `Archived conversations can be restored from Archived, but won't return to this project. ${runningCount} are still running: archiving won't stop them, but you won't see their progress.`,
    deleteProjectKeepBody:
      "Conversations return to the sidebar, sorted into Today, This week and the other groups by last activity.",
    cannotUndo: "This cannot be undone.",
    deleteProjectAction: "Delete project",
    permanentlyDeleteConversation: "Permanently delete this conversation?",
    permanentlyDeleteConversationBody: (title) =>
      `"${title}" and all of its conversation history will be permanently deleted.`,
    permanentlyDeleteSelectedTitle: (count) =>
      `Permanently delete ${count} selected conversation${count === 1 ? "" : "s"}?`,
    permanentlyDeleteSelectedBody:
      "These conversations, including all messages and tool call records, will be permanently deleted.",
    permanentlyDeleteCount: (count) => `Permanently delete ${count}`,
    emptyArchive: (count) => `Empty archive (${count})`,
    emptyAllTitle: "Permanently delete all archived conversations?",
    emptyAllBody: (count) =>
      `${count} archived conversation${count === 1 ? "" : "s"}, including all messages and tool call records, will be permanently deleted.`,
    emptyAllAction: (count) =>
      `Permanently delete ${count} conversation${count === 1 ? "" : "s"}`,
    acknowledgeCannotUndo: "I understand this cannot be undone",
    restoreSelectedAction: (count) =>
      `Restore ${count} selected conversation${count === 1 ? "" : "s"}`,
    deleteSelectedAction: (count) =>
      `Permanently delete ${count} selected conversation${count === 1 ? "" : "s"}`,
    archiveSelected: "Archive",
    pinned: "pinned",
  },
  scheduled: {
    title: "Scheduled tasks",
    count: (count: number) => `${count} total`,
    empty: "No scheduled tasks yet.",
    emptyHint:
      "A scheduled task opens a new session at the set time and runs its prompt.",
    exampleDigestTitle: "Morning briefing",
    exampleDigestPrompt:
      "Collect the latest updates and news on “a topic you follow” and turn them into a concise morning briefing.",
    exampleDownloadsTitle: "Tidy the Downloads folder",
    exampleDownloadsPrompt:
      "Organize my Downloads folder: file items into subfolders by type, list large files and installers untouched for 30+ days, and suggest what can be deleted.",
    exampleArchiveTitle: "Monthly archive",
    exampleArchivePrompt:
      "Move last month's new screenshots and documents into a month-named folder like “2026-06”, and produce an archive list.",
    runsOnlyWhileRunning:
      "Fires only while Galley is running; a missed time is caught up once within the same day.",
    autostartHint:
      "Galley doesn't launch at login — after a restart, scheduled tasks won't fire.",
    autostartEnable: "Turn on launch at login",
    newTask: "New scheduled task",
    editTask: "Edit scheduled task",
    promptLabel: "Prompt",
    promptPlaceholder: "First message sent to the new session…",
    projectLabel: "Project",
    noProject: "No project",
    modelLabel: "Model",
    defaultModel: "Default model",
    repeatLabel: "Repeat",
    repeatDaily: "Daily",
    repeatWeekly: "Weekly",
    repeatMonthly: "Monthly",
    timeLabel: "Time",
    weekdayLabel: (isoDay: number) =>
      ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][isoDay - 1] ?? "?",
    weekdaysRequired: "Pick at least one weekday",
    monthdaysRequired: "Pick at least one day",
    monthlyClampHint: "Months without that day fire on their last day",
    repeatSummaryDaily: (time: string) => `Daily ${time}`,
    repeatSummaryWeekly: (days: string, time: string) => `${days} ${time}`,
    repeatSummaryMonthly: (days: string, time: string) =>
      `Monthly ${days} · ${time}`,
    repeatSummaryOnce: (time: string) => `Once ${time}`,
    nextFire: (time: string) => `Next ${time}`,
    previewFirst: (time: string) => `First fire: ${time}`,
    previewNext: (time: string) => `Next fire: ${time}`,
    previewImmediate: (time: string) =>
      `Fires once right after saving · next fire ${time}`,
    reminderNotifyTitle: "Reminder",
    fireFailedNotifyTitle: "Scheduled task failed to fire",
    fireFailedNotifyBody: (prompt: string) =>
      `“${prompt}” could not start a session — open Galley to check.`,
    lastRunNone: "Not run yet",
    lastRunFailed: "Last fire failed",
    lastRun: (time: string) => `Last ${time}`,
    openLastRun: "Open the last run's session",
    enableAria: (prompt: string) => `Enable scheduled task: ${prompt}`,
    runNow: "Run once now",
    edit: "Edit",
    delete: "Delete",
    deleteTitle: "Delete this scheduled task?",
    deleteBody: "Sessions it created stay in the timeline.",
    create: "Create",
  },
  todo: {
    title: "To-do",
    groupAssistant: "Galley's on it",
    groupRoutine: "Routine",
    groupDone: "Done",
    doneOmitted: (count: number) =>
      count === 1 ? "1 more not listed" : `${count} more not listed`,
    empty: "Say what you need to do, and it's noted here.",
    emptyExample:
      "For example: “I need to hand in the quarterly report by 3 PM Wednesday.”",
    emptyTalk: "Tell Galley",
    autostartHint:
      "After your computer restarts, reminders wait until you open Galley.",
    autostartHintClose: "Don't show again",
    talkAbout: "Talk about this",
    cancelReminder: "Cancel reminder",
    deleteTodo: {
      menuItem: "Delete",
      deleted: (title: string) => `Deleted "${title}"`,
      deletedCount: (n: number) => `Deleted ${n} to-dos`,
      undo: "Undo",
    },
    skipTodo: {
      menuItem: "Skip this one",
      skipped: (title: string) => `Skipped “${title}”`,
      skippedCount: (n: number) => `Skipped ${n} to-dos`,
      undo: "Undo",
    },
    stopRepeat: "Stop repeating",
    notedOn: (day: string) => `Noted ${day}`,
    notedToday: "today",
    notedYesterday: "yesterday",
    viewInChat: "View in chat",
    dateHint: "Change date",
    addDate: "Add date",
    date: {
      today: "Today",
      tomorrow: "Tomorrow",
      nextMonday: "Next Monday",
      noDate: "No date",
      time: "Time",
      remind: "Reminder",
      repeat: "Repeat",
      noTime: "None",
      noRemind: "No reminder",
      remindDays: (daysBefore: number) =>
        daysBefore === 0
          ? "Same day"
          : daysBefore === 7
            ? "1 week before"
            : daysBefore > 0
              ? daysBefore === 1
                ? "1 day before"
                : `${daysBefore} days before`
              : daysBefore === -1
                ? "1 day after"
                : `${-daysBefore} days after`,
      remindTime: "Reminder time",
      remindPassed: "That time has already passed, so no reminder was set",
      repeatNone: "Never",
      repeatDaily: "Daily",
      repeatWeekly: "Weekly",
      repeatMonthly: "Monthly",
      repeatYearly: "Yearly",
      repeatTalk: "Tell Galley to change the rule",
      monthTitle: (year: number, month: number) =>
        `${EN_MONTHS[month - 1] ?? ""} ${year}`,
      weekdayHead: (isoDay: number) => "MTWTFSS"[isoDay - 1] ?? "",
      dayName: (year: number, month: number, day: number) =>
        `${EN_MONTHS[month - 1] ?? ""} ${day}, ${year}`,
      previousMonth: "Previous month",
      nextMonth: "Next month",
      rule: {
        daily: (every: number) =>
          every === 1 ? "Daily" : `Every ${every} days`,
        weekly: (every: number, days: string) =>
          every === 1 ? `Weekly on ${days}` : `Every ${every} weeks on ${days}`,
        monthly: (every: number, days: string) =>
          every === 1
            ? `Monthly on the ${days}`
            : `Every ${every} months on the ${days}`,
        yearly: (every: number) =>
          every === 1 ? "Yearly" : `Every ${every} years`,
        weekday: (isoDay: number) =>
          ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][isoDay - 1] ?? "?",
        monthday: (day: number) => {
          const tens = day % 100;
          const suffix =
            tens >= 11 && tens <= 13
              ? "th"
              : day % 10 === 1
                ? "st"
                : day % 10 === 2
                  ? "nd"
                  : day % 10 === 3
                    ? "rd"
                    : "th";
          return `${day}${suffix}`;
        },
        joinDays: ", ",
        // The time line's short words (main chat ticket 159): mid-line,
        // after the day they would repeat.
        short: {
          daily: "daily",
          weekly: "weekly",
          monthly: "monthly",
          yearly: "yearly",
        },
      },
    },
    addNotes: "Add notes",
    editTitle: "Title",
    editNotes: "Notes",
    itemCount: (done: number, total: number) => `${done} of ${total} done`,
    addItem: "Add an item",
    newItem: "New item",
    editItem: "Item",
    deleteItem: "Delete this item",
    dragItem: (text: string) => `Drag to reorder "${text}"`,
    deleteItems: {
      deleted: (text: string) => `Deleted "${text}"`,
      deletedCount: (n: number) =>
        n === 1 ? "Deleted 1 item" : `Deleted ${n} items`,
      undo: "Undo",
    },
    overdueDays: (days: number) =>
      days === 1 ? "1 day overdue" : `${days} days overdue`,
    overdueAt: (when: string) => `Overdue · ${when}`,
    reminderAt: (when: string) => `Reminder ${when}`,
    reminderPaused: (when: string) => `Reminder ${when} · Paused`,
    reminderBefore: (daysBefore: number, clock: string) =>
      daysBefore === 0
        ? clock
        : daysBefore === 1
          ? `day before ${clock}`
          : daysBefore === 7
            ? `1 week before ${clock}`
            : `${daysBefore} days before ${clock}`,
    // The rule's words start a sentence ("Weekly on Mon"): lowered here,
    // as Core's In Hand line says it ("repeats weekly on Mon").
    repeats: (rule: string) =>
      `Repeats ${rule.charAt(0).toLowerCase()}${rule.slice(1)}`,
    nextAt: (when: string) => `Next ${when}`,
    dayToday: "Today",
    dayTomorrow: "Tomorrow",
    dayYesterday: "Yesterday",
    stateScheduled: "Set",
    stateScheduledSession: "Scheduled",
    statePaused: "Paused",
    stateFired: "Reminded",
    stateFiredSession: "Ran",
    stateCancelled: "Cancelled",
    stateDeleted: "Deleted",
    stateSkipped: "Skipped",
    stateRunning: "Working",
    stateAsking: "Waiting for you",
    stateFailed: "Error",
    stateStepLimit: "Hit the step limit",
    stateStopped: "Didn't finish",
    stateDone: "Done",
    cancel: "Cancel",
    actionFailed: "That didn't work. Try again.",
    actionGone: "It's no longer there.",
    timeToday: (time: string) => `Today ${time}`,
    timeTomorrow: (time: string) => `Tomorrow ${time}`,
    timeYesterday: (time: string) => `Yesterday ${time}`,
    reminder: "Reminder",
  },
  memo: {
    tab: "Memos",
    tabsLabel: "To-do and memos",
    empty: "Galley keeps what's worth remembering here.",
    emptyExample: "For example: “I don't eat cilantro.”",
    until: (day: string) => `Until ${day}`,
    cardNoted: "Noted",
    cardChanged: "Changed to",
    cardDropped: "No longer noted",
    stateExpired: "Expired",
    deleteMemo: {
      deleted: (text: string) => `Deleted "${text}"`,
      deletedCount: (n: number) => `Deleted ${n} memos`,
      undo: "Undo",
    },
  },
  updates: {
    check: "Check for updates",
    restart: "Restart to update",
    download: "Download update",
    retry: "Retry",
    manualDownload: "Manual download",
    setProxyPrefix: "Set a proxy prefix",
    checking: "Checking",
    devNoChannel: "Dev build is not connected to an update channel",
    upToDate: "Up to date",
    preparing: "Downloading update",
    installing: "Installing update",
    readyAfterTasks: "Restart after the current task finishes.",
    foundVersion: (version: string) => `New version v${version} available`,
    downloadingVersion: (version: string) => `New version v${version}`,
    readyVersion: (version: string) =>
      `v${version} downloaded — restart Galley to apply it`,
    readyVersionAfterTasks: (version: string) =>
      `v${version} downloaded — restart after the current task finishes`,
    preparedUpdateMissing:
      "The downloaded update is no longer available. Check for updates again.",
    noUpdateAvailable: "No installable update is available.",
    invalidEndpoint:
      "The update channel is misconfigured. Check GALLEY_UPDATER_ENDPOINT.",
    channelUnavailable:
      "The update channel is temporarily unavailable. Try again later.",
    invalidManifest:
      "The update channel data is invalid. Update check stopped.",
    platformUnavailable:
      "No update package is currently available for this platform.",
    networkUnavailable:
      "Galley cannot reach the update channel right now. Try again later.",
    downloadFailed: "Galley could not download the update. Try again later.",
    signatureInvalid:
      "Galley could not verify the update package, so installation stopped.",
    installFailed: "Galley could not install the update. Check again first.",
    checkFailed: "Update check failed.",
  },
};
