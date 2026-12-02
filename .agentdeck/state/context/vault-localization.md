---
title: Vault language and starter files
read-when: Changing deck init, bilingual card paths, card rendering, or the dashboard.
covers-files: [".agentdeck/core/src/core/i18n.json",".agentdeck/core/src/core/setup.ts",".agentdeck/core/src/core/workbench.ts",".agentdeck/core/src/core/task-notes.ts",".agentdeck/core/src/mcp/remote-write-tools.ts",".agentdeck/agent_dispatch.py"]
updated-at: 2026-12-01T19:32:00.000Z
---

New setup via `deck init --lang en` or `deck init --lang zh` records `lang` in the state directory's `deck.config.json` and scaffolds missing vault files. Setup falls back to English when language is otherwise unresolved. Runtime resolution uses an explicit language where supported, then `AGENTDECK_LANG`, state config, and recognizable vault layout (English first if both exist). With no signal, runtime rendering falls back to Chinese for existing vault compatibility. Deck Office reads the vault's local config. Both folder layouts remain discoverable. The history heading is `Progress and Execution History` or `进展与执行记录`. Follow the [workflow language split](../../AGENTDECK-WORKFLOW.md#contract-v1) for human-facing and agent-facing text.
