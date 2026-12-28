import { D, Store } from "./context.js";

function moduleProgress(module, progress) {
  const done = module.labs.reduce(
    (count, _, index) =>
      count + (progress.labs[`${module.id}-${index}`] ? 1 : 0),
    0,
  );
  const guides = module.guides || [];
  const guidesTotal = guides.length * 3;
  const guidesDone = guides.reduce((total, _, index) => {
    const guide = progress.topicGuides?.[`${module.id}-${index}`];
    return (
      total +
      ["study", "article", "video"].filter((kind) => guide?.[kind]).length
    );
  }, 0);
  const guidesPct = guidesTotal ? guidesDone / guidesTotal : 0;
  const quiz = progress.quizzes[module.id];
  const sub = progress.submissions[module.id];
  const existingProgressWeight = guidesTotal ? 0.8 : 1;
  const pct = Math.round(
    ((done / module.labs.length) * 0.6 * existingProgressWeight +
      (quiz ? quiz.best / quiz.total : 0) * 0.2 * existingProgressWeight +
      (sub ? 0.2 * existingProgressWeight : 0) +
      guidesPct * (guidesTotal ? 0.2 : 0)) *
      100,
  );

  return {
    done,
    total: module.labs.length,
    guidesDone,
    guidesTotal,
    guidesPct: Math.round(guidesPct * 100),
    quiz,
    sub,
    pct,
  };
}

function moduleProgression(state = Store.state) {
  const mods = Object.fromEntries(
    D.modules.map((module) => [
      module.id,
      moduleProgress(module, state.progress),
    ]),
  );
  const current =
    D.modules.find((module) => mods[module.id].pct < 100) || null;
  const currentIndex = current ? D.modules.indexOf(current) : D.modules.length;

  function stateFor(module) {
    const index = D.modules.indexOf(module);
    if (index < 0) return "locked";
    if (index < currentIndex) return "completed";
    return index === currentIndex ? "available" : "locked";
  }

  return { mods, current, complete: current === null, stateFor };
}

const currentModule = () => moduleProgression().current;

export { currentModule, moduleProgress, moduleProgression };
