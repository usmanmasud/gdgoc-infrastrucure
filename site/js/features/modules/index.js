export { labItem, bindLabs, moduleView };

function labItem(mid, i, text) {
  const id = `${mid}-${i}`,
    done = !!Store.state.progress.labs[id];
  return `<li><label class="task ${done ? "done" : ""}"><input type="checkbox" data-lab="${id}" ${done ? "checked" : ""}><span class="box">${ic("check")}</span><span>${esc(text)}</span></label></li>`;
}
function bindLabs() {
  $$("[data-lab]", view).forEach((cb) =>
    cb.addEventListener("change", () => {
      Store.update((p) => {
        if (cb.checked) p.labs[cb.dataset.lab] = new Date().toISOString();
        else delete p.labs[cb.dataset.lab];
      });
      if (cb.checked) toast("+10 XP", "success");
      rerender();
    }),
  );
}

// ----- module -----
function moduleView(id) {
  const m = modById(id);
  if (!m) return go("#/roadmap");
  const s = stats(),
    mm = s.mods[m.id],
    idx = D.modules.indexOf(m);
  const prev = D.modules[idx - 1],
    next = D.modules[idx + 1];
  const sub = Store.state.progress.submissions[m.id];
  const rev = Store.reviews?.[m.id];
  const [lbl, col] = moduleStatus(m, mm);
  view.innerHTML = `
      <nav class="crumbs"><a href="#/roadmap">Roadmap</a>${ic("chevron_right")}<span>Week ${m.week}</span></nav>
      <div class="page-head row">
        <div><p class="eyebrow">Week ${m.week} · ${fmt(m.date, { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1>${esc(m.title)}</h1>
        <p class="muted">${esc(m.summary)}</p>
        <div class="chips">${chip(m.tag, D.tags[m.tag])} ${chip(lbl, col)}</div></div>
        ${ring(mm.pct, 84, "green")}
      </div>

      <div class="cols">
        <div class="col-main">
          <section class="card pad"><h2>${ic("target", "c-blue")}You will be able to</h2><ul class="bullets">${m.objectives.map((o) => `<li>${esc(o)}</li>`).join("")}</ul></section>
          <section class="card pad"><h2>${ic("topic", "c-yellow")}Topics</h2><ul class="bullets two">${m.topics.map((o) => `<li>${esc(o)}</li>`).join("")}</ul></section>
          <section class="card pad"><div class="card-head"><h2>${ic("science", "c-green")}Hands-on labs</h2><span class="muted small">${mm.done}/${mm.total} · 10 XP each</span></div>
            <ul class="checklist">${m.labs.map((l, i) => labItem(m.id, i, l)).join("")}</ul></section>
          <section class="card pad callout"><h2>${ic("bolt", "c-red")}Challenge</h2><p>${esc(m.challenge)}</p></section>
          <section class="card pad">
            <h2>${ic("rocket_launch", "c-blue")}Project milestone</h2>
            <p>${esc(m.deliverable)}</p>
            <form id="subForm" class="form inline-form">
              <label class="field"><span>Link to your work (GitHub repo, commit, PR or live URL)</span><input name="url" type="url" required placeholder="https://github.com/you/campusboard" value="${esc(sub?.url)}"></label>
              <label class="field"><span>Short note: what you did, what was hard</span><textarea name="note" rows="2">${esc(sub?.note)}</textarea></label>
              <div class="form-actions"><button class="btn primary">${ic("send")}${sub ? "Update submission" : "Submit milestone (+30 XP)"}</button>
              ${sub ? `<span class="muted small">Submitted ${new Date(sub.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>` : ""}</div>
            </form>
            ${rev ? `<div class="review review-${esc(rev.status)}"><b>${ic("rate_review")}Mentor review: ${esc(reviewLabel(rev.status))}</b>${rev.feedback ? `<p>${esc(rev.feedback)}</p>` : ""}</div>` : ""}
          </section>
          <section class="card pad"><div class="card-head"><h2>${ic("quiz", "c-yellow")}Check your understanding</h2>${mm.quiz ? `<span class="muted small">Best ${mm.quiz.best}/${mm.quiz.total} · ${mm.quiz.attempts} attempt${mm.quiz.attempts > 1 ? "s" : ""}</span>` : `<span class="muted small">10 XP per correct answer (best score)</span>`}</div><div id="quiz"></div></section>
        </div>
        <aside class="col-side">
          <section class="card pad"><h3>Resources</h3><ul class="links">${m.resources.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${ic("open_in_new")}${esc(r.title)}</a></li>`).join("")}</ul></section>
          <section class="card pad"><h3>Practice this week</h3>
            <div class="quick">
              <a class="quick-item" href="#/practice/drills">${ic("terminal", "c-green")}<span>Terminal drills</span></a>
              <a class="quick-item" href="#/practice/cards">${ic("style", "c-blue")}<span>Flashcards</span></a>
              <a class="quick-item" href="#/journal">${ic("edit_note", "c-yellow")}<span>Log what you learned</span></a>
            </div></section>
          <section class="pager">
            ${prev ? `<a class="card pad pg" href="#/module/${prev.id}"><span class="muted small">${ic("arrow_back")} Week ${prev.week}</span><b>${esc(prev.title)}</b></a>` : ""}
            ${next ? `<a class="card pad pg right" href="#/module/${next.id}"><span class="muted small">Week ${next.week} ${ic("arrow_forward")}</span><b>${esc(next.title)}</b></a>` : ""}
          </section>
        </aside>
      </div>`;
  bindLabs();
  $("#subForm").onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target),
      url = String(fd.get("url")).trim();
    if (!/^https?:\/\/\S+\.\S+/.test(url)) {
      toast("Enter a valid link starting with https://", "error");
      return;
    }

    const first = !sub;
    Store.update((p) => {
      p.submissions[m.id] = {
        url,
        note: String(fd.get("note")).trim(),
        at: new Date().toISOString(),
      };
    });
    toast(
      first ? "Milestone submitted · +30 XP 🚀" : "Submission updated",
      "success",
    );
    rerender();
  };
  quizBlock($("#quiz"), m.quiz, m.id, (score, total) => {
    Store.update((p) => {
      const q = p.quizzes[m.id] || { best: 0, total, attempts: 0 };
      p.quizzes[m.id] = {
        best: Math.max(q.best, score),
        total,
        attempts: q.attempts + 1,
        last: score,
        at: new Date().toISOString(),
      };
    });
  });
}
