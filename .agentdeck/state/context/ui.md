---
title: Obsidian Workbench & Task Notes
read-when: Modifying Vault workbench, Deck Office plugin, 任务索引.base, CSS snippets, or task-card layout/rendering.
covers-files: ["工作台.md","任务索引.base",".obsidian/app.json",".obsidian/workspace.json",".obsidian/snippets/agentdeck-visual.css",".agentdeck/core/src/core/workbench.ts",".agentdeck/core/src/core/task-notes.ts",".agentdeck/core/src/core/task-routing.ts",".agentdeck/agent_dispatch.py",".agentdeck/templates/断点摘要模板.md",".obsidian/plugins/deck-office/*",".obsidian/plugins/deck-office/assets/*",".obsidian/community-plugins.json",".agentdeck/test_office_reader.cjs",".agentdeck/core/src/core/card_codes.py",".agentdeck/core/src/core/task-codes.ts",".agentdeck/state/project-routing.example.json",".agentdeck/test_agent_dispatch.py"]
updated-at: 2026-12-01T19:32:00.000Z
---

# Obsidian Workbench & Task Notes

Cards use `Projects/` or `Inbox/` in English and `项目/` or `其他任务/` in Chinese. The project router selects the folder. The shared numbering policy and the Python/TypeScript allocators select the code.

- **Workbench and Base.** `Dashboard.md` / `工作台.md` embeds `Tasks.base` / `任务索引.base` for current, recent, per-project, and all-task views. `workbench.ts` updates `<!-- ad:dashboard-stats -->` and `<!-- ad:projects -->`. The CSS uses Obsidian theme variables.
- **Card layout and history.** `task-notes.ts` and `agent_dispatch.py` render the localized overview, details, evidence, and dated entries under `# Progress and Execution History` / `# 进展与执行记录` (`<!-- ad:interactions -->`). The Deck Office progress link targets that section.
- **Deck Office.** The reader reports seats for configured agents. Only `in_progress` (runtime `running`) counts toward active workstations. `.agentdeck/test_office_reader.cjs` exercises the reader.