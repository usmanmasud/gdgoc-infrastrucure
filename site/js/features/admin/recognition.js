// ---------- recognition & certificates: shared ----------
export {
  cache,
  getSpotlights,
  myUid,
  myCertificates,
  siteUrl,
  CERT_TYPES,
  CERT_RULES,
  certTier,
  properName,
  newCertId,
  certSectionHTML,
  spotlightCard,
  highlightOf,
  recog,
  DEFAULT_MESSAGE,
  renderRecognition,
};

const cache = { spot: null, myCerts: null };
async function getSpotlights(force) {
  if (!cache.spot || force)
    cache.spot = await Store.spotlights().catch((e) => {
      console.error(e);
      return [];
    });
  return cache.spot;
}
const myUid = () => (Store.mode === "firebase" ? Store.user?.uid : "local");
async function myCertificates(force) {
  if (!cache.myCerts || force)
    cache.myCerts = await Store.certificates(myUid()).catch((e) => {
      console.error(e);
      return [];
    });
  return cache.myCerts;
}
const siteUrl = () => location.origin + location.pathname;

const CERT_TYPES = {
  distinction: "Completion with Distinction",
  completion: "Completion",
  participation: "Participation",
};
const CERT_RULES =
  "Distinction: 85%+ overall and at least 9 milestones · Completion: 60%+ overall and at least 5 milestones · Participation: 25%+ overall";
function certTier(s) {
  if (s.overall >= 85 && s.subs >= 9) return "distinction";
  if (s.overall >= 60 && s.subs >= 5) return "completion";
  if (s.overall >= 25) return "participation";
  return null;
}
const properName = (n = "") =>
  (n === n.toUpperCase()
    ? n.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, (c) => c.toUpperCase())
    : n
  ).trim();
function newCertId() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
    b = crypto.getRandomValues(new Uint8Array(6));
  return `INFRA-${P.end.slice(2, 4)}-${[...b].map((x) => abc[x % abc.length]).join("")}`;
}

