// ----- profile -----
export { profile };

async function loadGuideContributionStatus() {
  const host = $("#guideContributionStatus");
  if (!host) return;
  if (Store.mode !== "firebase" || !Store.user) {
    host.innerHTML = `<h2>Study guide contributions</h2><p class="muted small">Sign in with Firebase to submit and track guide updates.</p>`;
    return;
  }
  try {
    const [requests, contributor] = await Promise.all([
      Store.myGuideRequests(),
      Store.myContributorProfile(),
    ]);
    const count = (status) => requests.filter((request) => request.status === status).length;
    const latest = requests.slice(0, 5);
    const statusColor = (status) =>
  status === "approved" ? "green" :
  status === "rejected" ? "red" :
  "yellow";

  const counts = [
    chip(`Submitted ${requests.length}`),
    chip(`Pending ${count("pending")}`, "yellow"),
    chip(`Approved ${count("approved")}`, "green"),
    chip(`Rejected ${count("rejected")}`, "red"),
  ].join("");

  const items = latest
    .map((request) => `
      <li>
        <span>${esc(request.topicTitle)}</span>
        ${chip(request.status, statusColor(request.status))}
      </li>
    `)
    .join("");

  const contributions = latest.length
    ? `<ul class="guide-contribution-list">${items}</ul>`
    : `<p class="muted small">You haven’t submitted a guide update yet.</p>`;

    host.innerHTML = `
      <h2>Study guide contributions</h2>

      <div class="contribution-counts">${counts}</div>

      ${contributions}

      <form class="form contributor-optin" id="contributorOptIn">
        <h3>Public contributor profile</h3>

        <label class="check-row">
          <input
            type="checkbox"
            name="isPublic"
            ${contributor?.public ? "checked" : ""}
          >
          <span>Show me on the Contributors page</span>
        </label>

        <label class="field">
          <span>Public display name</span>
          <input
            name="displayName"
            maxlength="60"
            value="${esc(contributor?.displayName || "")}"
            placeholder="Choose a name to display"
            ${contributor?.public ? "required" : ""}
          >
        </label>

        <p class="muted small">Only this name and your approved edit count will be shown.</p>

        <button class="btn" type="submit">Save contributor profile</button>
      </form>
    `;
    const optInForm = $("#contributorOptIn", host);
    const visibility = optInForm.elements.isPublic;
    const displayName = optInForm.elements.displayName;
    visibility.onchange = () => { displayName.required = visibility.checked; };
    optInForm.onsubmit = async (event) => {
      event.preventDefault();
      const button = optInForm.querySelector('[type="submit"]');
      button.disabled = true;
      try {
        await Store.saveContributorProfile({
          isPublic: visibility.checked,
          displayName: displayName.value,
        });
        toast("Contributor profile saved", "success");
        await loadGuideContributionStatus();
      } catch (error) {
        toast(error.message || "Couldn't save contributor profile", "error");
        button.disabled = false;
      }
    };
  } catch (error) {
    host.innerHTML = `<h2>Study guide contributions</h2><p class="muted small">Couldn't load your contribution status: ${esc(error.message)}</p>`;
  }
}

