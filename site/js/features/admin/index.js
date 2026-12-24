// ----- admin -----
export { admin, resetAdmin };

let adminRows = null;
function resetAdmin() {
  adminRows = null;
}

async function admin(tab = "overview") {
  if (!Store.isAdmin) {
    view.innerHTML = `<div class="page-head"><p class="eyebrow">Admin</p><h1>Cluster dashboard</h1></div>
        <section class="card pad"><p>${
          Store.mode === "local"
            ? "The admin dashboard needs Firebase mode, so registrations from every member are collected in one place. Follow <b>Connect Firebase</b> in the README."
            : `You're not an admin. To grant access, create a document <code>admins/${esc(Store.user?.uid)}</code> in Firestore (any content).`
        }</p></section>`;
    return;
  }

  const tabs = [
    ["overview", "Members", "group"],
    ["recognition", "Learners of the Week", "star"],
    ["certificates", "Certificates", "workspace_premium"],
  ];
  if (!tabs.some((t) => t[0] === tab)) tab = "overview";
  view.innerHTML = `<div class="page-head row"><div><p class="eyebrow">Admin</p><h1>Cluster dashboard</h1></div>
        <button class="btn" id="admReload">${ic("refresh")}Refresh data</button></div>
      <div class="tabs" role="tablist">${tabs.map(([id, label, icon]) => `<a role="tab" href="#/admin/${id === "overview" ? "" : id}" class="${tab === id ? "active" : ""}" aria-selected="${tab === id}">${ic(icon)}${label}</a>`).join("")}</div>
      <div id="adm">${ic("progress_activity", "spin")} Loading members…</div>`;
  $("#admReload").onclick = () => {
    adminRows = null;
    cache.spot = null;
    rerender();
  };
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
  }
  if (!$("#adm")) return;
  ({
    overview: renderAdmin,
    recognition: renderRecognition,
    certificates: renderCertAdmin,
  })[tab](adminRows);
}
