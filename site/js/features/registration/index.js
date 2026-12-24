function register() {
  view.innerHTML = `
      <div class="page-head"><p class="eyebrow">${esc(P.term)} · ${esc(P.cluster)}</p><h1>Register for ${esc(P.track)}</h1>
      <p class="muted">Takes about two minutes. Your answers help us plan sessions, pair you with the right teammates and tailor your career plan.</p></div>
      <div class="card pad">${profileForm({}, false)}</div>`;
  bindProfileForm(false, () => {
    toast("Welcome aboard! 🎉", "success");
    go("#/");
  });
}

export { register };
