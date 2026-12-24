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
  if (
    !registered ||
    document.body.classList.contains("admin-auth") ||
    document.body.classList.contains("local-welcome")
  ) {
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
  const [route, subroute] = location.hash.replace(/^#\/?/, "").split("/");
  const adminLogin =
    route === "admin" && subroute === "login" && !Store.user;
  const localWelcome =
    route === "welcome" &&
    Store.mode === "local" &&
    Store.localSignedOut &&
    !!Store.state.profile;
  document.body.classList.toggle(
    "admin-auth",
    adminLogin,
  );
  document.body.classList.toggle("local-welcome", localWelcome);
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
  $("#userChip").innerHTML =
    pr && !adminLogin && !localWelcome
      ? `<div class="profile-menu" id="profileMenuRoot">
          <button class="profile-menu-trigger" id="profileMenuButton" type="button" aria-label="Open profile menu for ${esc(pr.fullName)}" aria-controls="profileMenuPanel" aria-haspopup="menu" aria-expanded="false">${avatarHTML(pr.fullName, pr.photo)}</button>
          <div class="profile-menu-panel" id="profileMenuPanel" role="menu" hidden>
            <div class="profile-menu-header">${avatarHTML(pr.fullName, pr.photo, "sm")}<div><b>${esc(pr.fullName)}</b><small>${esc(Store.user?.email || pr.email || "")}</small></div></div>
            <a class="profile-menu-item" role="menuitem" href="#/profile">${ic("person")}Edit Profile</a>
            <div class="profile-menu-divider" role="separator"></div>
            <button class="profile-menu-item" id="profileMenuLogout" role="menuitem" type="button">${ic("logout")}Log out</button>
          </div>
        </div>`
      : "";
  const active = route || "";
  renderNav(active);

  const menuButton = $("#profileMenuButton");
  const menuPanel = $("#profileMenuPanel");
  if (menuButton && menuPanel) {
    menuButton.onclick = () => {
      menuPanel.hidden = !menuPanel.hidden;
      menuButton.setAttribute("aria-expanded", String(!menuPanel.hidden));
    };
    $("#profileMenuLogout").onclick = async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      try {
        await Store.signOut();
        location.hash = "#/welcome";
      } catch (error) {
        console.error(error);
        toast("Couldn’t log out. Please try again.", "error");
        button.disabled = false;
      }
    };
  }
}

document.addEventListener("click", (event) => {
  const root = $("#profileMenuRoot");
  if (root && !root.contains(event.target)) {
    const panel = $("#profileMenuPanel");
    const button = $("#profileMenuButton");
    if (panel && button) {
      panel.hidden = true;
      button.setAttribute("aria-expanded", "false");
    }
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const panel = $("#profileMenuPanel");
  const button = $("#profileMenuButton");
  if (panel && !panel.hidden && button) {
    panel.hidden = true;
    button.setAttribute("aria-expanded", "false");
    button.focus();
  }
});

export { renderNav, renderChrome };
