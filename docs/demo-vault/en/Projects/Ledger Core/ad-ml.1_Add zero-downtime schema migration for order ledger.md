---
cssclasses:
  - ad-card
source: agentdeck
task_id: task-demo-ml-0001
code: ad-ml.1
title: Add zero-downtime schema migration for order ledger
project: Ledger Core
status: completed
review_status: pending
agent: codex
model: gpt-example-codex
effort: medium
workspace: C:/Users/dev/Projects/ledger-core
worktree: C:/Users/dev/Projects/ledger-core/.worktrees/ad-ml-1
session_id: sess-demo-ml1
created_at: 2026-12-01T14:10:00Z
updated_at: 2026-12-02T06:50:00Z
---
<div class="ad-header"><span class="ad-code">ad-ml.1</span><span class="ad-title">Add zero-downtime schema migration for order ledger</span></div>

<!-- ad:meta -->
<div class="ad-meta" data-status="completed" data-focus="evidence"><span><b>Project</b> Ledger Core</span><span><b>Status</b> ✓ Awaiting Review</span><span><b>Updated</b> 12-02 06:50</span><span title="C:/Users/dev/Projects/ledger-core"><b>Workspace</b> ledger-core</span></div>
<!-- /ad:meta -->

<!-- ad:relations -->
**Relations**: none
<!-- /ad:relations -->

<!-- ad:alert -->
<!-- /ad:alert -->

# Task Overview

<!-- ad:goal -->
> [!ad-goal] Goal
> Add a nullable `idempotency_key` column and concurrent partial index to `orders` in `migrations/0042_idempotency_key.sql` without taking an `ACCESS EXCLUSIVE` table lock.
<!-- /ad:goal -->

<!-- ad:status -->
> [!ad-status] ✓ Awaiting Review
> Agent · `Codex`
> Model · `gpt-example-codex`
> Effort · `medium`
> Review · ◷ Pending Review
<!-- /ad:status -->

<!-- ad:next -->
> [!ad-next] Next Steps
> - Operator or Web reviewer: verify the migration SQL and rollback script, then run `append_review_note` with `decision: "passed"` to close.
<!-- /ad:next -->

<!-- ad:done -->
> [!ad-done] Completed
> - Added forward and reverse migration files under `migrations/0042_idempotency_key.sql`.
> - Passed all 24 migration and lock-timeout checks in `test/migrations/0042.test.ts`.
<!-- /ad:done -->

---

# Progress and Execution History
<!-- ad:interactions -->

<!-- round:1 -->
## 2026-12-02 06:50:00

> [!ad-model] model
> `Codex` · `gpt-example-codex` · `medium` · `✓ 28.4s`

<div class="ad-receipt" data-status="done"><span class="ad-receipt-status">DONE</span><span class="ad-receipt-mode">IMPLEMENTATION</span></div>

Added non-blocking migration `0042_idempotency_key.sql` with `CREATE INDEX CONCURRENTLY` and verified 24/24 lock-safety tests.

> [!ad-dispatch]- Prompt
> **ORDER** · `mode: L2` · `scope: migrations/**, test/migrations/**`
>
> Create migration `0042_idempotency_key.sql` using `lock_timeout = '2s'` and a concurrent partial index on `(tenant_id, idempotency_key) WHERE idempotency_key IS NOT NULL`.

> [!ad-reply]- Reply
> **DONE** · `IMPLEMENTATION`
>
> Created forward/rollback SQL scripts and ran the migration safety suite (`24 passed, 0 failed`). No table rewrite triggered.

> [!ad-attachment]- Migration 0042 SQL Diff
> ```sql
> SET lock_timeout = '2s';
> ALTER TABLE orders ADD COLUMN IF NOT EXISTS idempotency_key TEXT;
> CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_tenant_idempotency
>   ON orders (tenant_id, idempotency_key)
>   WHERE idempotency_key IS NOT NULL;
> ```

> [!ad-trace]- Execution details
> - **Resource usage**: input `9800` (cached `6200`) · output `740` tokens
> - **Changes and verification**: `migrations/0042_idempotency_key.sql`, `test/migrations/0042.test.ts`; `24 passed, 0 failed`
> - **Execution boundary**: permission `workspace-write` · `worktree` enabled · `exit 0 · 28.4s`
> - **Trace reference**: session `sess-demo-ml1` / `run-demo-301`

---

# Details (Constraints · Acceptance · Evidence)

<!-- ad:constraints -->
> [!ad-constraint] Constraints
> - Zero `ACCESS EXCLUSIVE` full-table rewrites; enforce `SET lock_timeout = '2s'`.
<!-- /ad:constraints -->

<!-- ad:acceptance -->
> [!ad-acceptance] Acceptance criteria
> - [x] Migration applies cleanly on a populated staging snapshot.
> - [x] Rollback anchor verified (`deck rollback ad-ml.1 --dry-run`).
<!-- /ad:acceptance -->

<!-- ad:evidence -->
> [!ad-evidence]- Verification and evidence
> - `npm test -- test/migrations/0042.test.ts`: `24 passed, 0 failed` (verified by `Codex`).
<!-- /ad:evidence -->
