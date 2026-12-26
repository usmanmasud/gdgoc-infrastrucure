import { D, Store } from "./context.js";
import { addDays, currentModule, todayStr } from "./dates.js";

// ---------- stats ----------
const HOURS_GOAL = { "2-4": 3, "4-6": 5, "6-10": 8, "10+": 10 };

function streaks(days) {
  const set = new Set(days);
  let cur = 0,
    d = todayStr();
  if (!set.has(d)) d = addDays(d, -1);
  while (set.has(d)) {
    cur++;
    d = addDays(d, -1);
  }
  let best = 0,
    run = 0,
    prev = null;
  for (const x of [...set].sort()) {
    run = prev && addDays(prev, 1) === x ? run + 1 : 1;
    best = Math.max(best, run);
    prev = x;
  }
  return { cur, best };
}

function stats(st = Store.state) {
  const p = st.progress,
    mods = {};
  let labsDone = 0,
    labsTotal = 0,
    xp = 0,
    pctSum = 0,
    subs = 0,
    quizzes = 0;
  for (const m of D.modules) {
    const done = m.labs.reduce(
      (n, _, i) => n + (p.labs[`${m.id}-${i}`] ? 1 : 0),
      0,
    );
    const guides = m.guides || [];
    const guidesTotal = guides.length * 3;
    const guidesDone = guides.reduce((total, _, i) => {
      const progress = p.topicGuides?.[`${m.id}-${i}`];
      return (
        total +
        ["study", "article", "video"].filter((kind) => progress?.[kind]).length
      );
    }, 0);
    const guidesPct = guidesTotal ? guidesDone / guidesTotal : 0;
    const q = p.quizzes[m.id],
      sub = p.submissions[m.id];
    const existingProgressWeight = guidesTotal ? 0.8 : 1;
    const pct = Math.round(
      ((done / m.labs.length) * 0.6 * existingProgressWeight +
        (q ? q.best / q.total : 0) * 0.2 * existingProgressWeight +
        (sub ? 0.2 * existingProgressWeight : 0) +
        guidesPct * (guidesTotal ? 0.2 : 0)) *
        100,
    );
    mods[m.id] = {
      done,
      total: m.labs.length,
      guidesDone,
      guidesTotal,
      guidesPct: Math.round(guidesPct * 100),
      quiz: q,
      sub,
      pct,
    };
    labsDone += done;
    labsTotal += m.labs.length;
    pctSum += pct;
    if (sub) subs++;
    if (q) quizzes++;
    xp += done * 10 + (q ? q.best * 10 : 0) + (sub ? 30 : 0);
  }
  const drillList = Object.values(p.drills || {});
  const drillsSolved = drillList.filter((d) => d.solved).length;
  xp += drillList.reduce(
    (n, d) => n + (d.solved ? (d.revealed ? 2 : 5) : 0),
    0,
  );
  const setupDone = Object.values(p.setup || {}).filter(Boolean).length;
  const cardsKnown = Object.values(p.cards || {}).filter(Boolean).length;
  const interviewReady = Object.values(p.interview || {}).filter(
    Boolean,
  ).length;
  xp +=
    setupDone * 5 +
    cardsKnown * 2 +
    interviewReady * 3 +
    (p.mixed ? p.mixed.best * 3 : 0);
  const logDays = [...new Set(p.logs.map((l) => l.date))];
  xp += logDays.length * 5;
  const minutes = p.logs.reduce((n, l) => n + (Number(l.minutes) || 0), 0);
  const weekStart = addDays(todayStr(), -((new Date().getDay() + 6) % 7));
  const weekMinutes = p.logs
    .filter((l) => l.date >= weekStart)
    .reduce((n, l) => n + (Number(l.minutes) || 0), 0);
  const { cur: streak, best: bestStreak } = streaks([
    ...Object.keys(p.activity || {}),
    ...logDays,
  ]);
  const overall = Math.round(pctSum / D.modules.length);
  const perfectQuiz = Object.values(p.quizzes).some((q) => q.best === q.total);
  const full = (ids) => ids.every((id) => mods[id].done === mods[id].total);
  const badges = [
    [
      "joined",
      "Registered",
      "how_to_reg",
      "Joined the semester track",
      !!st.profile,
    ],
    [
      "setup",
      "Lab Ready",
      "build",
      "Completed the setup checklist",
      setupDone >= D.setup.length,
    ],
    [
      "firstlab",
      "First Lab",
      "science",
      "Finished your first lab",
      labsDone >= 1,
    ],
    [
      "streak3",
      "On a Roll",
      "local_fire_department",
      "3-day learning streak",
      bestStreak >= 3,
    ],
    [
      "streak7",
      "Unstoppable",
      "whatshot",
      "7-day learning streak",
      bestStreak >= 7,
    ],
    [
      "drill10",
      "Terminal Ninja",
      "terminal",
      "Solved 10 command drills",
      drillsSolved >= 10,
    ],
    [
      "drill30",
      "Command Master",
      "keyboard_command_key",
      "Solved 30 command drills",
      drillsSolved >= 30,
    ],
    [
      "quizace",
      "Quiz Ace",
      "military_tech",
      "Scored 100% on a module quiz",
      perfectQuiz,
    ],
    [
      "shipper",
      "Shipper",
      "rocket_launch",
      "Submitted your first project milestone",
      subs >= 1,
    ],
    [
      "foundations",
      "Foundations",
      "foundation",
      "All labs in Modules 1–3",
      full(["w1", "w2", "w3"]),
    ],
    [
      "containers",
      "Containerized",
      "deployed_code",
      "All labs in Modules 4–5",
      full(["w4", "w5"]),
    ],
    [
      "cloud",
      "Cloud Native",
      "cloud_done",
      "All labs in Modules 6–7",
      full(["w6", "w7"]),
    ],
    [
      "automation",
      "Automator",
      "autorenew",
      "All labs in Module 8",
      full(["w8"]),
    ],
    [
      "hours20",
      "20 Hours",
      "schedule",
      "Logged 20 hours of learning",
      minutes >= 1200,
    ],
    ["graduate", "Graduate", "school", "80% overall progress", overall >= 80],
  ].map(([id, name, icon, desc, earned]) => ({ id, name, icon, desc, earned }));
  return {
    mods,
    labsDone,
    labsTotal,
    xp,
    overall,
    subs,
    quizzes,
    drillsSolved,
    setupDone,
    cardsKnown,
    interviewReady,
    minutes,
    weekMinutes,
    streak,
    bestStreak,
    badges,
    logDays,
  };
}

function moduleStatus(m, ms) {
  if (ms.pct >= 100) return ["Completed", "green"];
  if (m.id === currentModule().id) return ["This week", "blue"];
  if (m.date > todayStr()) return ["Upcoming", "muted"];
  return ms.pct > 0 ? ["In progress", "yellow"] : ["Catch up", "red"];
}

export { HOURS_GOAL, streaks, stats, moduleStatus };
