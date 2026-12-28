import assert from "node:assert/strict";
import test from "node:test";

globalThis.window = { InfraConfig: { FIREBASE: {} } };

await import("../site/js/store.js");

test("non-admins cannot sync leaderboard summaries", async () => {
  await assert.rejects(
    window.InfraStore.syncLeaderboard([]),
    /Only signed-in admins can sync leaderboard summaries\./,
  );
});
