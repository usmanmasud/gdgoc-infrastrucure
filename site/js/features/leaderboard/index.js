// ----- leaderboard -----
import {
  activeMentions,
  findMentionQuery,
  insertMention,
  mentionUserLabel,
  renderMentionText,
  searchMentionUsers,
} from "../../core/mentions.js";

export { leaderboard };

let discussionPanelOpen = false;
let discussionUsers = [];
let discussionLoadSequence = 0;
let replyComposerSequence = 0;

function updateDiscussionViewport() {
  const panel = $("#discussionPanel");
  const backdrop = $("#discussionBackdrop");
  if (!discussionPanelOpen || !panel) return;

  const compact = window.innerWidth <= 1100;
  document.body.classList.toggle("discussion-open", compact);
  if (compact) {
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
  } else {
    panel.removeAttribute("role");
    panel.removeAttribute("aria-modal");
  }
  if (backdrop) backdrop.hidden = !compact;
  if (!compact) {
    panel.style.removeProperty("--discussion-viewport-height");
    panel.style.removeProperty("--discussion-bottom-offset");
    return;
  }

  const viewport = window.visualViewport;
  const height = viewport?.height || window.innerHeight;
  const bottom = viewport
    ? Math.max(
        0,
        window.innerHeight - viewport.offsetTop - viewport.height,
      )
    : 0;
  panel.style.setProperty("--discussion-viewport-height", `${height}px`);
  panel.style.setProperty("--discussion-bottom-offset", `${bottom}px`);
}

function trackDiscussionViewport(track) {
  const action = track ? "addEventListener" : "removeEventListener";
  window[action]("resize", updateDiscussionViewport);
  window.visualViewport?.[action]("resize", updateDiscussionViewport);
  window.visualViewport?.[action]("scroll", updateDiscussionViewport);
}

function setDiscussionPanelOpen(open, restoreFocus = false) {
  const layout = $("#leaderboardLayout");
  const panel = $("#discussionPanel");
  const backdrop = $("#discussionBackdrop");
  const toggle = $("#discussionToggle");
  if (!layout || !panel || !toggle) return;

  const wasOpen = discussionPanelOpen;
  discussionPanelOpen = open;
  panel.hidden = !open;
  layout.classList.toggle("has-discussion", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.innerHTML = open
    ? `${ic("close")}Close discussions`
    : `${ic("forum")}Open discussions <kbd>C</kbd>`;
  toggle.setAttribute("aria-keyshortcuts", open ? "" : "C");

  if (open) {
    if (!wasOpen) trackDiscussionViewport(true);
    updateDiscussionViewport();
    if (!wasOpen) $("#discussionTitle").focus({ preventScroll: true });
    return refreshDiscussionFeed();
  } else {
    trackDiscussionViewport(false);
    panel.style.removeProperty("--discussion-viewport-height");
    panel.style.removeProperty("--discussion-bottom-offset");
    document.body.classList.remove("discussion-open");
    if (backdrop) backdrop.hidden = true;
    if (restoreFocus) toggle.focus();
  }
}

function discussionTimestamp(value) {
  const date =
    value && typeof value.toDate === "function" ? value.toDate() : new Date(value);
  if (Number.isNaN(date.getTime())) return { date: "", label: "Time unavailable" };
  return {
    date: date.toISOString(),
    label: new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date),
  };
}

function discussionPostHTML(post, reply = false) {
  const author = `${post.authorName}${post.authorLastInitial ? ` ${post.authorLastInitial}.` : ""}`;
  const time = discussionTimestamp(post.createdAt);
  const replyId = reply && post.id ? ` data-reply-id="${esc(post.id)}"` : "";
  return `<article class="${reply ? "discussion-reply" : "discussion-post"}"${replyId}>
      <div class="discussion-post-avatar avatar sm">${esc(initials(author))}</div>
      <div class="discussion-post-body">
        <div class="discussion-post-meta"><b>${esc(author)}</b><time datetime="${esc(time.date)}">${esc(time.label)}</time></div>
        <p class="discussion-post-text">${renderMentionText(post.text, post.mentions)}</p>
      </div>
    </article>`;
}

