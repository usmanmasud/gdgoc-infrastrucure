function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function mixedQuizTab(el) {
  const mixed = Store.state.progress.mixed;
  const pool = D.modules.flatMap((m) =>
    m.quiz.map((q) => ({ ...q, src: `Module ${m.week}` })),
  );
  const qs = shuffle(pool).slice(0, 10);
  el.innerHTML = `<section class="card pad"><div class="card-head"><div><h2>Mixed review: 10 random questions</h2><p class="muted small">Drawn from all ${D.modules.length} modules. ${mixed ? `Best: ${mixed.best}/10 · ${mixed.attempts} attempts` : "3 XP per correct answer (best score)."}</p></div>
      <button class="btn" id="newSet">${ic("shuffle")}New set</button></div><div id="mq"></div></section>`;
  $("#newSet").onclick = () => mixedQuizTab(el);
  quizBlock($("#mq"), qs, "mix", (score, total) =>
    Store.update((p) => {
      const q = p.mixed || { best: 0, attempts: 0 };
      p.mixed = {
        best: Math.max(q.best, score),
        total,
        attempts: q.attempts + 1,
      };
    }),
  );
}

export { mixedQuizTab };
