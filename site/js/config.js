/*
 * InfraTrack configuration.
 *
 * LOCAL MODE (default): used everywhere except LIVE_HOST, so local copies and
 * forks never touch the cluster's real database. Progress is saved in the
 * browser; registrations are NOT collected centrally.
 *
 * CLOUD MODE (recommended for a real cluster): create a free Firebase project,
 * enable Google and Email/Password sign-in + Firestore, paste the web app
 * config below, and set LIVE_HOST to the domain your site runs on.
 * See README.md → "Connect Firebase".
 */
const LIVE_HOST = "usmanmasud.github.io"; //"usmanmasud.github.io" && "localhost" {DONOT FORGET  TO CHANGE THIS TO THE HOSTNAME WHEN DEPLOYING TO THE WEB }

window.InfraConfig = {
  FIREBASE:
    location.hostname !== LIVE_HOST
      ? null
      : {
          apiKey: "AIzaSyCiLxntzxHWfn4FF3aUBCLC09jr5Xvo8Vs",
          authDomain: "gdgoc-c9e08.firebaseapp.com",
          projectId: "gdgoc-c9e08",
          storageBucket: "gdgoc-c9e08.firebasestorage.app",
          messagingSenderId: "229536394063",
          appId: "1:229536394063:web:df4270525415d4a0c8333a",
        },

  // Shown on the site. Change freely.
  PROGRAM: {
    name: "InfraTrack",
    chapter: "Google Developer Groups on Campus — Bayero University Kano",
    short: "GDGoC BUK",
    cluster: "Infrastructure Cluster",
    track: "Cloud & DevOps Fundamentals",
    term: "Second Semester",
    lead: "Usman Masud Aliyu",
    leadRole: "Infrastructure Cluster Lead",
    start: "2026-10-06",
    end: "2026-12-10",
    sessionNote:
      "Weekly session every Thursday. Time & venue are announced in the cluster channel.",
    community: "", // e.g. WhatsApp/Discord invite link

    // Printed on certificates. Add your chapter lead as a second signatory if you like.
    certificate: {
      signatories: [
        { name: "Usman Masud Aliyu", role: "Infrastructure Cluster Lead" },
      ],
      topics:
        "Linux, networking, Git & GitHub, Docker, Google Cloud, CI/CD and Infrastructure as Code",
    },
  },
};
