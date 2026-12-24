// ----- practice -----
const PRACTICE_TABS = [
  ["drills", "Terminal drills", "terminal"],
  ["quiz", "Mixed quiz", "quiz"],
  ["cards", "Flashcards", "style"],
  ["interview", "Interview prep", "record_voice_over"],
];
function practice(tab = "drills") {
  if (!PRACTICE_TABS.some((t) => t[0] === tab)) tab = "drills";
  const s = stats();
  view.innerHTML = `
      <div class="page-head"><p class="eyebrow">Practice</p><h1>Build muscle memory</h1>
      <p class="muted">${s.drillsSolved}/${D.drills.length} drills solved · ${s.cardsKnown}/${D.cards.length} flashcards known · ${s.interviewReady}/${D.interview.length} interview answers ready</p></div>
      <div class="tabs" role="tablist">${PRACTICE_TABS.map(([id, label, icon]) => `<a role="tab" href="#/practice/${id}" class="${tab === id ? "active" : ""}" aria-selected="${tab === id}">${ic(icon)}${label}</a>`).join("")}</div>
      <div id="pt"></div>`;
  ({
    drills: drillsTab,
    quiz: mixedQuizTab,
    cards: cardsTab,
    interview: interviewTab,
  })[tab]($("#pt"));
}

export { practice };
