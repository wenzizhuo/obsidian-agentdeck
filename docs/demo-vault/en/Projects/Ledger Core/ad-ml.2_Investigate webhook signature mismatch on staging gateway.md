---
cssclasses:
  - ad-card
source: agentdeck
task_id: task-demo-ml-0002
code: ad-ml.2
title: Investigate webhook signature mismatch on staging gateway
project: Ledger Core
status: blocked
review_status: pending
agent: claude
model: claude-example-sonnet
effort: high
workspace: C:/Users/dev/Projects/ledger-core
worktree: ""
session_id: sess-demo-ml2
created_at: 2026-12-01T21:00:00Z
updated_at: 2026-12-02T07:30:00Z
---
<div class="ad-header"><span class="ad-code">ad-ml.2</span><span class="ad-title">Investigate webhook signature mismatch on staging gateway</span></div>

<!-- ad:meta -->
<div class="ad-meta" data-status="blocked" data-focus="next"><span><b>Project</b> Ledger Core</span><span><b>Status</b> ▲ Blocked</span><span><b>Updated</b> 12-02 07:30</span><span title="C:/Users/dev/Projects/ledger-core"><b>Workspace</b> ledger-core</span></div>
<!-- /ad:meta -->

<!-- ad:relations -->
**Relations**: none
<!-- /ad:relations -->

<!-- ad:alert -->
> [!ad-alert] Execution issue
> Missing `STAGING_WEBHOOK_SECRET` in local `.env.test` prevents reproducing HMAC-SHA256 header verification locally.
<!-- /ad:alert -->

# Task Overview

<!-- ad:goal -->
> [!ad-goal] Goal
> Pinpoint why staging gateway rejects valid payment webhook payloads with `403 invalid_hmac_signature` after the reverse-proxy upgrade.
<!-- /ad:goal -->

<!-- ad:status -->
> [!ad-status] ▲ Blocked
> Agent · `Claude Code`
> Model · `claude-example-sonnet`
> Effort · `high`
> Review · ◷ Pending Review
<!-- /ad:status -->

<!-- ad:next -->
> [!ad-next] Next Steps
> - Human operator: inject a non-production `STAGING_WEBHOOK_SECRET` fixture into `.env.test` (git-ignored) and re-run `ad-ml.2`.
<!-- /ad:next -->

<!-- ad:done -->
> [!ad-done] Completed
> - Confirmed proxy middleware preserves raw request body bytes; narrowed mismatch to missing test signing key.
<!-- /ad:done -->

---

# Progress and Execution History
<!-- ad:interactions -->

<!-- round:1 -->
## 2026-12-02 07:30:00

> [!ad-model] model
> `Claude Code` · `claude-example-sonnet` · `high` · `× 14.6s`

<div class="ad-receipt" data-status="blocked"><span class="ad-receipt-status">BLOCKED</span><span class="ad-receipt-mode">REVIEW</span><span class="ad-receipt-cause">cause: missing_webhook_secret</span></div>

Cannot replay staging HMAC verification locally because `STAGING_WEBHOOK_SECRET` is unset in the test environment.

> [!ad-dispatch]- Prompt
> **ORDER** · `mode: L1` · `scope: src/webhooks/verify.ts`
>
> Inspect raw body middleware and HMAC verification in `src/webhooks/verify.ts`; report whether proxy normalization alters payload bytes.

> [!ad-reply]- Reply
> **BLOCKED** · `REVIEW` · `cause: missing_webhook_secret`
>
> Verified `express.raw({ type: "application/json" })` captures intact bytes before JSON parsing, but live signature replay cannot execute without a test fixture secret.

> [!ad-trace]- Execution details
> - **Resource usage**: input `6400` (cached `4100`) · output `510` tokens
> - **Changes and verification**: No files written; read-only inspection completed
> - **Execution boundary**: permission `read-only` · `worktree` disabled · `exit 0 · 14.6s`
> - **Trace reference**: session `sess-demo-ml2` / `run-demo-401`

---

# Details (Constraints · Acceptance · Evidence)

<!-- ad:constraints -->
> [!ad-constraint] Constraints
> - Read-only diagnosis only; never commit real or staging secrets into test fixtures.
<!-- /ad:constraints -->

<!-- ad:acceptance -->
> [!ad-acceptance] Acceptance criteria
> - [ ] Root cause confirmed with reproducible unit test using a synthetic signing key.
<!-- /ad:acceptance -->

<!-- ad:evidence -->
> [!ad-evidence]- Verification and evidence
> - Inspected `src/webhooks/verify.ts:18-64`: raw `Buffer` passed directly to `createHmac("sha256", secret)`.
<!-- /ad:evidence -->