async function loadProfileEditStatus(profile) {
  const host = $("#profileEditRequests");
  if (!host) return;
  if (Store.mode !== "firebase" || !Store.user) {
    host.innerHTML = `<h2>Request a change to personal or academic details</h2><p class="muted small">Sign in with Firebase to request an approved change.</p>`;
    return;
  }
  try {
    const [requests, limit] = await Promise.all([
      Store.myProfileEditRequests(),
      Store.myProfileEditLimit(),
    ]);
    const month = new Date().toISOString().slice(0, 7);
    const limitUsed = limit?.lastApprovedMonth === month;
    const latest = requests.slice(0, 5);
    const textField = (key, label) => `<label class="field"><span>${label}</span><input name="${key}" value="${esc(profile[key] || "")}" required></label>`;
    const selectField = (key, label, values, required = true) => `<label class="field"><span>${label}</span><select name="${key}" ${required ? "required" : ""}>${required ? "" : `<option value="" ${!profile[key] ? "selected" : ""}>Not specified</option>`}${values.map(([value, title]) => `<option value="${esc(value)}" ${profile[key] === value ? "selected" : ""}>${esc(title)}</option>`).join("")}</select></label>`;
    host.innerHTML = `<h2>Request a change to personal or academic details</h2>
      <p class="muted small">Submit proposed changes for admin approval. At most one request can be approved per UTC calendar month. Your sign-in email is managed by Firebase and cannot be changed here.</p>
      ${limitUsed ? `<p class="notice">A profile change was already approved for you this month. You can submit another request next month.</p>` : ""}
      <form class="form profile-edit-request-form" id="profileEditRequestForm">
        <div class="grid2">${textField("fullName", "Full name")}${textField("regNo", "Registration number")}${textField("phone", "Phone / WhatsApp")}${textField("faculty", "Faculty")}${textField("department", "Department")}${selectField("gender", "Gender", [["Male", "Male"], ["Female", "Female"], ["Prefer not to say", "Prefer not to say"]], false)}${selectField("level", "Level", [["100", "100 Level"], ["200", "200 Level"], ["300", "300 Level"], ["400", "400 Level"], ["500", "500 Level"], ["Postgraduate", "Postgraduate"]])}${selectField("semester", "Semester", [["First", "First Semester"], ["Second", "Second Semester"]])}</div>
        <button class="btn primary" type="submit" ${limitUsed ? "disabled" : ""}>Request admin approval</button>
      </form>
      <h3 class="profile-edit-history-title">Recent requests</h3>
      ${latest.length ? `<ul class="guide-contribution-list">${latest.map((request) => `<li><span>Profile change · ${request.requestedFields ? Object.keys(request.requestedFields).length : 0} field${Object.keys(request.requestedFields || {}).length === 1 ? "" : "s"}</span>${chip(request.status, request.status === "approved" ? "green" : request.status === "rejected" ? "red" : "yellow")}</li>`).join("")}</ul>` : `<p class="muted small">No profile change requests yet.</p>`}`;
    const form = $("#profileEditRequestForm", host);
    form.onsubmit = async (event) => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form).entries());
      const changes = Object.fromEntries(
        Object.entries(values).filter(([key, value]) => String(profile[key] || "") !== String(value).trim()),
      );
      if (!Object.keys(changes).length) {
        toast("Change at least one detail before submitting", "error");
        return;
      }
      const button = form.querySelector('[type="submit"]');
      button.disabled = true;
      try {
        await Store.submitProfileEditRequest(changes);
        toast("Profile change request sent for review", "success");
        await loadProfileEditStatus(profile);
      } catch (error) {
        toast(error.message || "Couldn't send profile change request", "error");
        button.disabled = false;
      }
    };
  } catch (error) {
    host.innerHTML = `<h2>Request a change to personal or academic details</h2><p class="muted small">Couldn't load profile change requests: ${esc(error.message)}</p>`;
  }
}

function profile() {
  const pr = Store.state.profile,
    s = stats();
  view.innerHTML = `
      <div class="page-head row"><div><p class="eyebrow">Profile</p><h1>${esc(pr.fullName)}</h1>
        <p class="muted">${esc(pr.regNo)} · ${esc(pr.level)}${/\d/.test(pr.level) ? " Level" : ""} · ${esc(pr.department)}, ${esc(pr.faculty)}</p></div>
        ${avatarHTML(pr.fullName, pr.photo, "lg")}</div>
      <section class="card pad"><h2>Badges</h2><div class="badge-list">${s.badges.map((b) => `<div class="badge-row ${b.earned ? "earned" : ""}"><span class="badge ${b.earned ? "earned" : ""}">${ic(b.icon)}</span><div><b>${esc(b.name)}</b><span class="muted small">${esc(b.desc)}</span></div></div>`).join("")}</div></section>
      <section class="card pad" id="guideContributionStatus"><h2>Study guide contributions</h2><p class="muted small">${ic("progress_activity", "spin")} Loading…</p></section>
      <div class="cols">
        <div class="col-main"><section class="card pad"><h2>Profile settings</h2><p class="muted">Update your registration details or request an approved identity change.</p><button class="btn primary" id="openProfileUpdate" type="button">${ic("edit_square")}Update Profile</button></section></div>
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
      </div>
      <dialog class="study-dialog profile-update-dialog" id="profileUpdateDialog" aria-labelledby="profileUpdateTitle">
        <div class="study-dialog-head"><div><p class="eyebrow">Profile</p><h2 id="profileUpdateTitle">Update Profile</h2></div><button class="icon-btn" id="closeProfileUpdate" type="button" aria-label="Close profile update form">${ic("close")}</button></div>
        <div class="profile-update-dialog-content">
          <section class="card pad" id="profileEditRequests"><h2>Request admin approval</h2><p class="muted small">${ic("progress_activity", "spin")} Loading…</p></section>
          <section class="card pad"><h2>Other profile details</h2>${profileForm(pr, true)}</section>
        </div>
      </dialog>`;
  const profileUpdateDialog = $("#profileUpdateDialog");
  $("#openProfileUpdate").onclick = () => profileUpdateDialog.showModal();
  $("#closeProfileUpdate").onclick = () => profileUpdateDialog.close();
  profileUpdateDialog.addEventListener("click", (event) => {
    if (event.target === profileUpdateDialog) profileUpdateDialog.close();
  });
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
  loadGuideContributionStatus();
  loadProfileEditStatus(pr);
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
