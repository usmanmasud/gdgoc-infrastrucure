// ----- admin: 2026 lead awards -----
export { renderLeadAwards };

async function renderLeadAwards() {
  const el = $("#adm");
  if (!el) return;
  el.innerHTML = `
    <div class="cols">
      <section class="card pad">
        <h2>2026 Lead Awards</h2>
        <p class="muted">Enter the recipient details to preview the award.</p>
        <form class="form" id="leadAwardForm">
          <label class="field"><span>Recipient name</span><input id="leadAwardName" maxlength="120" placeholder="Full name" required></label>
          <label class="field"><span>Role</span><input id="leadAwardRole" maxlength="120" placeholder="Cluster or team lead role" required></label>
          <label class="field"><span>Award type</span><input id="leadAwardType" maxlength="100" value="Lead Award" placeholder="Excellence Award, Partnership Award, Recognition" required></label>
          <div class="form-actions"><button class="btn primary" type="submit">Issue award</button></div>
        </form>
      </section>
      <section class="card pad">
        <h2>Preview</h2>
        <canvas id="leadAwardPreview" class="flyer-canvas" aria-label="2026 Lead Award preview"></canvas>
      </section>
    </div>`;

  const draw = () =>
    Media.leadAwardCertificate($("#leadAwardPreview"), {
      name: $("#leadAwardName").value.trim(),
      role: $("#leadAwardRole").value.trim(),
      type: $("#leadAwardType").value.trim(),
    });
  $("#leadAwardName").oninput = draw;
  $("#leadAwardRole").oninput = draw;
  $("#leadAwardType").oninput = draw;
  draw();

  $("#leadAwardForm").onsubmit = async (event) => {
    event.preventDefault();
    const button = $("#leadAwardForm button[type=submit]");
    button.disabled = true;
    const bytes = crypto.getRandomValues(new Uint8Array(6));
    const id = `LEAD-2026-${[...bytes].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
    try {
      await Store.issueLeadAward({
        id,
        name: $("#leadAwardName").value.trim(),
        role: $("#leadAwardRole").value.trim(),
        type: $("#leadAwardType").value.trim(),
        year: 2026,
        issuedAt: new Date().toISOString(),
        signatoryName: "Jamil Muhammad Abdullahi",
        signatoryRole: "Current Lead, GDG on Campus, BUK",
        revoked: false,
      });
      toast("Lead award issued", "success");
      renderLeadAwards();
    } catch (error) {
      console.error(error);
      button.disabled = false;
      toast(`Couldn't issue award: ${error.message}`, "error");
    }
  };

  const list = document.createElement("section");
  list.className = "card pad";
  list.innerHTML = `<h2>Issued awards</h2><p class="muted">Loading awards…</p>`;
  el.append(list);
  try {
    const awards = await Store.leadAwards();
    if (!list.isConnected) return;
    list.innerHTML = `<h2>Issued awards</h2>${awards.length
      ? `<div class="table-wrap"><table class="table"><thead><tr><th>Recipient</th><th>Role</th><th>Type</th><th>Award ID</th><th>Status</th><th></th></tr></thead><tbody>${awards
          .map(
            (award) => `<tr><td><b>${esc(award.name)}</b></td><td>${esc(award.role)}</td><td>${esc(award.type || "Lead Award")}</td><td><code>${esc(award.id)}</code></td><td>${award.revoked ? "Revoked" : "Issued"}</td><td>${award.revoked ? "" : `<a class="btn sm" href="#/lead-award/${encodeURIComponent(award.id)}" target="_blank" rel="noopener">View</a> <button class="btn sm danger" data-revoke-award="${esc(award.id)}">Revoke</button>`}</td></tr>`,
          )
          .join("")}</tbody></table></div>`
      : `<p class="muted">No awards issued yet.</p>`}`;
    $$('[data-revoke-award]', list).forEach((button) => {
      button.onclick = async () => {
        if (!confirm(`Revoke the award for ${button.closest("tr").querySelector("td b").textContent}?`)) return;
        button.disabled = true;
        try {
          await Store.revokeLeadAward(button.dataset.revokeAward);
          toast("Award revoked", "success");
          renderLeadAwards();
        } catch (error) {
          button.disabled = false;
          toast(`Couldn't revoke award: ${error.message}`, "error");
        }
      };
    });
  } catch (error) {
    console.error(error);
    if (list.isConnected) list.innerHTML = `<h2>Issued awards</h2><p class="muted">Couldn't load awards: ${esc(error.message)}</p>`;
  }
}
