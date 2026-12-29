# Contributing to InfraTrack

Thanks for helping. Fixes to labs, quizzes, links and wording are as welcome as code, and first-time contributors are encouraged.

## Run it locally

There is nothing to install or build.

```bash
git clone https://github.com/<your-username>/gdgoc-infrastrucure.git
cd gdgoc-infrastrucure/site
python -m http.server 8080
```

Open http://localhost:8080. Local copies use your browser's storage and never touch the cluster's real database. To see the admin pages, run `localStorage.setItem("gdgoc-infra:local-admin", "1")` in the browser console and reload.

## Make a change

1. For anything large, open an issue first so we can agree on the approach.
2. Fork the repository and create a branch: `git checkout -b fix-week-3-quiz`.
3. Make the change and try it in the browser, in light and dark mode and at phone width.
4. Check the JavaScript: `for f in site/js/*.js; do node --check "$f"; done`
5. Open a pull request saying what changed and why. Add a screenshot for visual changes.

## Things to know

- Curriculum source content is in `site/doc/modules.js`, imported by `site/js/data.js`. Lab progress is stored by position, so add new labs at the **end** of a list and never reorder or delete them mid-semester.
- Topic guide IDs are made from the module ID and normalized topic title. Keep topic titles stable after contributions are submitted.
- Study guide proposals support headings, paragraphs, unordered and ordered lists, links, blockquotes, and fenced code blocks. Raw HTML is not supported. Approved edits are stored in Firebase and shown in place of the bundled guide.
- Contributors can see their request statuses on Profile. Public contributor listing is opt-in and shows only the chosen display name and approved edit count.
- Personal and academic identity fields are read-only after registration. Admins review requests for changes; only one request per member can be approved each UTC calendar month. Starting point and goal fields remain editable.
- Keep it plain HTML, CSS and JavaScript, with no build step.
- Wrap any text that comes from users in `esc()` before putting it in HTML, and convert user-supplied numbers with `Number()`.
- Never commit real member data, exports, screenshots showing personal details, or private keys.
- Point out any change to `firestore.rules` in your pull request. A maintainer must publish it by hand in the Firebase Console.

By contributing, you agree that your work is released under the [MIT License](LICENSE).