function discussionThreadHTML(thread) {
  const repliesId = `discussion-replies-${thread.id}`;
  return `<section class="discussion-thread" data-thread-id="${esc(thread.id)}">
      ${discussionPostHTML(thread)}
      <div class="discussion-thread-actions">
        <button class="discussion-action" type="button" data-action="toggle-replies" aria-controls="${esc(repliesId)}" aria-expanded="false">${ic("forum")}Show replies</button>
        <button class="discussion-action" type="button" data-action="reply">${ic("reply")}Reply</button>
      </div>
      <div class="discussion-replies" id="${esc(repliesId)}" hidden></div>
      <div class="discussion-reply-composer-host" hidden></div>
    </section>`;
}

function renderDiscussionThreads(feed, threads) {
  feed.innerHTML = threads.length
    ? threads.map(discussionThreadHTML).join("")
    : `<div class="discussion-empty">
        <span class="discussion-empty-icon">${ic("forum")}</span>
        <h3>No discussions yet</h3>
        <p>Start a discussion with the cluster.</p>
      </div>`;
}

async function refreshDiscussionFeed() {
  const feed = $("#discussionFeed");
  if (!feed) return null;
  if (Store.mode !== "firebase" || !Store.user) {
    feed.innerHTML = `<div class="discussion-empty">
      <span class="discussion-empty-icon">${ic("lock")}</span>
      <h3>Sign in to join</h3>
      <p>Discussions are shared with signed-in learners and aren't available in local mode.</p>
    </div>`;
    return [];
  }

  const request = ++discussionLoadSequence;
  feed.innerHTML = `<p class="discussion-loading muted">${ic("progress_activity", "spin")}Loading discussions…</p>`;
  try {
    const [threads, users] = await Promise.all([
      Store.leaderboardDiscussions(),
      Store.chatUsers(),
    ]);
    if (request !== discussionLoadSequence || !$("#discussionFeed")) return null;
    discussionUsers = users;
    renderDiscussionThreads(feed, threads);
    $$("textarea[data-compose-input]").forEach((textarea) => {
      textarea.dispatchEvent(new Event("input"));
    });
    return threads;
  } catch (error) {
    console.error(error);
    if (request !== discussionLoadSequence || !$("#discussionFeed")) return null;
    feed.innerHTML = `<div class="discussion-error" role="alert">
      <p>Couldn't load discussions. Check your connection and confirm the latest Firestore rules are published.</p>
      <button class="btn sm" type="button" id="discussionRetry">${ic("refresh")}Retry</button>
    </div>`;
    $("#discussionRetry").onclick = refreshDiscussionFeed;
    return null;
  }
}

