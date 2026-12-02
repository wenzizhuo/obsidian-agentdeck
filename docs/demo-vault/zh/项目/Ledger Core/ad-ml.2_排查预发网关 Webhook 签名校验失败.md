---
cssclasses:
  - ad-card
source: agentdeck
task_id: task-demo-zh-ml-0002
code: ad-ml.2
title: 排查预发网关 Webhook 签名校验失败
project: Ledger Core
status: blocked
review_status: pending
agent: claude
model: claude-example-sonnet
effort: high
workspace: C:/Users/dev/Projects/ledger-core
worktree: ""
session_id: sess-demo-zh-ml2
created_at: 2026-12-01T21:00:00Z
updated_at: 2026-12-02T07:30:00Z
---
<div class="ad-header"><span class="ad-code">ad-ml.2</span><span class="ad-title">排查预发网关 Webhook 签名校验失败</span></div>

<!-- ad:meta -->
<div class="ad-meta" data-status="blocked" data-focus="next"><span><b>项目</b> Ledger Core</span><span><b>状态</b> ▲ 阻塞告警</span><span><b>更新</b> 12-02 07:30</span><span title="C:/Users/dev/Projects/ledger-core"><b>工作区</b> ledger-core</span></div>
<!-- /ad:meta -->

<!-- ad:relations -->
**关联脉络**：无
<!-- /ad:relations -->

<!-- ad:alert -->
> [!ad-alert] 运行异常
> 本地 `.env.test` 缺少 `STAGING_WEBHOOK_SECRET` 测试密钥，无法在本地复现 HMAC-SHA256 签名头校验。
<!-- /ad:alert -->

# 任务概览

<!-- ad:goal -->
> [!ad-goal] 核心目标
> 定位反向代理升级后，预发网关为何对合法支付回调返回 `403 invalid_hmac_signature`。
<!-- /ad:goal -->

<!-- ad:status -->
> [!ad-status] ▲ 阻塞告警
> 执行端 · `Claude Code`
> 模型 · `claude-example-sonnet`
> 推理强度 · `high`
> 复核 · ◷ 待复核
<!-- /ad:status -->

<!-- ad:next -->
> [!ad-next] 下一步
> - 请人工操作者在本地被 Git 忽略的 `.env.test` 中补充脱敏测试密钥 `STAGING_WEBHOOK_SECRET` 后重新触发 `ad-ml.2`。
<!-- /ad:next -->

<!-- ad:done -->
> [!ad-done] 已完成
> - 已确认反向代理中间件完整保留了原始请求体字节流，问题收敛至本地缺失测试签名密钥。
<!-- /ad:done -->

---

# 进展与执行记录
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

> [!ad-trace]- 过程细节
> - **资源用量**：输入 `6400`（缓存命中 `4100`）· 输出 `510` tokens
> - **变更与核验**：无文件写入；已完成只读源码检查
> - **执行边界**：权限 `read-only` · 未启用 `worktree` · `exit 0 · 14.6s`
> - **追溯句柄**：会话 `sess-demo-zh-ml2` / `run-demo-401`

---

# 补充细节（约束 · 验收 · 证据）

<!-- ad:constraints -->
> [!ad-constraint] 方案边界与关键约束
> - Read-only diagnosis only; never commit real or staging secrets into test fixtures.
<!-- /ad:constraints -->

<!-- ad:acceptance -->
> [!ad-acceptance] 验收标准
> - [ ] Root cause confirmed with reproducible unit test using a synthetic signing key.
<!-- /ad:acceptance -->

<!-- ad:evidence -->
> [!ad-evidence]- 验证与证据（点击展开）
> - Inspected `src/webhooks/verify.ts:18-64`: raw `Buffer` passed directly to `createHmac("sha256", secret)`.
<!-- /ad:evidence -->
