---
title: Collaboration & Regression Conventions
read-when: Before modifying AgentDeck source code, MCP schemas, or running full regression checks.
covers-files: ["AGENTS.md","CLAUDE.md",".agentdeck/AGENTDECK-WORKFLOW.md",".agentdeck/SUBAGENT-DISPATCH.md",".agentdeck/test_agent_dispatch.py",".agentdeck/test_office_reader.cjs",".agentdeck/core/package.json",".agentdeck/core/src/core/later.ts",".agentdeck/core/src/core/hooks.ts",".agentdeck/core/src/core/tasks.ts",".agentdeck/core/src/core/privacy-audit.ts",".agentdeck/core/src/mcp/remote-targets.ts",".agentdeck/agent_dispatch.py",".agentdeck/core/test/core/windows-hide.test.ts"]
updated-at: 2026-12-01T19:32:00.000Z
---

# Collaboration & Regression Conventions

Use the [daily playbook](../../SKILL.md) for CLI operations, the [workflow](../../AGENTDECK-WORKFLOW.md) for Hop-1 and preflight, and the [dispatch spec](../../SUBAGENT-DISPATCH.md) for Hop-2.

- **Schema and documentation.** Update the MCP inventory in [api.md](./api.md) and the affected guides with implementation changes. The docs guard lists both MCP surfaces through the registered servers, checks CLI help and preflight codes, and enforces instruction size and model neutrality.
- **Full regression suite.** Use matching approved checks when available. The project-root commands are:
  - `npm --prefix .agentdeck/core run typecheck`
  - `npm --prefix .agentdeck/core test`
  - `python -B -X utf8 -m unittest discover -s .agentdeck -p test_agent_dispatch.py -v`
  - `node --test .agentdeck/test_office_reader.cjs`
  - `deck audit-privacy --root . --scope git` and `deck audit-privacy --root . --scope release`
  - `git diff --check HEAD`
- **Windows No-Console Rule**: All Node `spawn`/`spawnSync`/`execFile`/`execFileSync` calls MUST pass `windowsHide: true`, and all Python `subprocess.Popen`/`subprocess.run` calls MUST pass `creationflags=CREATE_NO_WINDOW`. Enforced by `.agentdeck/core/test/core/windows-hide.test.ts`.
- **Path & Privacy Rule**: Repository files must not embed owner-specific absolute paths, host aliases, account names, or GPU identifiers; machine-local values belong in `.agentdeck/state/*.local.json` and pass `deck audit-privacy`.