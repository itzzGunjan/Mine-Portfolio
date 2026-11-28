// Build-time snapshot of the GitHub feed (public/github-snapshot.json). The site
// fetches live data in the browser; this snapshot is the fallback when the GitHub API
// is unreachable or rate-limited. Runs before every build; failures never break it.
//
// Set GITHUB_TOKEN in CI for a higher rate limit (optional).
import { writeFileSync } from 'node:fs';

import { githubFeed, projects } from '../src/data/mockData.js';
import { fetchActivity, fetchRepos } from '../src/lib/github.js';

const headers = { Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const authedFetch = (url, init = {}) => fetch(url, { ...init, headers: { ...headers, ...init.headers } });

try {
  const cards = await fetchActivity(
    { ...githubFeed, skipUrls: projects.map((p) => p.github).filter(Boolean) },
    authedFetch,
  );
  const out = new URL('../public/github-snapshot.json', import.meta.url);
  writeFileSync(out, JSON.stringify({ generatedAt: new Date().toISOString(), cards }, null, 2));
  console.log(`github snapshot: ${cards.length} repos`);

  // Every public repository: the Projects section is built from these. The browser
  // refreshes them live; this snapshot makes the first paint complete and is the
  // fallback when the GitHub API is unreachable.
  const repos = await fetchRepos(githubFeed.username, authedFetch);
  const out2 = new URL('../src/data/github-repos.json', import.meta.url);
  writeFileSync(out2, JSON.stringify({ generatedAt: new Date().toISOString(), repos }, null, 2));
  console.log(`public repos: ${repos.length}`);
} catch (err) {
  console.warn(`github snapshot skipped (${err.message}); keeping the previous one`);
}
