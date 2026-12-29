export { labItem, bindLabs, moduleView, renderMarkdown };

const TOPIC_FEATURES = ["study", "article", "video"];
const TOPIC_FEATURE_LABELS = {
  study: "Study",
  article: "Article",
  video: "Video",
};
let expandedTopic = null;
let expandedModuleId = null;
let guideLoadSequence = 0;

function labItem(mid, i, text) {
  const id = `${mid}-${i}`,
    done = !!Store.state.progress.labs[id];
  return `<li><label class="task ${done ? "done" : ""}"><input type="checkbox" data-lab="${id}" ${done ? "checked" : ""}><span class="box">${ic("check")}</span><span>${esc(text)}</span></label></li>`;
}
function bindLabs() {
  $$("[data-lab]", view).forEach((cb) =>
    cb.addEventListener("change", () => {
      Store.update((p) => {
        if (cb.checked) p.labs[cb.dataset.lab] = new Date().toISOString();
        else delete p.labs[cb.dataset.lab];
      });
      if (cb.checked) toast("+10 XP", "success");
      rerender();
    }),
  );
}

function topicFeature(m, index, kind, guide) {
  const key = `${m.id}-${index}`;
  const done = !!Store.state.progress.topicGuides?.[key]?.[kind];
  const label = TOPIC_FEATURE_LABELS[kind];
  let action;
  if (kind === "study") {
    action = `<button class="topic-feature-link" type="button" data-study="${index}">${ic("menu_book")}Read study guide</button>`;
  } else {
    const resource = guide[kind];
    action = `<a class="topic-feature-link" href="${esc(resource.url)}" target="_blank" rel="noopener noreferrer">${ic("open_in_new")}${esc(resource.title)}</a>`;
  }
  const completion =
    kind === "study"
      ? `<span class="topic-read-status ${done ? "is-done" : ""}">${ic(done ? "check_circle" : "info")}${done ? "Read" : "Open guide to mark as read"}</span>`
      : `<button class="btn sm topic-done ${done ? "is-done" : ""}" type="button" data-topic-done="${index}" data-topic-kind="${kind}" aria-pressed="${done}">
          ${ic(done ? "check_circle" : "check")}${done ? "Done" : "Mark as done"}
        </button>`;
  return `<div class="topic-feature ${done ? "is-done" : ""}">
    <div class="topic-feature-heading">${ic(kind === "study" ? "menu_book" : kind === "article" ? "article" : "play_circle")}<span>${label}</span></div>
    ${action}
    ${completion}
  </div>`;
}

function topicItem(m, index, guide) {
  const key = `${m.id}-${index}`;
  const progress = Store.state.progress.topicGuides?.[key] || {};
  const completed = TOPIC_FEATURES.filter((feature) => progress[feature]).length;
  const pct = Math.round((completed / TOPIC_FEATURES.length) * 100);
  const expanded = expandedTopic === index;
  return `<li class="topic-item ${completed === TOPIC_FEATURES.length ? "is-done" : ""}">
    <button class="topic-toggle" type="button" data-topic-toggle="${index}" aria-expanded="${expanded}" aria-controls="topic-panel-${m.id}-${index}">
      <span class="topic-name">${esc(m.topics[index])}</span>
      <span class="topic-progress" aria-label="${completed} of ${TOPIC_FEATURES.length} learning activities complete">${ring(pct, 44, pct === 100 ? "green" : "blue")}</span>
      <span class="topic-chevron">${ic(expanded ? "expand_less" : "expand_more")}</span>
    </button>
    <div class="topic-panel" id="topic-panel-${m.id}-${index}" ${expanded ? "" : "hidden"}>
      <p class="topic-progress-label">${completed}/${TOPIC_FEATURES.length} learning points completed</p>
      <div class="topic-features">
        ${TOPIC_FEATURES.map((kind) => topicFeature(m, index, kind, guide)).join("")}
      </div>
    </div>
  </li>`;
}

const GUIDE_HEADINGS = [
  "OVERVIEW",
  "HISTORY (IF ANY)",
  "DEFINITION",
  "EXAMPLE USAGE",
  "DIAGRAMS OR CODE SNIPPETS (IF APPLICABLE)",
];

