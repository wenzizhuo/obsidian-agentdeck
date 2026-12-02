<div align="center">

# AgentDeck

**以 Obsidian 为控制面、Markdown 原生落盘的本地多 Agent 工程协同工作台。**

[English](./README.md) · [简体中文](./README_zh.md) · [5 分钟快速上手](./docs/zh/01-quick-start.md) · [Tailscale 远端接入](./docs/zh/02-remote-tailscale.md) · [英文 Demo Vault](./docs/demo-vault/en/Dashboard.md) · [中文 Demo Vault](./docs/demo-vault/zh/工作台.md)

</div>

---

AgentDeck 把你的 **Obsidian** 仓库变成人类可读的工程控制面（**Deck Board**），背后由严谨的本地协调内核（**Deck Core**）与零公网 IP 加密中继网关（**Deck Relay**）驱动。你可以在手机或云端网页 AI 上梳理方案并远程下单，由本机的 `codex`、`claude`、`agy`（Antigravity CLI）、`dsh` 或任意自定义 CLI 在文件租约与回滚锚点保护下安全落地，所有过程与回执自动沉淀在本地纯 Markdown 任务卡中。

> **关于 Deck Office**：`.obsidian/plugins/deck-office/` 是**严格只读、完全可选**的像素办公室侧边栏与遥测 HUD（*Optional HUD*）。不启用它也可以完整运行全部核心调度、安全门禁与云端协同功能。

---

## 为什么需要 AgentDeck？

| 多终端直连 AI 时的常见痛点 | AgentDeck 的工程化解法 |
|---|---|
| **上下文碎片化，换个终端就失忆** | 围绕单张主任务卡（`断点摘要.md` / `Summary.md`）沉淀目标、进展与 `MAP.md` 共享上下文索引，换端接力不丢状态。 |
| **多个 Agent 并发改同一批文件互相覆盖** | **Deck Core** 强制先申请窄路径文件租约（`claim` / `heartbeat` / `release`），配合派单前门禁与 Git Worktree 隔离。 |
| **高危命令盲跑、改坏代码难回退** | 重型或有副作用命令先**暂存（Stage）**待人工确认；每次写派单自动生成**回滚锚点**（`deck rollback --dry-run` / `--apply`）。 |
| **被特定厂商或模型绑死** | `agents.yaml` / `agents.local.yaml` **完全模型中立**，零内置模型偏好，自由接入任意 CLI、别名、强度档位与额度快照。 |
| **想在云端网页远程控本机，又不敢开公网端口** | **Deck Relay**（`deck remote-mcp`）仅监听 `127.0.0.1`，通过 **Tailscale Serve/Funnel** + 内置 **OAuth 2.1 (PKCE)** 安全穿透。 |
| **协议头与长日志堆满笔记，阅读体验差** | `[DONE \| IMPLEMENTATION]` 等 Contract v1 回执头自动渲染为紧凑语义胶囊条 `.ad-receipt`，长回复与归档文本自动收入可折叠 `[!ad-reply]-` / `[!ad-attachment]-` 块。 |

---

## 系统全景架构

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/architecture-zh-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/architecture-zh-light.png">
  <img src="./docs/assets/architecture-zh-dark.png" alt="AgentDeck 系统架构图">
</picture>

1. **Deck Core（`.agentdeck/core/`）** — 本地 SQLite 任务台账、`deck` / `agentdeck` CLI、本地 MCP 服务、派单前门禁、并发文件租约、回滚锚点、隐私审计与 **SSH 只读算力节点探针**。
2. **Deck Relay（`deck remote-mcp`）** — 基于 Streamable HTTP + OAuth 2.1 的远端网关（`Web = Brain, Local = Hand`），通过 **Tailscale Serve/Funnel** 接入。
3. **Deck Board（Obsidian Vault）** — 纯 Markdown 任务卡、`工作台.md` / `Dashboard.md`、Obsidian Bases 表格（`任务索引.base` / `Tasks.base`）与 `agentdeck-visual.css`。
4. **Deck Office *（可选 HUD）*** — 只读 Obsidian 伴随插件，提供工位状态小人、实时输出尾部、额度仪表盘与 7 日遥测趋势图。

---

## 工程安全闭环

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/safety-loop-zh-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/safety-loop-zh-light.png">
  <img src="./docs/assets/safety-loop-zh-dark.png" alt="AgentDeck 工程安全闭环流程图">
</picture>

