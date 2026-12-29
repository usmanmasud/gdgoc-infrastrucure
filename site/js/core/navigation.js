// ---------- chrome ----------
import {
  notificationState,
  syncNotificationFeed,
  toast,
} from "./notifications.js";

const NAV = [
  ["", "Dashboard", "space_dashboard"],
  ["roadmap", "Modules", "route"],
  ["practice", "Practice", "terminal"],
  ["journal", "Journal", "edit_note"],
  ["career", "Career", "work"],
  ["leaderboard", "Leaderboard", "leaderboard"],
  ["resources", "Resources", "menu_book"],
  ["contributors", "Contributors", "groups"],
  ["profile", "Profile", "person"],
];

let notificationPanelOpen = false;

function notificationTime(value) {
  if (value == null) return "Time unavailable";
  const date = value && typeof value.toDate === "function"
    ? value.toDate()
    : new Date(value);
  if (Number.isNaN(date.getTime())) return "Time unavailable";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function notificationItemHTML(item) {
  const detail = item.sourceType === "reply"
    ? "mentioned you in a reply"
    : "mentioned you in a discussion";
  return `<button class="notification-item${item.read ? "" : " unread"}" type="button" data-notification-id="${esc(item.id)}" aria-label="${esc(`${item.actorName} ${detail}`)}">
      <span class="notification-item-meta"><b>${esc(item.actorName)}</b><time>${esc(notificationTime(item.createdAt))}</time></span>
      <span class="notification-item-detail">${detail}</span>
      <span class="notification-item-text">${esc(item.text)}</span>
    </button>`;
}

function notificationPanelBody(state) {
  if (state.loading)
    return `<p class="notification-empty" role="status">Loading notifications…</p>`;
  if (state.error) {
    return `<div class="notification-empty" role="alert">
      <p>Couldn't load notifications. Check your connection and confirm the latest Firestore rules are published.</p>
      <button class="btn sm" id="notificationRetry" type="button">${ic("refresh")}Retry</button>
    </div>`;
  }
  if (!state.items.length)
    return `<p class="notification-empty">No mentions yet. New mentions will appear here.</p>`;
  return `<div class="notification-list">${state.items.map(notificationItemHTML).join("")}</div>`;
}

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
  const notificationControl = $("#notificationControl");
  const showNotifications =
    Store.mode === "firebase" && !!Store.user && !adminLogin && !localWelcome;
  if (showNotifications) {
    const state = notificationState();
    const unreadCount = state.unreadCount || 0;
    const countLabel = unreadCount > 99 ? "99+" : String(unreadCount);
    notificationControl.innerHTML = `
      <button class="notification-trigger" id="notificationButton" type="button" aria-label="Notifications, ${unreadCount} unread" aria-controls="notificationPanel" aria-expanded="${notificationPanelOpen}">
        ${ic("notifications")}
        <span class="notification-count" aria-hidden="true">${countLabel}</span>
      </button>
      <section class="notification-panel" id="notificationPanel" role="region" aria-labelledby="notificationTitle" ${notificationPanelOpen ? "" : "hidden"}>
        <div class="notification-panel-head">
          <h2 id="notificationTitle">Notifications</h2>
          <span class="muted small">${unreadCount} unread</span>
        </div>
        ${notificationPanelBody(state)}
      </section>`;
  } else {
    notificationPanelOpen = false;
    notificationControl.innerHTML = "";
  }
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
      if (!menuPanel.hidden && notificationPanelOpen) {
        notificationPanelOpen = false;
        $("#notificationPanel").hidden = true;
        $("#notificationButton").setAttribute("aria-expanded", "false");
      }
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

  const notificationButton = $("#notificationButton");
  const notificationPanel = $("#notificationPanel");
  if (notificationButton && notificationPanel) {
    notificationButton.onclick = () => {
      notificationPanelOpen = !notificationPanelOpen;
      notificationPanel.hidden = !notificationPanelOpen;
      notificationButton.setAttribute(
        "aria-expanded",
        String(notificationPanelOpen),
      );
      if (notificationPanelOpen) {
        const profilePanel = $("#profileMenuPanel");
        const profileButton = $("#profileMenuButton");
        if (profilePanel && profileButton) {
          profilePanel.hidden = true;
          profileButton.setAttribute("aria-expanded", "false");
        }
      }
    };
    const retryButton = $("#notificationRetry");
    if (retryButton) {
      retryButton.onclick = () =>
        syncNotificationFeed(() => renderChrome(), true);
    }
    $$("[data-notification-id]", notificationPanel).forEach((itemButton) => {
      itemButton.onclick = async () => {
        const item = notificationState().items.find(
          (entry) => entry.id === itemButton.dataset.notificationId,
        );
        if (!item) return;
        notificationPanelOpen = false;
        notificationPanel.hidden = true;
        notificationButton.setAttribute("aria-expanded", "false");
        const targetHash = `#/leaderboard/${encodeURIComponent(item.discussionId)}${
          item.replyId
            ? `?reply=${encodeURIComponent(item.replyId)}`
            : ""
        }`;
        try {
          await Store.markNotificationRead(item.id);
        } catch (error) {
          console.error("Couldn't mark notification as read.", error);
          toast("Couldn't mark this notification as read.", "error");
        }
        if (location.hash === targetHash) {
          window.dispatchEvent(
            new CustomEvent("infra:open-discussion", {
              detail: {
                discussionId: item.discussionId,
                replyId: item.replyId || null,
              },
            }),
          );
        } else {
          location.hash = targetHash;
        }
      };
    });
  }
}

document.addEventListener("click", (event) => {
  const notificationControl = $("#notificationControl");
  if (notificationControl && !notificationControl.contains(event.target)) {
    const panel = $("#notificationPanel");
    const button = $("#notificationButton");
    if (panel && button) {
      panel.hidden = true;
      button.setAttribute("aria-expanded", "false");
      notificationPanelOpen = false;
    }
  }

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
  const notificationPanel = $("#notificationPanel");
  const notificationButton = $("#notificationButton");
  if (notificationPanel && !notificationPanel.hidden && notificationButton) {
    notificationPanel.hidden = true;
    notificationButton.setAttribute("aria-expanded", "false");
    notificationPanelOpen = false;
    notificationButton.focus();
    return;
  }
  const panel = $("#profileMenuPanel");
  const button = $("#profileMenuButton");
  if (panel && !panel.hidden && button) {
    panel.hidden = true;
    button.setAttribute("aria-expanded", "false");
    button.focus();
  }
});

export { renderNav, renderChrome };