function studySections(summary) {
  const sections = [];
  let current = null;
  for (const line of summary.split("\n")) {
    const heading = line.trim();
    if (GUIDE_HEADINGS.includes(heading)) {
      if (current) sections.push(current);
      current = { heading, lines: [] };
    } else if (current) current.lines.push(line);
  }
  if (!current) return `<p>${esc(summary)}</p>`;
  sections.push(current);
  return sections
    .map(({ heading, lines }) => {
      const content = lines.join("\n").trim();
      const body =
        heading === "DIAGRAMS OR CODE SNIPPETS (IF APPLICABLE)"
          ? `<pre><code>${esc(content)}</code></pre>`
          : content
              .split(/\n\n+/)
              .map((paragraph) => `<p>${esc(paragraph)}</p>`)
              .join("");
      return `<section class="study-section"><h3>${heading}</h3>${body}</section>`;
    })
    .join("");
}

function guideToMarkdown(summary) {
  const sections = [];
  let current = null;
  for (const line of summary.split("\n")) {
    const heading = line.trim();
    if (GUIDE_HEADINGS.includes(heading)) {
      if (current) sections.push(current);
      current = { heading, lines: [] };
    } else if (current) current.lines.push(line);
  }
  if (!current) return summary;
  sections.push(current);
  return sections
    .map(({ heading, lines }) => {
      const content = lines.join("\n").trim();
      const body = heading === "DIAGRAMS OR CODE SNIPPETS (IF APPLICABLE)"
        ? `\n\n\`\`\`text\n${content}\n\`\`\``
        : `\n\n${content}`;
      return `## ${heading}${body}`;
    })
    .join("\n\n");
}

function markdownInline(text) {
  const link = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let result = "";
  let cursor = 0;
  for (const match of text.matchAll(link)) {
    result += esc(text.slice(cursor, match.index));
    let safe = false;
    try {
      safe = ["http:", "https:"].includes(new URL(match[2]).protocol);
    } catch {}
    result += safe
      ? `<a href="${esc(match[2])}" target="_blank" rel="noopener noreferrer">${esc(match[1])}</a>`
      : esc(match[1]);
    cursor = match.index + match[0].length;
  }
  return result + esc(text.slice(cursor));
}

