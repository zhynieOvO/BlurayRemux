import type { ResolveWarning } from './api/types';
import type { ThemeStyle } from './theme';

export type Locale = 'zh' | 'en';

export const localeStorageKey = 'mkv-maker-locale';

type MessageSet = {
  workbench: {
    workspace: string;
    workflow: string;
    skipToMain: string;
    directCopy: string;
    engineSub: string;
    stepLabel: (step: number) => string;
    descriptions: Record<'scan' | 'bdinfo' | 'editor' | 'review', string>;
    inputHint: string;
  };
  layout: {
    appTitle: string;
    shellNavAria: string;
    contextAria: string;
    contextLabels: {
      source: string;
      playlist: string;
      output: string;
    };
    localeToggle: string;
    themeLight: string;
    themeDark: string;
    themeToLight: string;
    themeToDark: string;
    themeStyleButton: string;
    themeStyleHeading: string;
    themeStyles: Record<ThemeStyle, { name: string; description: string }>;
    backToScan: string;
    viewActiveJob: string;
    buildTimeTitle: string;
    buildTimeFallback: string;
    readyState: string;
    pendingValue: string;
    steps: Record<'scan' | 'bdinfo' | 'editor' | 'review', string>;
  };
  status: {
    running: string;
    succeeded: string;
    failed: string;
  };
  scan: {
    title: string;
    scanButton: string;
    scanningButton: string;
    nextButton: string;
    empty: string;
    searchPlaceholder: string;
    clearSearch: string;
    statusFilterAriaLabel: string;
    filterAll: string;
    filterUnremuxed: string;
    filterRemuxed: string;
    resetFilters: string;
    sortAriaLabel: string;
    sortByModified: string;
    sortByName: string;
    sortBySize: string;
    sortDirectionToggle: string;
    sortOrderLabels: {
      modified: { desc: string; asc: string };
      name: { asc: string; desc: string };
      size: { desc: string; asc: string };
    };
    noSearchMatches: string;
    typeBDMV: string;
    typeISO: string;
    remuxedBadge: string;
    deleteSource: string;
    deletingSource: string;
    deleteConfirm: (name: string) => string;
    selectSource: (name: string) => string;
  };
  bdinfo: {
    title: string;
    selectedSourceLabel: string;
    placeholder: string;
    pasteButton: string;
    pastedFeedback: string;
    clipboardEmpty: string;
    clipboardInsecureHttp: string;
    clipboardPermissionDenied: string;
    clearButton: string;
    sampleTitle: string;
    playlistDetected: string;
    linesCount: (count: number) => string;
    backButton: string;
    submitButton: string;
    submittingButton: string;
    resolvingHint: string;
  };
  editor: {
    title: string;
    metadataHeading: string;
    titleLabel: string;
    titlePlaceholder: string;
    videoTrackNameLabel: string;
    videoSourceAttributes: string;
    releaseGroupLabel: string;
    releaseGroupPlaceholder: string;
    liveFilenamePreview: string;
    outputFilename: string;
    resetFilenameButton: string;
    filenameErrors: {
      empty: string;
      missing_extension: string;
      invalid_chars: string;
    };
    warningsHeading: string;
    audioHeading: string;
    subtitlesHeading: string;
    recommendButton: string;
    recommendAudio: string;
    recommendSubtitles: string;
    selectAll: string;
    deselectAll: string;
    noSubtitles: string;
    backButton: string;
    nextButton: string;
    columns: {
      drag: string;
      id: string;
      track: string;
      language: string;
      audioFormat: string;
      include: string;
      default: string;
    };
    dragTrack: (name: string) => string;
    moveUp: (name: string) => string;
    moveDown: (name: string) => string;
    trackName: (name: string) => string;
    language: (name: string) => string;
    include: (name: string) => string;
    default: (name: string) => string;
  };
  review: {
    title: string;
    finalTrackList: string;
    video: string;
    audio: string;
    subtitle: string;
    defaultFlag: string;
    backButton: string;
    startRemuxButton: string;
    startingRemuxButton: string;
    stopRemuxButton: string;
    stoppingRemuxButton: string;
    startNextRemuxButton: string;
    overwriteConflictTitle: string;
    overwriteConflictHint: (path: string) => string;
    confirmOverwriteButton: string;
    cancelOverwriteButton: string;
    monitorOnlyHint: string;
    currentRemux: string;
    path: string;
    progress: string;
    commandPreview: string;
    logOutput: string;
    waitingForLogOutput: string;
    remuxCompletedNotificationTitle: string;
    remuxCompletedNotificationBody: (outputName: string) => string;
  };
  app: {
    scanFailed: string;
    bdinfoParseFailed: string;
    playlistInspectTimeout: string;
    currentJobRunning: string;
    resolveInProgress: string;
    submitFailed: string;
    stopFailed: string;
  };
};

