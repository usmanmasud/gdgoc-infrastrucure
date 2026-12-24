// ----- profile -----
export { profile };

function profile() {
  const pr = Store.state.profile,
    s = stats();
  view.innerHTML = `
      <div class="page-head row"><div><p class="eyebrow">Profile</p><h1>${esc(pr.fullName)}</h1>
        <p class="muted">${esc(pr.regNo)} · ${esc(pr.level)}${/\d/.test(pr.level) ? " Level" : ""} · ${esc(pr.department)}, ${esc(pr.faculty)}</p></div>
        ${avatarHTML(pr.fullName, pr.photo, "lg")}</div>
      <section class="card pad"><h2>Badges</h2><div class="badge-list">${s.badges.map((b) => `<div class="badge-row ${b.earned ? "earned" : ""}"><span class="badge ${b.earned ? "earned" : ""}">${ic(b.icon)}</span><div><b>${esc(b.name)}</b><span class="muted small">${esc(b.desc)}</span></div></div>`).join("")}</div></section>
      <div class="cols">
        <div class="col-main"><section class="card pad"><h2>Edit registration</h2>${profileForm(pr, true)}</section></div>
        <aside class="col-side">
          <section class="card pad"><h3>Account</h3>
            <p class="small">${Store.mode === "firebase" ? `${ic("cloud_done", "c-green")} Synced to the cluster as <b>${esc(Store.user?.email)}</b>` : `${ic("computer", "c-yellow")} Saved in this browser only. Export a backup now and then.`}</p>
            ${Store.mode === "firebase" ? `<p class="muted small">Member ID: <code class="uid">${esc(Store.user?.uid)}</code></p>` : ""}
            <div class="stack">
              <button class="btn" id="exportBtn">${ic("download")}Export my data</button>
              <label class="btn">${ic("upload")}Import backup<input type="file" id="importFile" accept="application/json" hidden></label>
              <button class="btn" id="signOut">${ic("logout")}Log out</button>
              <button class="btn danger" id="deleteAccount">${ic("delete_forever")}Delete account data</button>
            </div></section>
          <p class="muted small">${Store.mode === "firebase" ? "This removes your InfraTrack profile, progress and leaderboard entry. Your sign-in account and issued certificates remain." : "This removes your profile and progress from this browser. Logging out alone keeps your local data."}</p>
          <section class="card pad"><h3>Photo</h3>
            <div class="photo-row">${avatarHTML(pr.fullName, pr.photo, "lg")}
              <div class="stack"><label class="btn">${ic("add_a_photo")}${pr.photo ? "Change photo" : "Upload photo"}<input type="file" id="photoFile" accept="image/*" hidden></label>
              ${pr.photo ? `<button class="btn danger" id="photoRemove">${ic("delete")}Remove</button>` : ""}</div></div>
            <p class="muted small">Shown on your profile and on the Learners of the Week flyer if you're featured. A clear photo of your face works best.</p></section>
          <section class="card pad" id="certSection"><h3>Certificate</h3><p class="muted small">${ic("progress_activity", "spin")} Checking…</p></section>
          <section class="card pad"><h3>Registered</h3><p class="muted small">${pr.registeredAt ? new Date(pr.registeredAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "—"}</p></section>
        </aside>
      </div>`;
  bindProfileForm(true, () => {
    toast("Profile updated", "success");
    rerender();
  });
  $("#exportBtn").onclick = () =>
    download(
      `infratrack-${(pr.regNo || "me").replace(/\W+/g, "-")}.json`,
      Store.exportJSON(),
      "application/json",
    );
  $("#importFile").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const obj = JSON.parse(await f.text());
      if (!obj.progress) throw 0;
      if (!confirm("Replace your current progress with this backup?")) return;
      Store.importJSON(obj);
      toast("Backup restored", "success");
      rerender();
    } catch {
      toast("That file isn't an InfraTrack backup", "error");
    }

  };
  $("#photoFile").onchange = async (e) => {
    try {
      const photo = await Media.photoFromFile(e.target.files[0]);
      Store.saveProfile({ photo });
      toast("Photo updated", "success");
      rerender();
    } catch (err) {
      toast(err.message, "error");
    }
  };
  const pRm = $("#photoRemove");
  if (pRm)
    pRm.onclick = () => {
      Store.saveProfile({ photo: "" });
      toast("Photo removed");
      rerender();
    };
  myCertificates().then((certs) => {
    const el = $("#certSection");
    if (el) el.innerHTML = certSectionHTML(certs, s);
  });
  const so = $("#signOut");
  if (so)
    so.onclick = async () => {
      so.disabled = true;
      try {
        await Store.signOut();
        go("#/welcome");
      } catch (error) {
        console.error(error);
        toast("Couldn’t log out. Please try again.", "error");
        so.disabled = false;
      }
    };
  const deleteAccount = $("#deleteAccount");
  deleteAccount.onclick = async () => {
    const message =
      Store.mode === "firebase"
        ? "Delete your InfraTrack profile, progress, and leaderboard entry? Your sign-in account and issued certificates will remain. This cannot be undone."
        : "Delete your profile and all progress saved in this browser? This cannot be undone.";
    if (!confirm(message)) return;
    deleteAccount.disabled = true;
    try {
      await Store.deleteMyData();
      toast("InfraTrack account data deleted", "success");
      go("#/welcome");
    } catch (error) {
      console.error(error);
      toast(error.message || "Couldn’t delete your account data.", "error");
      deleteAccount.disabled = false;
    }
  };
}