每一次写权限派单都经过 5 道确定性防线：
1. **Card Gate（任务卡准入）** — 非微小改动必须绑定活跃任务卡（`card-policy.json`）。
2. **File Lease（文件租约）** — 修改前必须声明窄路径 `claim`，重叠租约立即拦截。
3. **Preflight（派单前门禁）** — 9 项阻断校验覆盖工作区合法性、必选 `scope`、非隔离写时的 Git 工作区干净度与额度阈值。
4. **Rollback Anchor（回滚锚点）** — 执行前记录 Git patch/commit 或文件系统快照，随时可通过 `deck rollback` 预览并一键还原。
5. **Independent Verification（独立核验）** — 依赖所有者白名单 `checks.json`（`run_check`）、Contract v1 结构化回执及发布前 `deck audit-privacy` 零告警门禁。

---

## 5 分钟快速上手

### 1. 直接打开内置脱敏 Demo Vault 体验
克隆仓库后，在 Obsidian 中直接打开 `docs/demo-vault/zh`（或英文版 `docs/demo-vault/en`），并在 *设置 → 外观 → CSS 代码片段* 开启 **`agentdeck-visual`**，即可立刻查看覆盖 `in_progress`、`async`、`completed`、`blocked` 四种状态的真实工程卡片。

### 2. 初始化你自己的控制面
环境要求：**Node.js >= 24**、**Python >= 3.10**（安装 `PyYAML`）、**Git**、**Obsidian** 以及至少一个已安装的 Agent CLI（`codex`、`claude`、`agy`、`dsh`）。

```bash
git clone https://github.com/wenzizhuo/obsidian-agentdeck.git
cd obsidian-agentdeck
npm --prefix .agentdeck/core install

# 初始化中文工作台（工作台.md、项目/、其他任务/、任务索引.base）
node .agentdeck/core/bin/agentdeck.mjs init --lang zh

# 或初始化英文工作台（Dashboard.md、Projects/、Inbox/、Tasks.base）
node .agentdeck/core/bin/agentdeck.mjs init --lang en
```

---

## 三层阶梯教程

| 层级 | 中文指南 | English | 内容涵盖 |
|---|---|---|---|
| **第一层：本地入门** | [01-quick-start.md](./docs/zh/01-quick-start.md) | [01-quick-start.md](./docs/en/01-quick-start.md) | Obsidian + CLI 5 分钟接入、Demo Vault、自定义 `agents.yaml` 与可配置 `numbering` 编号规则 |
| **第二层：云端协同** | [02-remote-tailscale.md](./docs/zh/02-remote-tailscale.md) | [02-remote-tailscale.md](./docs/en/02-remote-tailscale.md) | Tailscale Serve/Funnel 配置、内置 OAuth 2.1 鉴权、后台守护启动与网页端接力 |
| **第三层：进阶运维** | [03-advanced.md](./docs/zh/03-advanced.md) | [03-advanced.md](./docs/en/03-advanced.md) | SSH 远端只读探针、`checks.json` 审批检查、回滚锚点、隐私审计与可选 Deck Office HUD |
| **参与贡献** | — | [CONTRIBUTING.md](./CONTRIBUTING.md) | 回归测试门禁、脱敏规范与 PR 提交流程 |

---

## 操作系统支持现状

| 平台 | 支持等级 | 说明 |
|---|---|---|
| **Windows** | **Tier-1 一等支持** | 主力真机验证环境（`windowsHide` 无闪窗、任务计划程序静默后台、PowerShell/Git Bash 与桌面端 Obsidian）。 |
| **macOS** | **Experimental（实验支持）** | Deck Core CLI、MCP、OAuth、`launchd`、SSH 探针与 Node/Python 单测原生可跑；桌面端自动化视觉回归尚在补齐。 |
| **Linux** | **Experimental（实验支持）** | Deck Core CLI、`systemd --user`、SSH 探针与全量单测原生可跑；桌面端 Obsidian 视觉截图以 Windows 验证为主。 |

---

## 致谢与开源协议

- **开源协议**：本项目基于 [MIT License](./LICENSE) 发布。
- **上游致谢与来源说明**：Deck Core（`.agentdeck/core/`）及 Deck Office 展示层部分代码衍生自 MIT 协议的上游开源项目，`.obsidian/plugins/deck-office/assets/` 中的 Q 版角色图集为 AgentDeck 原创生成。完整上游项目名称、版权声明与源码追溯请参阅 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
