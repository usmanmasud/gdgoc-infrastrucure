# InfraTrack — GDGoC BUK Infrastructure Cluster

**Cloud & DevOps Fundamentals · Second Semester · 8 October – 10 December 2026**
Google Developer Groups on Campus, Bayero University Kano · Led by Usman Masud Aliyu, Infrastructure Cluster Lead

InfraTrack is the cluster's learning system for this semester. Members register, follow 10 learning modules delivered over 10 weeks, tick off hands-on labs, practise in a simulated terminal, keep a learning journal, submit project milestones and plan their career track. Leads get a dashboard of every registration with progress, submissions to review and a CSV export.

---

## The semester plan

Last semester covered orientation, the intro to Cloud & DevOps, and Linux fundamentals. This semester builds on that and ends on **Demo Day, Thursday 10 December**. Sessions run every **Thursday**, and each one adds a layer to one continuous project, **CampusBoard** (a small campus events app).

| Module | Date       | Topic                                           | CampusBoard milestone                     |
| ------ | ---------- | ----------------------------------------------- | ----------------------------------------- |
| 1      | Thu 8 Oct  | Reboot: Linux Refresher & Bash Scripting        | Repo with `backup.sh` + `sysreport.sh`    |
| 2      | Thu 15 Oct | Networking for Cloud Engineers                  | Static site served by NGINX               |
| 3      | Thu 22 Oct | Git & GitHub Collaboration                      | Clean history, README, merged PRs         |
| 4      | Thu 29 Oct | Containers with Docker                          | Runs anywhere with `docker run`           |
| 5      | Thu 5 Nov  | Multi-Service Apps with Docker Compose          | Frontend + API + Postgres via Compose     |
| 6      | Thu 12 Nov | Google Cloud I: Core Infrastructure             | Live on Google Cloud (VM / Cloud Storage) |
| 7      | Thu 19 Nov | Google Cloud II: Serverless, Data & the AWS Map | Cloud Run + Cloud SQL, AWS mapping        |
| 8      | Thu 26 Nov | Automation: CI/CD & Infrastructure as Code      | Auto-deploy on every push; Terraform      |
| 9      | Thu 3 Dec  | Capstone Sprint & Career Launch                 | Team capstone deployed publicly           |
| 10     | Thu 10 Dec | **Demo Day & Graduation**                       | Final submission + reflection             |

**Principles** (carried over from the original outline):

- Google Cloud first (~70%), AWS mapped for industry exposure (~25%), Azure awareness (~5%).
- 20–30% theory, 70–80% hands-on in every session.
- One continuous project instead of scattered exercises.
- Fundamentals first. Kubernetes, advanced Terraform and observability come next semester and through each member's career track.

Every module in the app has objectives, topics with a study guide, an article and a video, 6–7 labs, a challenge, a project milestone with a submission form, a 5-question quiz and curated resources. The hardcoded content is split into segment files in [`site/doc/`](site/doc/), then assembled by [`site/js/data.js`](site/js/data.js).

### What members get

| Feature                  | What it does                                                                                                                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Registration**         | Name, reg no, email, phone, faculty, department, level, semester, gender, last-semester attendance, laptop/OS, Linux comfort (1–5), prior experience, GitHub, LinkedIn, career goal, weekly hours, goals, notes, consent |
| **Dashboard**            | Overall progress, XP, streak, hours this week vs their goal, this week's labs, next session countdown, badges                                                                                                            |
| **Modules**              | Topic accordions with study guides, article/video links and completion tracking; tickable labs, challenge, milestone submission, quiz with explanations, resources                                                      |
| **Practice**             | 55 terminal drills (Linux, networking, Git, Docker, gcloud, Terraform), mixed quizzes, flashcards (incl. GCP↔AWS↔Azure map), 20 interview questions with model answers                                                   |
| **Journal**              | Daily entries (minutes, module, what I learned, blockers) and a semester activity heatmap                                                                                                                                |
| **Career**               | 6 tracks (Cloud Engineer, DevOps, SRE, Cloud Security, Builder, Exploring) with roles, skills, a 5-step plan for after 10 Dec and certifications                                                                         |
| **Leaderboard**          | Ranked by XP (labs, quizzes, milestones, drills, journaling)                                                                                                                                                             |
| **Resources**            | Setup checklist, cloud concept map, community activities, curated links                                                                                                                                                  |
| **Study guide contributions** | Members can submit Markdown guide updates for admin review; approved guides are shared across the app                                                                                                                |
| **Contributors**          | Learners who opt in appear with a chosen display name and their approved guide-edit count                                                                                                                               |
| **Learners of the Week** | The latest published winners appear on the dashboard and leaderboard                                                                                                                                                     |
| **Certificates**         | Members see which certificate they're on track for, then view, download (PNG/PDF), share and add it to LinkedIn once issued                                                                                              |
| **Profile photo**        | Optional; used on their profile and on Learners of the Week flyers                                                                                                                                                       |
| **Profile & account**    | Top-right menu links to settings and logout. Members can delete their InfraTrack profile, progress and leaderboard entry; their sign-in account and certificates remain                                                    |

