import assert from "node:assert/strict";
import test from "node:test";

const values = new Map();
globalThis.localStorage = {
  getItem(key) {
    return values.get(key) ?? null;
  },
  setItem(key, value) {
    values.set(key, value);
  },
  removeItem(key) {
    values.delete(key);
  },
};
globalThis.window = { InfraConfig: { FIREBASE: null } };

await import("../site/js/store.js");

test("chat identities use only the first name and last initial", async () => {
  const store = window.InfraStore;

  assert.deepEqual(await store.chatUsers(), []);

  store.saveProfile({ fullName: "  Aisha   Musa Bello " });
  assert.deepEqual(await store.chatUsers(), [
    { uid: "local", displayName: "Aisha", lastInitial: "B" },
  ]);

  store.saveProfile({ fullName: "Prince" });
  assert.deepEqual(await store.chatUsers(), [
    { uid: "local", displayName: "Prince", lastInitial: "" },
  ]);
});

test("local mode cannot backfill shared chat identities", async () => {
  await assert.rejects(
    window.InfraStore.backfillChatUsers([]),
    /Chat identity backfill requires Firebase mode\./,
  );
});

test("local mode does not store or read shared leaderboard discussions", async () => {
  await assert.rejects(
    window.InfraStore.leaderboardDiscussions(),
    /Leaderboard discussions require a signed-in Firebase account\./,
  );
  await assert.rejects(
    window.InfraStore.createDiscussion("A local-only post"),
    /Leaderboard discussions require a signed-in Firebase account\./,
  );
});

test("local mode cannot read or mark shared mention notifications", async () => {
  assert.throws(
    () => window.InfraStore.subscribeNotifications(() => {}, () => {}),
    /Notifications require a signed-in Firebase account\./,
  );
  await assert.rejects(
    window.InfraStore.markNotificationRead("notification-id"),
    /Sign in to open notifications\./,
  );
});
