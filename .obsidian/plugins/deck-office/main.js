'use strict';

const { Plugin, ItemView, Notice, setIcon, TFile, FileSystemAdapter } = require('obsidian');
const path = require('node:path');
const fs = require('node:fs');
const TYPE = 'deck-office';
const TELEMETRY_LEGACY_TYPE = 'agentdeck-telemetry';
const TELEMETRY_TREND_TYPE = 'agentdeck-telemetry-trend';
const TELEMETRY_MODEL_TYPE = 'agentdeck-telemetry-models';

// Bilingual UI strings. `zh` is the source layout and remains the fallback so
// existing zh vaults and tests are unchanged. Values in braces are formatted by
// `format`; tables (`states`, `reviews`, ...) are keyed by status id.
const UI = {
  zh: {
    officeTitle: 'Agent 办公室',
    telemetryTrend: '遥测趋势',
    telemetryModels: '模型分布',
    openTelemetry: '打开 Agent 遥测',
    openOffice: '打开 Agent 办公室',
    openTrend: '打开遥测趋势',
    openModels: '打开模型分布',
    zoomOfficeCommand: '放大/还原办公室',
    restoreLayout: '恢复推荐布局',
    canvasAria: '像素办公室，包含工作区、休息区与会议区',
    actorsAria: '执行端',
    zoomAria: '放大的 Agent 办公室',
    detailAria: '执行端详情',
    reading: '正在读取…',
    statusStale: '状态待更新',
    statusWork: '{n} 工位',
    statusMeeting: '{n} 会议',
    statusRest: '休息中',
    model: '模型',
    remoteUnknown: '远端状态未知',
    remoteCompute: '远端算力',
    pulse: '实时脉搏',
    running: '已运行 ',
    parallel: ' · 并行 {n} 项',
    pendingReview: '含 {n} 项待复核',
    needsAttention: '含 {n} 项需处理',
    close: '关闭',
    refresh: '刷新',
    accountQuota: '账户额度',
    reset: ' · 重置 ',
    lastObserved: '上次 ',
    observed: '最近观测 ',
    activeTasks: '并发活跃任务',
    switchLog: '切换实时日志',
    openCard: '打开卡片',
    openTaskCard: '打开任务卡',
    progress: '进展记录',
    liveOutput: '实时输出',
    waitingOutput: '等待运行输出…',
    noOutput: '此任务暂无运行输出',
    emptyLocal: '本机活动中 · 暂无关联任务卡',
    emptyIdle: '当前空闲，无进行中任务',
    taskSource: '任务来源',
    sourcePython: 'AgentDeck 派单',
    sourceDatabase: '任务数据库',
    sourceCheckpoint: '断点摘要',
    sender: '派发者',
    senderBy: '{name} 派发',
    notRecorded: '未记录',
    round: '轮次',
    roundN: '第 {n} 轮',
    execState: '执行状态',
    review: '复核',
    recentUpdate: '最近更新',
    localRecord: '本地记录',
    activity: '本机活动 · {sessions} 个会话，{steps} 个步骤',
    activityPartial: '（部分来源）',
    activityEmpty: '本机活动 · 暂无可读会话摘要',
    geminiHint: 'Gemini 额度 · 在 agy 输入 /usage 查看',
    zoomIn: '放大办公室',
    zoomOut: '还原办公室',
    zoom: '放大',
    restore: '还原',
    noteMoved: '笔记已移动，请刷新后重试',
    atlasError: '无法读取办公室角色图集',
    officeFailed: '办公室打开失败 · ',
    copied: '已复制启动命令',
    copyCommand: '一键复制启动命令',
    webHandoff: 'Web 新交接单',
    stagedCommand: '待执行暂存命令',
    dockFailed: '未能在左侧栏建立独立页签组',
    layoutMissing: '推荐布局缺少办公室页签',
    noMatch: '没有匹配的笔记',
    unknown: '状态待确认',
    states: {
      starting: '准备中', queued: '待开始', running: '进行中', async: '外部运行中',
      completed: '待验收', failed: '阻塞告警', blocked: '阻塞告警', launch_failed: '启动失败',
      timed_out: '已超时', interrupted: '已中断', orphaned: '进程失联',
      needs_recovery: '待核对进程', needs_reassignment: '待改派', cancelled: '已取消',
      paused: '暂缓/待拍板', in_progress: '进行中', awaiting_round: '等待下一轮',
      open: '待开始', closed: '已结案', deferred: '暂缓/待拍板'
    },
    reviews: { pending: '待复核', passed: '复核通过', failed: '复核未通过' },
    badges: {
      running: ['进行中', 'work'], queued: ['待开始', 'open'], coaching: ['指导中', 'work'],
      joint: ['协同中', 'work'], review: ['待验收', 'review'], paused: ['暂缓/待拍板', 'deferred'],
      awaiting: ['等待下一轮', 'idle'], open: ['待开始', 'open'], async: ['外部运行中', 'async'],
      deferred: ['暂缓/待拍板', 'deferred'], blocked: ['阻塞告警', 'needs'],
      completed: ['待验收', 'review'], closed: ['已结案', 'closed'], cancelled: ['已取消', 'idle']
    },
    unknownBadge: ['状态待确认', 'idle'],
    roles: { executor: '执行者', coach: '指导者', reviewer: '复核方', participant: '协作方' },
    remoteLights: { busy: '远端忙碌', idle: '远端空闲', stale: '远端离线' },
    blocked: '阻塞',
    needsHelp: '需协助',
    telemetry: {
      allProjects: '全部项目 (7d)',
      calls: '调用 {n}',
      firstPass: '首通 {v}',
      cache: '缓存 {v}',
      callsLegend: '▮ 调用量',
      rateLegend: '● 首通率',
      empty: '近 7 天暂无模型调用记录。',
      tooltipDay: '{day} · 调用 {n} 次',
      tooltipRate: ' · 首通率 {v}%',
      statRuns: '{n}次 · {v}',
      tipCalls: '调用',
      tipCallsValue: '{n} 次',
      tipFirstPass: '首通率',
      tipCache: '缓存命中',
      tipSuccess: '完成率'
    }
  },
  en: {
    officeTitle: 'Agent Office',
    telemetryTrend: 'Run telemetry',
    telemetryModels: 'Model mix',
    openTelemetry: 'Open Agent telemetry',
    openOffice: 'Open Agent Office',
    openTrend: 'Open run telemetry',
    openModels: 'Open model mix',
    zoomOfficeCommand: 'Zoom / restore office',
    restoreLayout: 'Restore recommended layout',
    canvasAria: 'Pixel office with work, lounge, and meeting areas',
    actorsAria: 'Agents',
    zoomAria: 'Expanded Agent Office',
    detailAria: 'Agent details',
    reading: 'Reading…',
    statusStale: 'Status pending',
    statusWork: '{n} working',
    statusMeeting: '{n} in meeting',
    statusRest: 'Resting',
    model: 'Model',
    remoteUnknown: 'Remote state unknown',
    remoteCompute: 'Remote compute',
    pulse: 'Live pulse',
    running: 'Running ',
    parallel: ' · {n} parallel',
    pendingReview: '{n} awaiting review',
    needsAttention: '{n} need attention',
    close: 'Close',
    refresh: 'Refresh',
    accountQuota: 'Account quota',
    reset: ' · resets ',
    lastObserved: 'last ',
    observed: 'Last observed ',
    activeTasks: 'Active tasks',
    switchLog: 'Switch live log',
    openCard: 'Open card',
    openTaskCard: 'Open task card',
    progress: 'Progress log',
    liveOutput: 'Live output',
    waitingOutput: 'Waiting for run output…',
    noOutput: 'No run output for this task',
    emptyLocal: 'Local activity · no linked task card',
    emptyIdle: 'Idle · no active task',
    taskSource: 'Task source',
    sourcePython: 'AgentDeck dispatch',
    sourceDatabase: 'Task database',
    sourceCheckpoint: 'Checkpoint summary',
    sender: 'Dispatcher',
    senderBy: 'Dispatched by {name}',
    notRecorded: 'Not recorded',
    round: 'Round',
    roundN: 'Round {n}',
    execState: 'Execution state',
    review: 'Review',
    recentUpdate: 'Last updated',
    localRecord: 'Local activity',
    activity: 'Local activity · {sessions} sessions, {steps} steps',
    activityPartial: ' (partial sources)',
    activityEmpty: 'Local activity · no readable session summary',
    geminiHint: 'Gemini quota · run /usage in agy',
    zoomIn: 'Expand office',
    zoomOut: 'Restore office',
    zoom: 'Expand',
    restore: 'Restore',
    noteMoved: 'Note moved; refresh and try again',
    atlasError: 'Unable to load the office character atlas',
    officeFailed: 'Failed to open the office · ',
    copied: 'Start command copied',
    copyCommand: 'Copy start command',
    webHandoff: 'New web handoff',
    stagedCommand: 'Staged command',
    dockFailed: 'Could not create a separate tab group in the left sidebar',
    layoutMissing: 'Recommended layout has no office tab',
    noMatch: 'No matching notes',
    unknown: 'Status pending',
    states: {
      starting: 'Starting', queued: 'Queued', running: 'Running', async: 'Running externally',
      completed: 'Awaiting review', failed: 'Blocked', blocked: 'Blocked', launch_failed: 'Launch failed',
      timed_out: 'Timed out', interrupted: 'Interrupted', orphaned: 'Process lost',
      needs_recovery: 'Process check', needs_reassignment: 'Needs reassignment', cancelled: 'Cancelled',
      paused: 'Deferred', in_progress: 'In progress', awaiting_round: 'Awaiting next round',
      open: 'Open', closed: 'Closed', deferred: 'Deferred'
    },
    reviews: { pending: 'Review pending', passed: 'Review passed', failed: 'Review failed' },
    badges: {
      running: ['Running', 'work'], queued: ['Queued', 'open'], coaching: ['Coaching', 'work'],
      joint: ['Collaborating', 'work'], review: ['Awaiting review', 'review'], paused: ['Deferred', 'deferred'],
      awaiting: ['Awaiting next round', 'idle'], open: ['Open', 'open'], async: ['Running externally', 'async'],
      deferred: ['Deferred', 'deferred'], blocked: ['Blocked', 'needs'],
      completed: ['Awaiting review', 'review'], closed: ['Closed', 'closed'], cancelled: ['Cancelled', 'idle']
    },
    unknownBadge: ['Status pending', 'idle'],
    roles: { executor: 'Executor', coach: 'Coach', reviewer: 'Reviewer', participant: 'Participant' },
    remoteLights: { busy: 'Remote busy', idle: 'Remote idle', stale: 'Remote offline' },
    blocked: 'Blocked',
    needsHelp: 'Needs help',
    telemetry: {
      allProjects: 'All projects (7d)',
      calls: 'Calls {n}',
      firstPass: 'First pass {v}',
      cache: 'Cache {v}',
      callsLegend: '▮ Calls',
      rateLegend: '● First-pass rate',
      empty: 'No model calls in the last 7 days.',
      tooltipDay: '{day} · {n} calls',
      tooltipRate: ' · first-pass {v}%',
      statRuns: '{n} runs · {v}',
      tipCalls: 'Calls',
      tipCallsValue: '{n} runs',
      tipFirstPass: 'First-pass rate',
      tipCache: 'Cache hit',
      tipSuccess: 'Success rate'
    }
  }
};
const ui = lang => UI[lang] || UI.zh;
// Plugin-level language detection mirrors reader.detectLang so the Office view
// renders in the right language before the first worker snapshot arrives.
function detectVaultLang(root) {
  const fromEnv = String(process.env.AGENTDECK_LANG || '').trim().toLowerCase();
  if (fromEnv === 'en' || fromEnv === 'zh') return fromEnv;
  try {
    const config = JSON.parse(
      fs.readFileSync(path.join(root, '.agentdeck/state/deck.config.json'), 'utf8').replace(/^\uFEFF/, '')
    );
    const lang = String(config?.lang || '').trim().toLowerCase();
    if (lang === 'en' || lang === 'zh') return lang;
  } catch { /* config is optional */ }
  const has = (relative) => {
    try { return fs.existsSync(path.join(root, relative)); } catch { return false; }
  };
  if (has('Dashboard.md') || has('Projects') || has('Inbox')) return 'en';
  return 'zh';
}
const format = (template, values) =>
  String(template).replace(/\{(\w+)\}/g, (_, key) => (values[key] ?? ''));
