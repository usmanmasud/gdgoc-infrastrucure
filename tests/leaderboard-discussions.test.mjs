import assert from "node:assert/strict";
import test from "node:test";
import {
  activeMentions,
  findMentionQuery,
  insertMention,
  mentionUserLabel,
  renderMentionText,
  searchMentionUsers,
} from "../site/js/core/mentions.js";

const users = [
  { uid: "member-aaaa", displayName: "Alex", lastInitial: "M" },
  { uid: "member-bbbb", displayName: "Alex", lastInitial: "N" },
  { uid: "member-cccc", displayName: "Alex", lastInitial: "M" },
  { uid: "member-dddd", displayName: "Aisha", lastInitial: "B" },
];

test("mention search finds first names and disambiguates duplicate names", () => {
  assert.deepEqual(
    searchMentionUsers(users, "al").map((user) => mentionUserLabel(user, users)),
    ["Alex M. · aaaa", "Alex N.", "Alex M. · cccc"],
  );
  assert.equal(mentionUserLabel(users[3], users), "Aisha");
});

test("mention insertion preserves the selected account UID and removes duplicates", () => {
  const text = "Hello @Al";
  const query = findMentionQuery(text, text.length);
  assert.deepEqual(query, { start: 6, end: 9, query: "Al" });
  assert.equal(findMentionQuery("mail@Al", 7), null);
  assert.deepEqual(findMentionQuery("(@Al", 4), {
    start: 1,
    end: 4,
    query: "Al",
  });

  const inserted = insertMention(text, query, users[0], users);
  assert.equal(inserted.text, "Hello @Alex M. · aaaa ");
  assert.equal(inserted.mention.uid, "member-aaaa");
  assert.deepEqual(
    activeMentions(
      [inserted.mention, inserted.mention, { uid: "old", label: "Missing" }],
      inserted.text,
    ),
    [inserted.mention],
  );
});

test("discussion text escapes HTML while highlighting selected mentions", () => {
  assert.equal(
    renderMentionText("<img src=x onerror=alert(1)> @Alex M.", [
      { uid: "member-aaaa", label: "Alex M." },
    ]),
    '&lt;img src=x onerror=alert(1)&gt; <span class="discussion-mention">@Alex M.</span>',
  );
  assert.equal(
    renderMentionText("@Alexander @Alex", [{ uid: "member-aaaa", label: "Alex" }]),
    '@Alexander <span class="discussion-mention">@Alex</span>',
  );
});
