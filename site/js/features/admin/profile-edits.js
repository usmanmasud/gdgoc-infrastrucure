// ----- admin: profile edit requests -----
export { renderProfileEdits };

const PROFILE_EDIT_LABELS = {
  fullName: "Full name",
  regNo: "Registration number",
  phone: "Phone / WhatsApp",
  gender: "Gender",
  faculty: "Faculty",
  department: "Department",
  level: "Level",
  semester: "Semester",
};

async function renderProfileEdits() {
  const host = $("#adm");
  if (!host) return;
  host.innerHTML = `<p class="muted">${ic("progress_activity", "spin")} Loading profile requests…</p>`;
  try {
    const [requests, members] = await Promise.all([
      Store.profileEditRequests(),
      Store.allMembers(),
    ]);
    const memberByUid = new Map(members.map((member) => [member.uid, member]));
    const month = new Date().toISOString().slice(0, 7);
    let filter = "pending";
    const paint = () => {
      const visible = requests.filter((request) => filter === "all" || request.status === filter);
      host.innerHTML = `<div class="contribution-toolbar"><p class="muted">One approval per member per UTC calendar month.</p><label class="field"><span>Show</span><select id="profileEditFilter"><option value="pending" ${filter === "pending" ? "selected" : ""}>Pending</option><option value="approved" ${filter === "approved" ? "selected" : ""}>Approved</option><option value="rejected" ${filter === "rejected" ? "selected" : ""}>Rejected</option><option value="all" ${filter === "all" ? "selected" : ""}>All</option></select></label></div>
        ${visible.length ? visible.map((request) => {
          const member = memberByUid.get(request.authorUid);
          const alreadyUsed = request.lastApprovedMonth === month;
          const changes = Object.entries(request.requestedFields || {}).map(([key, value]) => `<li><b>${esc(PROFILE_EDIT_LABELS[key] || key)}</b><span>${esc(member?.profile?.[key] || "—")} → ${esc(value)}</span></li>`).join("");
          const actions = request.status === "pending"
            ? `<label class="field profile-edit-note"><span>Review note (optional)</span><textarea data-profile-review-note="${esc(request.id)}" rows="2" maxlength="500"></textarea></label>${alreadyUsed ? `<p class="notice">This member already had an edit approved in ${esc(month)}.</p>` : ""}<div class="form-actions"><button class="btn" type="button" data-profile-review="rejected" data-request="${esc(request.id)}">Reject</button><button class="btn primary" type="button" data-profile-review="approved" data-request="${esc(request.id)}" ${alreadyUsed ? "disabled" : ""}>Approve</button></div>`
            : `<p class="muted small">${request.reviewNote ? `Admin note: ${esc(request.reviewNote)}` : "No review note."}${request.approvedMonth ? ` · Approved in ${esc(request.approvedMonth)}` : ""}</p>`;
          return `<article class="card pad profile-edit-card"><div class="card-head"><div><p class="eyebrow">${esc(request.authorUid)}</p><h2>${esc(member?.profile?.fullName || request.authorName)}</h2></div>${chip(request.status, request.status === "approved" ? "green" : request.status === "rejected" ? "red" : "yellow")}</div><ul class="profile-edit-changes">${changes}</ul>${actions}</article>`;
        }).join("") : `<section class="card pad"><p class="muted">No ${filter === "all" ? "" : `${filter} `}profile requests.</p></section>`}`;
      $("#profileEditFilter", host).onchange = (event) => {
        filter = event.target.value;
        paint();
      };
      $$ ("[data-profile-review]", host).forEach((button) => {
        button.onclick = async () => {
          const id = button.dataset.request;
          const note = $(`[data-profile-review-note="${id}"]`, host)?.value || "";
          button.disabled = true;
          try {
            await Store.reviewProfileEditRequest(id, button.dataset.profileReview, note);
            toast(button.dataset.profileReview === "approved" ? "Profile change approved" : "Profile change rejected", "success");
            rerender();
          } catch (error) {
            toast(error.message || "Couldn't review profile change", "error");
            button.disabled = false;
          }
        };
      });
    };
    paint();
  } catch (error) {
    host.innerHTML = `<p class="muted">Couldn't load profile requests: ${esc(error.message)}</p>`;
  }
}
