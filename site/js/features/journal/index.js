export { journal };

function journal() {
  const p = Store.state.progress,
    s = stats(),
    pr = Store.state.profile,
    current = currentModule();
  const goal = HOURS_GOAL[pr.hours] || 4;
  const logs = [...p.logs].sort((a, b) =>
    (b.date + (b.at || "")).localeCompare(a.date + (a.at || "")),
  );
  view.innerHTML = `
      <div class="page-head"><p class="eyebrow">Learning journal</p><h1>Log it, see it, keep going</h1>
      <p class="muted">Short daily entries beat long weekly ones. Writing down what you learned is how it sticks.</p></div>
      <section class="stats">
        <div class="stat card"><span class="stat-ic bg-blue">${ic("timer")}</span><div><span class="stat-num">${hours(s.weekMinutes)}<small>/${goal}h</small></span><span class="stat-label">This week</span>${bar(Math.round((s.weekMinutes / 60 / goal) * 100), "blue")}</div></div>
        <div class="stat card"><span class="stat-ic bg-green">${ic("schedule")}</span><div><span class="stat-num">${hours(s.minutes)}h</span><span class="stat-label">Total logged</span></div></div>
        <div class="stat card"><span class="stat-ic bg-red">${ic("local_fire_department")}</span><div><span class="stat-num">${s.streak}<small>d</small></span><span class="stat-label">Streak · best ${s.bestStreak}</span></div></div>
        <div class="stat card"><span class="stat-ic bg-yellow">${ic("edit_note")}</span><div><span class="stat-num">${p.logs.length}</span><span class="stat-label">Entries</span></div></div>
      </section>
      <section class="card pad"><div class="card-head"><h2>Activity this semester</h2><span class="muted small">Any lab, drill, quiz or journal entry counts</span></div>${heatmap()}</section>
      <div class="cols">
        <div class="col-main">
          <section class="card pad"><h2>New entry</h2>
            <form id="logForm" class="form">
              <div class="grid3">
                <label class="field"><span>Date</span><input type="date" name="date" value="${todayStr()}" max="${todayStr()}" required></label>
                <label class="field"><span>Minutes</span><input type="number" name="minutes" min="5" max="720" step="5" value="60" required></label>
                <label class="field"><span>Module</span><select name="module">${D.modules.map((m) => `<option value="${m.id}" ${m.id === current?.id ? "selected" : ""}>Module ${m.week} · ${esc(m.title)}</option>`).join("")}<option value="other" ${current ? "" : "selected"}>Self-study / other</option></select></label>
              </div>
              <label class="field"><span>What did you learn or build?</span><textarea name="what" rows="3" required placeholder="e.g. Wrote my first Dockerfile; learned why COPY order matters for caching"></textarea></label>
              <label class="field"><span>Blockers or questions (optional)</span><input name="blockers" placeholder="Bring these to Lab Night"></label>
              <div class="form-actions"><button class="btn primary">${ic("add")}Add entry</button></div>
            </form></section>
        </div>
        <aside class="col-side"><section class="card pad"><h3>Entries</h3>
          ${logs.length ? `<ul class="logs">${logs.map((l) => `<li><div class="log-top"><b>${fmt(l.date, { weekday: "short", day: "numeric", month: "short" })}</b><span class="muted small">${l.minutes} min · ${l.module === "other" ? "Other" : "Module " + (modById(l.module)?.week ?? "?")}</span><button class="icon-btn sm" data-del="${esc(l.id)}" aria-label="Delete entry">${ic("delete")}</button></div><p>${esc(l.what)}</p>${l.blockers ? `<p class="muted small">${ic("help")} ${esc(l.blockers)}</p>` : ""}</li>`).join("")}</ul>` : `<p class="muted">No entries yet. Your first one is a click away.</p>`}
        </section></aside>
      </div>`;
  $("#logForm").onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target),
      what = String(fd.get("what")).trim();
    if (!what) {
      toast("Write a line about what you learned", "error");
      return;
    }

    Store.update((p) =>
      p.logs.push({
        id: Math.random().toString(36).slice(2, 10),
        date: String(fd.get("date")),
        minutes: Number(fd.get("minutes")) || 0,
        module: String(fd.get("module")),
        what,
        blockers: String(fd.get("blockers")).trim(),
        at: new Date().toISOString(),
      }),
    );
    toast("Entry saved", "success");
    rerender();
  };
  $$("[data-del]", view).forEach(
    (b) =>
      (b.onclick = () => {
        if (!confirm("Delete this entry?")) return;
        Store.update((p) => {
          p.logs = p.logs.filter((l) => l.id !== b.dataset.del);
        });
        rerender();
      }),
  );
}