function certSectionHTML(certs, s) {
  if (certs.length)
    return `<h3>Certificate</h3>${certs.map((c) => `<a class="cert-link" href="#/certificate/${esc(c.id)}">${ic("workspace_premium", "c-yellow")}<span><b>${esc(CERT_TYPES[c.type] || c.type)}</b><span class="muted small block">Issued ${new Date(c.issuedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · View & download</span></span></a>`).join("")}`;
  const tier = certTier(s);
  return `<h3>Certificate</h3>
      <p class="small">Certificates are issued by the cluster leads after Demo Day (${fmt(P.end, { day: "numeric", month: "long" })}).</p>
      <p class="small">You're on track for: <b>${tier ? CERT_TYPES[tier] : "not yet eligible"}</b> · ${s.overall}% overall, ${s.subs}/${D.modules.length} milestones.</p>
      <p class="muted small">${CERT_RULES}</p>`;
}

function spotlightCard(sp, compact = false) {
  const me = myUid();
  const medals = ["m1", "m2", "m3"];
  return `<section class="card pad spot">
      <div class="card-head"><div><p class="eyebrow">${ic("star", "c-yellow")} Learners of the week · Week ${sp.week}</p><h3>${esc(sp.title)}</h3></div></div>
      <ol class="spot-list">${sp.winners
        .map(
          (w, i) => `<li>
        <span class="spot-av">${avatarHTML(w.name, w.photo)}<span class="medal ${medals[i]}">${i + 1}</span></span>
        <div><b>${esc(w.name)}${w.uid === me ? ` ${chip("You! 🎉", "green")}` : ""}</b><span class="muted small block">${esc(w.highlight)}</span></div></li>`,
        )
        .join("")}</ol>
      ${!compact && sp.message ? `<p class="muted small">${esc(sp.message)}</p>` : ""}
    </section>`;
}

// Week windows run from one Thursday session to the day before the next.
const WEEKS = D.modules.map((m, i) => ({
  id: m.id,
  week: m.week,
  title: m.title,
  from: i === 0 ? P.start : m.date,
  to: i < D.modules.length - 1 ? addDays(D.modules[i + 1].date, -1) : P.end,
}));
const currentWeekIndex = () => {
  const t = todayStr();
  let k = 0;
  WEEKS.forEach((w, i) => {
    if (w.from <= t) k = i;
  });
  return k;
};

function weekActivity(st, w) {
  const p = st.progress;
  const inR = (iso) =>
    typeof iso === "string" &&
    iso.slice(0, 10) >= w.from &&
    iso.slice(0, 10) <= w.to;
  const labs = Object.values(p.labs || {}).filter(inR).length;
  const milestones = Object.values(p.submissions || {}).filter((x) =>
    inR(x.at),
  ).length;
  const drills = Object.values(p.drills || {}).filter(
    (d) => d.solved && inR(d.at),
  ).length;
  const quizzes = Object.values(p.quizzes || {}).filter((q) =>
    inR(q.at),
  ).length;
  const minutes = (p.logs || [])
    .filter((l) => l.date >= w.from && l.date <= w.to)
    .reduce((n, l) => n + (Number(l.minutes) || 0), 0);
  const days = Object.keys(p.activity || {}).filter(
    (d) => d >= w.from && d <= w.to,
  ).length;
  const score =
    labs * 10 +
    milestones * 30 +
    drills * 5 +
    quizzes * 10 +
    Math.round(minutes / 10) +
    days * 5;
  return { labs, milestones, drills, quizzes, minutes, days, score };
}
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const hm = (m) =>
  [Math.floor(m / 60) && `${Math.floor(m / 60)}h`, m % 60 && `${m % 60}m`]
    .filter(Boolean)
    .join(" ") || "0m";
const listJoin = (a) =>
  a.length < 2
    ? a.join("")
    : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`;
function highlightOf(a) {
  const parts = [];
  if (a.labs) parts.push(plural(a.labs, "lab"));
  if (a.milestones) parts.push(plural(a.milestones, "milestone"));
  if (a.drills) parts.push(plural(a.drills, "terminal drill"));
  if (a.quizzes) parts.push(plural(a.quizzes, "quiz", "quizzes"));
  if (a.minutes >= 30) parts.push(`${hm(a.minutes)} of study`);
  if (parts.length < 2 && a.days) parts.push(plural(a.days, "active day"));
  return listJoin(parts.slice(0, 3));
}
const levelLabel = (l) => (/\d/.test(l || "") ? `${l}L` : l || "");

// ----- admin: learners of the week -----
const recog = {
  weekId: null,
  selected: null,
  photos: {},
  message: "",
  caption: "",
  captionEdited: false,
};
const DEFAULT_MESSAGE =
  "Consistency wins. Keep showing up on InfraTrack, and you could be next!";

async function renderRecognition(rows) {
  const el = $("#adm");
  const weeks = WEEKS.slice(0, currentWeekIndex() + 1).reverse();
  if (!recog.weekId || !weeks.some((w) => w.id === recog.weekId))
    recog.weekId = weeks[0].id;
  const w = WEEKS.find((x) => x.id === recog.weekId);
  const ranked = rows
    .map((r) => ({ r, a: weekActivity(r, w) }))
    .filter((x) => x.a.score > 0)
    .sort((a, b) => b.a.score - a.a.score);
  const spots = await getSpotlights();
  if (!$("#adm")) return;
  const published = spots.find((sp) => sp.id === w.id);
  if (!recog.selected) {
    recog.selected = published
      ? published.winners
          .map((x) => x.uid)
          .filter((u) => ranked.some((x) => x.r.uid === u))
      : ranked.slice(0, 3).map((x) => x.r.uid);
    recog.message = published?.message || DEFAULT_MESSAGE;
    recog.caption = published?.caption || "";
    recog.captionEdited = !!published?.caption;
  }

  const winners = () =>
    ranked
      .filter((x) => recog.selected.includes(x.r.uid))
      .slice(0, 3)
      .map(({ r, a }) => ({
        uid: r.uid,
        name: properName(r.profile.fullName),
        level: r.profile.level,
        department: r.profile.department,
        sub: [levelLabel(r.profile.level), r.profile.department]
          .filter(Boolean)
          .join(" · "),
        highlight: highlightOf(a),
        score: a.score,
        photo:
          recog.photos[r.uid] ||
          r.profile.photo ||
          (r.profile.github
            ? `https://avatars.githubusercontent.com/${encodeURIComponent(r.profile.github)}?s=256`
            : ""),
      }));
  const range = `${fmt(w.from)} – ${fmt(w.to)}`;
  const makeCaption = () => {
    const ws = winners(),
      medal = ["🥇", "🥈", "🥉"];
    return `🌟 *Learners of the Week* · Week ${w.week} (${range})\n\nCongratulations to this week's most active learners in the ${P.short} ${P.cluster}! 👏\n\n${ws.map((x, i) => `${medal[i]} *${x.name}* (${[levelLabel(x.level), x.department].filter(Boolean).join(", ")}): ${x.highlight}`).join("\n")}\n\n${recog.message}\n\nTrack your progress: ${siteUrl()}\n#GDGoCBUK #CloudAndDevOps`;
  };
  if (!recog.captionEdited) recog.caption = makeCaption();

  el.innerHTML = `
      <section class="card pad">
        <div class="card-head wrap"><div><h2>${ic("star", "c-yellow")}Learners of the Week</h2>
          <p class="muted small">Members ranked by activity during the session week. Tick up to 3, then download the flyer, copy the write-up, or publish to members' dashboards.</p></div>
          <select id="recWeek" aria-label="Week">${weeks.map((x) => `<option value="${x.id}" ${x.id === w.id ? "selected" : ""}>Week ${x.week} · ${fmt(x.from)} – ${fmt(x.to)}${spots.some((sp) => sp.id === x.id) ? " ✓" : ""}</option>`).join("")}</select></div>
        ${published ? `<p class="notice">${ic("check_circle", "c-green")} Published to members on ${new Date(published.publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}. Publish again to update it.</p>` : ""}
        ${
          ranked.length
            ? `<div class="table-wrap"><table class="table rec"><thead><tr><th></th><th>#</th><th>Member</th><th class="num">Score</th><th class="hide-sm num">Labs</th><th class="hide-sm num">Drills</th><th class="hide-sm num">Milestones</th><th class="hide-sm num">Quizzes</th><th class="hide-sm num">Study</th><th class="hide-sm num">Days</th></tr></thead>
          <tbody>${ranked
            .slice(0, 25)
            .map(
              (
                { r, a },
                i,
              ) => `<tr><td><input type="checkbox" data-pick="${esc(r.uid)}" ${recog.selected.includes(r.uid) ? "checked" : ""} aria-label="Feature ${esc(r.profile.fullName)}"></td><td>${i + 1}</td>
            <td><div class="who">${avatarHTML(r.profile.fullName, r.profile.photo, "sm")}<div><b>${esc(r.profile.fullName)}</b><span class="muted small">${esc(levelLabel(r.profile.level))} · ${esc(r.profile.department)}</span></div></div></td>
            <td class="num"><b>${a.score}</b></td><td class="hide-sm num">${a.labs}</td><td class="hide-sm num">${a.drills}</td><td class="hide-sm num">${a.milestones}</td><td class="hide-sm num">${a.quizzes}</td><td class="hide-sm num nowrap">${hm(a.minutes)}</td><td class="hide-sm num">${a.days}</td></tr>`,
            )
            .join("")}</tbody></table></div>
          <p class="muted small">Score = lab ×10 · milestone ×30 · drill ×5 · quiz ×10 · active day ×5 · 1 point per 10 min logged in the journal.</p>`
            : `<p class="muted">No activity recorded for Week ${w.week} yet.</p>`
        }
      </section>
      ${
        ranked.length
          ? `<div class="cols">
        <div class="col-main"><section class="card pad"><div class="card-head"><h2>Flyer</h2><span class="muted small">1080 × 1350 · WhatsApp & Instagram</span></div>
          <canvas id="flyer" class="flyer-canvas" aria-label="Flyer preview"></canvas></section></div>
        <aside class="col-side">
          <section class="card pad"><h3>Photos</h3>
            ${
              winners().length
                ? winners()
                    .map(
                      (
                        x,
                      ) => `<div class="photo-pick">${avatarHTML(x.name, recog.photos[x.uid] || x.photo)}<div><b>${esc(x.name)}</b><span class="muted small block">${recog.photos[x.uid] ? "Uploaded for this flyer" : x.photo ? "From their profile or GitHub" : "No photo: initials are used"}</span></div>
              <label class="icon-btn" title="Upload a photo">${ic("add_a_photo")}<input type="file" accept="image/*" data-photo="${esc(x.uid)}" hidden></label></div>`,
                    )
                    .join("")
                : `<p class="muted small">Tick at least one member above.</p>`
            }
            <p class="muted small">Members can add their own photo on their Profile page. Photos uploaded here are only used for this week's flyer.</p></section>
          <section class="card pad"><h3>Flyer message</h3><textarea id="recMsg" rows="3" maxlength="140">${esc(recog.message)}</textarea></section>
          <section class="card pad"><div class="card-head"><h3>Write-up</h3><button class="btn sm" id="regen" title="Rebuild from the selected learners">${ic("refresh")}Reset</button></div>
            <textarea id="recCaption" rows="11">${esc(recog.caption)}</textarea>
            <p class="muted small">For the WhatsApp group or LinkedIn. <code>*bold*</code> works on WhatsApp.</p></section>
          <section class="card pad stack">
            <button class="btn primary" id="dlFlyer">${ic("download")}Download flyer (PNG)</button>
            <button class="btn" id="copyCaption">${ic("content_copy")}Copy write-up</button>
            <button class="btn" id="publish">${ic("campaign")}${published ? "Update on members' dashboards" : "Publish to members' dashboards"}</button>
            ${published ? `<button class="btn danger" id="unpublish">${ic("visibility_off")}Unpublish</button>` : ""}
          </section>
        </aside></div>`
          : ""
      }`;

  $("#recWeek").onchange = (e) => {
    recog.weekId = e.target.value;
    recog.selected = null;
    recog.photos = {};
    renderRecognition(rows);
  };
  if (!ranked.length) return;
  const canvas = $("#flyer");
  let drawTimer;
  const draw = () => {
    clearTimeout(drawTimer);
    drawTimer = setTimeout(
      () =>
        Media.flyer(canvas, {
          eyebrow: `Week ${w.week} · ${range}`,
          winners: winners(),
          message: recog.message,
          footerLeft: `${P.track} · ${P.name}`,
          footerRight: "#GDGoCBUK",
        }),
      150,
    );
  };
  draw();
  const syncCaption = () => {
    if (!recog.captionEdited) {
      recog.caption = makeCaption();
      $("#recCaption").value = recog.caption;
    }
  };
  $$("[data-pick]", el).forEach(
    (cb) =>
      (cb.onchange = () => {
        const uid = cb.dataset.pick;
        if (cb.checked && recog.selected.length >= 3) {
          cb.checked = false;
          toast("Pick up to 3 learners", "error");
          return;
        }
        recog.selected = cb.checked
          ? [...recog.selected, uid]
          : recog.selected.filter((u) => u !== uid);
        recog.captionEdited = false;
        renderRecognition(rows);
      }),
  );
  $$("[data-photo]", el).forEach(
    (inp) =>
      (inp.onchange = async () => {
        try {
          recog.photos[inp.dataset.photo] = await Media.photoFromFile(
            inp.files[0],
            320,
          );
          renderRecognition(rows);
        } catch (err) {
          toast(err.message, "error");
        }
      }),
  );
  $("#recMsg").oninput = (e) => {
    recog.message = e.target.value;
    syncCaption();
    draw();
  };
  $("#recCaption").oninput = (e) => {
    recog.caption = e.target.value;
    recog.captionEdited = true;
  };
  $("#regen").onclick = () => {
    recog.captionEdited = false;
    syncCaption();
  };
  $("#dlFlyer").onclick = () =>
    canvas.toBlob((b) => {
      if (!b) {
        toast("Couldn't create the image", "error");
        return;
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = `learners-of-the-week-w${w.week}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, "image/png");
  $("#copyCaption").onclick = async () => {
    try {
      await navigator.clipboard.writeText(recog.caption);
      toast("Write-up copied", "success");
    } catch {
      $("#recCaption").select();
      toast("Press Ctrl+C to copy");
    }
  };
  $("#publish").onclick = async () => {
    const ws = winners();
    if (!ws.length) {
      toast("Tick at least one learner", "error");
      return;
    }
    const spot = {
      id: w.id,
      week: w.week,
      title: w.title,
      from: w.from,
      to: w.to,
      winners: ws.map(
        ({ uid, name, level, department, highlight, score, photo }) => ({
          uid,
          name,
          level,
          department,
          highlight,
          score,
          photo,
        }),
      ),
      message: recog.message,
      caption: recog.caption,
      publishedAt: new Date().toISOString(),
      by: Store.user?.email || "local",
    };
    try {
      await Store.publishSpotlight(spot);
      await getSpotlights(true);
      toast("Published to members' dashboards", "success");
      renderRecognition(rows);
    } catch (err) {
      console.error(err);
      toast(
        /permission/i.test(err.message)
          ? "Permission denied: publish the updated Firestore rules (see README)"
          : err.message,
        "error",
      );
    }
  };
  const un = $("#unpublish");
  if (un)
    un.onclick = async () => {
      if (
        !confirm(
          `Remove Week ${w.week}'s Learners of the Week from members' dashboards?`,
        )
      )
        return;
      try {
        await Store.removeSpotlight(w.id);
        await getSpotlights(true);
        toast("Unpublished");
        renderRecognition(rows);
      } catch (err) {
        toast(err.message, "error");
      }
    };
}
