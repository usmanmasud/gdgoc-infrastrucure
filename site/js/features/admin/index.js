import {
  confirmAdminSignOut,
  renderAdminLogin,
} from "./auth.js";

// ----- admin -----
export { admin, resetAdmin };

let adminRows = null;
function resetAdmin() {
  adminRows = null;
}

async function admin(tab = "overview") {
  if (!Store.isAdmin) {
    if (Store.mode === "firebase" && Store.user) {
      confirmAdminSignOut();
    } else if (tab === "login") {
      renderAdminLogin();
    } else {
      go("#/admin/login");
    }
    return;
  }
  if (tab === "login") {
    go("#/admin");
    return;
  }

  const tabs = [
    ["overview", "Members", "group"],
    ["recognition", "Learners of the Week", "star"],
    ["certificates", "Certificates", "workspace_premium"],
    ["lead-awards", "2026 Lead Awards", "workspace_premium"],
    ["contributions", "Content contributions", "rate_review"],
    ["profile-edits", "Profile edits", "manage_accounts"],
  ];
  if (!tabs.some((t) => t[0] === tab)) tab = "overview";
  view.innerHTML = `<div class="page-head row"><div><p class="eyebrow">Admin</p><h1>Cluster dashboard</h1></div>
        <div class="form-actions">
          ${Store.mode === "firebase" ? `<button class="btn" id="admChatBackfill">${ic("group")}Backfill chat names</button>` : ""}
          <button class="btn" id="admReload">${ic("refresh")}Refresh data</button>
        </div></div>
      <div class="tabs" role="tablist">${tabs.map(([id, label, icon]) => `<a role="tab" href="#/admin/${id === "overview" ? "" : id}" class="${tab === id ? "active" : ""}" aria-selected="${tab === id}">${ic(icon)}${label}</a>`).join("")}</div>
      <div id="adm">${ic("progress_activity", "spin")} Loading members…</div>`;
  $("#admReload").onclick = () => {
    adminRows = null;
    cache.spot = null;
    rerender();
  };
  const chatBackfill = $("#admChatBackfill");
  if (chatBackfill) {
    chatBackfill.onclick = async () => {
      chatBackfill.disabled = true;
      try {
        const members = await Store.allMembers();
        const count = await Store.backfillChatUsers(members);
        toast(
          count
            ? `Chat names updated for ${count} member${count === 1 ? "" : "s"}`
            : "Chat names are up to date",
          "success",
        );
      } catch (error) {
        console.error(error);
        toast(
          error.code === "permission-denied"
            ? "Chat names not updated: publish the latest firestore.rules first"
            : "Couldn't backfill chat names",
          "error",
        );
      } finally {
        chatBackfill.disabled = false;
      }
    };
  }
  if (tab === "contributions") {
    await renderContributions();
    return;
  }
  if (tab === "profile-edits") {
    await renderProfileEdits();
    return;
  }
  if (tab === "lead-awards") {
    renderLeadAwards();
    return;
  }
  if (!adminRows) {
    let members;
    try {
      members = await Store.allMembers();
    } catch (e) {
      console.error(e);
      if ($("#adm"))
        $("#adm").innerHTML =
          `<p class="muted">Couldn't load members: ${esc(e.message)}</p>`;
      return;
    }
    adminRows = members
      .filter((m) => m.profile)
      .map((m) => {
        const s = stats(m),
          act =
            Object.keys(m.progress.activity || {})
              .sort()
              .pop() || "";
        return { ...m, s, lastActive: act };
      })
      .sort((a, b) => b.s.xp - a.s.xp);
    Store.syncLeaderboard(members)
      .then((n) => {
        if (n)
          toast(
            `Leaderboard corrected for ${n} member${n > 1 ? "s" : ""}`,
            "success",
          );
      })
      .catch((e) => {
        console.error(e);
        toast(
          e.code === "permission-denied"
            ? "Leaderboard not updated: publish the latest firestore.rules in Firebase"
            : "Couldn't update the leaderboard",
          "error",
        );
      });
  }
  if (!$("#adm")) return;
  ({
    overview: renderAdmin,
    recognition: renderRecognition,
    certificates: renderCertAdmin,
  })[tab](adminRows);
}
