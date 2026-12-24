// ---------- chrome ----------
const NAV = [
  ["", "Dashboard", "space_dashboard"],
  ["roadmap", "Roadmap", "route"],
  ["practice", "Practice", "terminal"],
  ["journal", "Journal", "edit_note"],
  ["career", "Career", "work"],
  ["leaderboard", "Leaderboard", "leaderboard"],
  ["resources", "Resources", "menu_book"],
  ["profile", "Profile", "person"],
];

function renderNav(active) {
  const nav = $("#nav");
  const registered = !!Store.state.profile;
  if (!registered) {
    nav.innerHTML = "";
    document.body.classList.add("no-nav");
    return;
  }
  document.body.classList.remove("no-nav");
  const items = [
    ...NAV,
    ...(Store.isAdmin ? [["admin", "Admin", "admin_panel_settings"]] : []),
  ];
  const s = stats();
  nav.innerHTML = `
      <div class="nav-links">${items.map(([r, label, icon]) => `<a href="#/${r}" class="${active === r ? "active" : ""}">${ic(icon)}<span>${label}</span></a>`).join("")}</div>
      <div class="nav-card">
        <div class="nav-card-row"><span>Overall</span><b>${s.overall}%</b></div>
        ${bar(s.overall)}
        <div class="nav-card-stats"><span title="Experience points">${ic("bolt")}${s.xp} XP</span><span title="Current streak">${ic("local_fire_department")}${s.streak}d</span></div>
      </div>`;
}

function renderChrome() {
  const st = Store.saveState,
    el = $("#saveState");
  el.innerHTML =
    {
      saving: `${ic("sync")}Saving…`,
      saved: `${ic("cloud_done")}Saved`,
      error: `${ic("error")}Not saved`,
    }[st] || "";
  el.className = `save-state ${st}`;
  const pr = Store.state.profile;
  $("#userChip").innerHTML = pr
    ? `<a href="#/profile" class="avatar-link" title="${esc(pr.fullName)}">${avatarHTML(pr.fullName, pr.photo)}</a>`
    : "";
  const active = location.hash.replace(/^#\/?/, "").split("/")[0] || "";
  renderNav(active);
}

export { renderNav, renderChrome };
