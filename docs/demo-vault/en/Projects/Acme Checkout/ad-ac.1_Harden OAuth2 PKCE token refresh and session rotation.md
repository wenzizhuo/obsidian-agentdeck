---
cssclasses:
  - ad-card
source: agentdeck
task_id: task-demo-ac-0001
code: ad-ac.1
title: Harden OAuth2 PKCE token refresh and session rotation
project: Acme Checkout
status: in_progress
review_status: pending
agent: codex
agents:
  - codex
  - claude
model: gpt-example-codex
effort: high
workspace: C:/Users/dev/Projects/acme-checkout
worktree: C:/Users/dev/Projects/acme-checkout/.worktrees/ad-ac-1
session_id: sess-demo-ac1
created_at: 2026-12-01T09:15:00Z
updated_at: 2026-12-02T07:40:00Z
---
<div class="ad-header"><span class="ad-code">ad-ac.1</span><span class="ad-title">Harden OAuth2 PKCE token refresh and session rotation</span></div>

<!-- ad:meta -->
<div class="ad-meta" data-status="in_progress" data-focus="next"><span><b>Project</b> Acme Checkout</span><span><b>Status</b> ● In Progress</span><span><b>Updated</b> 12-02 07:40</span><span title="C:/Users/dev/Projects/acme-checkout"><b>Workspace</b> acme-checkout</span></div>
<!-- /ad:meta -->

<!-- ad:relations -->
**Relations**: none
<!-- /ad:relations -->

<!-- ad:alert -->
<!-- /ad:alert -->

# Task Overview

<!-- ad:goal -->
> [!ad-goal] Goal
> Enforce single-use refresh token rotation with PKCE `code_verifier` binding in `src/auth/refresh.ts` so concurrent browser tabs cannot replay expired refresh tokens.
<!-- /ad:goal -->

<!-- ad:status -->
> [!ad-status] ● In Progress
> Agent · `Codex`
> Model · `gpt-example-codex`
> Effort · `high`
> Review · ◷ Pending Review
<!-- /ad:status -->

<!-- ad:next -->
> [!ad-next] Next Steps
> - Complete concurrent refresh stress test in `test/auth/refresh-race.test.ts` and move card to `completed` for review.
<!-- /ad:next -->

<!-- ad:done -->
> [!ad-done] Completed
> - Implemented atomic refresh token rotation and replay detection in `src/auth/refresh.ts`.
> - Verified 18/18 unit tests in `test/auth/refresh.test.ts` via `run_check`.
<!-- /ad:done -->

---

# Progress and Execution History
<!-- ad:interactions -->

<!-- round:1 -->
## 2026-12-02 07:40:00

> [!ad-model] Team models
> - **Controller**: `Antigravity` · `high`
> - **Subagent 1**: `Codex` · `gpt-example-codex` · `high` · `✓ 42.3s`
> - **Subagent 2**: `Claude Code` · `claude-example-sonnet` · `medium` · `✓ 19.8s`

- Subagent 1: `Codex` (`gpt-example-codex`), status `completed`
- Subagent 2: `Claude Code` (`claude-example-sonnet`), status `completed`

### Subagent 1

<div class="ad-receipt" data-status="done_with_followups"><span class="ad-receipt-status">DONE_WITH_FOLLOWUPS</span><span class="ad-receipt-mode">IMPLEMENTATION</span></div>

Implemented atomic refresh-token rotation in `src/auth/refresh.ts`; concurrency stress test remains queued as a follow-up.

> [!ad-dispatch]- Prompt
> **ORDER** · `mode: L2` · `scope: src/auth/refresh.ts, test/auth/refresh.test.ts`
>
> Add single-use rotation checks to `rotateRefreshToken` and reject replayed tokens with HTTP 401.

> [!ad-reply]- Reply
> **DONE_WITH_FOLLOWUPS** · `IMPLEMENTATION`
>
> **Summary**
> - Added `used_at` guard inside SQLite transaction in `src/auth/refresh.ts`.
> - Updated `test/auth/refresh.test.ts` (`18 passed, 0 failed`).
> - Follow-up: add 10-worker parallel race test in `test/auth/refresh-race.test.ts`.

> [!ad-trace]- Execution details
> - **Resource usage**: input `14200` (cached `9600`) · output `1180` tokens
> - **Changes and verification**: `src/auth/refresh.ts`, `test/auth/refresh.test.ts`; `18 passed, 0 failed`
> - **Execution boundary**: permission `workspace-write` · `worktree` enabled · `exit 0 · 42.3s`
> - **Trace reference**: session `sess-demo-ac1` / `run-demo-101`

### Subagent 2

<div class="ad-receipt" data-status="done"><span class="ad-receipt-status">DONE</span><span class="ad-receipt-mode">REVIEW</span></div>

Reviewed token rotation error codes and confirmed timing-safe comparison covers PKCE verifier mismatches.

> [!ad-dispatch]- Prompt
> **ORDER** · `mode: L1` · `scope: src/auth/refresh.ts`
>
> Audit `src/auth/refresh.ts` for timing side-channels and token leakage in error responses.

> [!ad-reply]- Reply
> **DONE** · `REVIEW`
>
> Confirmed `crypto.timingSafeEqual` guards verifier checks and error payloads redact token hashes.

> [!ad-attachment]- Token Rotation Verification Trace
> ```text
> [run_check: auth-unit]
> PASS test/auth/refresh.test.ts (18/18)
>   ✓ rotates refresh token once and invalidates parent family (14ms)
>   ✓ rejects replayed refresh token with 401 invalid_grant (9ms)
>   ✓ enforces PKCE S256 code_verifier length bounds (6ms)
> ```

---

# Details (Constraints · Acceptance · Evidence)

<!-- ad:constraints -->
> [!ad-constraint] Constraints
> - Never log raw `refresh_token` or `code_verifier` values to stdout or audit logs.
> - Keep edits scoped to `src/auth/**` and `test/auth/**`.
<!-- /ad:constraints -->

<!-- ad:acceptance -->
> [!ad-acceptance] Acceptance criteria
> - [x] Single-use refresh token rotation passes unit tests.
> - [ ] Concurrent 10-client race test passes under `run_check`.
<!-- /ad:acceptance -->

<!-- ad:evidence -->
> [!ad-evidence]- Verification and evidence
> - `npm test -- test/auth/refresh.test.ts`: `18 passed, 0 failed` (verified by `Codex`).
<!-- /ad:evidence -->
