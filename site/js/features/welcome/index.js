export { welcome };

function welcome() {
  const needsAuth = Store.mode === "firebase" && !Store.user;
  const localProfile = Store.mode === "local" && Store.state.profile;
  const nxt = nextSession();
  view.innerHTML = `
      <section class="hero">
        <div class="hero-text">
          <p class="eyebrow">${esc(P.short)} · ${esc(P.cluster)}</p>
          <h1>${esc(P.track)}</h1>
          <p class="lead">A ${D.modules.length}-week, hands-on path for the ${esc(P.term.toLowerCase())}: from Linux to shipping a deployed, automated app on Google Cloud. Track your labs, practise in the terminal, log your learning and plan your career.</p>
          <div class="hero-meta">
            ${chip(`${fmt(D.modules[0].date)} – ${fmt(P.end, { day: "numeric", month: "short", year: "numeric" })}`, "blue")}
            ${chip(`${D.modules.length} weekly sessions`, "green")}
            ${chip("Demo Day · " + fmt(P.end), "red")}
          </div>
          <div class="hero-cta">
            ${
              needsAuth
                ? `<button class="btn primary lg" id="signin">${ic("login")}Continue with Google</button>`
                : localProfile
                  ? `<button class="btn primary lg" id="localContinue">${ic("login")}Continue as ${esc(localProfile.fullName.split(" ")[0])}</button>`
                  : `<a class="btn primary lg" href="#/register">${ic("how_to_reg")}Register for the semester</a>`
            }

            <a class="btn ghost lg" href="#roadmap-preview">See the roadmap</a>
          </div>
          ${nxt ? `<p class="muted small">Next session: <b>Week ${nxt.week} — ${esc(nxt.title)}</b>, ${fmt(nxt.date, { weekday: "long", day: "numeric", month: "long" })}</p>` : ""}
        </div>
        <div class="hero-art" aria-hidden="true">${heroArt()}</div>
      </section>
      <section class="features">
        ${[
          [
            "route",
            "blue",
            "Structured roadmap",
            "Ten weekly modules with objectives, labs, challenges and a project milestone.",
          ],
          [
            "terminal",
            "green",
            "Practice that sticks",
            "Terminal drills, quizzes, flashcards and interview questions.",
          ],
          [
            "insights",
            "yellow",
            "Track everything",
            "Progress, XP, streaks, badges and a learning journal with a heatmap.",
          ],
          [
            "work",
            "red",
            "Career-ready",
            "Choose a track: Cloud, DevOps, SRE, Security or Builder, and get a plan.",
          ],
        ]
          .map(
            ([i, c, t, d]) =>
              `<div class="card feature"><span class="feature-ic bg-${c}">${ic(i)}</span><h3>${t}</h3><p>${d}</p></div>`,
          )
          .join("")}
      </section>
      <section id="roadmap-preview" class="section">
        <h2>The semester at a glance</h2>
        <p class="muted">Every week adds a layer to one project, <b>CampusBoard</b>, so you finish with a real, deployed portfolio piece.</p>
        <ol class="preview-list">
          ${D.modules.map((m) => `<li><span class="pl-date">${fmt(m.date)}</span><span class="pl-week">W${m.week}</span><span class="pl-title">${esc(m.title)}</span>${chip(m.tag, D.tags[m.tag])}</li>`).join("")}
        </ol>
      </section>
      <footer class="foot muted small">${esc(P.chapter)} · ${esc(P.cluster)} · Led by ${esc(P.lead)}</footer>`;
  const btn = $("#signin");
  if (btn)
    btn.onclick = async () => {
      btn.disabled = true;
      try {
        await Store.signIn();
      } catch (e) {
        toast(
          e.code === "auth/popup-closed-by-user"
            ? "Sign-in cancelled"
            : "Sign-in failed. Try again.",
          "error",
        );
        btn.disabled = false;
      }
    };
  const continueButton = $("#localContinue");
  if (continueButton)
    continueButton.onclick = () => {
      Store.continueLocal();
      go("#/");
    };
}
