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
- `npm test` runs the unit tests for repo selection, commit parsing and time formatting.
