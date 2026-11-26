// Build-time snapshot of the GitHub feed (public/github-snapshot.json). The site
// fetches live data in the browser; this snapshot is the fallback when the GitHub API
// is unreachable or rate-limited. Runs before every build; failures never break it.
//
// Set GITHUB_TOKEN in CI for a higher rate limit (optional).
import { writeFileSync } from 'node:fs';

import { githubFeed, projects } from '../src/data/mockData.js';
import { fetchActivity, fetchPublishedRepos } from '../src/lib/github.js';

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

  // Which repositories exist, so featured projects not yet pushed stay hidden even
  // before the browser's live check finishes.
  const repos = await fetchPublishedRepos(githubFeed.username, authedFetch);
  const published = new URL('../src/data/github-published.json', import.meta.url);
  writeFileSync(published, JSON.stringify({ generatedAt: new Date().toISOString(), repos }, null, 2));
  console.log(`published repos: ${repos.length}`);
} catch (err) {
  console.warn(`github snapshot skipped (${err.message}); keeping the previous one`);
}
