function toCSV(rows) {
  const cols = [
    ["Full name", (r) => r.profile.fullName],
    ["Reg no", (r) => r.profile.regNo],
    ["Email", (r) => r.email || r.profile.email],
    ["Phone", (r) => r.profile.phone],
    ["Gender", (r) => r.profile.gender],
    ["Faculty", (r) => r.profile.faculty],
    ["Department", (r) => r.profile.department],
    ["Level", (r) => r.profile.level],
    ["Semester", (r) => r.profile.semester],
    ["Attended last semester", (r) => r.profile.attended],
    ["Laptop", (r) => r.profile.laptop],
    ["Linux comfort", (r) => r.profile.linux],
    ["Experience", (r) => (r.profile.experience || []).join("; ")],
    ["GitHub", (r) => r.profile.github],
    ["LinkedIn", (r) => r.profile.linkedin],
    [
      "Career goal",
      (r) =>
        D.careers.find((c) => c.id === r.profile.goal)?.name || r.profile.goal,
    ],
    ["Hours/week", (r) => r.profile.hours],
    ["Motivation", (r) => r.profile.motivation],
    ["Notes", (r) => r.profile.notes],
    ["XP", (r) => r.s.xp],
    ["Progress %", (r) => r.s.overall],
    ["Labs done", (r) => r.s.labsDone],
    ["Quizzes taken", (r) => r.s.quizzes],
    ["Submissions", (r) => r.s.subs],
    ["Hours logged", (r) => hours(r.s.minutes)],
    ["Last active", (r) => r.lastActive],
    ["Registered", (r) => r.profile.registeredAt],
  ];
  const cell = (v) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return (
    "﻿" +
    [
      cols.map((c) => c[0]).join(","),
      ...rows.map((r) => cols.map((c) => cell(c[1](r))).join(",")),
    ].join("\n")
  );
}

export { toCSV };
