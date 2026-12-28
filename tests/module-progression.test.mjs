import assert from "node:assert/strict";
import test from "node:test";

globalThis.window = {
  InfraStore: { state: {} },
  InfraMedia: {},
  InfraConfig: { PROGRAM: {} },
};
globalThis.document = { querySelector: () => ({}) };

const { D } = await import("../site/js/core/context.js");
const { moduleProgression } = await import(
  "../site/js/core/module-progression.js"
);

function emptyState() {
  return {
    progress: {
      labs: {},
      topicGuides: {},
      quizzes: {},
      submissions: {},
    },
  };
}

function completeModule(state, module) {
  for (const [index] of module.labs.entries()) {
    state.progress.labs[`${module.id}-${index}`] = true;
  }
  state.progress.quizzes[module.id] = {
    best: module.quiz.length,
    total: module.quiz.length,
  };
  state.progress.submissions[module.id] = { url: "https://example.com" };
  for (const [index] of (module.guides || []).entries()) {
    state.progress.topicGuides[`${module.id}-${index}`] = {
      study: true,
      article: true,
      video: true,
    };
  }
}

test("later saved progress stays locked until earlier modules are complete", () => {
  const state = emptyState();
  const moduleById = (id) => D.modules.find((module) => module.id === id);
  completeModule(state, moduleById("w1"));
  completeModule(state, moduleById("w4"));
  state.progress.labs["w10-0"] = true;

  const progression = moduleProgression(state);

  assert.equal(progression.current.id, "w2");
  assert.equal(progression.stateFor(moduleById("w1")), "completed");
  assert.equal(progression.stateFor(moduleById("w2")), "available");
  assert.equal(progression.stateFor(moduleById("w4")), "locked");
  assert.equal(progression.stateFor(moduleById("w10")), "locked");
  assert.equal(progression.mods.w4.pct, 100);
  assert.equal(state.progress.labs["w10-0"], true);
});

test("all modules are completed only when every module reaches 100 percent", () => {
  const state = emptyState();
  for (const module of D.modules) completeModule(state, module);

  const progression = moduleProgression(state);

  assert.equal(progression.current, null);
  assert.equal(progression.complete, true);
  for (const module of D.modules) {
    assert.equal(progression.stateFor(module), "completed");
  }
});
