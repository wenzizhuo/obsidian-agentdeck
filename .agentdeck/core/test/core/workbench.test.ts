import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { openDatabase } from "../../src/core/database.js";
import {
  isSelfWrittenWorkbenchContent,
  refreshWorkbench,
  startWorkbenchWatcher,
} from "../../src/core/workbench.js";

function makeWorkbenchFixture(): { root: string; cleanup: () => void } {
  const root = mkdtempSync(join(tmpdir(), "agentdeck-workbench-"));
  mkdirSync(join(root, "项目", "DemoProj"), { recursive: true });
  mkdirSync(join(root, "其他任务"), { recursive: true });
  writeFileSync(
    join(root, "工作台.md"),
    [
      "---",
      "cssclasses: [ad-home]",
      "---",
      "",
      "<!-- ad:dashboard-stats -->",
      "placeholder",
      "<!-- /ad:dashboard-stats -->",
      "",
      "## 当前焦点与已定共识",
      "",
      "<!-- ad:focus -->",
      "**主线摘要**：暂无共享焦点备忘",
      "**置顶卡号**：—",
      "**已定共识**：",
      "- 暂无",
      '<!-- ad:focus-meta {"hash":"","synced_at":""} -->',
      "<!-- /ad:focus -->",
      "",
      "## 项目阵地",
      "",
      "<!-- ad:projects -->",
      "placeholder",
      "<!-- /ad:projects -->",
      "",
    ].join("\n"),
    "utf8",
  );
  writeFileSync(
    join(root, "项目", "DemoProj", "ad-demo.1_Sample.md"),
    [
      "---",
      "task_id: task-demo-1",
      "code: ad-demo.1",
      "title: Sample",
      "project: DemoProj",
      "status: in_progress",
      "handoff_pending: true",
      "updated_at: 2026-11-30T02:00:00.000Z",
      "---",
      "",
    ].join("\n"),
    "utf8",
  );
  const db = openDatabase(root);
  db.close();
  return {
    root,
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  };
}

test("refreshWorkbench renders stats and projects", () => {
  const { root, cleanup } = makeWorkbenchFixture();
  try {
    const res1 = refreshWorkbench(root, root);
    assert.equal(res1.updated, true);
    assert.equal("focusSyncStatus" in res1, false);
    const md1 = readFileSync(join(root, "工作台.md"), "utf8");
    assert.ok(md1.includes("<b>推进中</b> 1"));
    assert.ok(md1.includes("<b>待我处理</b> 1"));
    assert.ok(md1.includes("DemoProj"));
    assert.ok(md1.includes("ad-demo.1"));

    // A hand-edited ad:focus block in Obsidian is never absorbed into the DB or rewritten.
    const edited = md1.replace("**主线摘要**：暂无共享焦点备忘", "**主线摘要**：Obsidian 手改主线");
    writeFileSync(join(root, "工作台.md"), edited, "utf8");
    const res2 = refreshWorkbench(root, root);
    assert.equal(res2.updated, false);
    assert.ok(readFileSync(join(root, "工作台.md"), "utf8").includes("Obsidian 手改主线"));

  } finally {
    cleanup();
  }
});

test("startWorkbenchWatcher suppresses self-writes and debounces card changes", async () => {
  const { root, cleanup } = makeWorkbenchFixture();
  try {
    refreshWorkbench(root, root);
    const workbenchPath = join(root, "工作台.md");
    const currentMd = readFileSync(workbenchPath, "utf8");
    assert.equal(isSelfWrittenWorkbenchContent(workbenchPath, currentMd), true);
    assert.equal(isSelfWrittenWorkbenchContent(workbenchPath, currentMd + "\n<!-- manual edit -->"), false);

    let refreshCount = 0;
    const watcher = startWorkbenchWatcher({
      projectRoot: root,
      obsidianDir: root,
      debounceMs: 220,
      onRefresh: () => {
        refreshCount += 1;
      },
    });
    try {
      // Simulate manual card status change in Obsidian
      const cardPath = join(root, "项目", "DemoProj", "ad-demo.1_Sample.md");
      const cardRaw = readFileSync(cardPath, "utf8");
      writeFileSync(cardPath, cardRaw.replace("status: in_progress", "status: closed"), "utf8");

      await new Promise((r) => setTimeout(r, 600));
      assert.ok(refreshCount >= 1, "watcher should debounce and trigger refresh on card edit");
      const updatedMd = readFileSync(workbenchPath, "utf8");
      assert.ok(updatedMd.includes("<b>推进中</b> 0"), "stats should reflect closed card");
    } finally {
      watcher.close();
    }
  } finally {
    cleanup();
  }
});
