---
title: System Architecture
read-when: Locating AgentDeck state hub vs target workspace boundaries, single-card control, or Remote MCP read-only virtual docs/SSH probes.
covers-files: [".agentdeck/AGENTDECK-WORKFLOW.md",".agentdeck/SUBAGENT-DISPATCH.md",".agentdeck/agent_dispatch.py",".agentdeck/core/src/mcp/server.ts",".agentdeck/core/src/mcp/remote-tools.ts",".obsidian/plugins/deck-office/*"]
updated-at: 2026-12-01T19:32:00.000Z
---

# System Architecture

The AgentDeck hub holds the task and lease DB. The Obsidian vault holds cards, raw evidence, and the workbench. Those roots can coincide. See the [workflow](../../AGENTDECK-WORKFLOW.md#hub-workspace-vault-and-state) for root overrides. Project code, deliverables, and context belong in the target workspace.

Hub and workspace MCP connections share the hub DB and use the target workspace to resolve paths and approved checks. Remote MCP exposes the read-only `AgentDeck-Docs` virtual workspace and configured SSH read-only probes. The workbench and Deck Office read cards, raw runs, and the hub DB.

- **Deck Core** (`.agentdeck/core/`): the engine — CLI (`deck`), `agentdeck` MCP server, adapters, SQLite, telemetry, rollback.
- **Deck Office** (`.obsidian/plugins/deck-office/`): the Obsidian workbench UI for cards, quota seats, and task rendering.
- **Runtime state** (`.agentdeck/state/` by default) holds card policy, checks, local routing configuration, and SQLite. Tracked context is kept with the project it describes.