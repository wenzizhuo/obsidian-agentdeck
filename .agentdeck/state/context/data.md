---
title: Data & Storage
read-when: Inspecting task cards, raw artifacts/prompts, SQLite schema, status-contract, rollback anchors, or telemetry backfill.
covers-files: [".agentdeck/agent_dispatch.py",".agentdeck/status-contract.json",".agentdeck/telemetry-shared.cjs",".agentdeck/core/src/db/schema.sql",".agentdeck/core/src/core/database.ts",".agentdeck/core/src/core/status-contract.ts",".agentdeck/core/src/core/card-lineage.ts",".agentdeck/core/src/core/rollback.ts",".agentdeck/core/src/core/telemetry.ts",".agentdeck/core/src/core/task-notes.ts",".agentdeck/state/card-policy.example.json"]
updated-at: 2026-12-01T19:32:00.000Z
---

# Data & Storage

- **Cards and raw evidence.** Card discovery scans both `Projects/` and `Inbox/`, and `项目/` and `其他任务/`. Cards are keyed by `task_id` and a policy-issued `code`. The vault stores raw evidence under `.agentdeck/raw/by-id/<taskId>/`, including `.run.json`, `round-NN_prompt.json` with `prompt_hash`, and `round-NN_rollback-anchor.json`.
- **Central SQLite (`.agentdeck/state/agentdeck.db`)**: Shares status mappings (`open`↔`queued`, `in_progress`↔`running`, `async`, `deferred`, `blocked`, `completed`, `closed`/`cancelled`, plus `'orphaned'`) via `.agentdeck/status-contract.json` and `status-contract.ts`. `card-lineage.ts` (`ensureCardTaskRow`) creates placeholder `tasks` rows for Markdown-only plan cards to bind `parent_id` and `depth`. `.agentdeck/state/agentdeck-codes.db` stores allocated short codes.
- **Pre-Write Rollback Anchors**: `delegateTask` (TS) writes `tasks.anchor_json` + `round-NN_rollback-anchor.json`; `agent_dispatch.py` writes `.run.json.rollback_anchor` + `round-NN_rollback-anchor.json` (Git `base_commit` + `round-NN_pre.patch`, or non-Git file SHA-256 + backup). Restore via `deck rollback <ref> [--round <N>] [--dry-run | --apply] [--prune-new]`.
- **Metadata & Telemetry**: `startTaskRun`/`finishTaskRun`/`completeTask` infer `model_override`/`observed_model`/`effort`; `agent_dispatch.py` runs `infer_caller_metadata()`; `deck telemetry --backfill` reconciles cards, `.run.json`, and `task_runs`. `telemetry.ts` computes `cache_hit_ratio = cached / (fresh + cached)` in `[0, 1]`.
- **Pending markers and watcher.** Card YAML includes `handoff_pending` and `staged_commands_count` when actionable. Remote MCP runs the workbench watcher with self-write suppression. Disable it with `AGENTDECK_WORKBENCH_WATCH=0`. The state directory holds `remote-heartbeat.json` and the card and numbering policy in `card-policy.json`.