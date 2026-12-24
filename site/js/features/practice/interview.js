let ivTopic = "All";
function interviewTab(el) {
  const ready = Store.state.progress.interview;
  const topics = ["All", ...new Set(D.interview.map((q) => q.t))];
  const list = D.interview.filter((q) => ivTopic === "All" || q.t === ivTopic);
  el.innerHTML = `
      <div class="filters">${topics.map((t) => `<button class="filter ${t === ivTopic ? "active" : ""}" data-t="${t}">${t}</button>`).join("")}</div>
      <p class="muted small">Answer out loud first (time yourself: 2 minutes), then compare with the model answer. Mark the ones you can explain confidently.</p>
      <div class="iv-list">${list
        .map(
          (q) => `
        <details class="card iv"><summary><span class="iv-q">${esc(q.q)}</span>${chip(q.t, "muted")}${ready[q.id] ? ic("check_circle", "c-green") : ""}</summary>
          <div class="iv-a"><p>${esc(q.a)}</p>
          <label class="check"><input type="checkbox" data-iv="${q.id}" ${ready[q.id] ? "checked" : ""}><span>I can answer this confidently (+3 XP)</span></label></div>
        </details>`,
        )
        .join("")}</div>`;
  $$("[data-t]", el).forEach(
    (b) =>
      (b.onclick = () => {
        ivTopic = b.dataset.t;
        interviewTab(el);
      }),
  );
  $$("[data-iv]", el).forEach(
    (cb) =>
      (cb.onchange = () => {
        Store.update((p) => {
          if (cb.checked) p.interview[cb.dataset.iv] = true;
          else delete p.interview[cb.dataset.iv];
        });
        const open = cb.closest("details");
        interviewTab(el);
        const again = $(`[data-iv="${cb.dataset.iv}"]`, el)?.closest("details");
        if (again && open) again.open = true;
      }),
  );
}

export { interviewTab };
