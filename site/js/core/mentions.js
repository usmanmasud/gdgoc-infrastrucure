import { esc } from "./html.js";

export const MAX_DISCUSSION_MENTIONS = 8;

export function findMentionQuery(text, cursor) {
  if (typeof text !== "string" || !Number.isInteger(cursor)) return null;
  const beforeCursor = text.slice(0, cursor);
  const match = /(^|[^\p{L}\p{N}_.@-])@([^\s@]*)$/u.exec(beforeCursor);
  if (!match) return null;
  const start = match.index + match[1].length;
  return { start, end: cursor, query: match[2] };
}

export function searchMentionUsers(users, query) {
  const normalized = String(query || "").toLocaleLowerCase();
  return users
    .filter(
      (user) =>
        typeof user.displayName === "string" &&
        user.displayName.toLocaleLowerCase().startsWith(normalized),
    )
    .sort(
      (a, b) =>
        a.displayName.localeCompare(b.displayName) ||
        a.uid.localeCompare(b.uid),
    );
}

export function mentionUserLabel(user, users) {
  const duplicates = users.filter(
    (candidate) =>
      candidate.displayName.toLocaleLowerCase() ===
      user.displayName.toLocaleLowerCase(),
  );
  if (duplicates.length < 2) return user.displayName;

  const label = user.lastInitial
    ? `${user.displayName} ${user.lastInitial}.`
    : user.displayName;
  const labelCollisions = duplicates.filter((candidate) => {
    const candidateLabel = candidate.lastInitial
      ? `${candidate.displayName} ${candidate.lastInitial}.`
      : candidate.displayName;
    return candidateLabel.toLocaleLowerCase() === label.toLocaleLowerCase();
  });
  return labelCollisions.length > 1 ? `${label} · ${user.uid.slice(-4)}` : label;
}

export function insertMention(text, query, user, users) {
  const label = mentionUserLabel(user, users);
  const insertion = `@${label} `;
  const nextText =
    text.slice(0, query.start) + insertion + text.slice(query.end);
  return {
    text: nextText,
    cursor: query.start + insertion.length,
    mention: { uid: user.uid, label },
  };
}

export function activeMentions(mentions, text) {
  const selected = new Map();
  for (const mention of mentions) {
    if (
      typeof mention?.uid === "string" &&
      mention.uid &&
      typeof mention.label === "string" &&
      mention.label &&
      text.includes(`@${mention.label}`) &&
      !selected.has(mention.uid)
    ) {
      selected.set(mention.uid, {
        uid: mention.uid,
        label: mention.label,
      });
    }
  }
  return [...selected.values()].slice(0, MAX_DISCUSSION_MENTIONS);
}

export function renderMentionText(text, mentions = []) {
  const source = String(text ?? "");
  const ranges = [];
  for (const mention of mentions) {
    if (typeof mention?.label !== "string" || !mention.label) continue;
    const needle = `@${mention.label}`;
    let start = 0;
    while ((start = source.indexOf(needle, start)) !== -1) {
      const before = source[start - 1] || "";
      const after = source[start + needle.length] || "";
      const isTokenCharacter = (character) =>
        /[\p{L}\p{N}_.@-]/u.test(character);
      if (
        (!before || !isTokenCharacter(before)) &&
        (!after || !isTokenCharacter(after))
      ) {
        ranges.push({ start, end: start + needle.length });
      }
      start += needle.length;
    }
  }
  ranges.sort((a, b) => a.start - b.start || b.end - a.end);

  let cursor = 0;
  let output = "";
  for (const range of ranges) {
    if (range.start < cursor) continue;
    output += `${esc(source.slice(cursor, range.start))}<span class="discussion-mention">${esc(source.slice(range.start, range.end))}</span>`;
    cursor = range.end;
  }
  return output + esc(source.slice(cursor));
}