**XP:** lab 10 · quiz 10 per correct answer (best score) · milestone 30 · drill 5 (2 if the answer was revealed) · journal day 5 · setup item 5 · flashcard 2 · interview answer 3. There are 15 badges.

Each topic's study guide, article and video is worth one learning point. Topic-guide completion contributes 20% of weekly progress; the remaining 80% retains the existing lab, quiz and milestone weighting. Learning points contribute to progress, not XP.

### Study guide contributions

Open a topic's study guide and choose **Edit this page** to draft a Markdown update. Signed-in Firebase members can submit it for admin review. Approved Markdown is stored in `guideOverrides/{topicId}` and replaces the bundled guide; requests and review status are stored in `guideRequests/{requestId}`. On the Profile page, contributors can see their request statuses and opt in to the Contributors page. Only their chosen display name and approved edit count are public.

Personal and academic identity fields (name, registration number, phone, gender, faculty, department, level and semester) are read-only in Edit registration. Members can request changes from their Profile; admins approve or reject them in **Admin → Profile edits**. A member can have at most one request approved per UTC calendar month. Starting point and goals remain directly editable. The sign-in email is managed by Firebase Authentication. Publish the latest [`firestore.rules`](firestore.rules) to Firebase before enabling these workflows.

### Sequential module progression

Learners can open the earliest module that has not reached 100% progress. Completing it unlocks the next module; the final module marks the track complete. Progress saved in later modules is preserved but remains locked until earlier modules are complete. Since completion is calculated from current progress, undoing an activity can relock a module and later modules. Session dates remain schedule information and do not determine access.

Run the focused progression and leaderboard-sync checks with `node --test tests/*.test.mjs`.

### What leads get (Admin page)

- Registered count, members active in the last 7 days, average progress, submissions awaiting review
- Breakdowns by level, career goal, laptop and last-semester attendance (useful for planning labs and pairing)
- A searchable member table with full registration details
- Mentor reviews on each milestone (Approved / Excellent / Needs work + feedback), which the member sees on the module page
- CSV export (opens in Excel or Google Sheets)
- **Learners of the Week**: pick a session week (Thursday to Wednesday) and members are ranked by what they did that week. Tick up to 3, swap in photos if needed, then **download a branded flyer (PNG)**, **copy a ready-made write-up** for WhatsApp/LinkedIn, and **publish** it to members' dashboards.
  Score = lab ×10 · milestone ×30 · drill ×5 · quiz ×10 · active day ×5 · 1 point per 10 minutes logged in the journal.
- **Certificates**: see who is eligible, then issue one at a time or all at once. Each certificate has an ID and a public verification link (`…/#/certificate/<ID>`) that anyone, e.g. an employer, can open without signing in. You can revoke it.

  | Certificate                 | Rule (suggested; you can override)     |
  | --------------------------- | -------------------------------------- |
  | Completion with Distinction | 85%+ overall and at least 9 milestones |
  | Completion                  | 60%+ overall and at least 5 milestones |
  | Participation               | 25%+ overall                           |

  Signatories and the topics line are set in `PROGRAM.certificate` in `site/js/config.js`. Add your chapter lead as a second signatory there if you like.
- **2026 Lead Awards**: use **Admin → 2026 Lead Awards** to enter a recipient name, role, and editable award type, preview and issue their award, view active awards, or revoke one. Awards use a separate `leadAwards` collection and do not use member certificate eligibility. Each active award has a public verification and download link (`…/#/lead-award/<ID>`); revoked awards show as invalid.

---

## Run it locally

No build step and no dependencies. Open `site/index.html` in a browser, or serve the folder:

```bash
cd site
python -m http.server 8080   # then open http://localhost:8080
```

To preview the admin pages in local mode, run `localStorage.setItem("gdgoc-infra:local-admin", "1")` in the browser console and reload.

On any address other than `LIVE_HOST` in `site/js/config.js`, it runs in **local mode**: each member's data stays in their own browser, and they can export/import a backup from the Profile page. That's fine for trying it out, but **for the cluster, use Firebase mode** so registrations are collected centrally.

## Deploy on GitHub Pages

1. Push this repo to GitHub.
2. Open **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main`. The workflow in [`.github/workflows/pages.yml`](.github/workflows/pages.yml) checks the JavaScript and publishes `site/`. The URL appears in the Actions run, e.g. `https://<user>.github.io/gdgoc-infrastrucure/`.

## Connect Firebase (central registrations, leaderboard, admin)

Firebase's free Spark plan is enough.

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Add project**.
2. **Build → Authentication → Get started → Sign-in method** → enable **Google** and **Email/Password**.
   Under **Settings → Authorized domains**, add your Pages domain (e.g. `<user>.github.io`).
3. **Build → Firestore Database → Create database** (production mode, a nearby region).
   Open the **Rules** tab, paste [`firestore.rules`](firestore.rules) and click **Publish**.
