export { heatmap };

function heatmap() {
  const p = Store.state.progress,
    mins = {};
  p.logs.forEach(
    (l) => (mins[l.date] = (mins[l.date] || 0) + (Number(l.minutes) || 0)),
  );
  const startD = parse(P.start);
  startD.setDate(startD.getDate() - ((startD.getDay() + 6) % 7));
  const start = ymd(startD),
    t = todayStr(),
    sessions = new Set(D.modules.map((m) => m.date));
  const weeks = Math.ceil((daysBetween(start, P.end) + 1) / 7);
  let cols = "";
  for (let w = 0; w < weeks; w++) {
    let cells = "";
    for (let d = 0; d < 7; d++) {
      const day = addDays(start, w * 7 + d);
      const out = day < P.start || day > P.end;
      const score = (mins[day] || 0) / 30 + (p.activity[day] || 0) / 3;
      const lvl =
        score === 0 ? 0 : score < 1 ? 1 : score < 2.5 ? 2 : score < 4 ? 3 : 4;
      cells += `<span class="hm l${lvl} ${out ? "out" : ""} ${day === t ? "today" : ""} ${sessions.has(day) ? "session" : ""} ${day > t ? "future" : ""}" title="${fmt(day, { weekday: "short", day: "numeric", month: "short" })}${mins[day] ? ` · ${mins[day]} min` : ""}${sessions.has(day) ? " · session" : ""}"></span>`;
    }

    cols += `<div class="hm-col">${cells}</div>`;
  }
  return `<div class="heatmap-wrap"><div class="hm-days"><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span><span>Sun</span></div><div class="heatmap">${cols}</div></div>
      <div class="hm-legend muted small">Less <span class="hm l0"></span><span class="hm l1"></span><span class="hm l2"></span><span class="hm l3"></span><span class="hm l4"></span> More · <span class="hm l0 session"></span> session day</div>`;
}
