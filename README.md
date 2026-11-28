# Gunjan Kumar · Portfolio

Personal portfolio: React 19, Vite, Tailwind CSS and Framer Motion.

All content (profile, skills, experience, projects, education) lives in
[`src/data/mockData.js`](src/data/mockData.js). Project cover images are generated
by [`scripts/make_covers.py`](scripts/make_covers.py) from the same numbers.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

Contact form: copy `.env.example` to `.env.local` and add EmailJS keys. Without them,
the form opens the visitor's email app addressed to Gunjan.

Deploys as a static site on Vercel or Netlify (SPA rewrites are included).

## Projects, straight from GitHub

The **Projects** section and the **All Projects** page are built from the public
repositories on `github.com/itzzGunjan`. **Push a new repository and it appears on its
own, newest first, with no code change and no redeploy.**

- **Every public repository becomes a card.** It gets a cover generated in the site's
  style (category, name, description, language, stars), and a detail page with the
  repository's **README, fetched live** from GitHub.
- **Hand-written case studies win.** A project described in `projects` in
  `src/data/mockData.js` is matched to its repository by URL and keeps its full write-up,
  covers and screenshots. If its repository isn't public yet, it stays hidden, so no link
  ever 404s.
- **Set things on GitHub, not in code:**
  - **Description:** the card's subtitle and the cover text (repo → About → ⚙).
  - **Website:** adds a **Live site** button.
  - **Topics:** set the category, e.g. `ai-engineering`, `machine-learning`,
    `full-stack`, `automation`, `backend` or `web`. Otherwise it's guessed from the name,
    description and language.
- **Hide a repository** by adding its name to `githubFeed.exclude` (forks, archived and
  never-pushed repos are skipped automatically). Set `githubFeed.autoProjects: false` to
  show only hand-described projects.
- The home page shows the newest six; **Show all** and the All Projects page list
  everything.

## Live GitHub feed ("Latest commits")

Below the featured projects, the site lists public repositories from
`github.com/itzzGunjan`, **most recently committed first**, each with its latest commit
message and time. Anything pushed to GitHub appears automatically, with no redeploy.

- Configure it in `githubFeed` in `src/data/mockData.js`:
  - `exclude`: repos never to show
  - `max`: how many repos to show
  - `topic`: set to e.g. `"portfolio"` to show only repos tagged with that topic on
    GitHub
- Forks, archived and empty repos, and projects already featured above, are skipped.
  Repos created in the last 30 days get a **New** badge.
- **Caching:** results are cached in the browser for an hour, because GitHub allows 60
  unauthenticated API calls per hour per visitor.
- **Fallbacks:** if the API is unavailable, the site shows the last cached copy, then
  `public/github-snapshot.json`. `npm run build` refreshes the snapshot via
  `scripts/fetch-github.mjs`; set `GITHUB_TOKEN` in CI for a higher rate limit.
- `npm test` runs the unit tests: building projects from repositories, categories, covers, README links, repo selection, commit parsing and time formatting.
