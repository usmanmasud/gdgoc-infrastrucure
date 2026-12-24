export { drillsTab };

let drillCat = "All",
  drillId = null;
const normCmd = (s) =>
  s
    .trim()
    .replace(/\s+/g, " ")
    .replace(/^sudo /, "");
const drillOk = (d, input) =>
  d.ok.some((r) => new RegExp(`^(?:${r})$`).test(normCmd(input)));

function drillsTab(el) {
  const prog = Store.state.progress.drills;
  const list = D.drills.filter((d) => drillCat === "All" || d.cat === drillCat);
  if (!drillId || !list.some((d) => d.id === drillId))
    drillId = (list.find((d) => !prog[d.id]?.solved) || list[0]).id;
  const d = D.drills.find((x) => x.id === drillId);
  const solvedIn = (c) =>
    D.drills.filter((x) => (c === "All" || x.cat === c) && prog[x.id]?.solved)
      .length;
  const totalIn = (c) =>
    D.drills.filter((x) => c === "All" || x.cat === c).length;
  el.innerHTML = `
      <div class="filters">${["All", ...D.drillCats].map((c) => `<button class="filter ${c === drillCat ? "active" : ""}" data-cat="${c}">${c} <small>${solvedIn(c)}/${totalIn(c)}</small></button>`).join("")}</div>
      <div class="terminal" id="term">
        <div class="term-bar"><i></i><i></i><i></i><span>${esc(d.cat.toLowerCase())} — drill ${list.indexOf(d) + 1} of ${list.length}</span></div>
        <div class="term-body" id="termBody">
          <p class="term-task"># ${esc(d.task)}</p>
          ${prog[d.id]?.solved ? `<p class="term-ok">✓ Solved${prog[d.id].revealed ? " (answer revealed)" : ""}. One accepted answer: ${esc(d.sol)}</p>` : ""}
        </div>
        <form class="term-input" id="termForm" autocomplete="off">
          <label for="cmd"><span class="c-green">student@gdgoc</span>:<span class="c-blue">~</span>$</label>
          <input id="cmd" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Type your command">
        </form>
      </div>
      <div class="term-actions">
        <button class="btn" data-act="hint">${ic("lightbulb")}Hint</button>
        <button class="btn" data-act="reveal">${ic("visibility")}Show answer</button>
        <button class="btn primary" data-act="next">Next drill ${ic("arrow_forward")}</button>
      </div>
      <p class="muted small">Type the command and press Enter. A leading <code>sudo</code> is ignored. 5 XP per drill (2 XP if you reveal the answer first).</p>
      <div class="drill-grid">${list.map((x, i) => `<button class="dg ${x.id === d.id ? "current" : ""} ${prog[x.id]?.solved ? "solved" : ""}" data-drill="${x.id}" title="${esc(x.task)}">${prog[x.id]?.solved ? ic("check") : i + 1}</button>`).join("")}</div>`;

  const body = $("#termBody"),
    input = $("#cmd");
  const out = (cls, text) => {
    const p = document.createElement("p");
    p.className = cls;
    p.textContent = text;
    body.appendChild(p);
    body.scrollTop = body.scrollHeight;
  };
  input.focus({ preventScroll: true });
  $$("[data-cat]", el).forEach(
    (b) =>
      (b.onclick = () => {
        drillCat = b.dataset.cat;
        drillId = null;
        drillsTab(el);
      }),
  );
  $$("[data-drill]", el).forEach(
    (b) =>
      (b.onclick = () => {
        drillId = b.dataset.drill;
        drillsTab(el);
      }),
  );
  const next = () => {
    const i = list.indexOf(d);
    const after = [...list.slice(i + 1), ...list.slice(0, i)];
    drillId = (
      after.find((x) => !Store.state.progress.drills[x.id]?.solved) ||
      after[0] ||
      d
    ).id;
    drillsTab(el);
  };
  $("#termForm").onsubmit = (e) => {
    e.preventDefault();
    const v = input.value;
    if (!v.trim()) {
      if (Store.state.progress.drills[d.id]?.solved) next();
      return;
    }

    out("term-cmd", `$ ${v}`);
    input.value = "";
    if (drillOk(d, v)) {
      const was = Store.state.progress.drills[d.id];
      if (!was?.solved) {
        Store.update((p) => {
          p.drills[d.id] = {
            solved: true,
            revealed: !!was?.revealed,
            at: new Date().toISOString(),
          };
        });
        out(
          "term-ok",
          `✓ Correct! +${was?.revealed ? 2 : 5} XP. Press Enter for the next drill.`,
        );
      } else out("term-ok", "✓ Correct! Press Enter for the next drill.");
      $(`[data-drill="${d.id}"]`, el)?.classList.add("solved");
    } else
      out(
        "term-err",
        "✗ Not quite. Check the flags and try again, or ask for a hint.",
      );
  };
  $$("[data-act]", el).forEach(
    (b) =>
      (b.onclick = () => {
        const act = b.dataset.act;
        if (act === "hint") out("term-hint", `hint: ${d.hint}`);
        if (act === "reveal") {
          out("term-hint", `answer: ${d.sol}`);
          if (!Store.state.progress.drills[d.id])
            Store.update((p) => {
              p.drills[d.id] = { solved: false, revealed: true };
            });
        }
        if (act === "next") next();
        input.focus();
      }),
  );
}
