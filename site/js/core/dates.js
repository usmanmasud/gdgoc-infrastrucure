import { D } from "./context.js";

// ---------- dates ----------
const z = (n) => String(n).padStart(2, "0");
const ymd = (d) =>
  `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
const todayStr = () => ymd(new Date());
const parse = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const fmt = (s, o = { day: "numeric", month: "short" }) =>
  parse(s).toLocaleDateString("en-GB", o);
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const addDays = (s, n) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return ymd(d);
};

const currentModule = () => {
  const t = todayStr();
  let cur = D.modules[0];
  for (const m of D.modules) if (m.date <= t) cur = m;
  return cur;
};
const nextSession = () => D.modules.find((m) => m.date >= todayStr()) || null;
const modById = (id) => D.modules.find((m) => m.id === id);

export { ymd, todayStr, parse, fmt, daysBetween, addDays, currentModule, nextSession, modById };
