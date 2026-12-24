// ----- resources -----
function resources() {
  const p = Store.state.progress;
  const map = D.cards
    .filter((c) => c.deck === "Cloud map")
    .map((c) => [
      c.front,
      ...c.back.split(" · ").map((x) => x.replace(/^[^:]+:\s*/, "")),
    ]);
  view.innerHTML = `
      <div class="page-head"><p class="eyebrow">Resources</p><h1>Everything you need</h1></div>
      <div class="cols">
        <div class="col-main">
          <section class="card pad"><div class="card-head"><h2>${ic("build", "c-blue")}Setup checklist</h2><span class="muted small">${Object.values(p.setup).filter(Boolean).length}/${D.setup.length} · 5 XP each</span></div>
            <ul class="checklist">${D.setup
              .map((t, i) => {
                const d = !!p.setup[i];
                return `<li><label class="task ${d ? "done" : ""}"><input type="checkbox" data-setup="${i}" ${d ? "checked" : ""}><span class="box">${ic("check")}</span><span>${esc(t)}</span></label></li>`;
              })
              .join("")}</ul></section>
          <section class="card pad"><h2>${ic("hub", "c-green")}Cloud concept map</h2>
            <p class="muted small">Learn the concept, not the console. Google Cloud first, then the AWS equivalent, and Azure for awareness.</p>
            <div class="table-wrap"><table class="table"><thead><tr><th>Concept</th><th>Google Cloud</th><th>AWS</th><th>Azure</th></tr></thead>
            <tbody>${map.map((r) => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td class="muted">${esc(r[3])}</td></tr>`).join("")}</tbody></table></div></section>
          <section class="card pad"><h2>${ic("groups", "c-red")}Community activities</h2>
            <ul class="activities">${D.community.map((a) => `<li><b>${esc(a.name)}</b><span class="muted small">${esc(a.when)}</span><p>${esc(a.what)}</p></li>`).join("")}</ul>
            ${P.community ? `<a class="btn primary" href="${esc(P.community)}" target="_blank" rel="noopener">${ic("forum")}Join the cluster channel</a>` : ""}</section>
        </div>
        <aside class="col-side">${D.resourceGroups.map((g) => `<section class="card pad"><h3>${esc(g.title)}</h3><ul class="links">${g.items.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${ic("open_in_new")}${esc(r.title)}</a></li>`).join("")}</ul></section>`).join("")}</aside>
      </div>`;
  $$("[data-setup]", view).forEach(
    (cb) =>
      (cb.onchange = () => {
        Store.update((pp) => {
          if (cb.checked) pp.setup[cb.dataset.setup] = true;
          else delete pp.setup[cb.dataset.setup];
        });
        rerender();
      }),
  );
}

export { resources };