const taskBadge = (status, lang) => {
  const table = ui(lang);
  return table.badges[status] || table.unknownBadge;
};
const CLOSED_STATES = new Set(['closed', 'cancelled']);
const isClosedTask = task => CLOSED_STATES.has(task?.state) || CLOSED_STATES.has(task?.checkpoint);
const taskLabel = task => [task.code, task.title].filter(Boolean).join(' · ');
const needsBadge = (task, lang) => {
  const table = ui(lang);
  return [
    task.coordinationState !== 'needs_help' && (task.state === 'blocked' || task.checkpoint === 'blocked')
      ? table.blocked : table.needsHelp,
    'needs'
  ];
};
function node(parent, tag, cls, text) {
  const e = parent.ownerDocument.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  parent.append(e);
  return e;
}
function button(parent, cls, text, click) {
  const b = node(parent, 'button', cls, text);
  b.type = 'button';
  b.onclick = click;
  return b;
}
function clockTime(value, lang = 'zh') {
  if (!value) return ui(lang).notRecorded;
  const d = new Date(String(value).replace(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)$/, '$1T$2+08:00'));
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleString(lang === 'en' ? 'en-US' : 'zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
}
function quotaWindowDetails(quota, lang = 'zh') {
  const table = ui(lang);
  return (quota?.windows || []).map(window => {
    const value = Number.isFinite(window.percent) ? window.percent + '%'
      : table.lastObserved + window.lastObservedPercent + '%';
    const reset = window.resetsAt ? table.reset + clockTime(window.resetsAt, lang) : '';
    return [window.name, value + reset, window.percent];
  });
}
const hiddenRoot = file => file === 'AGENTS.md' || file === 'CLAUDE.md';
function reservedInput(query) {
  return /^(?:AGENTS|CLAUDE)(?:\.md)?$/i.test((query || '').trim().replace(/^\.\//,''));
}
function filterSwitcher(plugin) {
  const core = plugin.app.internalPlugins.getEnabledPluginById('switcher');
  const proto = core?.QuickSwitcherModal?.prototype;
  if (!proto || typeof proto.getSuggestions !== 'function') return;
  function wrap(method, around) {
    const own = Object.getOwnPropertyDescriptor(proto,method);
    const original = proto[method];
    const replacement = function(...args) { return around.call(this,original,...args); };
    proto[method] = replacement;
    plugin.register(() => {
      if (proto[method] !== replacement) return;
      if (own) Object.defineProperty(proto,method,own); else delete proto[method];
    });
  }
  function excluded(item) {
    return hiddenRoot(item?.file?.path || item?.item?.path) ||
      (item?.type === 'unresolved' && reservedInput(item.linktext));
  }
  wrap('getSuggestions', function(get,query) { return get.call(this,query).filter(item => !excluded(item)); });
  wrap('onNoSuggestion', function(show) {
    if (!reservedInput(this.inputEl.value)) return show.call(this);
    this.chooser.setSuggestions(null);
    this.chooser.addMessage(ui(plugin.lang).noMatch);
  });
  wrap('onChooseSuggestion', function(choose,item,event) {
    if (excluded(item) || (!item && reservedInput(this.inputEl.value))) return;
    return choose.call(this,item,event);
  });
}
function activityLabel(a, lang = 'zh') {
  const table = ui(lang);
  return a?.available
    ? format(table.activity, {
        sessions: a.sessions.toLocaleString(lang === 'en' ? 'en-US' : 'zh-CN'),
        steps: a.steps.toLocaleString(lang === 'en' ? 'en-US' : 'zh-CN')
      }) + (a.stale ? table.activityPartial : '')
    : table.activityEmpty;
}
const geminiHint = lang => ui(lang).geminiHint;
// Compact live pulse: elapsed time plus the most recent action, one short line.
function pulseLabel(task, lang = 'zh') {
  const pulse = task?.pulse;
  if (!pulse) return '';
  const parts = [
    Number.isFinite(pulse.elapsedMs) ? ui(lang).running + elapsedText(pulse.elapsedMs) : '',
    pulse.action
  ].filter(Boolean);
  return parts.join(' · ');
}
function elapsedText(ms) {
  const total = Math.max(0, Math.floor(Number(ms) / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours) return hours + 'h' + String(minutes).padStart(2, '0') + 'm';
  if (minutes) return minutes + 'm' + String(seconds).padStart(2, '0') + 's';
  return seconds + 's';
}
// Remote compute lights are optional: no config yields an empty array and nothing renders.
function remoteLights(a) {
  const lights = Array.isArray(a?.remoteLights) ? a.remoteLights : [];
  return lights.filter(light => light && light.id).slice(0, 4);
}
// Actor-level highlight is the union of the actor payload and any of its live tasks.
function actorPulse(a, lang = 'zh') {
  return pulseLabel((a?.activeTasks || []).find(task => task.pulse), lang) || pulseLabel(a?.task, lang);
}

function actorQuota(a, lang = 'zh') {
  const table = ui(lang);
  const q = a.quota;
  const windows = quotaWindowDetails(q, lang);
  return {
    text: windows.slice(0, 2).map(([label, , percent]) =>
      Number.isFinite(percent) ? label + ' ' + percent + '%' : '').filter(Boolean).join(' · '),
    state: q?.state,
    details: [
      ...windows.map(([label, value]) => label + ' ' + value),
      q?.observed && table.observed + clockTime(q.observed, lang)
    ].filter(Boolean)
  };
}

class OfficeView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.lang = plugin?.lang || 'zh';
  }
  getViewType() {
    return TYPE;
  }
  getDisplayText() {
    return ui(this.lang).officeTitle;
  }
  get table() {
    return ui(this.lang);
  }
  getIcon() {
    return 'armchair';
  }
  async onOpen() {
    const table = this.table;
    this.containerEl.classList.add('ad-office-host');
    const root = this.contentEl;
    root.replaceChildren();
    root.classList.add('ad-office');
    this.layout = node(root, 'div', 'ad-office-layout');
    const toolbar = node(this.layout, 'div', 'ad-toolbar');
    this.status = node(toolbar, 'span', 'ad-status', table.reading);
    this.status.setAttribute('role', 'status');
    const actions = node(toolbar, 'span', 'ad-toolbar-actions');
    const telemetryBtn = button(actions, 'ad-icon ad-telemetry-open-btn', '', () => this.plugin.openTelemetry(true));
    telemetryBtn.setAttribute('aria-label', table.openTelemetry);
    telemetryBtn.setAttribute('title', table.openTelemetry);
    setIcon(telemetryBtn, 'bar-chart-2');
    this.zoomButton = button(actions, 'ad-icon ad-zoom-button', '', () => this.toggleZoom());
    this.zoomLabel();
    this.stage = node(this.layout, 'div', 'ad-stage');
    this.canvas = node(this.stage, 'canvas', 'ad-world');
    this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', table.canvasAria);
    this.hotbar = node(this.layout, 'div', 'ad-hotbar');
    this.hotbar.setAttribute('aria-label', table.actorsAria);
    this.zoom = node(root, 'dialog', 'ad-zoom');
    this.zoom.setAttribute('aria-label', table.zoomAria);
    this.zoom.onclose = () => {
      if (!this.zoom.open && this.layout.parentElement === this.zoom)
        root.insertBefore(this.layout, this.zoom);
      this.zoomLabel();
      if (!this.openingNote) this.zoomButton.focus({preventScroll:true});
      this.openingNote = false;
    };
    this.details = node(root, 'dialog', 'ad-detail');
    this.details.setAttribute('aria-label', table.detailAria);
    this.details.onclose = () => {
      this.selected = null;
      this.stopLog();
    };
    this.details.onclick = (e) => {
      if (e.target === this.details) this.details.close();
    };
    root.onkeydown = (event) => {
      if (this.details.open || event.ctrlKey || event.metaKey || event.altKey || !/^[1-4]$/.test(event.key))
        return;
      const actor = this.snapshot?.actors[Number(event.key) - 1];
      if (actor) {
        event.preventDefault();
        this.showActor(actor.key);
      }
    };
    this.scene = new this.plugin.art.OfficeCanvas({
      root: this.stage,
      canvas: this.canvas,
      atlas: this.plugin.atlas,
      snapshot: this.plugin.latest,
      onSelect: (key) => this.openActor(key)
    });
    this.release = this.plugin.subscribe((s) => this.update(s));
  }
  update(s) {
    if (!this.scene) return;
    this.snapshot = s;
    if (s.lang === 'en' || s.lang === 'zh') this.lang = s.lang;
    const table = this.table;
    this.scene.update(s);
    const cards = s.actors.map(a => {
      const quota = actorQuota(a, this.lang);
      const pulse = actorPulse(a, this.lang);
      const lamps = remoteLights(a);
      const summary = [a.name, a.label, this.plugin.art.parallelLabel(a, this.lang), a.model && table.model + ' ' + a.model]
        .filter(Boolean).join(' · ');
      return { a, quota, pulse, lamps, title:[summary, pulse, ...quota.details].filter(Boolean).join('\n') };
    });
    const signature = JSON.stringify(cards.map(({ a, quota, pulse, lamps, title }) =>
      [a.key, a.zone, a.skin, quota.text, quota.state,
        title, a.workload?.parallel, a.workload?.attention, pulse,
        lamps.map(light => light.id + ':' + light.state).join(',')]));
    if (signature !== this.barKey) {
      this.barKey = signature;
      this.hotbar.replaceChildren();
      cards.forEach(({ a, quota, pulse, lamps, title }) => {
        const b = button(this.hotbar, 'ad-avatar', '', () => this.showActor(a.key));
        b.dataset.key = a.key;
        b.dataset.zone = a.zone;
        b.dataset.skin = a.skin;
        b.title = title;
        b.append(this.plugin.art.portrait(b.ownerDocument, this.plugin.atlas, a));
        node(b, 'span', 'ad-agent-name', a.name);
        node(b, 'span', 'ad-agent-state', a.label);
        if (quota.text) {
          const line = node(b, 'span', 'ad-agent-quota', quota.text);
          line.dataset.state = quota.state || 'unknown';
        }
        // Nothing extra is stacked into the 4-column hotbar: pulse text
        // lives in the tooltip, the canvas micro-bubble and the detail modal.
        if (pulse) b.dataset.pulse = pulse;
        if (lamps.length) {
          const lampRow = node(b, 'span', 'ad-agent-lamps');
          for (const light of lamps) {
            const lamp = node(lampRow, 'i', 'ad-remote-lamp');
            lamp.dataset.state = light.state || 'stale';
            lamp.title = (table.remoteLights[light.state] || table.remoteUnknown) + ' · ' + light.id;
          }
        }
        this.plugin.art.updateParallelBadge(node(b, 'span', 'ad-parallel'), a);
        b.setAttribute('aria-label', b.title);
      });
    }
    const working = s.actors.filter(a => a.zone === 'work').length;
    const meeting = s.actors.filter(a => a.zone === 'meeting').length;
    const stale = s.health.sql === 'stale' || s.health.raw === 'stale';
    this.status.textContent = stale ? table.statusStale :
      [
        working && format(table.statusWork, { n: working }),
        meeting && format(table.statusMeeting, { n: meeting }),
        (!working && !meeting) && table.statusRest
      ].filter(Boolean).join(' · ');
    this.status.title = [s.health.sqlError, s.health.rawError].filter(Boolean).join('\n');
    if (this.details.open && this.selected) {
      const a =
        s.actors.find((x) => x.key === this.selected) || s.actors.find((x) => x.agent === this.detailAgent);
      if (a) this.renderActor(a);
      else this.details.close();
    }
  }
  showActor(key) {
    const actor = this.snapshot?.actors.find((a) => a.key === key);
    if (!actor) return;
    this.detailTaskId = null;
    this.detailSignature = null;
    this.renderActor(actor);
    if (!this.details.open) this.details.showModal();
  }
  currentTasks(a) {
    // Closed/deferred/cancelled cards never belong in the active list or the hotbar bubbles.
    const active = (a?.activeTasks || []).filter(task => !isClosedTask(task));
    if (
      a?.task &&
      !isClosedTask(a.task) &&
      !active.some((task) => task.id === a.task.id) &&
      a.task.mode &&
      !['idle', 'tired', 'unknown'].includes(a.task.mode)
    ) {
      active.unshift(a.task);
    }
    return active;
  }
  openActor(key) {
    const actor = this.snapshot?.actors.find((a) => a.key === key);
    const active = this.currentTasks(actor);
    if (active.length === 1 && active[0].card) return this.openNote(active[0].card);
    this.showActor(key);
  }
  renderRealtime(panel, a, t) {
    const table = this.table;
    const rows = [];
    const pulse = (t && pulseLabel(t, this.lang)) || actorPulse(a, this.lang);
    if (pulse) rows.push(['ad-pulse', pulse]);
    const lights = remoteLights(a);
    if (lights.length) rows.push(['ad-remote-lights', lights]);
    if (!rows.length) return;
    const wrap = node(panel, 'div', 'ad-realtime');
    for (const [cls, value] of rows) {
      if (cls === 'ad-remote-lights') {
        const lampRow = node(wrap, 'div', 'ad-remote-row');
        node(lampRow, 'span', 'ad-realtime-label', table.remoteCompute);
        for (const light of value) {
          const lamp = node(lampRow, 'span', 'ad-remote-lamp', light.id);
          lamp.dataset.state = light.state || 'stale';
          lamp.title = (table.remoteLights[light.state] || table.remoteUnknown) + ' · ' + light.id;
          lamp.setAttribute('aria-label', lamp.title);
        }
        continue;
      }
      const line = node(wrap, 'div', cls, value);
      if (cls === 'ad-pulse') line.dataset.field = table.pulse;
    }
  }
  renderActor(a, showLog = false) {
    const table = this.table;
    const active = this.currentTasks(a);
    const id = active.some((task) => task.id === this.detailTaskId) ? this.detailTaskId : active[0]?.id;
    const t = (id ? (a.tasks || []).find((task) => task.id === id) || active.find((task) => task.id === id) : null) || null;
    const signature = JSON.stringify([a, t?.id]);
    if (signature === this.detailSignature && !showLog) return;
    const sameActor = this.selected === a.key;
    const sameTask = sameActor && this.renderedTaskId === t?.id;
    const showActive = active.length >= 2;
    const hasLogArea = t?.log || (showActive && t);
    const keepLog = hasLogArea && sameTask && this.logArea && this.logFile === t.log;
    const openLog = showLog || (sameTask && this.logArea?.open);
    if (!keepLog) this.stopLog();
    this.detailSignature = signature;
    this.selected = a.key;
    this.detailAgent = a.agent;
    this.renderedTaskId = t?.id;
    const d = this.details;
    const scrollTop = sameActor ? d.scrollTop : 0;
    const taskScrollTop = sameActor ? d.querySelector('.ad-task-list')?.scrollTop : 0;
    const focused = sameActor ? d.ownerDocument.activeElement?.dataset.detailControl : null;
    d.replaceChildren();
    const panel = node(d, 'div', 'ad-panel');
    const head = node(panel, 'div', 'ad-panel-head');
    head.append(this.plugin.art.portrait(d.ownerDocument, this.plugin.atlas, a));
    const names = node(head, 'div', 'ad-names');
    node(names, 'h3', '', a.name);
    const badges = node(names, 'div', 'ad-badges');
    const parallel = a.workload?.parallel ?? 0;
    node(badges, 'span', 'ad-badge', a.label + (parallel >= 2 ? format(table.parallel, { n: parallel }) : '')).dataset.mode = a.mode;
    const pending = active.filter(task => task.attention === 'review').length;
    const issues = (a.workload?.attention ?? 0) - pending;
    if (pending) node(badges, 'span', 'ad-badge', format(table.pendingReview, { n: pending })).dataset.mode = 'review';
    if (issues) node(badges, 'span', 'ad-badge', format(table.needsAttention, { n: issues })).dataset.mode = 'needs';
    const close = button(head, 'ad-icon ad-close', '', () => d.close());
    close.dataset.detailControl = 'close';
    setIcon(close, 'x');
    close.title = table.close;
    close.setAttribute('aria-label', table.close);

    const q = a.quota;
    const meterRows = quotaWindowDetails(q, this.lang);
    if (meterRows.length) {
      const hero = node(panel, 'section', 'ad-quota-hero');
      hero.dataset.state = q.state;
      const head = node(hero, 'div', 'ad-quota-hero-head');
      node(head, 'span', 'ad-quota-hero-title', table.accountQuota);
      const refresh = button(head, 'ad-icon ad-refresh-btn', table.refresh, () =>
        this.plugin.worker?.postMessage({ type: 'refreshSnapshot' }));
      refresh.dataset.detailControl = 'refresh';
      const meters = node(hero, 'div', 'ad-quota-meters');
      for (const [label, value, percent] of meterRows) {
        const row = node(meters, 'div', 'ad-meter-item');
        row.dataset.field = label;
        row.dataset.value = value;
        const top = node(row, 'div', 'ad-meter-top');
        node(top, 'span', 'ad-meter-label', label);
        node(top, 'strong', 'ad-meter-val', value);
        const fill = node(node(row, 'div', 'ad-meter-track'), 'div', 'ad-meter-fill');
        fill.dataset.tone = percent == null ? 'unknown' : percent <= q.threshold ? 'low' : percent <= 25 ? 'warn' : 'ok';
        fill.style.width = (percent ?? 0) + '%';
      }
      node(hero, 'div', 'ad-quota-sub', table.observed + clockTime(q.observed, this.lang));
    }
    this.renderRealtime(panel, a, t);
    if (showActive) {
      const section = node(panel, 'section', 'ad-task-section');
      node(section, 'h4', '', table.activeTasks);
      const rows = node(section, 'ul', 'ad-task-list');
      for (const task of active) {
        const row = node(rows, 'li', 'ad-task-row');
        row.dataset.taskId = task.id;
        const selected = task.id === t?.id;
        row.dataset.selected = String(selected);
        node(row, 'div', 'ad-task-name', taskLabel(task));
        const meta = node(row, 'div', 'ad-badges ad-task-meta');
        node(meta, 'span', '', table.roles[task.role]);
        const [text, tone] = task.status === 'needs' ? needsBadge(task, this.lang) : taskBadge(task.status, this.lang);
        node(meta, 'span', 'ad-badge', text).dataset.mode = tone;
        if (task.attention === 'needs' && task.status !== 'needs') {
          const [text, tone] = needsBadge(task, this.lang);
          node(meta, 'span', 'ad-badge', text).dataset.mode = tone;
        }
        node(meta, 'span', '', task.sender ? table.sender + ' · ' + task.sender : table.sender + ' · ' + table.notRecorded);
        const taskPulse = pulseLabel(task, this.lang);
        if (taskPulse) {
          const pulseEl = node(row, 'div', 'ad-task-pulse', taskPulse);
          pulseEl.dataset.field = table.pulse;
        }
        if (a.agent === 'gemini' && task.role === 'executor' && task.model)
          node(row, 'div', 'ad-task-model', table.model + ' ' + task.model);
        const actions = node(row, 'div', 'ad-links');
        const select = button(actions, 'ad-link', table.switchLog, () => {
          this.detailTaskId = task.id;
          this.renderActor(a, true);
        });
        select.setAttribute('aria-pressed', String(selected));
        select.dataset.detailControl = 'log:' + task.id;
        const open = button(actions, 'ad-link', table.openCard, () => this.openNote(task.card));
        open.disabled = !task.card;
        open.dataset.detailControl = 'card:' + task.id;
      }
      rows.scrollTop = taskScrollTop || 0;
    }
    const title = t ? taskLabel(t) : (a.localWork ? table.emptyLocal : table.emptyIdle);
    node(panel, t ? 'h4' : 'p', t ? 'ad-task-title' : 'ad-task-empty', title);
    const fieldRows = [];
    if (t) {
      fieldRows.push([
        table.taskSource,
        t.source === 'python' ? table.sourcePython : t.source === 'database' ? table.sourceDatabase : table.sourceCheckpoint
      ]);
      fieldRows.push([table.sender, t.sender ? format(table.senderBy, { name: t.sender }) : table.notRecorded]);
      if (t.model) fieldRows.push([table.model, t.model]);
      if (t.round) fieldRows.push([table.round, format(table.roundN, { n: t.round })]);
      fieldRows.push([table.execState, table.states[t.state] || t.state, t.mode || 'idle']);
      fieldRows.push([
        table.review,
        table.reviews[t.review] || table.notRecorded,
        { pending: 'review', failed: 'needs', passed: 'passed' }[t.review] || 'idle'
      ]);
      fieldRows.push([table.recentUpdate, clockTime(t.updated, this.lang)]);
    }
    if (a.agent === 'gemini' && a.activity) {
      fieldRows.push([table.localRecord, activityLabel(a.activity, this.lang)]);
    }
    if (fieldRows.length) {
      const list = node(panel, 'dl', 'ad-fields');
      for (const [label, value, tone] of fieldRows) {
        node(list, 'dt', '', label);
        const dd = node(list, 'dd', '');
        if (tone) node(dd, 'span', 'ad-badge', value || table.notRecorded).dataset.mode = tone;
        else dd.textContent = value || table.notRecorded;
      }
    }
    const links = node(panel, 'div', 'ad-links');
    if (t?.card) {
      if (!showActive || !active.some(task => task.id === t.id))
        button(links,'ad-link',table.openTaskCard,() => this.openNote(t.card));
      if (t.interactionAnchor || t.transcript)
        button(links,'ad-link',table.progress,() => this.openNote(t.interactionAnchor ? t.card : t.transcript,t.interactionAnchor));
    }
    if (hasLogArea) {
      if (keepLog) panel.append(this.logArea);
      else {
        this.logFile = t.log;
        this.logArea = node(panel, 'details', 'ad-log');
        node(this.logArea, 'summary', '', table.liveOutput).dataset.detailControl = 'output';
        this.output = node(this.logArea, 'pre', 'ad-output', t.log ? table.waitingOutput : table.noOutput);
        this.logArea.ontoggle = () => {
          if (this.logArea?.open && this.details.open) this.startLog();
          else this.endTail();
        };
      }
      this.logArea.open = !!openLog;
      if (openLog) this.startLog();
    }
    if (focused) [...d.querySelectorAll('[data-detail-control]')]
      .find(control => control.dataset.detailControl === focused)?.focus({ preventScroll: true });
    d.scrollTop = scrollTop;
  }
  startLog() {
    if (this.tailToken || !this.logFile) return;
    this.logText = '';
    this.tailToken = this.plugin.tail(this.logFile, (chunk) => {
      if (chunk.message) {
        this.output.textContent = chunk.message;
        return;
      }
      if (chunk.reset) this.logText = '';
      this.logText += chunk.text;
      const bytes = Buffer.from(this.logText, 'utf8');
      if (bytes.length > 65536) {
        let i = bytes.length - 65536;
        while ((bytes[i] & 0xc0) === 0x80) i++;
        this.logText = bytes.subarray(i).toString('utf8');
      }
      const stick = this.output.scrollHeight - this.output.clientHeight - this.output.scrollTop < 26;
      this.output.textContent =
        this.logText.split(/\r?\n/).map(line => this.plugin.art.logLine(line, this.lang)).join('\n') ||
        this.table.waitingOutput;
      if (stick) this.output.scrollTop = this.output.scrollHeight;
    });
  }
  endTail() {
    if (this.tailToken) this.plugin.endTail(this.tailToken);
    this.tailToken = 0;
  }
  stopLog() {
    this.endTail();
    if (this.logArea) this.logArea.ontoggle = null;
    this.logArea = null;
    this.logFile = null;
    this.logText = '';
  }
  async openNote(file, anchor) {
    const target = this.app.vault.getAbstractFileByPath(file);
    if (!(target instanceof TFile)) {
      new Notice(this.table.noteMoved);
      return;
    }
    this.details.close();
    if (this.zoom.open) {
      this.openingNote = true;
      this.zoom.close();
    }
    const ws = this.app.workspace;
    let leaf = this.plugin.rootDocuments().find((l) => l.getViewState().state?.file === file);
    if (!leaf) {
      const home = this.plugin.documentLeaf();
      if (home) ws.setActiveLeaf(home, { focus: false });
      leaf = ws.getLeaf('tab');

    }
    if (anchor) await leaf.openLinkText(file + anchor, file, {active:true});
    else await leaf.openFile(target, {active:true, eState:{scroll:0}});
    await ws.revealLeaf(leaf);
  }
  zoomLabel() {
    const table = this.table;
    const open = this.zoom?.open;
    const label = open ? table.zoomOut : table.zoomIn;
    this.zoomButton.replaceChildren();
    setIcon(this.zoomButton, open ? 'minimize-2' : 'maximize-2');
    node(this.zoomButton, 'span', '', open ? table.restore : table.zoom);
    this.zoomButton.setAttribute('aria-label', label);
    this.zoomButton.title = label;
  }
  toggleZoom() {
    if (this.zoom.open) this.zoom.close();
    else {
      this.zoom.append(this.layout);
      this.zoom.showModal();
    }
    this.zoomLabel();
  }
  async onClose() {
    this.stopLog();
    this.release?.();
    this.release = null;
    this.scene?.close();
    this.scene = null;
    if (this.details) {
      this.details.onclose = null;
      this.details.onclick = null;
      if (this.details.open) this.details.close();
    }
    if (this.zoom) {
      this.zoom.onclose = null;
      if (this.zoom.open) this.zoom.close();
    }
    this.contentEl.onkeydown = null;
    this.contentEl.replaceChildren();
    this.contentEl.classList.remove('ad-office');
    this.containerEl.classList.remove('ad-office-host');
  }
}
class TelemetryView extends ItemView {
  constructor(leaf, plugin, mode = 'trend') {
    super(leaf);
    this.plugin = plugin;
    this.mode = mode;
    this.days = 7;
    this.project = 'all';
    this.latest = null;
    this.lang = plugin?.lang || 'zh';
    this.lastRenderSig = '';
  }
  getViewType() { return this.mode === 'models' ? TELEMETRY_MODEL_TYPE : TELEMETRY_TREND_TYPE; }
  getDisplayText() { return this.mode === 'models' ? ui(this.plugin.lang).telemetryModels : ui(this.plugin.lang).telemetryTrend; }
  getIcon() { return this.mode === 'models' ? 'layers' : 'trending-up'; }
  getState() {
    return { project: this.project, days: this.days };
  }
  async setState(state, result) {
    if (state && typeof state === 'object') {
      if (typeof state.project === 'string' && state.project) this.project = state.project;
      if (typeof state.days === 'number' && state.days > 0) this.days = state.days;
    }
    await super.setState(state, result);
    if (this.latest) this.render(true);
  }
  async onOpen() {
    this.containerEl.classList.add('ad-telemetry-host');
    this.contentEl.empty();
    this.contentEl.addClass('ad-telemetry');
    this.lastRenderSig = '';
    this.unsub = this.plugin.subscribe((snap) => {
      this.latest = snap;
      this.render(false);
    });
  }
  render(force = false) {
    const now = Date.now();
    if (this.latest?.lang === 'en' || this.latest?.lang === 'zh') this.lang = this.latest.lang;
    const copy = ui(this.lang).telemetry;
    const runs = this.latest?.telemetry?.runs || [];
    let okCount = 0, fpSum = 0, inpSum = 0;
    for (const r of runs) {
      if (r.ok) okCount += 1;
      if (typeof r.firstPassScore === 'number') fpSum += r.firstPassScore;
      else if (r.firstPass === true) fpSum += 1;
      if (typeof r.inputTokens === 'number') inpSum += r.inputTokens;
    }
    const todayKey = new Date(now + 8 * 3600000).toISOString().slice(0, 10);
    const sig = `${todayKey}|${this.mode}|${this.days}|${this.project}|${runs.length}|${okCount}|${fpSum.toFixed(3)}|${inpSum}`;
    if (!force && sig === this.lastRenderSig) return;
    this.lastRenderSig = sig;

    const root = this.contentEl;
    root.empty();
    const projects = Array.from(new Set(runs.map((r) => r.project).filter(Boolean))).sort();

    const dayKeys = [];
    for (let i = this.days - 1; i >= 0; i--) {
      const d = new Date(now - i * 86400000 + 8 * 3600000);
      dayKeys.push(d.toISOString().slice(0, 10));
    }
    const cutoffDay = dayKeys[0];
    const selectedProj = projects.includes(this.project) ? this.project : 'all';
    const filtered = runs.filter((r) => r.day >= cutoffDay && (selectedProj === 'all' || r.project === selectedProj));
    const byDay = new Map(dayKeys.map((k) => [k, { calls: 0, fpKnown: 0, fpPass: 0 }]));
    for (const r of filtered) {
      const slot = byDay.get(r.day);
      if (!slot) continue;
      slot.calls += 1;
      const fpScore = typeof r.firstPassScore === 'number'
        ? r.firstPassScore
        : (typeof r.firstPass === 'boolean' ? (r.firstPass ? 1 : 0) : null);
      if (fpScore !== null) {
        slot.fpKnown += 1;
        slot.fpPass += fpScore;
      }
    }
    const series = dayKeys.map((k) => {
      const s = byDay.get(k);
      const rate = s.fpKnown > 0 ? Math.round((s.fpPass / s.fpKnown) * 100) : null;
      return { day: k, label: k.slice(5), calls: s.calls, rate };
    });

    const totalCalls = filtered.length;
    const fpScoresAll = filtered
      .map((r) => (typeof r.firstPassScore === 'number' ? r.firstPassScore : (typeof r.firstPass === 'boolean' ? (r.firstPass ? 1 : 0) : null)))
      .filter((v) => v !== null);
    const fpRateAll = fpScoresAll.length
      ? Math.round((fpScoresAll.reduce((acc, v) => acc + v, 0) / fpScoresAll.length) * 100) + '%'
      : '—';
    const inpSumAll = filtered.reduce((acc, r) => acc + (typeof r.inputTokens === 'number' && r.inputTokens > 0 ? r.inputTokens : 0), 0);
    const cachedSumAll = filtered.reduce((acc, r) => acc + (typeof r.inputTokens === 'number' && r.inputTokens > 0 && typeof r.cachedTokens === 'number' ? r.cachedTokens : 0), 0);
    const cacheRateAll = inpSumAll > 0 ? Math.round((cachedSumAll / inpSumAll) * 100) + '%' : '—';

    const toolbar = node(root, 'div', 'ad-telemetry-toolbar');
    const select = node(toolbar, 'select', 'ad-telemetry-select');
    const allOpt = node(select, 'option', '', copy.allProjects);
    allOpt.value = 'all';
    for (const p of projects) {
      const opt = node(select, 'option', '', p);
      opt.value = p;
    }
    select.value = selectedProj;
    select.onchange = () => {
      this.project = select.value;
      this.app.workspace.requestSaveLayout?.();
      this.render(true);
    };

    const kpiRow = node(toolbar, 'div', 'ad-telemetry-kpis');
    node(kpiRow, 'span', 'ad-telemetry-kpi', format(copy.calls, { n: totalCalls }));
    node(kpiRow, 'span', 'ad-telemetry-kpi', format(copy.firstPass, { v: fpRateAll }));
    if (this.mode === 'models') {
      node(kpiRow, 'span', 'ad-telemetry-kpi', format(copy.cache, { v: cacheRateAll }));
    }

    const svgNS = 'http://www.w3.org/2000/svg';
    const addSvg = (parent, tag, attrs, text) => {
      const el = root.ownerDocument.createElementNS(svgNS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      if (text !== undefined) el.textContent = text;
      parent.appendChild(el);
      return el;
    };

    if (this.mode === 'trend') {
      const chart1Wrap = node(root, 'div', 'ad-chart-wrap');
      const W = 300, H = 172, PL = 24, PR = 32, PT = 16, PB = 20;
      const CW = W - PL - PR, CH = H - PT - PB;
      const maxCalls = Math.max(1, ...series.map((s) => s.calls));
      const stepW = CW / Math.max(1, series.length);
      const barW = Math.max(4, Math.min(18, stepW * 0.56));
      const xCenter = (idx) => PL + (idx + 0.5) * stepW;
      const yRate = (v) => PT + CH - (v / 100) * CH;

      const svg = root.ownerDocument.createElementNS(svgNS, 'svg');
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.setAttribute('class', 'ad-telemetry-svg');

      for (const frac of [0, 0.5, 1]) {
        const y = PT + CH * (1 - frac);
        addSvg(svg, 'line', { x1: PL, y1: y, x2: W - PR, y2: y, class: 'ad-svg-grid' });
        addSvg(svg, 'text', { x: W - PR + 4, y: y + 3, class: 'ad-svg-axis', 'text-anchor': 'start' }, `${Math.round(frac * 100)}%`);
      }
      addSvg(svg, 'text', { x: PL - 4, y: PT + 3, class: 'ad-svg-axis', 'text-anchor': 'end' }, String(maxCalls));
      addSvg(svg, 'text', { x: PL - 4, y: PT + CH + 3, class: 'ad-svg-axis', 'text-anchor': 'end' }, '0');

      series.forEach((s, i) => {
        const cx = xCenter(i);
        if (s.calls > 0) {
          const bh = Math.max(2, (s.calls / maxCalls) * CH);
          addSvg(svg, 'rect', {
            x: (cx - barW / 2).toFixed(1),
            y: (PT + CH - bh).toFixed(1),
            width: barW.toFixed(1),
            height: bh.toFixed(1),
            rx: 2,
            class: 'ad-svg-bar-calls',
          });
        }
        if (i === 0 || i === series.length - 1 || i === Math.floor(series.length / 2)) {
          addSvg(svg, 'text', { x: cx.toFixed(1), y: H - 4, class: 'ad-svg-axis', 'text-anchor': 'middle' }, s.label);
        }
      });

      const ratePts = series
        .map((s, i) => (s.rate === null ? null : `${xCenter(i).toFixed(1)},${yRate(s.rate).toFixed(1)}`))
        .filter(Boolean);
      if (ratePts.length >= 2) {
        addSvg(svg, 'polyline', { points: ratePts.join(' '), fill: 'none', class: 'ad-svg-line-rate' });
      }
      series.forEach((s, i) => {
        if (s.rate !== null) {
          addSvg(svg, 'circle', {
            cx: xCenter(i).toFixed(1),
            cy: yRate(s.rate).toFixed(1),
            r: 2.6,
            class: 'ad-svg-dot-rate',
          });
        }
      });

      chart1Wrap.append(svg);
      const tip1 = node(chart1Wrap, 'div', 'ad-telemetry-tooltip');
      tip1.style.display = 'none';
      chart1Wrap.addEventListener('mouseleave', () => { tip1.style.display = 'none'; });
      series.forEach((s, i) => {
        const hit = addSvg(svg, 'rect', {
          x: (PL + i * stepW).toFixed(1),
          y: PT,
          width: stepW.toFixed(1),
          height: CH,
          fill: 'transparent',
          class: 'ad-svg-hit',
        });
        const text = format(copy.tooltipDay, { day: s.label, n: s.calls }) +
          (s.rate !== null ? format(copy.tooltipRate, { v: s.rate }) : '');
        const moveTip = (ev) => {
          tip1.textContent = text;
          tip1.style.display = 'block';
          const rect = chart1Wrap.getBoundingClientRect();
          const maxLeft = Math.max(4, rect.width - tip1.offsetWidth - 4);
          const left = Math.min(maxLeft, Math.max(4, ev.clientX - rect.left - tip1.offsetWidth / 2));
          tip1.style.left = `${left}px`;
          tip1.style.top = '4px';
        };
        hit.addEventListener('mouseenter', moveTip);
        hit.addEventListener('mousemove', moveTip);
      });

      const legend = node(root, 'div', 'ad-telemetry-legend');
      node(legend, 'span', 'ad-leg-calls', copy.callsLegend);
      node(legend, 'span', 'ad-leg-rate', copy.rateLegend);
    } else {
      const buckets = new Map();
      for (const r of filtered) {
        const key = `${r.agent}|${r.model}`;
        const b = buckets.get(key) || {
          agent: r.agent,
          model: r.model,
          runs: 0,
          okCount: 0,
          fpKnown: 0,
          fpPass: 0,
          inpSum: 0,
          cachedSum: 0,
        };
        b.runs += 1;
        if (r.ok) b.okCount += 1;
        const fpScore = typeof r.firstPassScore === 'number'
          ? r.firstPassScore
          : (typeof r.firstPass === 'boolean' ? (r.firstPass ? 1 : 0) : null);
        if (fpScore !== null) { b.fpKnown += 1; b.fpPass += fpScore; }
        if (typeof r.inputTokens === 'number' && r.inputTokens > 0) {
          b.inpSum += r.inputTokens;
          if (typeof r.cachedTokens === 'number') b.cachedSum += r.cachedTokens;
        }
        buckets.set(key, b);
      }
      const sorted = [...buckets.values()].sort((a, b) => b.runs - a.runs).slice(0, 6);
      if (!sorted.length) {
        node(root, 'div', 'ad-telemetry-empty', copy.empty);
      } else {
        const maxModelRuns = Math.max(1, ...sorted.map((b) => b.runs));
        const chart2Wrap = node(root, 'div', 'ad-chart-wrap');
        const W2 = 300, rowH = 30, PT2 = 8, PB2 = 8, PL2 = 8, PR2 = 8;
        const H2 = Math.max(176, PT2 + PB2 + sorted.length * rowH);
        const barAreaW = W2 - PL2 - PR2;
        const svg2 = root.ownerDocument.createElementNS(svgNS, 'svg');
        svg2.setAttribute('viewBox', `0 0 ${W2} ${H2}`);
        svg2.setAttribute('class', 'ad-telemetry-svg');

        chart2Wrap.append(svg2);
        const tipCard = node(chart2Wrap, 'div', 'ad-telemetry-tooltip-card');
        tipCard.style.display = 'none';
        chart2Wrap.addEventListener('mouseleave', () => { tipCard.style.display = 'none'; });

        sorted.forEach((b, idx) => {
          const y0 = PT2 + idx * rowH;
          const fpPct = b.fpKnown ? `${Math.round((b.fpPass / b.fpKnown) * 100)}%` : '—';
          const cachePct = b.inpSum > 0 ? `${Math.round((b.cachedSum / b.inpSum) * 100)}%` : '—';
          const okPct = b.runs > 0 ? `${Math.round((b.okCount / b.runs) * 100)}%` : '—';
          const labelText = `${b.agent} · ${b.model}`;
          const statText = format(copy.statRuns, { n: b.runs, v: fpPct });

          const rowG = addSvg(svg2, 'g', { class: 'ad-svg-hbar-row' });
          addSvg(rowG, 'rect', { x: 2, y: y0, width: W2 - 4, height: rowH - 2, rx: 4, class: 'ad-svg-hbar-bg' });
          addSvg(rowG, 'text', { x: PL2, y: y0 + 12, class: 'ad-svg-hbar-label' }, labelText.length > 24 ? labelText.slice(0, 23) + '…' : labelText);
          addSvg(rowG, 'text', { x: W2 - PR2, y: y0 + 12, class: 'ad-svg-hbar-stat', 'text-anchor': 'end' }, statText);
          addSvg(rowG, 'rect', { x: PL2, y: y0 + 17, width: barAreaW, height: 7, rx: 3.5, class: 'ad-svg-hbar-track' });

          const callW = Math.max(4, (b.runs / maxModelRuns) * barAreaW);
          addSvg(rowG, 'rect', { x: PL2, y: y0 + 17, width: callW.toFixed(1), height: 7, rx: 3.5, class: 'ad-svg-hbar-calls' });
          if (b.fpKnown > 0 && b.fpPass > 0) {
            const fpW = Math.max(2, (b.fpPass / b.fpKnown) * callW);
            addSvg(rowG, 'rect', { x: PL2, y: y0 + 19.5, width: fpW.toFixed(1), height: 2, rx: 1, class: 'ad-svg-hbar-rate' });
          }

          const hit = addSvg(rowG, 'rect', { x: 0, y: y0, width: W2, height: rowH, fill: 'transparent', class: 'ad-svg-hit' });
          hit.addEventListener('mouseenter', () => {
            tipCard.empty();
            node(tipCard, 'div', 'ad-tip-title', labelText);
            const grid = node(tipCard, 'div', 'ad-tip-grid');
            for (const [k, v] of [
              [copy.tipCalls, format(copy.tipCallsValue, { n: b.runs })],
              [copy.tipFirstPass, fpPct],
              [copy.tipCache, cachePct],
              [copy.tipSuccess, okPct],
            ]) {
              const cell = node(grid, 'div', 'ad-tip-cell');
              node(cell, 'span', 'ad-tip-k', k);
              node(cell, 'span', 'ad-tip-v', v);
            }
            tipCard.style.display = 'block';
            const wrapH = chart2Wrap.clientHeight || 150;
            const rowTopPx = (y0 / H2) * wrapH;
            const rowBottomPx = ((y0 + rowH) / H2) * wrapH;
            const cardH = tipCard.offsetHeight || 56;
            const top = rowTopPx > cardH + 6 ? rowTopPx - cardH - 4 : Math.min(wrapH - cardH - 2, rowBottomPx + 4);
            tipCard.style.top = `${Math.max(2, top)}px`;
          });
        });
      }
    }
  }
  async onClose() {
    this.unsub?.();
  }
}

module.exports = class DeckOffice extends Plugin {
  async onload() {
    if (!(this.app.vault.adapter instanceof FileSystemAdapter)) return;
    const root = this.app.vault.adapter.getBasePath();
    this.dir = path.resolve(
      root,
      this.manifest.dir || path.join(this.app.vault.configDir, 'plugins', this.manifest.id)
    );
    const localRequire = require('node:module').createRequire(path.join(this.dir, 'main.js'));
    this.art = localRequire('./office-canvas.js');
    try {
      this.atlas = this.art.loadAtlas(window, fs.readFileSync(path.join(this.dir, 'assets', 'actors.png')));
      this.atlas.ready.catch(() => new Notice(ui(this.lang).atlasError));
    } catch (e) {
      console.warn('[Agent 办公室]', e.message);
    }
    this.root = root;
    this.lang = detectVaultLang(root);
    this.listeners = new Set();
    this.workers = new Set();
    this.tailSeq = 0;
    // Desktop Obsidian enables Node in Chromium dedicated workers. Its renderer's
    // V8 platform does not implement node:worker_threads.Worker.
    this.workerURL = URL.createObjectURL(
      new Blob(
        [
          "self.onmessage=({data})=>{try{require('node:module').createRequire(data.modulePath)(data.modulePath).serveReader(self,data.root)}catch(e){self.postMessage({type:'error',message:e.message})}}"
        ],
        { type: 'text/javascript' }
      )
    );
    this.settings = (await this.loadData()) || {};
    this.dead = false;
    this.hadView = false;
    this.registerView(TELEMETRY_TREND_TYPE, (leaf) => new TelemetryView(leaf, this, 'trend'));
    this.registerView(TELEMETRY_MODEL_TYPE, (leaf) => new TelemetryView(leaf, this, 'models'));
    this.registerView(TYPE, (leaf) => new OfficeView(leaf, this));
    this.addCommand({ id: 'open-office', name: ui(this.lang).openOffice, callback: () => this.open() });
    this.addCommand({ id: 'open-telemetry', name: ui(this.lang).openTrend, callback: () => this.openTelemetry(true, 'trend') });
    this.addCommand({ id: 'open-telemetry-models', name: ui(this.lang).openModels, callback: () => this.openTelemetry(true, 'models') });
    this.addCommand({
      id: 'zoom-office',
      name: ui(this.lang).zoomOfficeCommand,
      callback: async () => {
        const l = await this.open();
        l?.view?.toggleZoom?.();
      }
    });
    this.addCommand({ id: 'restore-layout', name: ui(this.lang).restoreLayout, callback: () => this.open({ restore:true }) });
    this.registerDomEvent(window, 'beforeunload', () => {
      this.quitting = true;
    });
    this.registerEvent(this.app.workspace.on('layout-change', () => this.layoutChanged()));
    this.registerStatusBadgeObserver();
    this.app.workspace.onLayoutReady(async () => {
      if (!this.dead) filterSwitcher(this);
      if (!this.dead) this.syncStatusBadgeAttributes();
      if (this.dead) return;
      const existingOffice = this.leaves();
      const existingTelemetry = this.app.workspace.getLeavesOfType(TELEMETRY_TREND_TYPE).length ||
        this.app.workspace.getLeavesOfType(TELEMETRY_MODEL_TYPE).length;
      let settingsChanged = false;
      if (existingOffice.length) {
        this.hadView = true;
        if (!this.settings.officeInitialized) {
          this.settings.officeInitialized = true;
          settingsChanged = true;
        }
      }
      if (existingTelemetry && !this.settings.telemetryInitialized) {
        this.settings.telemetryInitialized = true;
        settingsChanged = true;
      }
      if (settingsChanged) await this.saveData(this.settings);
      if (!this.settings.officeInitialized && !this.settings.manuallyClosed && !existingOffice.length) {
        this.open({ reveal: false });
      }
      if (!this.settings.telemetryInitialized && !existingTelemetry) {
        this.openTelemetry(false);
      }
    });
  }
  syncStatusBadgeAttributes() {
    if (typeof document === 'undefined') return;
    const prefixMap = [
      ['▲', 'blocked'],
      ['●', 'in_progress'],
      ['✓', 'completed'],
      ['○', 'open'],
      ['⟳', 'async'],
      ['⏸', 'deferred'],
      ['✔', 'closed'],
      ['✕', 'cancelled']
    ];
    const resolveStatus = (text) => {
      const trimmed = String(text || '').trim();
      for (const [sym, key] of prefixMap) {
        if (trimmed.startsWith(sym)) return key;
      }
      return '';
    };
    for (const el of document.querySelectorAll('.bases-table-cell[data-property="formula.status_badge"] .bases-rendered-value, .bases-table-cell[data-property="formula.current_badge"] .bases-rendered-value')) {
      const st = resolveStatus(el.textContent);
      if (st) {
        if (el.getAttribute('data-ad-status') !== st) el.setAttribute('data-ad-status', st);
      } else if (el.hasAttribute('data-ad-status')) {
        el.removeAttribute('data-ad-status');
      }
    }
    for (const callout of document.querySelectorAll('.callout[data-callout="ad-status"]')) {
      const titleEl = callout.querySelector('.callout-title-inner');
      const st = resolveStatus(titleEl ? titleEl.textContent : '');
      if (st) {
        if (callout.getAttribute('data-ad-status') !== st) callout.setAttribute('data-ad-status', st);
      } else if (callout.hasAttribute('data-ad-status')) {
        callout.removeAttribute('data-ad-status');
      }
    }
  }
  registerStatusBadgeObserver() {
    if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return;
    let timer = null;
    const schedule = () => {
      if (timer || this.dead) return;
      timer = setTimeout(() => {
        timer = null;
        if (!this.dead) this.syncStatusBadgeAttributes();
      }, 120);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    this.register(() => {
      if (timer) clearTimeout(timer);
      observer.disconnect();
    });
  }
  async openTelemetry(reveal = true, focusMode = 'trend') {
    const ws = this.app.workspace;
    for (const old of ws.getLeavesOfType(TELEMETRY_LEGACY_TYPE)) {
      old.detach();
    }
    let trendLeaf = ws.getLeavesOfType(TELEMETRY_TREND_TYPE)[0];
    let modelLeaf = ws.getLeavesOfType(TELEMETRY_MODEL_TYPE)[0];
    if (!reveal) {
      if (trendLeaf || modelLeaf) return trendLeaf || modelLeaf;
      if (this.settings.telemetryInitialized) return null;
    }
    let createdSplit = false;
    if (!trendLeaf) {
      if (modelLeaf?.parent && typeof ws.createLeafInParent === 'function') {
        trendLeaf = ws.createLeafInParent(modelLeaf.parent, 0);
      } else {
        const rightChildren = ws.rightSplit?.children || [];
        const anchor = rightChildren.at(-1)?.children?.[0];
        if (anchor && typeof ws.createLeafBySplit === 'function') {
          trendLeaf = ws.createLeafBySplit(anchor, 'horizontal', false);
        } else {
          trendLeaf = ws.getRightLeaf(true) || ws.getRightLeaf(false);
        }
        createdSplit = Boolean(trendLeaf);
      }
      if (trendLeaf) {
        await trendLeaf.setViewState({ type: TELEMETRY_TREND_TYPE, active: reveal && focusMode === 'trend' });
        trendLeaf.setPinned?.(true);
      }
    }
    if (!modelLeaf && trendLeaf) {
      if (trendLeaf.parent && typeof ws.createLeafInParent === 'function') {
        modelLeaf = ws.createLeafInParent(trendLeaf.parent, -1);
      } else {
        modelLeaf = ws.getRightLeaf(false);
      }
      if (modelLeaf) {
        await modelLeaf.setViewState({ type: TELEMETRY_MODEL_TYPE, active: reveal && focusMode === 'models' });
        modelLeaf.setPinned?.(true);
      }
    }
    if ((trendLeaf || modelLeaf) && !this.settings.telemetryInitialized) {
      this.settings.telemetryInitialized = true;
      await this.saveData(this.settings);
    }
    if (createdSplit) {
      const anchorLeaf = trendLeaf || modelLeaf;
      const parentSplit = anchorLeaf?.parent?.parent;
      const sibs = parentSplit?.children;
      if (Array.isArray(sibs) && sibs.length >= 2) {
        const upper = sibs[0];
        const lower = anchorLeaf.parent;
        if (upper && lower && upper !== lower) {
          upper.setDimension?.(62);
          lower.setDimension?.(38);
          ws.requestSaveLayout?.();
        }
      }
    }
    const targetLeaf = focusMode === 'models' ? (modelLeaf || trendLeaf) : (trendLeaf || modelLeaf);
    if (targetLeaf && reveal) {
      if (ws.rightSplit?.collapsed) ws.rightSplit.expand?.();
      await ws.revealLeaf(targetLeaf);
      ws.setActiveLeaf(targetLeaf, { focus: true });
    }
    return targetLeaf;
  }
  leaves() {
    return this.app.workspace.getLeavesOfType(TYPE);
  }
  rootDocuments() {
    const documents = [];
    this.app.workspace.iterateRootLeaves(leaf => {
      if (leaf.getViewState().type === 'markdown') documents.push(leaf);
    });
    return documents;
  }
  documentLeaf() {
    const documents = this.rootDocuments();
    const dashboards = this.lang === 'en' ? ['Dashboard.md', '工作台.md'] : ['工作台.md', 'Dashboard.md'];
    return dashboards.map(name => documents.find(l => l.getViewState().state?.file === name))
      .find(Boolean) || documents[0] ||
      this.app.workspace.getMostRecentLeaf(this.app.workspace.rootSplit);
  }
  isDocked(leaf) {
    const { leftSplit } = this.app.workspace;
    const group = leaf?.parent;
    return group?.parent === leftSplit && leftSplit.children.at(-1) === group && group.children.length === 1;
  }
  layoutChanged() {
    if (this.dead || this.quitting || this.opening) return;
    const list = this.leaves();
    if (list.length) {
      this.hadView = true;
      const preferred = list.find(leaf => this.isDocked(leaf)) || list[0];
      for (const extra of list) if (extra !== preferred) extra.detach();
      return;
    }
    if (this.hadView && !this.closeTimer) {
      this.closeTimer = setTimeout(() => {
        this.closeTimer = null;
        if (!this.dead && !this.quitting && !this.opening && !this.leaves().length) {
          this.hadView = false;
          this.rememberClosed(true);
        }
      }, 180);
    }
  }
  rememberClosed(value) {
    if (Boolean(this.settings.manuallyClosed) === value) return;
    this.settings.manuallyClosed = value;
    return this.saveData(this.settings);
  }
  open(options = {}) {
    if (this.opening) return this.opening;
    this.opening = this.place(options)
      .catch((e) => {
        console.error('[Agent 办公室]', e);
        new Notice(ui(this.lang).officeFailed + e.message);
      })
      .finally(() => {
        this.opening = null;
      });
    return this.opening;
  }
  async place({ restore = false, reveal = true }) {
    clearTimeout(this.closeTimer);
    this.closeTimer = null;
    const ws = this.app.workspace;
    const old = this.leaves();
    const wasCollapsed = ws.leftSplit.collapsed;
    const prior = ws.activeLeaf;
    const applyDefaultLayout = restore || !this.settings.officeInitialized;
    let leaf = restore ? old.find(candidate => this.isDocked(candidate)) : (old.find(candidate => this.isDocked(candidate)) || old[0]);
    const created = !leaf;
    if (!leaf) {
      leaf = ws.getLeftLeaf(true);
      if (!this.isDocked(leaf)) {
        leaf?.detach();
        const anchor = ws.leftSplit.children.at(-1)?.children?.[0];
        if (anchor) leaf = ws.createLeafBySplit(anchor, 'horizontal', false);
      }
      if (!this.isDocked(leaf)) {
        leaf?.detach();
        throw new Error(ui(this.lang).dockFailed);
      }
      try {
        await leaf.setViewState({ type:TYPE, state:old[0]?.getViewState().state || {}, active:false });
      } catch (error) {
        leaf.detach();
        throw error;
      }
      leaf.setPinned(true);
    }
    for (const duplicate of old) if (duplicate !== leaf) duplicate.detach();
    const focusLeaf = old.includes(prior) && prior !== leaf ? this.documentLeaf() : prior;
    if (applyDefaultLayout && (created || restore)) {
      const layout = ws.getLayout();
      layout.left.width = 360;
      layout.left.collapsed = reveal ? false : wasCollapsed;
      if (layout.left.children.length === 2) {
        layout.left.children[0].dimension = 55;
        layout.left.children[1].dimension = 45;
      }
      if (focusLeaf) layout.active = focusLeaf.id;
      await ws.changeLayout(layout);
      leaf = this.leaves().find(candidate => this.isDocked(candidate)) || this.leaves()[0];
    }
    if (!leaf) throw new Error(ui(this.lang).layoutMissing);
    if (reveal) {
      await ws.revealLeaf(leaf);
      ws.setActiveLeaf(leaf, { focus: true });
    } else if (wasCollapsed && !ws.leftSplit.collapsed) {
      ws.leftSplit.collapse();
    }
    this.settings.officeInitialized = true;
    await this.rememberClosed(false);
    ws.requestSaveLayout();
    this.hadView = true;
    return leaf;
  }
  subscribe(fn) {
    this.listeners.add(fn);
    if (!this.worker) this.startWorker();
    if (this.latest) fn(this.latest);
    return () => {
      this.listeners.delete(fn);
      if (!this.listeners.size) this.stopWorker();
    };
  }
  startWorker() {
    const w = new window.Worker(this.workerURL, { name: 'AgentDeck office reader' });
    this.worker = w;
    this.workers.add(w);
    w.onmessage = ({ data: msg }) => {
      if (msg.type === 'closed') {
        this.disposeWorker(w);
        return;
      }
      if (w !== this.worker) return;
      if (msg.type === 'snapshot') {
        this.latest = msg.snapshot;
        this.handleAlerts(msg.snapshot);
        for (const fn of this.listeners) fn(msg.snapshot);
      } else if ((msg.type === 'tail' || msg.type === 'tailError') && msg.token === this.tailSeq)
        this.logListener?.(msg);
      else if (msg.type === 'error') this.readerError(msg.message);
    };
    w.onerror = (e) => {
      if (this.worker === w) this.readerError(e.message);
    };
    w.postMessage({ modulePath: path.join(this.dir, 'reader.cjs'), root: this.root });
  }
  handleAlerts(snap) {
    const alerts = snap?.pendingAlerts;
    if (!alerts) return;
    if (!this.seenAlertIds) {
      this.seenAlertIds = new Set([
        ...(alerts.handoffs || []).map((h) => h.id),
        ...(alerts.stagedCommands || []).map((c) => c.id),
      ]);
      return;
    }
    const notifyItem = (title, body, copyCmd) => {
      const frag = document.createDocumentFragment();
      const wrap = document.createElement('div');
      wrap.className = 'ad-notice-wrap';
      const head = document.createElement('div');
      head.className = 'ad-notice-title';
      head.textContent = title;
      const desc = document.createElement('div');
      desc.className = 'ad-notice-body';
      desc.textContent = body;
      wrap.append(head, desc);
      if (copyCmd) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ad-notice-copy';
        btn.textContent = ui(this.lang).copyCommand;
        btn.onclick = () => {
          navigator.clipboard?.writeText(copyCmd).then(() => new Notice(ui(this.lang).copied)).catch(() => {});
        };
        wrap.append(btn);
      }
      frag.append(wrap);
      new Notice(frag, 12000);
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try { new Notification(title, { body }); } catch {}
      }
    };
    for (const h of alerts.handoffs || []) {
      if (this.seenAlertIds.has(h.id)) continue;
      this.seenAlertIds.add(h.id);
      notifyItem(`${ui(this.lang).webHandoff} ${h.code || h.taskId}`, h.summary, h.copyCmd);
    }
    for (const c of alerts.stagedCommands || []) {
      if (this.seenAlertIds.has(c.id)) continue;
      this.seenAlertIds.add(c.id);
      notifyItem(ui(this.lang).stagedCommand, `${c.purpose}：${c.command}`, c.copyCmd);
    }
  }
  readerError(message) {
    console.warn('[Agent 办公室]', message);
    const latest = this.latest || { actors: [], tasks: [], health: {} };
    this.latest = { ...latest, health: { ...latest.health, raw: 'stale', rawError: message } };
    for (const fn of this.listeners) fn(this.latest);
  }
  tail(file, cb) {
    this.logListener = cb;
    const token = ++this.tailSeq;
    this.worker?.postMessage({ type: 'tail', file, token });
    return token;
  }
  endTail(token) {
    if (this.tailSeq === token) {
      this.logListener = null;
      this.worker?.postMessage({ type: 'tail', token: ++this.tailSeq });
    }
  }
  stopWorker() {
    const w = this.worker;
    this.worker = null;
    this.logListener = null;
    this.latest = null;
    if (w) {
      w.postMessage({ type: 'close' });
      w.deadline = setTimeout(() => this.disposeWorker(w), 1500);
    }
  }
  disposeWorker(w) {
    clearTimeout(w.deadline);
    w.onmessage = w.onerror = null;
    w.terminate();
    this.workers.delete(w);
  }
  onunload() {
    this.dead = true;
    clearTimeout(this.closeTimer);
    this.listeners?.clear();
    this.stopWorker();
    for (const w of this.workers || []) this.disposeWorker(w);
    if (this.workerURL) URL.revokeObjectURL(this.workerURL);
  }
};
