import { moduleProgression } from "../../core/module-progression.js";

export { dashboard };

function dashboard() {
  const st = Store.state,
    pr = st.profile,
    s = stats(),
    progression = s.progression?.stateFor
      ? s.progression
      : moduleProgression(st),
    cur = progression.current,
    nxt = nextSession();
  const h = new Date().getHours();
  const greet =
    h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  const totalDays = daysBetween(P.start, P.end),
    passed = Math.max(0, Math.min(totalDays, daysBetween(P.start, todayStr())));
  const left = Math.max(0, daysBetween(todayStr(), P.end));
  const ms = cur ? s.mods[cur.id] : null;
  const goal = HOURS_GOAL[pr.hours] || 4;
  const earned = s.badges.filter((b) => b.earned);
  const nextBadge = s.badges.find((b) => !b.earned);
  view.innerHTML = `
      <div class="page-head row">
        <div><p class="eyebrow">${esc(pr.level)}${/\d/.test(pr.level) ? " Level" : ""} · ${esc(pr.department)}</p>
        <h1>${greet}, ${esc(pr.fullName.split(" ")[0])}</h1>
        <p class="muted">${left > 0 ? `${left} days to Demo Day. Keep the streak going.` : left === 0 ? "It's Demo Day! Go show what you built." : "The semester is complete. Well done!"}</p></div>
      </div>

      <section class="stats">
        <div class="stat card"><div class="stat-ring">${ring(s.overall, 64, "blue")}</div><div><span class="stat-label">Overall progress</span><span class="stat-sub">${s.labsDone}/${s.labsTotal} labs · ${s.quizzes}/${D.modules.length} quizzes</span></div></div>
        <div class="stat card"><span class="stat-ic bg-yellow">${ic("bolt")}</span><div><span class="stat-num">${s.xp}</span><span class="stat-label">XP earned</span></div></div>
        <div class="stat card"><span class="stat-ic bg-red">${ic("local_fire_department")}</span><div><span class="stat-num">${s.streak}<small> day${s.streak === 1 ? "" : "s"}</small></span><span class="stat-label">Streak · best ${s.bestStreak}</span></div></div>
        <div class="stat card"><span class="stat-ic bg-green">${ic("schedule")}</span><div><span class="stat-num">${hours(s.weekMinutes)}<small>/${goal}h</small></span><span class="stat-label">This week · ${hours(s.minutes)}h total</span></div></div>
      </section>

      <div class="cols">
        <div class="col-main">
          <section class="card pad">
            ${
              cur
                ? `<div class="card-head"><div><p class="eyebrow">Current module · Module ${cur.week}</p><h2><a href="#/module/${cur.id}">${esc(cur.title)}</a></h2></div>${ring(ms.pct, 52, "green")}</div>
            <ul class="checklist">${cur.labs.map((l, i) => labItem(cur.id, i, l)).join("")}</ul>
            <div class="card-foot"><a class="btn" href="#/module/${cur.id}">Open module ${ic("arrow_forward")}</a>
            ${ms.quiz ? chip(`Quiz ${ms.quiz.best}/${ms.quiz.total}`, "green") : chip("Quiz not taken", "muted")}
            ${ms.sub ? chip("Milestone submitted", "green") : chip("Milestone due", "yellow")}</div>`
                : `<div class="card-head"><div><p class="eyebrow">Track complete</p><h2>You completed every module</h2><p class="muted">Your learning path is complete. You can revisit any module from the roadmap.</p></div>${ring(100, 52, "green")}</div>
            <div class="card-foot"><a class="btn" href="#/roadmap">Review modules ${ic("arrow_forward")}</a></div>`
            }
          </section>

          <section class="card pad">
            <div class="card-head"><h2>Semester modules</h2><a href="#/roadmap" class="link">View modules</a></div>
            <div class="timeline-mini">${D.modules
              .map((m) => {
                const mm = s.mods[m.id];
                const [lbl, col] = moduleStatus(m, progression);
                const state = progression.stateFor(m);
                const content = `<span class="tm-dot dot-${col}">${state === "completed" ? ic("check") : m.week}</span><span class="tm-date">${fmt(m.date)}</span>${bar(mm.pct, col === "muted" ? "blue" : col)}`;
                return state === "locked"
                  ? `<div class="tm is-locked" aria-disabled="true" title="Module ${m.week}: ${esc(m.title)} — ${lbl}">${content}</div>`
                  : `<a href="#/module/${m.id}" class="tm ${m.id === cur?.id ? "is-current" : ""}" title="Module ${m.week}: ${esc(m.title)} — ${lbl}">${content}</a>`;
              })
              .join("")}</div>
            <div class="semester-bar"><span class="muted small">${fmt(P.start)}</span>${bar(Math.round((passed / totalDays) * 100), "yellow")}<span class="muted small">${fmt(P.end)}</span></div>
          </section>
        </div>

        <aside class="col-side">
          <div id="certSlot"></div><div id="spotSlot"></div>
          ${
            nxt
              ? `<section class="card pad next">
            <p class="eyebrow">Next session</p>
            <h3>${esc(nxt.title)}</h3>
            <p class="next-date">${ic("event")}${fmt(nxt.date, { weekday: "long", day: "numeric", month: "long" })}</p>
            <p class="muted small">${daysBetween(todayStr(), nxt.date) === 0 ? "Today!" : `In ${daysBetween(todayStr(), nxt.date)} day${daysBetween(todayStr(), nxt.date) === 1 ? "" : "s"}`} · ${esc(P.sessionNote)}</p>
          </section>`
              : ""
          }

          <section class="card pad">
            <h3>Quick actions</h3>
            <div class="quick">
              <a href="#/journal" class="quick-item">${ic("edit_note", "c-blue")}<span>Log today's learning</span></a>
              <a href="#/practice/drills" class="quick-item">${ic("terminal", "c-green")}<span>Solve a terminal drill</span></a>
              <a href="#/practice/quiz" class="quick-item">${ic("quiz", "c-yellow")}<span>Take a mixed quiz</span></a>
              <a href="#/career" class="quick-item">${ic("work", "c-red")}<span>Your career plan</span></a>
            </div>
          </section>
          <section class="card pad">
            <div class="card-head"><h3>Badges</h3><span class="muted small">${earned.length}/${s.badges.length}</span></div>
            <div class="badges">${s.badges.map((b) => `<span class="badge ${b.earned ? "earned" : ""}" title="${esc(b.name)}: ${esc(b.desc)}">${ic(b.icon)}</span>`).join("")}</div>
            ${nextBadge ? `<p class="muted small">Next: <b>${esc(nextBadge.name)}</b>, ${esc(nextBadge.desc.toLowerCase())}.</p>` : `<p class="muted small">You've earned every badge. Legend.</p>`}
          </section>
        </aside>
      </div>`;
  bindLabs();
  myCertificates().then((certs) => {
    const el = $("#certSlot");
    if (el && certs.length)
      el.innerHTML = `<a class="card pad cert-banner" href="#/certificate/${esc(certs[0].id)}">${ic("workspace_premium", "c-yellow")}<span><b>Your certificate is ready</b><span class="muted small block">${esc(CERT_TYPES[certs[0].type])} · view, download or add to LinkedIn</span></span>${ic("arrow_forward")}</a>`;
  });
  getSpotlights().then((spots) => {
    const el = $("#spotSlot");
    if (el && spots[0]) el.innerHTML = spotlightCard(spots[0]);
  });
}
