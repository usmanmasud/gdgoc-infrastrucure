// ---------- router ----------
let lastHash = null;
function route() {
  if (!Store.ready) {
    view.innerHTML = `<div class="loading">${ic("progress_activity", "spin")} Loading…</div>`;
    return;
  }
  const [name = "", arg] = location.hash.replace(/^#\/?/, "").split("/");
  const needsAuth = Store.mode === "firebase" && !Store.user;
  const registered = !!Store.state.profile;
  let target = name;
  if (PUBLIC_ROUTES.includes(name)) target = name;
  else if (needsAuth) target = "welcome";
  else if (!registered && !["welcome", "register"].includes(name))
    target = "welcome";
  else if (registered && ["welcome", "register"].includes(name)) target = "";
  if (target !== name) history.replaceState(null, "", `#/${target}`);
  const fn = ROUTES[target] || ROUTES[""];
  fn(target === name ? arg : undefined);
  renderChrome();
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
  profile,
  admin,
  certificate: certificateView,
};

export { route, rerender, go };
