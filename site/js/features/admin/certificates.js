// ----- admin: certificates -----
export { renderCertAdmin };

let certFilter = "all";
async function renderCertAdmin(rows) {
  const el = $("#adm");
  let certs;
  try {
    certs = await Store.certificates();
  } catch (e) {
    console.error(e);
    el.innerHTML = `<p class="muted">Couldn't load certificates: ${esc(e.message)}. Have you published the updated Firestore rules?</p>`;
    return;
  }

  if (!$("#adm")) return;
  const byUid = {};
  certs.forEach((c) => {
    if (!byUid[c.uid] || c.issuedAt > byUid[c.uid].issuedAt) byUid[c.uid] = c;
  });
  const list = rows.map((r) => ({
    r,
    tier: certTier(r.s),
    cert: byUid[r.uid],
  }));
  const pending = list.filter((x) => x.tier && !x.cert);
  const shown = list.filter(
    (x) =>
      certFilter === "all" ||
      (certFilter === "eligible" && x.tier && !x.cert) ||
      (certFilter === "issued" && x.cert) ||
      (certFilter === "none" && !x.tier && !x.cert),
  );
  const count = (f) => list.filter(f).length;
  el.innerHTML = `
      <section class="stats">
        <div class="stat card"><span class="stat-ic bg-yellow">${ic("workspace_premium")}</span><div><span class="stat-num">${certs.length}</span><span class="stat-label">Issued</span></div></div>
        <div class="stat card"><span class="stat-ic bg-green">${ic("verified")}</span><div><span class="stat-num">${pending.length}</span><span class="stat-label">Eligible, not issued</span></div></div>
        <div class="stat card"><span class="stat-ic bg-blue">${ic("military_tech")}</span><div><span class="stat-num">${count((x) => x.tier === "distinction")}</span><span class="stat-label">On track for distinction</span></div></div>
        <div class="stat card"><span class="stat-ic bg-red">${ic("hourglass_empty")}</span><div><span class="stat-num">${count((x) => !x.tier)}</span><span class="stat-label">Not yet eligible</span></div></div>
      </section>
      <section class="card pad">
        <div class="card-head wrap"><div><h2>Certificates</h2><p class="muted small">${CERT_RULES}. You can change the type before issuing. Each certificate gets a public verification link.</p></div>
          ${pending.length ? `<button class="btn primary" id="issueAll">${ic("done_all")}Issue all eligible (${pending.length})</button>` : ""}</div>
        ${todayStr() < P.end ? `<p class="notice">${ic("info", "c-blue")} Demo Day is ${fmt(P.end, { day: "numeric", month: "long" })}. You can issue early, but progress may still change before then.</p>` : ""}
        <div class="filters">${[
          ["all", "All"],
          ["eligible", "Eligible"],
          ["issued", "Issued"],
          ["none", "Not eligible"],
        ]
          .map(
            ([k, l]) =>
              `<button class="filter ${certFilter === k ? "active" : ""}" data-cf="${k}">${l}</button>`,
          )
          .join("")}</div>
        <div class="table-wrap"><table class="table"><thead><tr><th>Member</th><th>Progress</th><th class="hide-sm num">Milestones</th><th>Certificate</th></tr></thead>
          <tbody>${
            shown
              .map(
                ({
                  r,
                  tier,
                  cert,
                }) => `<tr><td><b>${esc(properName(r.profile.fullName))}</b><span class="muted small block">${esc(r.profile.regNo)} · ${esc(levelLabel(r.profile.level))}</span></td>
            <td class="lb-prog">${bar(r.s.overall, "green")}<span class="small muted">${r.s.overall}%</span></td><td class="hide-sm num">${r.s.subs}/${D.modules.length}</td>
            <td>${
              cert
                ? `<div class="cert-cell">${chip(CERT_TYPES[cert.type], cert.type === "distinction" ? "yellow" : "green")}<a class="btn sm" href="#/certificate/${esc(cert.id)}" target="_blank" rel="noopener">${ic("open_in_new")}View</a><button class="btn sm danger" data-revoke="${esc(cert.id)}">Revoke</button></div>`
                : `<div class="cert-cell"><select data-type="${esc(r.uid)}" aria-label="Certificate type">${Object.entries(
                    CERT_TYPES,
                  )
                    .map(
                      ([k, l]) =>
                        `<option value="${k}" ${k === (tier || "participation") ? "selected" : ""}>${l}</option>`,
                    )
                    .join(
                      "",
                    )}</select><button class="btn sm ${tier ? "primary" : ""}" data-issue="${esc(r.uid)}">Issue</button>${tier ? "" : `<span class="muted small">Not yet eligible</span>`}</div>`
            }</td></tr>`,
              )
              .join("") ||
            `<tr><td colspan="4" class="muted">Nobody in this list.</td></tr>`
          }</tbody></table></div>
      </section>`;

  const issue = async (r, type) => {
    const cert = {
      id: newCertId(),
      uid: r.uid,
      name: properName(r.profile.fullName),
      type,
      program: P.track,
      issuedAt: new Date().toISOString(),
    };
    await Store.issueCertificate(cert);
    return cert;
  };
  $$("[data-cf]", el).forEach(
    (b) =>
      (b.onclick = () => {
        certFilter = b.dataset.cf;
        renderCertAdmin(rows);
      }),
  );
  $$("[data-issue]", el).forEach(
    (b) =>
      (b.onclick = async () => {
        const r = rows.find((x) => x.uid === b.dataset.issue),
          type = $(`[data-type="${CSS.escape(r.uid)}"]`, el).value;
        if (
          !certTier(r.s) &&
          !confirm(
            `${r.profile.fullName} isn't eligible yet (${r.s.overall}% overall). Issue anyway?`,
          )
        )
          return;
        b.disabled = true;
        try {
          await issue(r, type);
          cache.myCerts = null;
          toast("Certificate issued", "success");
          renderCertAdmin(rows);
        } catch (err) {
          console.error(err);
          b.disabled = false;
          toast(
            /permission/i.test(err.message)
              ? "Permission denied: publish the updated Firestore rules (see README)"
              : err.message,
            "error",
          );
        }
      }),
  );
  $$("[data-revoke]", el).forEach(
    (b) =>
      (b.onclick = async () => {
        if (
          !confirm(
            "Revoke this certificate? Its verification link will stop working.",
          )
        )
          return;
        try {
          await Store.revokeCertificate(b.dataset.revoke);
          cache.myCerts = null;
          toast("Certificate revoked");
          renderCertAdmin(rows);
        } catch (err) {
          toast(err.message, "error");
        }
      }),
  );
  const all = $("#issueAll");
  if (all)
    all.onclick = async () => {
      if (
        !confirm(
          `Issue ${pending.length} certificate(s) using the suggested types?`,
        )
      )
        return;
      all.disabled = true;
      try {
        for (const x of pending) await issue(x.r, x.tier);
        cache.myCerts = null;
        toast(`${pending.length} certificate(s) issued`, "success");
      } catch (err) {
        console.error(err);
        toast(err.message, "error");
      }
      renderCertAdmin(rows);
    };
}