function renderMarkdown(markdown) {
  const lines = markdown.split("\n");
  const html = [];
  let paragraph = [];
  let list = "";
  let code = null;
  const flushParagraph = () => {
    if (paragraph.length) html.push(`<p>${markdownInline(paragraph.join(" "))}</p>`);
    paragraph = [];
  };
  const closeList = () => {
    if (list) html.push(`</${list}>`);
    list = "";
  };
  for (const line of lines) {
    if (line.trim().startsWith("``")) {
      flushParagraph(); closeList();
      if (code === null) code = [];
      else { html.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`); code = null; }
      continue;
    }
    if (code !== null) { code.push(line); continue; }
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    const bullet = /^\s*[-*+]\s+(.+)$/.exec(line);
    const ordered = /^\s*\d+[.)]\s+(.+)$/.exec(line);
    const quote = /^>\s?(.*)$/.exec(line);
    if (heading) {
      flushParagraph(); closeList();
      const level = heading[1].length;
      html.push(`<h${level}>${markdownInline(heading[2])}</h${level}>`);
    } else if (bullet || ordered) {
      flushParagraph();
      const type = bullet ? "ul" : "ol";
      if (list !== type) { closeList(); html.push(`<${type}>`); list = type; }
      html.push(`<li>${markdownInline((bullet || ordered)[1])}</li>`);
    } else if (quote) {
      flushParagraph(); closeList();
      html.push(`<blockquote><p>${markdownInline(quote[1])}</p></blockquote>`);
    } else if (!line.trim()) {
      flushParagraph(); closeList();
    } else {
      closeList(); paragraph.push(line.trim());
    }
  }
  flushParagraph(); closeList();
  if (code !== null) html.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`);
  return html.join("");
}

function studyGuideHTML(summary, isMarkdown) {
  return isMarkdown ? renderMarkdown(summary) : studySections(summary);
}

function showGuideEditor(dialog, m, index, summary, isMarkdown) {
  const content = $("#studyContent", dialog);
  const done = $("#studyDone", dialog);
  const edit = $("#studyEdit", dialog);
  done.hidden = true;
  edit.hidden = true;
  let markdown = guideToMarkdown(summary);
  const canSubmit = Store.mode === "firebase" && !!Store.user;
  content.innerHTML = `<form class="guide-editor" id="guideEditForm">
    <label class="field"><span>Guide in Markdown</span><textarea id="guideMarkdown" rows="16" maxlength="20000" required>${esc(markdown)}</textarea></label>
    <p class="muted small">Use headings, paragraphs, lists, links, blockquotes, and fenced code blocks. Raw HTML is not supported.</p>
    <h3>Preview</h3><div class="guide-preview" id="guidePreview">${renderMarkdown(markdown)}</div>
    <div class="form-actions"><button class="btn" type="button" id="guideEditCancel">Back to guide</button><button class="btn primary" type="submit" ${canSubmit ? "" : "disabled"}>${ic("send")}Request to override current content</button></div>
    <p class="muted small" role="status">${Store.mode === "firebase" && Store.user ? "An admin will review your request before it is published." : "Sign in with Firebase to submit a shared request."}</p>
  </form>`;
  const input = $("#guideMarkdown", content);
  $("#guidePreview", content).innerHTML = renderMarkdown(markdown);
  input.addEventListener("input", () => {
    markdown = input.value;
    $("#guidePreview", content).innerHTML = renderMarkdown(markdown);
  });
  $("#guideEditCancel", content).onclick = () => {
    content.innerHTML = studyGuideHTML(summary, isMarkdown);
    done.hidden = false;
    edit.hidden = false;
  };
  $("#guideEditForm", content).onsubmit = async (event) => {
    event.preventDefault();
    const button = event.submitter;
    button.disabled = true;
    try {
      await Store.submitGuideRequest({
        moduleId: m.id,
        topicId: D.topicGuideId(m.id, m.topics[index]),
        topicTitle: m.topics[index],
        markdown: input.value,
      });
      toast("Guide update sent for admin review", "success");
      dialog.close();
    } catch (error) {
      toast(error.message || "Couldn't submit the guide update", "error");
      button.disabled = false;
    }
  };
}

function bindTopicGuides(m) {
  $$("[data-topic-toggle]", view).forEach((button) =>
    button.addEventListener("click", () => {
      const index = Number(button.dataset.topicToggle);
      expandedTopic = expandedTopic === index ? null : index;
      rerender();
    }),
  );

  $$("[data-study]", view).forEach((button) =>
    button.addEventListener("click", async () => {
      const index = Number(button.dataset.study);
      const dialog = $("#studyDialog", view);
      $("#studyTitle", dialog).textContent = m.topics[index];
      const fallback = m.guides[index].summary;
      const sequence = ++guideLoadSequence;
      const content = $("#studyContent", dialog);
      content.textContent = "Loading study guide…";
      dialog.showModal();
      let guide = fallback;
      let isMarkdown = false;
      try {
        const override = await Store.guideOverride(
          D.topicGuideId(m.id, m.topics[index]),
        );
        if (override?.markdown) {
          guide = override.markdown;
          isMarkdown = true;
        }
      } catch (error) {
        console.error("Couldn't load the published guide override.", error);
      }
      if (sequence !== guideLoadSequence) return;
      content.innerHTML = studyGuideHTML(guide, isMarkdown);
      const edit = $("#studyEdit", dialog);
      edit.hidden = false;
      edit.onclick = () =>
        showGuideEditor(dialog, m, index, guide, isMarkdown);
      const done = !!Store.state.progress.topicGuides?.[
        `${m.id}-${index}`
      ]?.study;
      const completeButton = $("#studyDone", dialog);
      completeButton.hidden = false;
      completeButton.innerHTML = `${ic(done ? "check_circle" : "check")}${done ? "Mark as unread" : "Mark as read"}`;
      completeButton.dataset.topicIndex = String(index);
      completeButton.setAttribute("aria-pressed", String(done));
    }),
  );

  const markDone = (index, kind) => {
    const key = `${m.id}-${index}`;
    const wasDone = !!Store.state.progress.topicGuides?.[key]?.[kind];
    Store.update((progress) => {
      progress.topicGuides ||= {};
      const topicProgress = (progress.topicGuides[key] ||= {});
      if (wasDone) delete topicProgress[kind];
      else topicProgress[kind] = new Date().toISOString();
      if (!Object.keys(topicProgress).length) delete progress.topicGuides[key];
    });
    toast(
      wasDone
        ? `${TOPIC_FEATURE_LABELS[kind]} marked as not done`
        : `${TOPIC_FEATURE_LABELS[kind]} completed · +1 learning point`,
      "success",
    );
    rerender();
  };

  $$("[data-topic-done]", view).forEach((button) =>
    button.addEventListener("click", () =>
      markDone(Number(button.dataset.topicDone), button.dataset.topicKind),
    ),
  );

  const dialog = $("#studyDialog", view);
  dialog.addEventListener("close", () => {
    guideLoadSequence += 1;
  });
  $("#studyDone", dialog).addEventListener("click", () => {
    const index = Number($("#studyDone", dialog).dataset.topicIndex);
    dialog.close();
    markDone(index, "study");
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

// ----- module -----
function moduleView(id) {
  const m = modById(id);
  if (!m) return go("#/roadmap");
  if (!Array.isArray(m.guides) || m.guides.length !== m.topics.length) {
    throw new Error(`Module ${m.id} must have one learning guide per topic.`);
  }
  if (expandedModuleId !== m.id) {
    expandedModuleId = m.id;
    expandedTopic = null;
  }
  const s = stats(),
    mm = s.mods[m.id],
    progression = s.progression,
    idx = D.modules.indexOf(m);
  const prev = D.modules[idx - 1],
    next = D.modules[idx + 1];
  const sub = Store.state.progress.submissions[m.id];
  const rev = Store.reviews?.[m.id];
  const [lbl, col] = moduleStatus(m, progression);
  const pagerItem = (neighbor, direction) => {
    if (!neighbor) return "";
    const side = direction === "next" ? "right" : "";
    if (progression.stateFor(neighbor) === "locked") {
      return `<div class="card pad pg ${side} is-locked" aria-disabled="true">
        <span class="muted small">Module ${neighbor.week} · Locked</span>
        <b>Complete Module ${progression.current.week} first to unlock it.</b>
      </div>`;
    }
    const arrow = direction === "next" ? "arrow_forward" : "arrow_back";
    return `<a class="card pad pg ${side}" href="#/module/${neighbor.id}">
      <span class="muted small">${direction === "next" ? `Module ${neighbor.week}` : `${ic(arrow)} Module ${neighbor.week}`}${direction === "next" ? ` ${ic(arrow)}` : ""}</span>
      <b>${esc(neighbor.title)}</b>
    </a>`;
  };
  view.innerHTML = `
      <nav class="crumbs"><a href="#/roadmap">Modules</a>${ic("chevron_right")}<span>Module ${m.week}</span></nav>
      <div class="page-head row">
        <div><p class="eyebrow">Module ${m.week} · ${fmt(m.date, { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1>${esc(m.title)}</h1>
        <p class="muted">${esc(m.summary)}</p>
        <div class="chips">${chip(m.tag, D.tags[m.tag])} ${chip(lbl, col)}</div></div>
        ${ring(mm.pct, 84, "green")}
      </div>

      <div class="cols">
        <div class="col-main">
          <section class="card pad"><h2>${ic("target", "c-blue")}You will be able to</h2><ul class="bullets">${m.objectives.map((o) => `<li>${esc(o)}</li>`).join("")}</ul></section>
          <section class="card pad">
            <div class="card-head topic-card-head">
              <div><h2>${ic("topic", "c-yellow")}Topics</h2><p class="muted small">Study, read, or watch each topic. Each completed activity earns one learning point; topic guides contribute 20% to weekly progress.</p></div>
              ${mm.guidesTotal ? `<span class="topic-points">${mm.guidesDone}/${mm.guidesTotal} points</span>` : ""}
            </div>
            <ul class="topic-list">${m.topics.map((_, i) => topicItem(m, i, m.guides[i])).join("")}</ul>
          </section>
          <dialog class="study-dialog" id="studyDialog" aria-labelledby="studyTitle">
            <div class="study-dialog-head">
              <div><p class="eyebrow">Study guide</p><h2 id="studyTitle"></h2></div>
              <button class="icon-btn" type="button" aria-label="Close study guide" data-study-close>${ic("close")}</button>
            </div>
            <div class="study-content" id="studyContent"></div>
            <div class="study-dialog-actions">
              <button class="text-link" type="button" id="studyEdit" hidden>Edit this guide</button>
              <div class="study-dialog-action-group">
                <button class="btn" type="button" data-study-close>Close</button>
                <button class="btn primary" type="button" id="studyDone">${ic("check")}Mark as read</button>
              </div>
            </div>
          </dialog>
          <section class="card pad"><div class="card-head"><h2>${ic("science", "c-green")}Hands-on labs</h2><span class="muted small">${mm.done}/${mm.total} · 10 XP each</span></div>
            <ul class="checklist">${m.labs.map((l, i) => labItem(m.id, i, l)).join("")}</ul></section>
          <section class="card pad callout"><h2>${ic("bolt", "c-red")}Challenge</h2><p>${esc(m.challenge)}</p></section>
          <section class="card pad">
            <h2>${ic("rocket_launch", "c-blue")}Project milestone</h2>
            <p>${esc(m.deliverable)}</p>
            <form id="subForm" class="form inline-form">
              <label class="field"><span>Link to your work (GitHub repo, commit, PR or live URL)</span><input name="url" type="url" required placeholder="https://github.com/you/campusboard" value="${esc(sub?.url)}"></label>
              <label class="field"><span>Short note: what you did, what was hard</span><textarea name="note" rows="2">${esc(sub?.note)}</textarea></label>
              <div class="form-actions"><button class="btn primary">${ic("send")}${sub ? "Update submission" : "Submit milestone (+30 XP)"}</button>
              ${sub ? `<span class="muted small">Submitted ${new Date(sub.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>` : ""}</div>
            </form>
            ${rev ? `<div class="review review-${esc(rev.status)}"><b>${ic("rate_review")}Mentor review: ${esc(reviewLabel(rev.status))}</b>${rev.feedback ? `<p>${esc(rev.feedback)}</p>` : ""}</div>` : ""}
          </section>
          <section class="card pad"><div class="card-head"><h2>${ic("quiz", "c-yellow")}Check your understanding</h2>${mm.quiz ? `<span class="muted small">Best ${mm.quiz.best}/${mm.quiz.total} · ${mm.quiz.attempts} attempt${mm.quiz.attempts > 1 ? "s" : ""}</span>` : `<span class="muted small">10 XP per correct answer (best score)</span>`}</div><div id="quiz"></div></section>
        </div>
        <aside class="col-side">
          <section class="card pad"><h3>Resources</h3><ul class="links">${m.resources.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${ic("open_in_new")}${esc(r.title)}</a></li>`).join("")}</ul></section>
          <section class="card pad"><h3>Practice this week</h3>
            <div class="quick">
              <a class="quick-item" href="#/practice/drills">${ic("terminal", "c-green")}<span>Terminal drills</span></a>
              <a class="quick-item" href="#/practice/cards">${ic("style", "c-blue")}<span>Flashcards</span></a>
              <a class="quick-item" href="#/journal">${ic("edit_note", "c-yellow")}<span>Log what you learned</span></a>
            </div></section>
          <section class="pager">
              ${pagerItem(prev, "previous")}
              ${pagerItem(next, "next")}
          </section>
        </aside>
      </div>`;
  bindLabs();
  bindTopicGuides(m);
  $$("[data-study-close]", view).forEach((button) =>
    button.addEventListener("click", () => $("#studyDialog", view).close()),
  );
  $("#subForm").onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target),
      url = String(fd.get("url")).trim();
    if (!/^https?:\/\/\S+\.\S+/.test(url)) {
      toast("Enter a valid link starting with https://", "error");
      return;
    }

    const first = !sub;
    Store.update((p) => {
      p.submissions[m.id] = {
        url,
        note: String(fd.get("note")).trim(),
        at: new Date().toISOString(),
      };
    });
    toast(
      first ? "Milestone submitted · +30 XP 🚀" : "Submission updated",
      "success",
    );
    rerender();
  };
  quizBlock($("#quiz"), m.quiz, m.id, (score, total) => {
    Store.update((p) => {
      const q = p.quizzes[m.id] || { best: 0, total, attempts: 0 };
      p.quizzes[m.id] = {
        best: Math.max(q.best, score),
        total,
        attempts: q.attempts + 1,
        last: score,
        at: new Date().toISOString(),
      };
    });
  });
}
