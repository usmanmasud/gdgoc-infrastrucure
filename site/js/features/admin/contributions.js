// ----- admin: guide contributions -----
export { renderContributions };

let requests = null;
let requestFilter = "pending";

function guideSummary(request) {
  if (request.currentMarkdown) return { markdown: true, content: request.currentMarkdown };
  const module = D.modules.find((item) => item.id === request.moduleId);
  const index = module?.topics.findIndex(
    (topic) => D.topicGuideId(module.id, topic) === request.topicId,
  );
  return {
    markdown: false,
    content: index >= 0 ? module.guides[index].summary : "Current guide not found.",
  };
}

function requestTime(value) {
  const date = value?.toDate?.();
  return date
    ? date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })
    : "Date unavailable";
}

function contributionCard(request) {
  const current = guideSummary(request);
  const currentHtml = current.markdown
    ? `<div class="guide-preview">${renderMarkdown(current.content)}</div>`
    : `<pre class="contribution-current">${esc(current.content)}</pre>`;
  const review = request.status === "pending"
    ? `<label class="field contribution-note"><span>Review note (optional)</span><textarea rows="2" maxlength="500" data-review-note="${esc(request.id)}"></textarea></label>
       <div class="form-actions"><button class="btn" type="button" data-review="rejected" data-request="${esc(request.id)}">Reject</button><button class="btn primary" type="button" data-review="approved" data-request="${esc(request.id)}">Approve</button></div>`
    : `<p class="muted small">${request.reviewNote ? `Admin note: ${esc(request.reviewNote)}` : "No review note."}</p>`;
  return `<article class="card pad contribution-card">
    <div class="card-head"><div><p class="eyebrow">${esc(request.moduleId)} · ${esc(request.topicTitle)}</p><h2>${esc(request.authorName)}</h2><p class="muted small">Submitted ${esc(requestTime(request.createdAt))}</p></div><span class="chip">${esc(request.status)}</span></div>
    <div class="contribution-compare">
      <section><h3>Current guide</h3>${currentHtml}</section>
      <section><h3>Proposed guide</h3><div class="guide-preview">${renderMarkdown(request.markdown)}</div></section>
    </div>
    ${review}
  </article>`;
}

async function renderContributions() {
  const host = $("#adm");
  if (!host) return;
  if (Store.mode !== "firebase") {
    host.innerHTML = `<section class="card pad"><h2>Content contributions need Firebase</h2><p class="muted">Local preview data is not shared with learners and cannot be reviewed here.</p></section>`;
    return;
  }
  host.innerHTML = `<p class="muted">${ic("progress_activity", "spin")} Loading guide requests…</p>`;
  try {
    requests = await Store.guideRequests();
  } catch (error) {
    host.innerHTML = `<p class="muted">Couldn't load guide requests: ${esc(error.message)}</p>`;
    return;
  }
  const paint = () => {
    const visible = requests.filter((request) =>
      requestFilter === "all" || request.status === requestFilter,
    );
    host.innerHTML = `<div class="contribution-toolbar"><p class="muted">${requests.filter((r) => r.status === "pending").length} pending request${requests.filter((r) => r.status === "pending").length === 1 ? "" : "s"}</p>
      <label class="field"><span>Show</span><select id="contributionFilter"><option value="pending" ${requestFilter === "pending" ? "selected" : ""}>Pending</option><option value="approved" ${requestFilter === "approved" ? "selected" : ""}>Approved</option><option value="rejected" ${requestFilter === "rejected" ? "selected" : ""}>Rejected</option><option value="all" ${requestFilter === "all" ? "selected" : ""}>All</option></select></label></div>
      ${visible.length ? visible.map(contributionCard).join("") : `<section class="card pad"><p class="muted">No ${requestFilter === "all" ? "" : `${requestFilter} `}guide requests.</p></section>`}`;
    $("#contributionFilter", host).onchange = (event) => {
      requestFilter = event.target.value;
      paint();
    };
    $$ ("[data-review]", host).forEach((button) => {
      button.onclick = async () => {
        const requestId = button.dataset.request;
        const note = $(`[data-review-note="${requestId}"]`, host)?.value || "";
        button.disabled = true;
        try {
          await Store.reviewGuideRequest(requestId, button.dataset.review, note);
          toast(button.dataset.review === "approved" ? "Guide request approved" : "Guide request rejected", "success");
          requests = await Store.guideRequests();
          paint();
        } catch (error) {
          toast(error.message || "Couldn't review this request", "error");
          button.disabled = false;
        }
      };
    });
  };
  paint();
}