4. **Project settings → Your apps → Web (`</>`)** → register an app, copy the `firebaseConfig` object, and paste it as `FIREBASE` in [`site/js/config.js`](site/js/config.js). In the same file, set `LIVE_HOST` to your site's domain (e.g. `<user>.github.io`). Forks must replace both values.
5. Deploy. Members now click **Continue with Google**, register once, and their progress syncs across devices.
6. **Provision admin accounts:** create approved users in **Authentication → Users**, then create a Firestore document in `admins` whose ID is that user's UID (any field, e.g. `name: "Usman"`). Existing members can copy their UID from **Profile → Member ID**. Admins sign in at **Admin login** using Google or email/password; the login page does not allow account creation.

### Chat-only user discovery

The discussion feature uses a separate `chatUsers/{uid}` record containing only a first name, last initial, and update timestamp. The chat name always follows the learner's profile name; there is no separate chat-name editor. Updating a profile or signing in syncs that learner's record. Full profile names and contact details remain in the private `members` collection.

Before enabling chat features, publish the latest [`firestore.rules`](firestore.rules) to both the test and main Firebase projects. Then sign in to each project as an admin, open the Admin dashboard, and choose **Backfill chat names** to create or repair records for existing members. New and returning members are synced automatically after that.

Leaderboard discussions are Firebase-only. Threads live in `leaderboardDiscussions/{id}` and replies in its `replies` subcollection. A post stores its author's UID and chat-name snapshot, plain text, creation timestamp, and selected mentions as `{uid, label}` entries. Posts are limited to 1,000 characters and 8 mentions. Members can create posts but cannot edit or delete them; admins can remove posts or replies. When removing a thread in Firestore, remove its replies first because deleting a parent document does not cascade.

Mention notifications persist in `notifications/{uid}/items/{notificationId}`. A post and its notifications are written atomically; Firestore rules permit only that post's author to create the deterministic notification for a UID actually mentioned in the post. Recipients alone can read notifications and mark them read. The bell shows the 50 most recent notifications and counts all unread ones; opening one marks it read and links to its discussion or reply. Notifications do not expire automatically, and remain if their discussion is removed; opening a stale link reports that the discussion or reply is unavailable. Publish the latest `firestore.rules` to both the test and main Firebase projects before expecting mention notifications to work. This setup uses Firestore rules and client batches only; it adds no Cloud Function, Firebase config, emulator, or deployment.

> **Updating from an earlier version?** Learners of the Week, certificates, and 2026 Lead Awards need rules for `spotlights`, `certificates`, and `leadAwards`. Paste the latest [`firestore.rules`](firestore.rules) into **Firestore Database → Rules** and click **Publish**, or issuing and verification may fail with "permission denied".

> **Security update (December 2026):** the leaderboard and certificate rules are stricter. Publish the latest [`firestore.rules`](firestore.rules) in the Firebase Console; pushing to GitHub does not update them.

> **Testing rules changes:** publish and verify rules in the separate Firebase test project first, never production. A leaderboard summary may omit `currentModule` for older documents; if present, it must be a string containing `w1`–`w10` or `complete`. Verify valid self-writes, invalid values and types, cross-member writes, signed-out reads, and the signed-in leaderboard query before considering a rules change complete.

> **Leaderboard XP looks wrong?** Publish the latest [`firestore.rules`](firestore.rules), then open the admin dashboard (or click **Refresh data**). It recalculates every member's leaderboard entry from their saved progress.

> The Firebase web config is not a secret. Access is controlled by `firestore.rules`: members can read and write their own private member records, signed-in members can read leaderboard summaries and write only their own, and admins can read registrations and correct summaries. The leaderboard contains no contact details.

## Customise

| What                                           | Where                                                 |
| ---------------------------------------------- | ----------------------------------------------------- |
| Dates, lead name, session note, community link | `PROGRAM` in `site/js/config.js`                      |
| Modules, labs, quizzes, resources              | `site/doc/modules.js`                                 |
| Setup checklist                                | `site/doc/setup.js`                                   |
| Drills and drill categories                    | `site/doc/drills.js`                                  |
| Flashcards, interview questions                | `site/doc/cards.js`, `site/doc/interview.js`          |
| Career tracks                                  | `site/doc/careers.js`                                 |
| Tags, resources, community, session format     | Other segment files in `site/doc/`                    |
| Colours & layout                               | `site/css/styles.css` (GDG palette tokens at the top) |

> Lab progress is stored by position. Mid-semester, **add** labs at the end of a module's list rather than reordering or deleting them.

## Project structure

```
site/
  index.html        app shell
  css/styles.css    GDG theme, light & dark
  js/main.js        feature-module entry point
  js/config.js      program settings + Firebase config
  doc/              hardcoded content split by segment
  js/data.js        imports and assembles content for the app
  js/store.js       storage (localStorage or Firebase)
  js/media.js       flyer and certificate drawing (canvas)
  js/core/           routing, shared helpers, notifications and stats
  js/components/     reusable UI components
  js/features/       feature-based views and interactions
  assets/           favicon
firestore.rules     Firestore access rules for member and chat data
.github/workflows/  GitHub Pages deployment
```

## Contributing

Contributions are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) and follow the [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems privately, as described in [SECURITY.md](SECURITY.md).

## License

Released under the [MIT License](LICENSE). Google, Google Developer Groups and related names and logos belong to Google and are not covered by this license.
