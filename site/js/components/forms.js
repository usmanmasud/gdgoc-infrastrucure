// ----- registration form (also used to edit profile) -----
const FACULTIES = [
  "Computing",
  "Engineering",
  "Physical Sciences",
  "Life Sciences",
  "Earth & Environmental Sciences",
  "Social & Management Sciences",
  "Education",
  "Arts & Islamic Studies",
  "Law",
  "Agriculture",
  "Communication",
  "Basic Medical Sciences",
  "Clinical Sciences",
  "Allied Health Sciences",
  "Pharmaceutical Sciences",
];
const EXPERIENCE = [
  ["linux", "Linux"],
  ["git", "Git & GitHub"],
  ["networking", "Networking"],
  ["docker", "Docker"],
  ["cloud", "Any cloud platform"],
  ["python", "Python"],
  ["javascript", "JavaScript"],
  ["other-lang", "Another language"],
];
const PROTECTED_PROFILE_FIELDS = new Set([
  "fullName", "regNo", "phone", "gender", "faculty", "department", "level", "semester",
]);

function profileForm(p = {}, edit = false) {
  const sel = (name, opts, val, req = true) => {
    if (edit && PROTECTED_PROFILE_FIELDS.has(name)) {
      const selected = opts.map((o) => Array.isArray(o) ? o : [o, o]).find(([v]) => String(v) === String(val))?.[1] || val;
      return `<input type="text" value="${esc(selected)}" readonly aria-label="${esc(name)} requires admin approval"><input type="hidden" name="${name}" value="${esc(val)}">`;
    }
    return `<select name="${name}" ${req ? "required" : ""}><option value="">Select…</option>${opts
      .map((o) => {
        const [v, l] = Array.isArray(o) ? o : [o, o];
        return `<option value="${esc(v)}" ${String(val) === String(v) ? "selected" : ""}>${esc(l)}</option>`;
      })
      .join("")}</select>`;
  };
  const exp = new Set(p.experience || []);
  const email = p.email || Store.user?.email || "";
  return `
      <form id="profileForm" class="form" novalidate>
        ${edit ? `<p class="notice">Personal and academic identity details are locked. Request an approved change below; you may receive one approval per calendar month.</p>` : ""}
        <fieldset><legend>${ic("badge")}Personal details</legend>
          <div class="grid2">
            <label class="field"><span>Full name *</span><input name="fullName" required autocomplete="name" value="${esc(p.fullName)}" placeholder="e.g. Aisha Musa Bello" ${edit ? "readonly" : ""}></label>
            <label class="field"><span>Registration number *</span><input name="regNo" required value="${esc(p.regNo)}" placeholder="e.g. CST/21/COM/00123" style="text-transform:uppercase" ${edit ? "readonly" : ""}></label>
            <label class="field"><span>Email *</span><input name="email" type="email" required autocomplete="email" value="${esc(email)}" ${Store.user?.email ? "readonly" : ""}></label>
            <label class="field"><span>Phone / WhatsApp *</span><input name="phone" type="tel" required autocomplete="tel" value="${esc(p.phone)}" placeholder="e.g. 0803 000 0000" ${edit ? "readonly" : ""}></label>
            <label class="field"><span>Gender</span>${sel("gender", ["Male", "Female", "Prefer not to say"], p.gender, false)}</label>
          </div>
        </fieldset>
        <fieldset><legend>${ic("school")}Academic details</legend>
          <div class="grid2">
            <label class="field"><span>Faculty *</span><input name="faculty" required list="faculties" value="${esc(p.faculty)}" placeholder="Start typing…" ${edit ? "readonly" : ""}><datalist id="faculties">${FACULTIES.map((f) => `<option value="${esc(f)}">`).join("")}</datalist></label>
            <label class="field"><span>Department *</span><input name="department" required value="${esc(p.department)}" placeholder="e.g. Software Engineering" ${edit ? "readonly" : ""}></label>
            <label class="field"><span>Level *</span>${sel(
              "level",
              ["100", "200", "300", "400", "500", "Postgraduate"].map((l) => [
                l,
                /\d/.test(l) ? `${l} Level` : l,
              ]),
              p.level,
            )}</label>
            <label class="field"><span>Semester *</span>${sel(
              "semester",
              ["First", "Second"].map((s) => [s, `${s} Semester`]),
              p.semester || "Second",
            )}</label>
          </div>
        </fieldset>
        <fieldset><legend>${ic("terminal")}Your starting point</legend>
          <div class="grid2">
            <label class="field"><span>Did you attend last semester's sessions? *</span>${sel(
              "attended",
              [
                ["all", "Yes, most of them"],
                ["some", "Some of them"],
                ["none", "No, I'm new"],
              ],
              p.attended,
            )}</label>
            <label class="field"><span>Your laptop *</span>${sel(
              "laptop",
              [
                ["windows", "Windows"],
                ["mac", "macOS"],
                ["linux", "Linux"],
                ["shared", "I share a laptop"],
                ["none", "No laptop (phone only)"],
              ],
              p.laptop,
            )}</label>
          </div>
          <div class="field"><span>How comfortable are you with the Linux terminal? *</span>
            <div class="scale">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="linux" value="${n}" ${String(p.linux) === String(n) ? "checked" : ""} required><span>${n}</span></label>`).join("")}</div>
            <small class="muted">1 = never used it · 5 = I script in Bash comfortably</small></div>
          <div class="field"><span>What have you used before?</span>
            <div class="checks">${EXPERIENCE.map(([v, l]) => `<label class="check"><input type="checkbox" name="experience" value="${v}" ${exp.has(v) ? "checked" : ""}><span>${l}</span></label>`).join("")}</div></div>
          <div class="grid2">
            <label class="field"><span>GitHub username</span><input name="github" value="${esc(p.github)}" placeholder="e.g. aishabello"></label>
            <label class="field"><span>LinkedIn profile URL</span><input name="linkedin" type="url" value="${esc(p.linkedin)}" placeholder="https://linkedin.com/in/…"></label>
          </div>
        </fieldset>
        <fieldset><legend>${ic("flag")}Goals</legend>
          <div class="grid2">
            <label class="field"><span>Career direction *</span>${sel(
              "goal",
              D.careers.map((c) => [c.id, c.name]),
              p.goal,
            )}</label>
            <label class="field"><span>Hours per week you can commit *</span>${sel(
              "hours",
              [
                ["2-4", "2–4 hours"],
                ["4-6", "4–6 hours"],
                ["6-10", "6–10 hours"],
                ["10+", "10+ hours"],
              ],
              p.hours,
            )}</label>
          </div>
          <label class="field"><span>What do you want to achieve by ${fmt(P.end, { day: "numeric", month: "long" })}? *</span><textarea name="motivation" required rows="3" placeholder="e.g. Deploy my first app on Google Cloud and pass the Cloud Digital Leader exam">${esc(p.motivation)}</textarea></label>
          <label class="field"><span>Anything we should know? (accessibility, schedule clashes, internet access…)</span><textarea name="notes" rows="2">${esc(p.notes)}</textarea></label>
        </fieldset>
        ${edit ? "" : `<label class="check consent"><input type="checkbox" name="consent" required><span>I agree that the ${esc(P.short)} ${esc(P.cluster)} leads may use these details to organise sessions, track progress and contact me about the program.</span></label>`}
        <div class="form-actions"><button class="btn primary lg" type="submit">${ic(edit ? "save" : "how_to_reg")}${edit ? "Save changes" : "Complete registration"}</button></div>
      </form>`;
}

function readProfileForm(form) {
  const fd = new FormData(form);
  const val = (k) => String(fd.get(k) || "").trim();
  let gh = val("github")
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/.*$/, "");
  return {
    fullName: val("fullName").replace(/\s+/g, " "),
    regNo: val("regNo").toUpperCase(),
    email: val("email"),
    phone: val("phone"),
    gender: val("gender"),
    faculty: val("faculty"),
    department: val("department"),
    level: val("level"),
    semester: val("semester"),
    attended: val("attended"),
    laptop: val("laptop"),
    linux: val("linux"),
    experience: fd.getAll("experience"),
    github: gh,
    linkedin: val("linkedin"),
    goal: val("goal"),
    hours: val("hours"),
    motivation: val("motivation"),
    notes: val("notes"),
  };
}

function bindProfileForm(edit, after) {
  const form = $("#profileForm");
  form.onsubmit = (e) => {
    e.preventDefault();
    $$(".invalid", form).forEach((el) => el.classList.remove("invalid"));
    const bad = $$("input,select,textarea", form).filter(
      (el) => !el.checkValidity(),
    );
    if (bad.length) {
      bad.forEach((el) =>
        (el.closest(".field, .check") || el).classList.add("invalid"),
      );
      bad[0].focus();
      toast("Please complete the highlighted fields", "error");
      return;
    }
    Store.saveProfile(readProfileForm(form));
    after();
  };
}

export { profileForm, readProfileForm, bindProfileForm };
