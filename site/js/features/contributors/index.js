// ----- public contributors -----
export { contributors };

async function contributors() {
  if (Store.mode !== "firebase") {
    view.innerHTML = `<div class="page-head"><p class="eyebrow">Community</p><h1>Contributors</h1><p class="muted">Connect to Firebase to view opted-in contributors.</p></div>`;
    return;
  }
  view.innerHTML = `<div class="page-head"><p class="eyebrow">Community</p><h1>Contributors</h1><p class="muted">Learners who opted in and have approved study guide edits.</p></div><p class="muted">${ic("progress_activity", "spin")} Loading contributors…</p>`;
  try {
    const people = (await Store.publicContributors()).filter(
      (person) => Number(person.approvedEdits) > 0,
    );
    view.innerHTML = `<div class="page-head"><p class="eyebrow">Community</p><h1>Contributors</h1><p class="muted">Learners who opted in and have approved study guide edits.</p></div>
      ${people.length ? `<section class="contributor-grid">${people.map((person) => `<article class="card pad contributor-card"><span class="avatar">${esc(initials(person.displayName))}</span><h2>${esc(person.displayName)}</h2><p class="muted">${plural(Number(person.approvedEdits) || 0, "approved guide edit")}</p></article>`).join("")}</section>` : `<section class="card pad"><p class="muted">No contributors have opted in yet.</p></section>`}`;
  } catch (error) {
    view.innerHTML = `<div class="page-head"><p class="eyebrow">Community</p><h1>Contributors</h1><p class="muted">Couldn't load contributors: ${esc(error.message)}</p></div>`;
  }
}
