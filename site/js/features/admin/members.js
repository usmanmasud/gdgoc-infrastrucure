export { memberDetail };

function memberDetail(r, rows) {
  const pr = r.profile,
    el = $("#memberDetail");
  const field = (k, v) =>
    v ? `<div><span class="muted small">${k}</span><b>${esc(v)}</b></div>` : "";
  el.innerHTML = `<section class="card pad detail">
      <div class="card-head"><div><p class="eyebrow">Member</p><h2>${esc(pr.fullName)}</h2></div><button class="icon-btn" id="closeDetail" aria-label="Close">${ic("close")}</button></div>
      <div class="kv">${field("Reg no", pr.regNo)}${field("Email", r.email || pr.email)}${field("Phone", pr.phone)}${field("Faculty", pr.faculty)}${field("Department", pr.department)}${field("Level", pr.level)}${field("Semester", pr.semester)}${field("Gender", pr.gender)}${field("Laptop", pr.laptop)}${field("Linux comfort", pr.linux ? `${pr.linux}/5` : "")}${field("Experience", (pr.experience || []).join(", "))}${field("GitHub", pr.github)}${field("Goal", D.careers.find((c) => c.id === pr.goal)?.name)}${field("Hours/week", pr.hours)}</div>
      ${pr.motivation ? `<p><span class="muted small">Wants to achieve</span><br>${esc(pr.motivation)}</p>` : ""}
      ${pr.notes ? `<p><span class="muted small">Notes</span><br>${esc(pr.notes)}</p>` : ""}
      <h3>Milestone submissions</h3>
      ${
        Object.keys(r.progress.submissions).length
          ? D.modules
              .filter((m) => r.progress.submissions[m.id])
              .map((m) => {
                const sub = r.progress.submissions[m.id],
                  rev = r.reviews?.[m.id];
                return `<form class="sub-review" data-mod="${m.id}">
          <div><b>Module ${m.week} · ${esc(m.title)}</b><br><a href="${esc(sub.url)}" target="_blank" rel="noopener">${esc(sub.url)}</a>${sub.note ? `<p class="muted small">${esc(sub.note)}</p>` : ""}</div>
          <div class="review-ctl"><select name="status">${[
            ["approved", "Approved"],
            ["excellent", "Excellent"],
            ["needs-work", "Needs work"],
          ]
            .map(
              ([v, l]) =>
                `<option value="${v}" ${rev?.status === v ? "selected" : ""}>${l}</option>`,
            )
            .join("")}</select>
          <input name="feedback" placeholder="Feedback (optional)" value="${esc(rev?.feedback)}"><button class="btn primary sm">${rev ? "Update" : "Review"}</button></div></form>`;
              })
              .join("")
          : `<p class="muted">No submissions yet.</p>`
      }

    </section>`;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  $("#closeDetail").onclick = () => (el.innerHTML = "");
  $$(".sub-review", el).forEach(
    (f) =>
      (f.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(f),
          status = String(fd.get("status")),
          feedback = String(fd.get("feedback")).trim();
        try {
          await Store.review(r.uid, f.dataset.mod, status, feedback);
          r.reviews = {
            ...(r.reviews || {}),
            [f.dataset.mod]: { status, feedback },
          };
          toast("Review saved", "success");
          renderAdmin(rows);
          memberDetail(r, rows);
        } catch (err) {
          toast(err.message || "Couldn't save review", "error");
        }
      }),
  );
}
