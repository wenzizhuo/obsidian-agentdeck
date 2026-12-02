---
cssclasses:
  - ad-card
source: agentdeck
task_id: task-demo-zh-ml-0001
code: ad-ml.1
title: 新增订单账本零停机表结构迁移
project: Ledger Core
status: completed
review_status: pending
agent: codex
model: gpt-example-codex
effort: medium
workspace: C:/Users/dev/Projects/ledger-core
worktree: C:/Users/dev/Projects/ledger-core/.worktrees/ad-ml-1
session_id: sess-demo-zh-ml1
created_at: 2026-12-01T14:10:00Z
updated_at: 2026-12-02T06:50:00Z
---
<div class="ad-header"><span class="ad-code">ad-ml.1</span><span class="ad-title">新增订单账本零停机表结构迁移</span></div>

<!-- ad:meta -->
<div class="ad-meta" data-status="completed" data-focus="evidence"><span><b>项目</b> Ledger Core</span><span><b>状态</b> ✓ 待验收</span><span><b>更新</b> 12-02 06:50</span><span title="C:/Users/dev/Projects/ledger-core"><b>工作区</b> ledger-core</span></div>
<!-- /ad:meta -->

<!-- ad:relations -->
**关联脉络**：无
<!-- /ad:relations -->

<!-- ad:alert -->
<!-- /ad:alert -->

# 任务概览

<!-- ad:goal -->
> [!ad-goal] 核心目标
> 在 `migrations/0042_idempotency_key.sql` 中为 `orders` 表新增可空 `idempotency_key` 列及并发部分索引，全程不触发 `ACCESS EXCLUSIVE` 全表锁。
<!-- /ad:goal -->

<!-- ad:status -->
> [!ad-status] ✓ 待验收
> 执行端 · `Codex`
> 模型 · `gpt-example-codex`
> 推理强度 · `medium`
> 复核 · ◷ 待复核
<!-- /ad:status -->

<!-- ad:next -->
> [!ad-next] 下一步
> - 请操作者或网页审阅端核对迁移 SQL 与回滚脚本后，调用 `append_review_note`（`decision: "passed"`）结案。
<!-- /ad:next -->

<!-- ad:done -->
> [!ad-done] 已完成
> - 已生成正向迁移与逆向回滚脚本 `migrations/0042_idempotency_key.sql`。
> - 已跑通 `test/migrations/0042.test.ts` 全部 24 项锁超时安全校验。
<!-- /ad:done -->

---

# 进展与执行记录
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

> [!ad-attachment]- 0042 号迁移脚本 SQL 归档
> ```sql
> SET lock_timeout = '2s';
> ALTER TABLE orders ADD COLUMN IF NOT EXISTS idempotency_key TEXT;
> CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_tenant_idempotency
>   ON orders (tenant_id, idempotency_key)
>   WHERE idempotency_key IS NOT NULL;
> ```

> [!ad-trace]- 过程细节
> - **资源用量**：输入 `9800`（缓存命中 `6200`）· 输出 `740` tokens
> - **变更与核验**：`migrations/0042_idempotency_key.sql`、`test/migrations/0042.test.ts`；`24 passed, 0 failed`
> - **执行边界**：权限 `workspace-write` · 已启用 `worktree` · `exit 0 · 28.4s`
> - **追溯句柄**：会话 `sess-demo-zh-ml1` / `run-demo-301`

---

# 补充细节（约束 · 验收 · 证据）

<!-- ad:constraints -->
> [!ad-constraint] 方案边界与关键约束
> - Zero `ACCESS EXCLUSIVE` full-table rewrites; enforce `SET lock_timeout = '2s'`.
<!-- /ad:constraints -->

<!-- ad:acceptance -->
> [!ad-acceptance] 验收标准
> - [x] Migration applies cleanly on a populated staging snapshot.
> - [x] Rollback anchor verified (`deck rollback ad-ml.1 --dry-run`).
<!-- /ad:acceptance -->

<!-- ad:evidence -->
> [!ad-evidence]- 验证与证据（点击展开）
> - `npm test -- test/migrations/0042.test.ts`: `24 passed, 0 failed` (verified by `Codex`).
<!-- /ad:evidence -->
