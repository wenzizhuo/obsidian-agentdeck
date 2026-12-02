---
title: Project Decisions
read-when: Understanding hub-vs-workspace split, card/command routing, short codes, or workspace check approval boundaries.
covers-files: [".mcp.json",".agents/mcp_config.json",".agentdeck/core/.mcp.json",".agentdeck/core/.agents/mcp_config.json",".agentdeck/state/checks.json",".agentdeck/state/checks-by-workspace/*.json"]
updated-at: 2026-12-01T19:32:00.000Z
---

# Project Decisions

- Separate the hub (`AGENTDECK_HUB_ROOT`) from the target checkout (`AGENTDECK_WORKSPACE_ROOT`). Hub MCP, workspace MCP, and edit hooks share the hub lease DB.
- Single-agent Python cards and cross-agent delegations use their respective card/command-staging entry points and reuse original `task_id`s.
- Approved checks use the workspace-specific mapping under `.agentdeck/state/checks-by-workspace/`, with the hub's `checks.json` as fallback.
- One MCP server identity (`agentdeck`) and one CLI (`deck`, alias `agentdeck`) are used across hub and workspace instances.
- Daily context navigation enters via `.agentdeck/state/context/MAP.md`.