function bindDiscussionComposer(root, onSubmit) {
  const textarea = $("textarea[data-compose-input]", root);
  const suggestions = $(".mention-suggestions", root);
  const send = $("[data-compose-send]", root);
  if (!textarea || !suggestions || !send) return;

  let selectedMentions = [];
  let options = [];
  let queryRange = null;
  let activeOption = -1;
  let submitting = false;
  const updateSend = () => {
    send.disabled = submitting || !textarea.value.trim();
  };
  const closeSuggestions = () => {
    suggestions.hidden = true;
    textarea.setAttribute("aria-expanded", "false");
    textarea.removeAttribute("aria-activedescendant");
    queryRange = null;
    options = [];
    activeOption = -1;
  };
  const choose = (user) => {
    if (!queryRange) return;
    if (
      selectedMentions.length >= 8 &&
      !selectedMentions.some((mention) => mention.uid === user.uid)
    ) {
      toast("A message can include up to 8 mentions.", "error");
      return;
    }
    const result = insertMention(
      textarea.value,
      queryRange,
      user,
      discussionUsers,
    );
    textarea.value = result.text;
    textarea.setSelectionRange(result.cursor, result.cursor);
    selectedMentions = activeMentions(
      [...selectedMentions, result.mention],
      textarea.value,
    );
    closeSuggestions();
    updateSend();
    textarea.focus();
  };
  const setActiveOption = (index) => {
    const optionElements = $$("[data-mention-option]", suggestions);
    if (!optionElements.length) return;
    activeOption = (index + optionElements.length) % optionElements.length;
    optionElements.forEach((option, optionIndex) => {
      const active = optionIndex === activeOption;
      option.setAttribute("aria-selected", String(active));
      if (active) {
        textarea.setAttribute("aria-activedescendant", option.id);
        option.scrollIntoView({ block: "nearest" });
      }
    });
  };
  const updateSuggestions = () => {
    const query = findMentionQuery(textarea.value, textarea.selectionStart);
    if (!query) {
      closeSuggestions();
      return;
    }
    queryRange = query;
    options = searchMentionUsers(discussionUsers, query.query).slice(0, 8);
    activeOption = -1;
    textarea.removeAttribute("aria-activedescendant");
    suggestions.innerHTML = options.length
      ? options
          .map(
            (user, index) => `<button class="mention-option" id="${esc(suggestions.id)}-${index}" type="button" role="option" aria-selected="false" data-mention-option="${index}">${esc(mentionUserLabel(user, discussionUsers))}</button>`,
          )
          .join("")
      : `<div class="mention-no-results" role="option" aria-disabled="true">No matching learners</div>`;
    suggestions.hidden = false;
    textarea.setAttribute("aria-expanded", "true");
    $$("[data-mention-option]", suggestions).forEach((option) => {
      option.onpointerdown = (event) => event.preventDefault();
      option.onclick = () => choose(options[Number(option.dataset.mentionOption)]);
    });
  };
  const submit = async () => {
    const text = textarea.value.trim();
    const mentions = activeMentions(selectedMentions, text);
    if (!text || submitting) return;
    submitting = true;
    updateSend();
    try {
      await onSubmit(text, mentions);
      textarea.value = "";
      selectedMentions = [];
      closeSuggestions();
      textarea.focus();
    } catch (error) {
      console.error(error);
      toast(
        error.code === "permission-denied"
          ? "Posting was denied. Confirm the latest Firestore rules are published."
          : error.message || "Couldn't post your message.",
        "error",
      );
    } finally {
      submitting = false;
      updateSend();
    }
  };

  textarea.setAttribute("aria-autocomplete", "list");
  textarea.setAttribute("aria-controls", suggestions.id);
  textarea.setAttribute("aria-expanded", "false");
  textarea.addEventListener("input", () => {
    selectedMentions = activeMentions(selectedMentions, textarea.value);
    updateSend();
    updateSuggestions();
  });
  textarea.addEventListener("click", updateSuggestions);
  textarea.addEventListener("blur", () => {
    setTimeout(() => {
      if (!suggestions.contains(document.activeElement)) closeSuggestions();
    }, 0);
  });
  textarea.addEventListener("keyup", (event) => {
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      updateSuggestions();
    }
  });
  textarea.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !suggestions.hidden) {
      event.preventDefault();
      event.stopPropagation();
      closeSuggestions();
      return;
    }
    if (!suggestions.hidden && options.length) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setActiveOption(
          activeOption + (event.key === "ArrowDown" ? 1 : -1),
        );
      } else if (event.key === "Enter" && activeOption >= 0) {
        event.preventDefault();
        choose(options[activeOption]);
      }
      return;
    }
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      submit();
    }
  });
  send.onclick = submit;
  updateSend();
}

async function loadThreadReplies(thread, force = false) {
  const replies = $(".discussion-replies", thread);
  const toggle = $('[data-action="toggle-replies"]', thread);
  if (!replies || !toggle) return null;
  if (!force && !replies.hidden) {
    replies.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    return null;
  }
  replies.hidden = false;
  replies.innerHTML = `<p class="discussion-loading muted">${ic("progress_activity", "spin")}Loading replies…</p>`;
  toggle.disabled = true;
  try {
    const entries = await Store.discussionReplies(thread.dataset.threadId);
    if (!thread.isConnected) return null;
    replies.innerHTML = entries.length
      ? entries.map((reply) => discussionPostHTML(reply, true)).join("")
      : `<p class="discussion-no-replies muted">No replies yet.</p>`;
    replies.dataset.loaded = "true";
    toggle.innerHTML = `${ic("forum")}${entries.length ? `${entries.length} ${entries.length === 1 ? "reply" : "replies"}` : "No replies"}`;
    toggle.setAttribute("aria-expanded", "true");
    return entries;
  } catch (error) {
    console.error(error);
    if (!thread.isConnected) return null;
    replies.innerHTML = `<p class="discussion-error" role="alert">Couldn't load replies. Try again.</p>`;
    toggle.innerHTML = `${ic("refresh")}Retry replies`;
    toggle.setAttribute("aria-expanded", "true");
    return null;
  } finally {
    toggle.disabled = false;
  }
}