export const messages: Record<Locale, MessageSet> = {
  zh: {
    workbench: {
      workspace: '蓝光封装工作台',
      workflow: '工作流程',
      skipToMain: '跳到主要内容',
      directCopy: '原轨直拷',
      engineSub: 'BDMV / ISO 无损直封 MKV',
      stepLabel: (step) => '第 ' + step + ' 步 / 共 4 步',
      descriptions: {
        scan: '选择蓝光 BDMV 目录或 ISO 镜像，双击可直接进入下一步。',
        bdinfo: '粘贴包含 PLAYLIST REPORT 的完整 BDInfo 文本。',
        editor: '确认输出命名，勾选并排序音轨与字幕。',
        review: '核对输出轨道，启动封装并查看实时进度与日志。',
      },
      inputHint: '把 BDMV 光盘目录或 ISO 文件放入片源挂载目录后刷新扫描。',
    },
    layout: {
      appTitle: 'BlurayRemux',
      shellNavAria: '工作流步骤',
      contextAria: '当前会话',
      contextLabels: {
        source: '片源',
        playlist: '播放列表',
        output: '输出',
      },
      localeToggle: '中文 / EN',
      themeLight: '浅色',
      themeDark: '深色',
      themeToLight: '切换到浅色主题',
      themeToDark: '切换到深色主题',
      themeStyleButton: '切换界面风格',
      themeStyleHeading: '界面风格',
      themeStyles: {
        macos: {
          name: 'macOS',
          description: '经典苹果工作台与通透磨砂侧栏',
        },
        cinema: {
          name: '影院暗金',
          description: '后期调色间暖炭黑与琥珀金点缀',
        },
        linear: {
          name: 'Linear 极简',
          description: '极细边框、纯净黑白灰与靛蓝微光',
        },
        console: {
          name: '工业控制台',
          description: '硬朗方角硬件面板与高识别信号橙',
        },
        paper: {
          name: '暖纸护眼',
          description: '柔和暖米纸感底色与森系墨绿',
        },
      },
      backToScan: '返回扫描',
      viewActiveJob: '查看进行中任务',
      buildTimeTitle: '构建时间',
      buildTimeFallback: '未注入',
      readyState: '就绪',
      pendingValue: '等待上一步',
      steps: {
        scan: '扫描',
        bdinfo: 'BDInfo',
        editor: '轨道',
        review: '执行',
      },
    },
    status: {
      running: '进行中',
      succeeded: '已完成',
      failed: '失败',
    },
    scan: {
      title: '扫描片源',
      scanButton: '扫描片源',
      scanningButton: '扫描中...',
      nextButton: '下一步',
      empty: '暂无片源，支持 BDMV 目录和 ISO 文件。',
      searchPlaceholder: '按名称或路径筛选...',
      clearSearch: '清除筛选',
      statusFilterAriaLabel: '按压制状态筛选',
      filterAll: '全部',
      filterUnremuxed: '未压制',
      filterRemuxed: '已压制',
      resetFilters: '显示全部',
      sortAriaLabel: '排序方式',
      sortByModified: '修改时间',
      sortByName: '名称',
      sortBySize: '大小',
      sortDirectionToggle: '切换升序或降序',
      sortOrderLabels: {
        modified: { desc: '最新在前', asc: '最早在前' },
        name: { asc: 'A → Z', desc: 'Z → A' },
        size: { desc: '从大到小', asc: '从小到大' },
      },
      noSearchMatches: '没有匹配的片源。',
      typeBDMV: 'BDMV',
      typeISO: 'ISO',
      remuxedBadge: '已压制',
      deleteSource: '删除片源',
      deletingSource: '删除中…',
      deleteConfirm: (name: string) => `确定删除已压制片源“${name}”及其文件吗？此操作无法撤销。`,
      selectSource: (name: string) => `选择 ${name}`,
    },
    bdinfo: {
      title: 'BDInfo',
      selectedSourceLabel: '当前片源',
      placeholder: '粘贴完整 BDInfo 文本...',
      pasteButton: '粘贴剪贴板',
      pastedFeedback: '已粘贴',
      clipboardEmpty: '剪贴板为空，请先复制 BDInfo 文本。',
      clipboardInsecureHttp:
        '当前为 HTTP 非加密页面，浏览器禁止网页直接读取剪贴板。请改用 HTTPS，或在 Chrome/Edge 打开 chrome://flags/#unsafely-treat-insecure-origin-as-secure 填入当前地址后重启浏览器；此刻也可直接按 Ctrl+V / ⌘V 粘贴。',
      clipboardPermissionDenied:
        '浏览器未允许读取剪贴板，请在地址栏左侧站点权限中开启「剪贴板」，或直接按 Ctrl+V / ⌘V 粘贴。',
      clearButton: '清空',
      sampleTitle: 'BDInfo 样例',
      playlistDetected: '已检测到 PLAYLIST REPORT',
      linesCount: (count: number) => `${count} 行`,
      backButton: '返回',
      submitButton: '下一步',
      submittingButton: '解析中...',
      resolvingHint: 'MakeMKV 正在检测播放列表和轨道，耗时取决于片源大小与磁盘速度。',
    },
    editor: {
      title: '轨道编辑',
      metadataHeading: '输出元数据与命名',
      titleLabel: '标题',
      titlePlaceholder: 'Nightcrawler.2014',
      videoTrackNameLabel: '视频轨道名称',
      videoSourceAttributes: '视频属性',
      releaseGroupLabel: '发行组',
      releaseGroupPlaceholder: 'ROBOT',
      liveFilenamePreview: '实时预览',
      outputFilename: '输出文件名',
      resetFilenameButton: '重置',
      filenameErrors: {
        empty: '输出文件名不能为空。',
        missing_extension: '输出文件名必须以 .mkv 结尾且包含文件名。',
        invalid_chars: '输出文件名不能包含 / \\ : * ? " < > | 或以句点结尾。',
      },
      warningsHeading: '解析警告',
      audioHeading: '音频',
      subtitlesHeading: '字幕',
      recommendButton: '猜你喜欢',
      recommendAudio: '猜你喜欢音频',
      recommendSubtitles: '猜你喜欢字幕',
      selectAll: '全选',
      deselectAll: '全不选',
      noSubtitles: '未发现字幕轨道。',
      backButton: '返回',
      nextButton: '下一步',
      columns: {
        drag: '排序',
        id: 'ID',
        track: '轨道',
        language: '语言',
        audioFormat: '音轨格式',
        include: '保留',
        default: '默认',
      },
      dragTrack: (name: string) => `拖拽 ${name}`,
      moveUp: (name: string) => `上移 ${name}`,
      moveDown: (name: string) => `下移 ${name}`,
      trackName: (name: string) => `轨道名称 ${name}`,
      language: (name: string) => `语言 ${name}`,
      include: (name: string) => `保留 ${name}`,
      default: (name: string) => `默认 ${name}`,
    },
    review: {
      title: '确认与执行',
      finalTrackList: '输出轨道',
      video: '视频',
      audio: '音频',
      subtitle: '字幕',
      defaultFlag: '默认',
      backButton: '返回',
      startRemuxButton: '开始 Remux',
      startingRemuxButton: '启动中...',
      stopRemuxButton: '紧急停止',
      stoppingRemuxButton: '停止中...',
      startNextRemuxButton: '开始新的 Remux',
      overwriteConflictTitle: '输出文件已存在',
      overwriteConflictHint: (path: string) => `目标文件已存在：${path}。确认后将覆盖该文件。`,
      confirmOverwriteButton: '覆盖并开始',
      cancelOverwriteButton: '取消',
      monitorOnlyHint: '正在监控后台运行的 Remux 任务。',
      currentRemux: '当前任务',
      path: '输出路径',
      progress: '进度',
      commandPreview: '命令',
      logOutput: '日志',
      waitingForLogOutput: '等待日志输出...',
      remuxCompletedNotificationTitle: 'Remux 已完成',
      remuxCompletedNotificationBody: (outputName: string) => `输出已就绪：${outputName}`,
    },
    app: {
      scanFailed: '片源扫描失败。',
      bdinfoParseFailed: 'BDInfo 解析失败。',
      playlistInspectTimeout: 'MakeMKV 读盘超时。请查看服务端日志，检查是否有文件读取错误。',
      currentJobRunning: '已有转封装任务在运行，请等待其完成。',
      resolveInProgress: '当前已有轨道解析正在进行，请稍候。',
      submitFailed: '启动转封装任务失败。',
      stopFailed: '停止转封装任务失败。',
    },
  },
  en: {
    workbench: {
      workspace: 'Blu-ray Remux Workbench',
      workflow: 'Workflow',
      skipToMain: 'Skip to main content',
      directCopy: 'Direct Copy',
      engineSub: 'Lossless BDMV / ISO to MKV',
      stepLabel: (step) => 'Step ' + step + ' of 4',
      descriptions: {
        scan: 'Choose a Blu-ray BDMV folder or ISO image. Double-click to continue.',
        bdinfo: 'Paste the full BDInfo report including PLAYLIST REPORT.',
        editor: 'Confirm output naming, then select and order audio and subtitle tracks.',
        review: 'Confirm destination and tracks, then start remuxing and follow live logs.',
      },
      inputHint: 'Place a BDMV disc folder or ISO file into the mounted source directory and rescan.',
    },
    layout: {
      appTitle: 'BlurayRemux',
      shellNavAria: 'Workflow steps',
      contextAria: 'Current session',
      contextLabels: {
        source: 'Source',
        playlist: 'Playlist',
        output: 'Output',
      },
      localeToggle: '中文 / EN',
      themeLight: 'Light',
      themeDark: 'Dark',
      themeToLight: 'Switch to light theme',
      themeToDark: 'Switch to dark theme',
      themeStyleButton: 'Switch theme style',
      themeStyleHeading: 'Theme Style',
      themeStyles: {
        macos: {
          name: 'macOS',
          description: 'Classic Apple workbench with translucent sidebar',
        },
        cinema: {
          name: 'Cinema Gold',
          description: 'Color-suite charcoal with warm amber accents',
        },
        linear: {
          name: 'Linear Minimal',
          description: 'Razor-thin borders, stark neutral, indigo aura',
        },
        console: {
          name: 'Studio Console',
          description: 'Crisp hardware corners with signal-orange accent',
        },
        paper: {
          name: 'Warm Paper',
          description: 'Eye-friendly parchment surface and forest green',
        },
      },
      backToScan: 'Back to Scan',
      viewActiveJob: 'View Active Job',
      buildTimeTitle: 'Build Time',
      buildTimeFallback: 'Not injected',
      readyState: 'Ready',
      pendingValue: 'Waiting',
      steps: {
        scan: 'Scan',
        bdinfo: 'BDInfo',
        editor: 'Tracks',
        review: 'Review',
      },
    },
    status: {
      running: 'Running',
      succeeded: 'Succeeded',
      failed: 'Failed',
    },
    scan: {
      title: 'Scan Sources',
      scanButton: 'Scan Sources',
      scanningButton: 'Scanning...',
      nextButton: 'Continue',
      empty: 'No sources yet. Supports BDMV folders and ISO files.',
      searchPlaceholder: 'Filter by name or path...',
      clearSearch: 'Clear filter',
      statusFilterAriaLabel: 'Filter by remux status',
      filterAll: 'All',
      filterUnremuxed: 'Unremuxed',
      filterRemuxed: 'Remuxed',
      resetFilters: 'Show All',
      sortAriaLabel: 'Sort order',
      sortByModified: 'Modified',
      sortByName: 'Name',
      sortBySize: 'Size',
      sortDirectionToggle: 'Toggle sort direction',
      sortOrderLabels: {
        modified: { desc: 'Newest', asc: 'Oldest' },
        name: { asc: 'A → Z', desc: 'Z → A' },
        size: { desc: 'Largest', asc: 'Smallest' },
      },
      noSearchMatches: 'No matching sources.',
      typeBDMV: 'BDMV',
      typeISO: 'ISO',
      remuxedBadge: 'Remuxed',
      deleteSource: 'Delete source',
      deletingSource: 'Deleting…',
      deleteConfirm: (name: string) => `Delete remuxed source “${name}” and its files? This cannot be undone.`,
      selectSource: (name: string) => `Select ${name}`,
    },
    bdinfo: {
      title: 'BDInfo',
      selectedSourceLabel: 'Selected Source',
      placeholder: 'Paste full BDInfo text...',
      pasteButton: 'Paste Clipboard',
      pastedFeedback: 'Pasted',
      clipboardEmpty: 'Clipboard is empty. Copy a BDInfo report first.',
      clipboardInsecureHttp:
        'Browsers block clipboard reads on plain HTTP pages. Use HTTPS, or add this origin in chrome://flags/#unsafely-treat-insecure-origin-as-secure and relaunch; you can also press Ctrl+V / ⌘V now.',
      clipboardPermissionDenied:
        'Clipboard permission was denied. Allow Clipboard access in site settings, or press Ctrl+V / ⌘V to paste.',
      clearButton: 'Clear',
      sampleTitle: 'BDInfo Example',
      playlistDetected: 'PLAYLIST REPORT detected',
      linesCount: (count: number) => `${count} lines`,
      backButton: 'Back',
      submitButton: 'Continue',
      submittingButton: 'Parsing...',
      resolvingHint: 'MakeMKV is checking the playlist and tracks. Timing depends on the source and storage speed.',
    },
    editor: {
      title: 'Track Editor',
      metadataHeading: 'Output Metadata & Naming',
      titleLabel: 'Title',
      titlePlaceholder: 'Nightcrawler.2014',
      videoTrackNameLabel: 'Video track name',
      videoSourceAttributes: 'Video',
      releaseGroupLabel: 'Release group',
      releaseGroupPlaceholder: 'ROBOT',
      liveFilenamePreview: 'Preview',
      outputFilename: 'Output filename',
      resetFilenameButton: 'Reset',
      filenameErrors: {
        empty: 'Output filename is required.',
        missing_extension: 'Output filename must end with .mkv and include a file name.',
        invalid_chars: 'Output filename cannot contain / \\ : * ? " < > | or end with a period.',
      },
      warningsHeading: 'Warnings',
      audioHeading: 'Audio',
      subtitlesHeading: 'Subtitles',
      recommendButton: 'Recommended',
      recommendAudio: 'Recommend audio tracks',
      recommendSubtitles: 'Recommend subtitle tracks',
      selectAll: 'Select All',
      deselectAll: 'Deselect All',
      noSubtitles: 'No subtitle tracks found.',
      backButton: 'Back',
      nextButton: 'Continue',
      columns: {
        drag: 'Move',
        id: 'ID',
        track: 'Track',
        language: 'Language',
        audioFormat: 'Format',
        include: 'Include',
        default: 'Default',
      },
      dragTrack: (name: string) => `Drag ${name}`,
      moveUp: (name: string) => `Move up ${name}`,
      moveDown: (name: string) => `Move down ${name}`,
      trackName: (name: string) => `Track name ${name}`,
      language: (name: string) => `Language ${name}`,
      include: (name: string) => `Include ${name}`,
      default: (name: string) => `Default ${name}`,
    },
    review: {
      title: 'Review & Remux',
      finalTrackList: 'Output Tracks',
      video: 'Video',
      audio: 'Audio',
      subtitle: 'Subtitle',
      defaultFlag: 'default',
      backButton: 'Back',
      startRemuxButton: 'Start Remux',
      startingRemuxButton: 'Starting...',
      stopRemuxButton: 'Emergency Stop',
      stoppingRemuxButton: 'Stopping...',
      startNextRemuxButton: 'Start Next Remux',
      overwriteConflictTitle: 'Output File Exists',
      overwriteConflictHint: (path: string) => `Target already exists: ${path}. Confirm to overwrite.`,
      confirmOverwriteButton: 'Overwrite & Start',
      cancelOverwriteButton: 'Cancel',
      monitorOnlyHint: 'Monitoring active background remux task.',
      currentRemux: 'Current Task',
      path: 'Path',
      progress: 'Progress',
      commandPreview: 'Command',
      logOutput: 'Log',
      waitingForLogOutput: 'Waiting for log output...',
      remuxCompletedNotificationTitle: 'Remux completed',
      remuxCompletedNotificationBody: (outputName: string) => `Output ready: ${outputName}`,
    },
    app: {
      scanFailed: 'Source scan failed.',
      bdinfoParseFailed: 'BDInfo parse failed.',
      playlistInspectTimeout: 'MakeMKV timed out while scanning the disc. Check the server log for read errors.',
      currentJobRunning: 'A remux is already running. Please wait for it to finish.',
      resolveInProgress: 'Another track resolution is already in progress. Please wait.',
      submitFailed: 'Failed to start remux job.',
      stopFailed: 'Failed to stop remux job.',
    },
  },
};

