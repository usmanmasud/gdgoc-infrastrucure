// ---------- router ----------
let lastHash = null;
function notFound() {
  view.innerHTML = `
    <section class="card pad">
      <div class="page-head">
        <p class="eyebrow">404 · Page not found</p>
        <h1>We couldn’t find that page</h1>
        <p class="muted">The link may be outdated, or the address may be incorrect.</p>
        <div class="hero-cta">
          <a class="btn primary" href="#/">Back to home</a>
          <a class="btn" href="#/roadmap">View modules</a>
        </div>
      </div>
    </section>`;
}

function route() {
  if (!Store.ready) {
    view.innerHTML = `<div class="loading">${ic("progress_activity", "spin")} Loading…</div>`;
    return;
  }
  const [name = "", arg] = location.hash.replace(/^#\/?/, "").split("/");
  const unknownRoute = !Object.hasOwn(ROUTES, name);
  const needsAuth = Store.mode === "firebase" && !Store.user;
  const registered = !!Store.state.profile;
  let target = name;
  let targetArg = arg;
  let routeNotice = "";
  if (unknownRoute) target = "not-found";
  else if (
    Store.mode === "local" &&
    Store.localSignedOut &&
    name !== "welcome"
  )
    target = "welcome";
  else if (name === "admin") target = "admin";
  else if (PUBLIC_ROUTES.includes(name)) target = name;
  else if (needsAuth) target = "welcome";
  else if (!registered && !["welcome", "register"].includes(name))
    target = "welcome";
  else if (
    registered &&
    ["welcome", "register"].includes(name) &&
    !(Store.mode === "local" && Store.localSignedOut && name === "welcome")
  )
    target = "";
  if (target === "module" && targetArg) {
    const requested = modById(targetArg);
    if (requested) {
      const progression = stats().progression;
      if (progression.stateFor(requested) === "locked") {
        const current = progression.current;
        target = current ? "module" : "roadmap";
        targetArg = current?.id;
        routeNotice = current
          ? `Module ${requested.week} is locked. Complete Module ${current.week} first; taking you there.`
          : `Module ${requested.week} is locked. Your track is complete; opening the roadmap.`;
      }
    }
  }
  if (!unknownRoute && (target !== name || targetArg !== arg)) {
    const hash =
      target === "module" && targetArg
        ? `#/module/${targetArg}`
        : `#/${target}`;
    history.replaceState(null, "", hash);
  }
  const fn = ROUTES[target];
  fn(target === name ? targetArg : undefined);
  renderChrome();
  if (routeNotice) toast(routeNotice, "error");
  if (location.hash !== lastHash) {
    window.scrollTo(0, 0);
    lastHash = location.hash;
    view.focus({ preventScroll: true });
  }
  document.title = `${P.name} · ${P.short}`;
}
function rerender() {
  const y = window.scrollY;
  route();
  window.scrollTo(0, y);
}
const go = (h) => {
  location.hash = h;
};

const ROUTES = {
  "": dashboard,
  welcome,
  register,
  roadmap,
  module: moduleView,
  practice,
  journal,
  career,
  leaderboard,
  resources,
  contributors,
  profile,
  admin,
  certificate: certificateView,
  "lead-award": leadAwardView,
  "not-found": notFound,
};

export { route, rerender, go };
