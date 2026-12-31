import * as context from "./core/context.js";
import * as html from "./core/html.js";
import * as dates from "./core/dates.js";
import * as formatting from "./core/formatting.js";
import * as badges from "./components/badges.js";
import { moduleStatus, stats } from "./core/stats.js";
import * as notifications from "./core/notifications.js";
import * as routeGuards from "./core/route-guards.js";
import * as navigation from "./core/navigation.js";
import * as progress from "./components/progress.js";

const expose = (module) => Object.assign(globalThis, module);

expose(context);
expose(html);
expose(dates);
expose(formatting);
expose({ ...badges, moduleStatus });
expose(notifications);
expose(routeGuards);
expose(navigation);
expose(progress);

expose(await import("./features/welcome/hero-art.js"));
expose(await import("./features/registration/profile-form.js"));
expose(await import("./features/welcome/index.js"));
expose(await import("./features/registration/index.js"));
expose(await import("./features/dashboard/index.js"));
expose(await import("./features/roadmap/index.js"));
expose(await import("./features/modules/quiz.js"));
expose(await import("./features/modules/index.js"));
expose(await import("./features/practice/drills.js"));
expose(await import("./features/practice/mixed-quiz.js"));
expose(await import("./features/practice/flashcards.js"));
expose(await import("./features/practice/interview.js"));
expose(await import("./features/practice/index.js"));
expose(await import("./features/journal/heatmap.js"));
expose(await import("./features/journal/index.js"));
expose(await import("./features/career/index.js"));
expose(await import("./features/leaderboard/index.js"));
expose(await import("./features/resources/index.js"));
expose(await import("./features/contributors/index.js"));
expose(await import("./features/admin/overview.js"));
expose(await import("./features/admin/members.js"));
expose(await import("./features/admin/csv.js"));
expose(await import("./features/admin/recognition.js"));
expose(await import("./features/admin/certificates.js"));
expose(await import("./features/admin/lead-awards.js"));
expose(await import("./features/admin/contributions.js"));
expose(await import("./features/admin/profile-edits.js"));
expose(await import("./features/admin/index.js"));
expose(await import("./features/profile/index.js"));
expose(await import("./features/certificates/index.js"));
expose(await import("./features/lead-awards/index.js"));
expose(await import("./core/router.js"));

const $ = html.$;
const ic = html.ic;
const Store = context.Store;

Store.setSummarizer((state) => {
  const profile = state.profile || {};
  const { xp, overall, streak, progression } = stats(state);
  return {
    name: profile.fullName || "",
    level: profile.level || "",
    department: profile.department || "",
    career: state.progress.career || profile.goal || "",
    xp,
    pct: overall,
    streak,
    currentModule: progression.current?.id || "complete",
  };
});

function initTheme() {
  const btn = $("#themeBtn");
  const current = () =>
    document.documentElement.dataset.theme ||
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const paint = () =>
    (btn.innerHTML = ic(current() === "dark" ? "light_mode" : "dark_mode"));
  btn.onclick = () => {
    const next = current() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("gdgoc-infra:theme", next);
    } catch {}
    paint();
  };
  paint();
}

let authKey = "";
Store.subscribe(() => {
  globalThis.syncNotificationFeed(() => globalThis.renderChrome());
  const key = `${Store.ready}|${Store.user?.uid || ""}|${!!Store.state.profile}`;
  if (key !== authKey) {
    authKey = key;
    globalThis.cache.spot = globalThis.cache.myCerts = null;
    globalThis.resetAdmin();
    globalThis.route();
  } else globalThis.renderChrome();
});
window.addEventListener("hashchange", globalThis.route);
initTheme();
globalThis.route();
Store.init();
