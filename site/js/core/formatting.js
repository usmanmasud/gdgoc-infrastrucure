import { esc } from "./html.js";

const chip = (text, color = "muted") =>
  `<span class="chip chip-${color}">${esc(text)}</span>`;
const hours = (min) => (min / 60).toFixed(min % 60 === 0 ? 0 : 1);
const initials = (n = "") =>
  n
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
const avatarHTML = (name, photo, cls = "") =>
  photo
    ? `<img class="avatar ${cls}" src="${esc(photo)}" alt="">`
    : `<span class="avatar ${cls}">${esc(initials(name))}</span>`;
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const hm = (m) =>
  [Math.floor(m / 60) && `${Math.floor(m / 60)}h`, m % 60 && `${m % 60}m`]
    .filter(Boolean)
    .join(" ") || "0m";
const listJoin = (a) =>
  a.length < 2
    ? a.join("")
    : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`;
const levelLabel = (l) => (/\d/.test(l || "") ? `${l}L` : l || "");

export {
  chip,
  hours,
  initials,
  avatarHTML,
  plural,
  hm,
  listJoin,
  levelLabel,
};
