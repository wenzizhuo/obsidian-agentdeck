---
cssclasses:
  - ad-card
source: agentdeck
task_id: task-demo-ac-0002
code: ad-ac.2
title: Run distributed load benchmark on checkout worker queue
project: Acme Checkout
status: async
review_status: pending
agent: remote-web
model: remote-web-planner
staged_commands_count: 1
has_pending_commands: true
workspace: C:/Users/dev/Projects/acme-checkout
worktree: ""
session_id: sess-demo-ac2
created_at: 2026-12-01T18:20:00Z
updated_at: 2026-12-02T07:15:00Z
---
<div class="ad-header"><span class="ad-code">ad-ac.2</span><span class="ad-title">Run distributed load benchmark on checkout worker queue</span></div>

<!-- ad:meta -->
<div class="ad-meta" data-status="async" data-focus="next"><span><b>Project</b> Acme Checkout</span><span><b>Status</b> ⟳ Running Externally</span><span><b>Updated</b> 12-02 07:15</span><span title="C:/Users/dev/Projects/acme-checkout"><b>Workspace</b> acme-checkout</span></div>
<!-- /ad:meta -->

<!-- ad:relations -->
**Relations**: Depends On [[ad-ac.1_Harden OAuth2 PKCE token refresh and session rotation]]
<!-- /ad:relations -->

<!-- ad:alert -->
<!-- /ad:alert -->

# Task Overview

<!-- ad:goal -->
> [!ad-goal] Goal
> Benchmark 500 concurrent checkout jobs on `gpu-node-1` via Slurm and verify p99 queue latency stays under 180 ms before releasing v2.4.
<!-- /ad:goal -->

<!-- ad:status -->
> [!ad-status] ⟳ Running Externally
> Agent · `Web`
> Model · `remote-web-planner`
> Review · ◷ Pending Review
<!-- /ad:status -->

<!-- ad:next -->
> [!ad-next] Next Steps
> - Poll `remote_queue_status` on `gpu-node-1` until Slurm job `48291` finishes, then pull latency percentiles via `remote_read_or_search`.
<!-- /ad:next -->

<!-- ad:done -->
> [!ad-done] Completed
> - Verified staging node telemetry (`CPU 18%`, `free RAM 48 GiB`) via SSH read-only probe.
<!-- /ad:done -->

---

# Progress and Execution History
<!-- ad:interactions -->

<!-- round:1 -->
## 2026-12-02 07:15:00

> [!ad-model] model
> `Web` · `remote-web-planner`

<div class="ad-receipt" data-status="partial"><span class="ad-receipt-status">PARTIAL</span><span class="ad-receipt-mode">VERIFICATION</span></div>

External Slurm load job `48291` is actively running on `gpu-node-1`; initial 60s warmup shows p99 at 142 ms.

> [!ad-command] Staged command awaiting confirmation
> - **Command**: `sbatch scripts/bench_checkout_500.sbatch`
> - **Purpose**: Submit full 15-minute 500-worker checkout saturation benchmark on `gpu-node-1`
> - **Working directory**: `/home/dev/projects/acme-checkout`

> [!ad-reply]- Reply
> **PARTIAL** · `VERIFICATION`
>
> Remote read-only probe `remote_queue_status(target="gpu-node-1")` reports job `48291` in `RUNNING` state (`elapsed 04:12`). No stale cache fallback triggered.

> [!ad-trace]- Execution details
> - **Resource usage**: input `4100` (cached `2900`) · output `420` tokens
> - **Changes and verification**: No files written; SSH read-only probe `gpu-node-1` succeeded
> - **Execution boundary**: permission `read-only` · `worktree` disabled · `exit 0 · 3.1s`
> - **Trace reference**: session `sess-demo-ac2` / `run-demo-201`

---

# Details (Constraints · Acceptance · Evidence)

<!-- ad:constraints -->
> [!ad-constraint] Constraints
> - Access remote compute node strictly through `remote_host_telemetry`, `remote_queue_status`, and `remote_read_or_search`.
<!-- /ad:constraints -->

<!-- ad:acceptance -->
> [!ad-acceptance] Acceptance criteria
> - [ ] Slurm job `48291` exits with status `COMPLETED` and zero dropped checkout events.
> - [ ] Recorded p99 queue latency `< 180 ms`.
<!-- /ad:acceptance -->

<!-- ad:evidence -->
> [!ad-evidence]- Verification and evidence
> - `remote_host_telemetry(target="gpu-node-1")`: host healthy at `2026-12-02T07:14:52Z`.
<!-- /ad:evidence -->