function parseDiscussionTarget(target) {
  if (typeof target !== "string" || !target) return null;
  const [discussionPart, replyPart] = target.split("?reply=");
  try {
    return {
      discussionId: decodeURIComponent(discussionPart),
      replyId: replyPart ? decodeURIComponent(replyPart) : null,
    };
  } catch (error) {
    console.error("Invalid discussion notification link.", error);
    toast("This notification link is invalid.", "error");
    return null;
  }
}

async function openDiscussionTarget(target) {
  if (!target?.discussionId) return;
  const threads = await setDiscussionPanelOpen(true);
  if (!threads) return;
  const thread = $$(".discussion-thread", $("#discussionFeed")).find(
    (entry) => entry.dataset.threadId === target.discussionId,
  );
  if (!thread) {
    toast("That discussion is no longer available.", "error");
    return;
  }
  if (target.replyId) {
    const replies = await loadThreadReplies(thread, true);
    if (!replies) return;
    const reply = $$("[data-reply-id]", thread).find(
      (entry) => entry.dataset.replyId === target.replyId,
    );
    if (!reply) {
      thread.scrollIntoView({ block: "nearest" });
      toast("That reply is no longer available.", "error");
      return;
    }
    reply.scrollIntoView({ block: "nearest", behavior: "smooth" });
    return;
  }
  thread.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function bindDiscussionFeed(feed) {
  feed.onclick = async (event) => {
    const thread = event.target.closest(".discussion-thread");
    const action = event.target.closest("[data-action]");
    if (!thread || !action) return;
    if (action.dataset.action === "toggle-replies") {
      if (thread.querySelector(".discussion-replies")?.dataset.loaded === "true") {
        const replies = $(".discussion-replies", thread);
        replies.hidden = !replies.hidden;
        action.setAttribute("aria-expanded", String(!replies.hidden));
      } else {
        await loadThreadReplies(thread, true);
      }
      return;
    }
    if (action.dataset.action === "reply") {
      const host = $(".discussion-reply-composer-host", thread);
      if (!host) return;
      host.hidden = false;
      if (host.hasChildNodes()) {
        $("textarea[data-compose-input]", host)?.focus();
        return;
      }
      const id = `discussionReplyComposer${++replyComposerSequence}`;
      host.innerHTML = `<div class="discussion-composer discussion-reply-composer" id="${id}">
        <label class="field" for="${id}-draft"><span>Write a reply</span>
          <textarea id="${id}-draft" data-compose-input rows="2" maxlength="1000" placeholder="Reply to this discussion…"></textarea>
        </label>
        <div class="mention-suggestions" id="${id}-suggestions" role="listbox" aria-label="Mention suggestions" hidden></div>
        <div class="discussion-composer-actions"><button class="btn primary" type="button" data-compose-send>${ic("send")}Reply</button></div>
      </div>`;
      bindDiscussionComposer($(`#${id}`), async (text, mentions) => {
        await Store.createDiscussionReply(thread.dataset.threadId, text, mentions);
        toast("Reply posted", "success");
        const replies = $(".discussion-replies", thread);
        if (replies) delete replies.dataset.loaded;
        await loadThreadReplies(thread, true);
      });
      $("textarea[data-compose-input]", host).focus();
      return;
    }
  };
}

async function leaderboard(target = "") {
  const notificationTarget = parseDiscussionTarget(target);
  if (discussionPanelOpen) setDiscussionPanelOpen(false);
  view.innerHTML = `<div class="page-head leaderboard-page-head"><div><p class="eyebrow">Leaderboard</p><h1>Cluster leaderboard</h1>
      <p class="muted">XP comes from labs, quizzes, milestones, drills and consistent journaling. It rewards steady work, not speed.</p>
      </div><button class="btn discussion-toggle" id="discussionToggle" type="button" aria-controls="discussionPanel" aria-expanded="false">${ic("forum")}Open discussions</button>
    </div>
    <div class="leaderboard-layout" id="leaderboardLayout">
      <div class="leaderboard-main">
        <div id="lbSpot"></div>
        <section class="card">
          <p class="lb-scroll-hint muted small">Swipe horizontally to see all columns.</p>
          <div class="lb-scroll" role="region" aria-label="Cluster leaderboard. Scroll horizontally to view all columns." tabindex="0">
            <div id="lb" class="pad">${ic("progress_activity", "spin")} Loading…</div>
          </div>
          ${Store.mode === "local" ? `<p class="pad muted small">${ic("info")} Local mode: only you are shown. Connect Firebase (see README) to rank the whole cluster.</p>` : ""}
        </section>
      </div>
      <aside class="discussion-panel" id="discussionPanel" aria-labelledby="discussionTitle" hidden>
        <div class="discussion-panel-head">
          <div>
            <p class="eyebrow">Leaderboard</p>
            <h2 id="discussionTitle" tabindex="-1">Discussions</h2>
          </div>
          <div class="discussion-panel-controls">
            <button class="icon-btn discussion-close" id="discussionRefresh" type="button" aria-label="Refresh discussions">${ic("refresh")}</button>
            <button class="icon-btn discussion-close" id="discussionClose" type="button" aria-label="Close discussions">${ic("close")}</button>
          </div>
        </div>
        <div class="discussion-feed" id="discussionFeed" aria-live="polite">
          <div class="discussion-empty">
            <span class="discussion-empty-icon">${ic("forum")}</span>
            <h3>No discussions yet</h3>
            <p>Discussion threads and replies will appear here.</p>
          </div>
        </div>
        <div class="discussion-composer" id="discussionComposer">
          <label class="field" for="discussionDraft">
            <span>Write a comment</span>
            <textarea id="discussionDraft" data-compose-input rows="3" maxlength="1000" placeholder="Start a discussion…" ${Store.mode !== "firebase" || !Store.user ? "disabled" : ""}></textarea>
          </label>
          <div class="mention-suggestions" id="discussionMentionSuggestions" role="listbox" aria-label="Mention suggestions" hidden></div>
          <p class="discussion-draft-note" id="discussionDraftNote">${Store.mode === "firebase" && Store.user ? "Posts are shared with signed-in learners. Select a @ suggestion to attach an account-linked mention. Max 1,000 characters and 8 mentions." : "Discussions require a signed-in Firebase account; local drafts are not shared."}</p>
          <div class="discussion-composer-actions">
            <button class="btn primary" type="button" data-compose-send aria-describedby="discussionDraftNote" ${Store.mode !== "firebase" || !Store.user ? "disabled" : ""}>${ic("send")}Post</button>
          </div>
        </div>
      </aside>
    </div>
    <div class="discussion-backdrop" id="discussionBackdrop" aria-hidden="true" hidden></div>`;

  $("#discussionToggle").onclick = () =>
    setDiscussionPanelOpen(!discussionPanelOpen);
  $("#discussionClose").onclick = () => setDiscussionPanelOpen(false, true);
  $("#discussionBackdrop").onclick = () => setDiscussionPanelOpen(false, true);
  $("#discussionRefresh").onclick = refreshDiscussionFeed;
  bindDiscussionFeed($("#discussionFeed"));
  if (Store.mode === "firebase" && Store.user) {
    bindDiscussionComposer($("#discussionComposer"), async (text, mentions) => {
      await Store.createDiscussion(text, mentions);
      toast("Discussion posted", "success");
      await refreshDiscussionFeed();
    });
  }

  getSpotlights().then((spots) => {
    const el = $("#lbSpot");
    if (el && spots[0]) el.innerHTML = spotlightCard(spots[0]);
  });
  let rows;
  try {
    rows = await Store.leaderboard();
  } catch (e) {
    console.error(e);
    $("#lb").innerHTML =
      `<p class="muted">Couldn't load the leaderboard. Check your connection.</p>`;
    return;
  }

  if (!$("#lb")) return;
  // Members write their own leaderboard entry, so never trust these to be numbers.
  rows = rows.map((r) => ({
    ...r,
    xp: Number(r.xp) || 0,
    pct: Number(r.pct) || 0,
    streak: Number(r.streak) || 0,
  }));
  const career = (id) => D.careers.find((c) => c.id === id)?.name || "";
  const moduleTag = (r) => {
    if (r.currentModule === "complete" || r.pct >= 100) {
      return { text: "Track complete", col: "green" };
    }
    if (r.me && !r.currentModule) {
      const current = currentModule();
      if (!current) return { text: "Track complete", col: "green" };
      return { text: `M${current.week} · ${current.tag}`, col: "blue" };
    }
    const module = D.modules.find((m) => m.id === r.currentModule);
    if (!module) return { text: "Module not reported", col: "muted" };
    return {
      text: `M${module.week} · ${module.tag}`,
      col: "blue",
    };
  };
  $("#lb").outerHTML =
    `<div class="lb-list" role="table" aria-label="Cluster leaderboard">
      <div class="lb-header" role="row">
        <span role="columnheader">Rank</span>
        <span role="columnheader">Member</span>
        <span role="columnheader">Current module</span>
        <span role="columnheader">Progress</span>
        <span role="columnheader">Streak</span>
        <span role="columnheader">XP</span>
      </div>
      ${rows.map((r, i) => {
        const current = moduleTag(r);
        return `<article class="lb-row ${r.me ? "me" : ""}" role="row">
          <div class="lb-rank" role="cell">
            <span class="lb-cell-label">Rank</span>
            ${i < 3 ? `<span class="medal m${i + 1}">${i + 1}</span>` : i + 1}
          </div>
          <div class="lb-member" role="cell">
            <span class="lb-cell-label">Member</span>
            <div class="who"><span class="avatar sm">${esc(initials(r.name))}</span><div>
              <b>${esc(r.name)}${r.me ? " (you)" : ""}</b>
              <span class="muted small">${esc(r.level)}${/\d/.test(r.level) ? " Level" : ""}${r.department ? ` · ${esc(r.department)}` : ""}</span>
            </div></div>
            ${career(r.career) ? `<span class="lb-track muted small">${esc(career(r.career))}</span>` : ""}
          </div>
          <div class="lb-module" role="cell">
            <span class="lb-cell-label">Current module</span>
            ${chip(current.text, current.col)}
          </div>
          <div class="lb-progress" role="cell">
            <span class="lb-cell-label">Progress</span>
            <div class="lb-progress-data">
              ${bar(r.pct, "green")}
              <span class="small muted">${r.pct}%</span>
            </div>
          </div>
          <div class="lb-streak-count" role="cell">
            <span class="lb-cell-label">Streak</span>
            <b>${r.streak}d</b>
          </div>
          <div class="lb-xp" role="cell"><span class="lb-cell-label">XP</span><b>${r.xp}</b></div>
        </article>`;
      }).join("")}
    </div>`;
  if (notificationTarget) await openDiscussionTarget(notificationTarget);
}

document.addEventListener("keydown", (event) => {
  if (
    event.key.toLowerCase() === "c" &&
    !event.repeat &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    !discussionPanelOpen
  ) {
    const target = event.target;
    const isEditable =
      target instanceof Element &&
      target.closest(
        'input, textarea, select, [contenteditable="true"], [role="textbox"]',
      );
    const isOtherControl =
      target instanceof Element &&
      target.closest("button, a, summary, [role='button']");
    if (!isEditable && (!isOtherControl || target.closest("#discussionToggle"))) {
      const route = location.hash.replace(/^#\/?/, "").split("/")[0];
      if (route === "leaderboard") {
        event.preventDefault();
        setDiscussionPanelOpen(true);
        return;
      }
    }
  }

  if (event.key === "Escape" && discussionPanelOpen) {
    setDiscussionPanelOpen(false, true);
    return;
  }

  if (event.key === "Tab" && discussionPanelOpen && window.innerWidth <= 1100) {
    const panel = $("#discussionPanel");
    const focusable = $$(
      'button:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      panel,
    ).filter((element) => !element.hidden);
    if (!focusable.length) {
      event.preventDefault();
      panel.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

window.addEventListener("hashchange", () => {
  if (discussionPanelOpen) setDiscussionPanelOpen(false);
});

window.addEventListener("infra:open-discussion", (event) => {
  const route = location.hash.replace(/^#\/?/, "").split("/")[0];
  if (route === "leaderboard") void openDiscussionTarget(event.detail);
});
