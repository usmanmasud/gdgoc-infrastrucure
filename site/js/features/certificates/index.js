// ----- certificate page (public: verification links work without signing in) -----
export { certificateView };

async function certificateView(id) {
  view.innerHTML = `<div class="loading">${ic("progress_activity", "spin")} Loading certificate…</div>`;
  const c = id
    ? await Store.certificate(decodeURIComponent(id)).catch((e) => {
        console.error(e);
        return null;
      })
    : null;
  if (!$(".loading", view)) return;
  if (!c) {
    view.innerHTML = `<div class="page-head"><p class="eyebrow">Certificate</p><h1>Certificate not found</h1>
        <p class="muted">No certificate with ID <code>${esc(decodeURIComponent(id || ""))}</code> exists. It may have been revoked, or the link may be incomplete.</p></div>`;
    return;
  }

  const url = `${siteUrl()}#/certificate/${encodeURIComponent(c.id)}`;
  const issued = new Date(c.issuedAt);
  const title = `${CERT_TYPES[c.type] || c.type}: ${P.track}`;
  const mine = c.uid === myUid();
  view.innerHTML = `
      <div class="page-head no-print"><p class="eyebrow">Certificate · ${esc(P.short)}</p><h1>${esc(c.name)}</h1></div>
      <div class="cols cert-cols">
        <div class="col-main"><div class="card cert-frame"><img id="certImg" class="cert-img" alt="Certificate of ${esc(CERT_TYPES[c.type])} for ${esc(c.name)}"></div></div>
        <aside class="col-side no-print">
          <section class="card pad verify"><p class="verified">${ic("verified", "c-green")}<b>Verified certificate</b></p>
            <div class="kv one">
              <div><span class="muted small">Awarded to</span><b>${esc(c.name)}</b></div>
              <div><span class="muted small">Certificate</span><b>${esc(CERT_TYPES[c.type] || c.type)}</b></div>
              <div><span class="muted small">Program</span><b>${esc(P.track)}</b></div>
              <div><span class="muted small">Issued by</span><b>${esc(P.short)} · ${esc(P.cluster)}</b></div>
              <div><span class="muted small">Date issued</span><b>${issued.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</b></div>
              <div><span class="muted small">Certificate ID</span><b><code>${esc(c.id)}</code></b></div>
            </div></section>
          <section class="card pad stack">
            <button class="btn primary" id="certPng" disabled>${ic("download")}Download (PNG)</button>
            <button class="btn" id="certPrint">${ic("picture_as_pdf")}Print / save as PDF</button>
            <button class="btn" id="certCopy">${ic("link")}Copy verification link</button>
            ${mine ? `<a class="btn" target="_blank" rel="noopener" href="https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(title)}&organizationName=${encodeURIComponent(P.chapter)}&issueYear=${issued.getFullYear()}&issueMonth=${issued.getMonth() + 1}&certUrl=${encodeURIComponent(url)}&certId=${encodeURIComponent(c.id)}">${ic("add")}Add to LinkedIn</a>` : ""}
          </section>
        </aside>
      </div>`;
  const canvas = document.createElement("canvas");
  await Media.certificate(canvas, c, {
    chapter: P.chapter,
    cluster: `${P.short} ${P.cluster}`,
    track: P.track,
    weeks: D.modules.length,
    period: `${fmt(D.modules[0].date, { day: "numeric", month: "long" })} – ${fmt(P.end, { day: "numeric", month: "long", year: "numeric" })}`,
    topics: P.certificate?.topics || "",
    signatories: P.certificate?.signatories || [],
    verifyUrl: url.replace(/^https?:\/\//, ""),
  });
  const img = $("#certImg");
  if (!img) return;
  img.src = canvas.toDataURL("image/png");
  const png = $("#certPng");
  png.disabled = false;
  png.onclick = () => {
    const a = document.createElement("a");
    a.href = img.src;
    a.download = `certificate-${c.id}.png`;
    a.click();
  };
  $("#certPrint").onclick = () => window.print();
  $("#certCopy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied", "success");
    } catch {
      prompt("Copy this link:", url);
    }
  };
}
