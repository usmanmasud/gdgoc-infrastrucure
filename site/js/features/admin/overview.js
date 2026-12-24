// ----- admin: members -----
let adminFilter = { q: "", level: "" };
function renderAdmin(rows) {
  const el = $("#adm"),
    week = addDays(todayStr(), -7);
  const active = rows.filter((r) => r.lastActive >= week).length;
  const avg = rows.length
    ? Math.round(rows.reduce((n, r) => n + r.s.overall, 0) / rows.length)
    : 0;
  const pending = rows.reduce(
    (n, r) =>
      n +
      Object.keys(r.progress.submissions).filter((k) => !r.reviews?.[k]).length,
    0,
  );
  const count = (fn) => {
    const o = {};
    rows.forEach((r) => {
      const k = fn(r) || "—";
      o[k] = (o[k] || 0) + 1;
    });
    return Object.entries(o).sort((a, b) => b[1] - a[1]);
  };
  const breakdown = (title, data, label = (k) => k) =>
    `<section class="card pad"><h3>${title}</h3>${data.map(([k, v]) => `<div class="bd"><span>${esc(label(k))}</span>${bar(Math.round((v / rows.length) * 100), "blue")}<b>${v}</b></div>`).join("") || `<p class="muted small">No data</p>`}</section>`;
  const lbl = {
    all: "Attended most",
    some: "Attended some",
    none: "New member",
    windows: "Windows",
    mac: "macOS",
    linux: "Linux",
    shared: "Shared laptop",
    none_: "No laptop",
  };
  const filtered = rows.filter(
    (r) =>
      (!adminFilter.level || r.profile.level === adminFilter.level) &&
      (!adminFilter.q ||
        `${r.profile.fullName} ${r.profile.regNo} ${r.profile.department} ${r.email}`
          .toLowerCase()
          .includes(adminFilter.q.toLowerCase())),
  );
  el.innerHTML = `
      <section class="stats">
        <div class="stat card"><span class="stat-ic bg-blue">${ic("group")}</span><div><span class="stat-num">${rows.length}</span><span class="stat-label">Registered</span></div></div>
        <div class="stat card"><span class="stat-ic bg-green">${ic("trending_up")}</span><div><span class="stat-num">${active}</span><span class="stat-label">Active in last 7 days</span></div></div>
        <div class="stat card"><span class="stat-ic bg-yellow">${ic("donut_large")}</span><div><span class="stat-num">${avg}%</span><span class="stat-label">Average progress</span></div></div>
        <div class="stat card"><span class="stat-ic bg-red">${ic("rate_review")}</span><div><span class="stat-num">${pending}</span><span class="stat-label">Submissions to review</span></div></div>
      </section>
      <div class="grid-auto">
        ${breakdown(
          "By level",
          count((r) => r.profile.level),
        )}
        ${breakdown(
          "By career goal",
          count((r) => r.profile.goal),
          (k) => D.careers.find((c) => c.id === k)?.name || k,
        )}
        ${breakdown(
          "Laptop",
          count((r) => r.profile.laptop),
          (k) => lbl[k === "none" ? "none_" : k] || k,
        )}
        ${breakdown(
          "Last semester",
          count((r) => r.profile.attended),
          (k) => lbl[k] || k,
        )}
      </div>
      <section class="card pad">
        <div class="card-head wrap"><h2>Members</h2>
          <div class="toolbar"><input type="search" id="admQ" placeholder="Search name, reg no, dept…" value="${esc(adminFilter.q)}">
          <select id="admLevel"><option value="">All levels</option>${["100", "200", "300", "400", "500", "Postgraduate"].map((l) => `<option ${adminFilter.level === l ? "selected" : ""}>${l}</option>`).join("")}</select>
          <button class="btn" id="csv">${ic("download")}CSV</button></div></div>
        <div class="table-wrap"><table class="table adm"><thead><tr><th>Member</th><th>Reg no</th><th class="hide-sm">Level</th><th>Progress</th><th class="num">XP</th><th class="hide-sm">Subs</th><th class="hide-sm">Last active</th></tr></thead>
          <tbody>${filtered.map((r) => `<tr class="click" data-uid="${esc(r.uid)}"><td><b>${esc(r.profile.fullName)}</b><span class="muted small block">${esc(r.profile.department)}</span></td><td class="nowrap">${esc(r.profile.regNo)}</td><td class="hide-sm">${esc(r.profile.level)}</td><td class="lb-prog">${bar(r.s.overall, "green")}<span class="small muted">${r.s.overall}%</span></td><td class="num">${r.s.xp}</td><td class="hide-sm">${r.s.subs}</td><td class="hide-sm nowrap small">${r.lastActive ? fmt(r.lastActive) : "—"}</td></tr>`).join("")}</tbody></table></div>
        <p class="muted small">${filtered.length} of ${rows.length} shown · click a row for details and reviews</p>
      </section>
      <div id="memberDetail"></div>`;
  $("#admQ").oninput = (e) => {
    adminFilter.q = e.target.value;
    const pos = e.target.selectionStart;
    renderAdmin(rows);
    const q = $("#admQ");
    q.focus();
    q.setSelectionRange(pos, pos);
  };
  $("#admLevel").onchange = (e) => {
    adminFilter.level = e.target.value;
    renderAdmin(rows);
  };
  $("#csv").onclick = () =>
    download(
      `infra-cluster-members-${todayStr()}.csv`,
      toCSV(filtered),
      "text/csv",
    );
  $$("[data-uid]", el).forEach(
    (tr) =>
      (tr.onclick = () =>
        memberDetail(
          rows.find((r) => r.uid === tr.dataset.uid),
          rows,
        )),
  );
}

export { renderAdmin };
