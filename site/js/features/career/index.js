// ----- career -----
function career() {
  const p = Store.state.progress;
  const cur =
    D.careers.find((c) => c.id === p.career) ||
    D.careers.find((c) => c.id === Store.state.profile.goal) ||
    D.careers[0];
  const done = cur.steps.filter(
    (_, i) => p.careerSteps[`${cur.id}-${i}`],
  ).length;
  view.innerHTML = `
      <div class="page-head"><p class="eyebrow">Career</p><h1>Where is this taking you?</h1>
      <p class="muted">Everyone learns the same fundamentals this semester. Your track shapes what you do next: the break, next semester and beyond.</p></div>
      <div class="tracks">${D.careers.map((c) => `<button class="card track ${c.id === cur.id ? "active" : ""}" data-track="${c.id}"><span class="track-bar bg-${c.color}"></span><b>${esc(c.name)}</b><span class="muted small">${esc(c.blurb)}</span></button>`).join("")}</div>
      <div class="cols">
        <div class="col-main">
          <section class="card pad">
            <div class="card-head"><div><p class="eyebrow">Your track</p><h2>${esc(cur.name)}</h2></div>${ring(Math.round((done / cur.steps.length) * 100), 56, cur.color)}</div>
            <p>${esc(cur.blurb)}</p>
            <h3>Next steps (after ${fmt(P.end, { day: "numeric", month: "long" })})</h3>
            <ul class="checklist">${cur.steps
              .map((st, i) => {
                const id = `${cur.id}-${i}`,
                  d = !!p.careerSteps[id];
                return `<li><label class="task ${d ? "done" : ""}"><input type="checkbox" data-step="${id}" ${d ? "checked" : ""}><span class="box">${ic("check")}</span><span>${esc(st)}</span></label></li>`;
              })
              .join("")}</ul>
          </section>
        </div>
        <aside class="col-side">
          <section class="card pad"><h3>Typical roles</h3><div class="chips">${cur.roles.map((r) => chip(r, "blue")).join(" ")}</div></section>
          <section class="card pad"><h3>Core skills</h3><div class="chips">${cur.skills.map((r) => chip(r, "muted")).join(" ")}</div></section>
          <section class="card pad"><h3>Certifications to aim for</h3><ol class="bullets">${cur.certs.map((c) => `<li>${esc(c)}</li>`).join("")}</ol>
          <p class="muted small">Ask the cluster lead about any Google Cloud credits or certification opportunities available to the chapter.</p></section>
        </aside>
      </div>`;
  $$("[data-track]", view).forEach(
    (b) =>
      (b.onclick = () => {
        Store.update((pp) => {
          pp.career = b.dataset.track;
        });
        toast("Track updated");
        rerender();
      }),
  );
  $$("[data-step]", view).forEach(
    (cb) =>
      (cb.onchange = () => {
        Store.update((pp) => {
          if (cb.checked) pp.careerSteps[cb.dataset.step] = true;
          else delete pp.careerSteps[cb.dataset.step];
        });
        rerender();
      }),
  );
}

export { career };