export function getMessages(locale: Locale): MessageSet {
  return messages[locale];
}

export function formatResolveWarning(warning: ResolveWarning, locale: Locale): string {
  const params = warning.params ?? {};

  switch (warning.code) {
    case 'multi_angle_playlist':
      if (params.playlist && params.count && params.titleId) {
        return locale === 'zh'
          ? `播放列表 ${params.playlist} 在 MakeMKV 中匹配到 ${params.count} 个多视角标题；已选用标题 ${params.titleId}。`
          : `Playlist ${params.playlist} matched ${params.count} angle titles in MakeMKV; using title ${params.titleId}.`;
      }
      return warning.message;
    case 'video_codec_mismatch':
      if (params.bdinfo && params.makemkv) {
        return locale === 'zh'
          ? `视频编码与 BDInfo 不一致：BDInfo 为 ${params.bdinfo}，MakeMKV 为 ${params.makemkv}。`
          : `Video codec differs between BDInfo (${params.bdinfo}) and MakeMKV (${params.makemkv}).`;
      }
      return warning.message;
    case 'video_resolution_mismatch':
      if (params.bdinfo && params.makemkv) {
        return locale === 'zh'
          ? `视频分辨率与 BDInfo 不一致：BDInfo 为 ${params.bdinfo}，MakeMKV 为 ${params.makemkv}。`
          : `Video resolution differs between BDInfo (${params.bdinfo}) and MakeMKV (${params.makemkv}).`;
      }
      return warning.message;
    case 'video_dv_mismatch': {
      const fromMakeMKV =
        params.source === 'makemkv' ||
        (!params.source && warning.message.toLowerCase().includes('enabled dolby vision'));
      if (fromMakeMKV) {
        return locale === 'zh'
          ? 'MakeMKV 检测到 BDInfo 未标注的杜比视界视频流，已按检测结果标记。'
          : 'MakeMKV detected Dolby Vision that was missing from BDInfo. The Dolby Vision label uses the detected result.';
      }
      return locale === 'zh'
        ? 'BDInfo 标注了杜比视界，但 MakeMKV 未在该播放列表中检测到杜比视界视频流。'
        : 'BDInfo reported Dolby Vision, but MakeMKV did not detect a Dolby Vision stream in this playlist.';
    }
    case 'audio_alignment_mismatch':
      if (params.makemkv && params.bdinfo && params.matched) {
        return locale === 'zh'
          ? `音轨数量或语言与 BDInfo 不一致（MakeMKV ${params.makemkv} 条，BDInfo ${params.bdinfo} 条）；已按语言匹配 ${params.matched} 条。`
          : `Audio track count/language mismatch between MakeMKV (${params.makemkv}) and BDInfo (${params.bdinfo}); matched ${params.matched} tracks.`;
      }
      return warning.message;
    case 'subtitle_alignment_mismatch':
      if (params.makemkv && params.bdinfo && params.matched) {
        return locale === 'zh'
          ? `字幕数量或语言与 BDInfo 不一致（MakeMKV ${params.makemkv} 条，BDInfo ${params.bdinfo} 条）；已按语言匹配 ${params.matched} 条。`
          : `Subtitle track count/language mismatch between MakeMKV (${params.makemkv}) and BDInfo (${params.bdinfo}); matched ${params.matched} tracks.`;
      }
      return warning.message;
    default:
      return warning.message;
  }
}

export function loadStoredLocale(): Locale {
  if (typeof window === 'undefined') {
    return 'zh';
  }
  const stored = window.localStorage.getItem(localeStorageKey);
  return stored === 'en' ? 'en' : 'zh';
}

export function saveStoredLocale(locale: Locale): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(localeStorageKey, locale);
}
