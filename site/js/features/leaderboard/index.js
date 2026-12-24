// ----- leaderboard -----
export { leaderboard };

async function leaderboard() {
  view.innerHTML = `<div class="page-head"><p class="eyebrow">Leaderboard</p><h1>Cluster leaderboard</h1>
      <p class="muted">XP comes from labs, quizzes, milestones, drills and consistent journaling. It rewards steady work, not speed.</p></div>
      <div id="lbSpot"></div>
      <section class="card"><div id="lb" class="pad">${ic("progress_activity", "spin")} Loading…</div></section>`;
  getSpotlights().then((spots) => {
    const el = $("#lbSpot");
    if (el && spots[0]) el.innerHTML = spotlightCard(spots[0]);
  });
  let rows;
  try {
    rows = await Store.leaderboard();
  } catch (e) {
    console.error(e);
    $("#lb").innerHTML =
      `<p class="muted">Couldn't load the leaderboard. Check your connection.</p>`;
    return;
  }

  if (!$("#lb")) return;
  // Members write their own leaderboard entry, so never trust these to be numbers.
  rows = rows.map((r) => ({
    ...r,
    xp: Number(r.xp) || 0,
    pct: Number(r.pct) || 0,
    streak: Number(r.streak) || 0,
  }));
  const career = (id) => D.careers.find((c) => c.id === id)?.name || "";
  $("#lb").outerHTML =
    `<div class="table-wrap"><table class="table lb"><thead><tr><th>#</th><th>Member</th><th class="hide-sm">Track</th><th>Progress</th><th class="hide-sm">Streak</th><th class="num">XP</th></tr></thead><tbody>
      ${rows
        .map(
          (
            r,
            i,
          ) => `<tr class="${r.me ? "me" : ""}"><td>${i < 3 ? `<span class="medal m${i + 1}">${i + 1}</span>` : i + 1}</td>
        <td><div class="who"><span class="avatar sm">${esc(initials(r.name))}</span><div><b>${esc(r.name)}${r.me ? " (you)" : ""}</b><span class="muted small">${esc(r.level)}${/\d/.test(r.level) ? "L" : ""} · ${esc(r.department)}</span></div></div></td>
        <td class="hide-sm small">${esc(career(r.career))}</td><td class="lb-prog">${bar(r.pct || 0, "green")}<span class="small muted">${r.pct || 0}%</span></td>
        <td class="hide-sm">${r.streak || 0}d</td><td class="num"><b>${r.xp || 0}</b></td></tr>`,
        )
        .join("")}
      </tbody></table></div>
      ${Store.mode === "local" ? `<p class="pad muted small">${ic("info")} Local mode: only you are shown. Connect Firebase (see README) to rank the whole cluster.</p>` : ""}`;
}
