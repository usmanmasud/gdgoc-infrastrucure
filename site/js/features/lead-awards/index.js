// ----- public 2026 lead award verification -----
export { leadAwardView };

async function leadAwardView(id) {
  const awardId = decodeURIComponent(id || "");
  view.innerHTML = `<div class="loading">${ic("progress_activity", "spin")} Loading award…</div>`;
  const award = awardId
    ? await Store.leadAward(awardId).catch((error) => {
        console.error(error);
        return null;
      })
    : null;
  if (!$(".loading", view)) return;
  if (!award || award.revoked) {
    view.innerHTML = `<section class="card pad page-head"><p class="eyebrow">2026 Lead Award</p><h1>${award ? "Award revoked" : "Award not found"}</h1><p class="muted">${award ? "This award is no longer valid." : `No award with ID <code>${esc(awardId)}</code> exists.`}</p></section>`;
    return;
  }

  const url = `${location.origin}${location.pathname}#/lead-award/${encodeURIComponent(award.id)}`;
  const issued = new Date(award.issuedAt);
  view.innerHTML = `
    <div class="page-head no-print"><p class="eyebrow">2026 ${esc(award.type || "Lead Award")} · GDGoC BUK</p><h1>${esc(award.name)}</h1></div>
    <div class="cols cert-cols">
      <div class="col-main"><div class="card cert-frame"><img id="leadAwardImage" class="cert-img" alt="2026 Lead Award for ${esc(award.name)}"></div></div>
      <aside class="col-side no-print">
        <section class="card pad verify"><p class="verified">${ic("verified", "c-green")}<b>Verified award</b></p>
          <div class="kv one">
            <div><span class="muted small">Awarded to</span><b>${esc(award.name)}</b></div>
            <div><span class="muted small">Award type</span><b>${esc(award.type || "Lead Award")}</b></div>
            <div><span class="muted small">Role</span><b>${esc(award.role)}</b></div>
            <div><span class="muted small">Award year</span><b>${esc(award.year)}</b></div>
            <div><span class="muted small">Signed by</span><b>${esc(award.signatoryName)}</b><span class="muted small">${esc(award.signatoryRole)}</span></div>
            <div><span class="muted small">Date issued</span><b>${Number.isNaN(issued.getTime()) ? "Not available" : issued.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</b></div>
            <div><span class="muted small">Award ID</span><b><code>${esc(award.id)}</code></b></div>
          </div>
        </section>
        <section class="card pad stack">
          <button class="btn primary" id="leadAwardPng" disabled>${ic("download")}Download (PNG)</button>
          <button class="btn" id="leadAwardPrint">${ic("picture_as_pdf")}Print / save as PDF</button>
          <button class="btn" id="leadAwardCopy">${ic("link")}Copy verification link</button>
        </section>
      </aside>
    </div>`;

  const canvas = document.createElement("canvas");
  await Media.leadAwardCertificate(canvas, award);
  const image = $("#leadAwardImage");
  if (!image) return;
  image.src = canvas.toDataURL("image/png");
  const download = $("#leadAwardPng");
  download.disabled = false;
  download.onclick = () => {
    const link = document.createElement("a");
    link.href = image.src;
    link.download = `lead-award-2026-${award.id}.png`;
    link.click();
  };
  $("#leadAwardPrint").onclick = () => window.print();
  $("#leadAwardCopy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied", "success");
    } catch {
      prompt("Copy this link:", url);
    }
  };
}
