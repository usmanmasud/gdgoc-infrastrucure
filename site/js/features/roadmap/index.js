// ----- roadmap -----
function roadmap() {
  const s = stats();
  const progression = s.progression;
  const steps = [
    "Bash scripts",
    "Static site on NGINX",
    "On GitHub with PRs",
    "Dockerized",
    "Compose: web + API + DB",
    "Live on Google Cloud",
    "Cloud Run + Cloud SQL",
    "Auto-deployed via CI/CD",
    "Team capstone",
    "Demo Day",
  ];
  view.innerHTML = `
      <div class="page-head">
        <p class="eyebrow">${fmt(D.modules[0].date)} – ${fmt(P.end)}</p>
        <h1>Modules</h1>
        <p class="muted">Ten modules, one continuous project. About 25% theory and 75% hands-on in every session.</p>
      </div>

      <section class="card pad project">
        <h2>${ic("deployed_code", "c-blue")} The continuous project: CampusBoard</h2>
        <p class="muted">A small campus events & announcements app. Every week it grows by one layer, so you finish with a single impressive portfolio project instead of scattered exercises.</p>
        <ol class="growth">${steps.map((t, i) => `<li><span>M${i + 1}</span>${t}</li>`).join("")}</ol>
      </section>

      <div class="legend">${Object.entries(D.tags)
        .map(([t, c]) => chip(t, c))
        .join("")}</div>
      <ol class="roadmap">
        ${D.modules
          .map((m) => {
            const mm = s.mods[m.id];
            const moduleState = progression.stateFor(m);
            const completed = moduleState === "completed";
            const available = moduleState === "available";
            const locked = moduleState === "locked";
            const previous = D.modules[D.modules.indexOf(m) - 1];
            const [lbl, col] = moduleStatus(m, progression);
            return `<li class="rm ${available ? "is-current" : ""} ${locked ? "is-locked" : ""}">
            <div class="rm-rail"><span class="rm-dot dot-${col}">${completed ? ic("check") : m.week}</span></div>
            <div class="card rm-card" ${locked ? 'aria-disabled="true"' : ""}>
              <div class="rm-top"><span class="muted small">Module ${m.week} · ${fmt(m.date, { weekday: "short", day: "numeric", month: "short" })}</span><span>${chip(m.tag, D.tags[m.tag])} ${chip(lbl, col)}</span></div>
              <h3>${esc(m.title)}</h3>
              <p class="muted">${esc(m.summary)}</p>
              ${locked
                ? `<p class="rm-lock-hint">${ic("lock")} Complete Module ${previous.week} to unlock.</p>`
                : ""}
              ${available
                ? `<a class="btn primary rm-action" href="#/module/${m.id}">${ic("arrow_forward")} Continue Module ${m.week}</a>`
                : ""}
              ${completed
                ? `<a class="btn ghost rm-action" href="#/module/${m.id}">${ic("visibility")} Review Module ${m.week}</a>`
                : ""}
              ${!locked && !available && !completed
                ? `<div class="rm-foot">${bar(mm.pct, "green")}<span class="small muted">${mm.done}/${mm.total} labs · ${mm.pct}%</span></div>`
                : ""}
            </div></li>`;
          })
          .join("")}
      </ol>

      <section class="card pad">
        <h2>How each session runs</h2>
        <div class="table-wrap"><table class="table"><thead><tr><th>Segment</th><th>Time</th><th>Purpose</th></tr></thead>
        <tbody>${D.sessionFormat.map((r) => `<tr><td><b>${r[0]}</b></td><td class="nowrap">${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table></div>
        <p class="muted small">${esc(P.sessionNote)}</p>
      </section>`;
}

export { roadmap };
