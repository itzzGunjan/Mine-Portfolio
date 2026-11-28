/**
 * Live GitHub activity for the portfolio.
 *
 * Lists the user's public repositories, newest commit first, and fetches each one's
 * latest commit. New repositories appear automatically after they are pushed; no
 * redeploy needed.
 *
 * Unauthenticated GitHub API calls are limited to 60 per hour per visitor, so results
 * are cached in localStorage for an hour. If the API fails (rate limit, offline), the
 * last cached copy is used, then the snapshot written at build time
 * (public/github-snapshot.json).
 */

const API = 'https://api.github.com';
const CACHE_TTL_MS = 60 * 60 * 1000;
const NEW_FOR_DAYS = 30;

const cacheKey = (username) => `gh-activity:v2:${username.toLowerCase()}`;

/** Comparable form of a repository URL: lowercase, no trailing slash or .git. */
export function normalizeUrl(url) {
  return (url || '').trim().toLowerCase().replace(/\/+$/, '').replace(/\.git$/, '');
}

/** Which repositories are worth showing. Pure, so it is unit-tested. */
export function selectRepos(repos, { username, exclude = [], skipUrls = [], topic = null, max = 6 }) {
  const excluded = new Set(exclude.map((n) => n.toLowerCase()));
  const skip = new Set(skipUrls.map((u) => u.toLowerCase().replace(/\/+$/, '')));
  return repos
    .filter((r) => !r.fork && !r.archived && !r.disabled && !r.private)
    .filter((r) => r.name.toLowerCase() !== username.toLowerCase()) // profile README repo
    .filter((r) => !excluded.has(r.name.toLowerCase()))
    .filter((r) => !skip.has(r.html_url.toLowerCase()))
    .filter((r) => !topic || (r.topics || []).includes(topic))
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
    .slice(0, max);
}

/** Shapes a GitHub repository (plus its latest commit) for the UI. */
export function toCard(repo, commit, now = Date.now()) {
  const created = new Date(repo.created_at).getTime();
  return {
    name: repo.name,
    fullName: repo.full_name,
    description: repo.description || '',
    url: repo.html_url,
    homepage: repo.homepage || null,
    language: repo.language,
    stars: repo.stargazers_count || 0,
    topics: repo.topics || [],
    createdAt: repo.created_at,
    pushedAt: repo.pushed_at,
    isNew: now - created < NEW_FOR_DAYS * 24 * 3600 * 1000,
    // GitHub renders a social card for every public repository.
    image: `https://opengraph.githubassets.com/1/${repo.full_name}`,
    latestCommit: commit
      ? {
          message: (commit.commit?.message || '').split('\n')[0],
          date: commit.commit?.committer?.date || commit.commit?.author?.date || repo.pushed_at,
          url: commit.html_url,
          sha: (commit.sha || '').slice(0, 7),
        }
      : null,
  };
}

const RELATIVE = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
const UNITS = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

export function timeAgo(iso, now = Date.now()) {
  const seconds = (new Date(iso).getTime() - now) / 1000;
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return RELATIVE.format(Math.round(seconds / size), unit);
  }
  return 'just now';
}

async function getJSON(url, fetchImpl) {
  const res = await fetchImpl(url, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) {
    const limited = res.status === 403 && res.headers.get('x-ratelimit-remaining') === '0';
    const err = new Error(limited ? 'GitHub rate limit reached' : `GitHub API ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

// One /users/:name/repos request per page load, shared by the feed and the
// published-projects check, to stay well inside the 60 requests/hour limit.
const repoRequests = new Map();

function getUserRepos(username, fetchImpl) {
  const key = username.toLowerCase();
  const hit = repoRequests.get(key);
  if (hit && hit.fetchImpl === fetchImpl) return hit.promise;
  const promise = getJSON(
    `${API}/users/${username}/repos?type=owner&sort=pushed&direction=desc&per_page=100`,
    fetchImpl,
  );
  promise.catch(() => repoRequests.delete(key)); // let a later call retry
  repoRequests.set(key, { fetchImpl, promise });
  return promise;
}

const EMPTY = Symbol('empty repository');

/**
 * Fetches the selected repositories with their latest commits. A few extra candidates
 * are checked so that empty repositories can be dropped without showing fewer cards.
 *
 * Emptiness is decided by the commits endpoint (409 = no commits), not by the repo's
 * `size`: GitHub reports size 0 for a while after the first push, which would hide
 * brand-new repositories.
 */
export async function fetchActivity(config, fetchImpl = fetch) {
  const max = config.max ?? 6;
  const repos = await getUserRepos(config.username, fetchImpl);
  const candidates = selectRepos(repos, { ...config, max: max + 3 });
  const commits = await Promise.all(
    candidates.map((r) =>
      getJSON(`${API}/repos/${r.full_name}/commits?per_page=1`, fetchImpl)
        .then((list) => list[0] || EMPTY)
        .catch((err) => (err.status === 409 ? EMPTY : null)), // other errors: use pushed_at
    ),
  );
  return candidates
    .map((r, i) => (commits[i] === EMPTY ? null : toCard(r, commits[i])))
    .filter(Boolean)
    .slice(0, max);
}

function readCache(username) {
  try {
    const raw = localStorage.getItem(cacheKey(username));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCache(username, cards) {
  try {
    localStorage.setItem(cacheKey(username), JSON.stringify({ at: Date.now(), cards }));
  } catch {
    /* storage full or blocked: caching is only an optimisation */
  }
}

/**
 * Cached activity: fresh cache -> live API -> stale cache -> build-time snapshot.
 * Returns { cards, source } where source is 'cache' | 'live' | 'stale' | 'snapshot'.
 */
export async function loadActivity(config, fetchImpl = fetch) {
  const cached = readCache(config.username);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return { cards: cached.cards, source: 'cache' };
  try {
    const cards = await fetchActivity(config, fetchImpl);
    writeCache(config.username, cards);
    return { cards, source: 'live' };
  } catch (err) {
    if (cached) return { cards: cached.cards, source: 'stale' };
    const snapshot = await fetchImpl('/github-snapshot.json').then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (snapshot?.cards?.length) return { cards: snapshot.cards, source: 'snapshot' };
    throw err;
  }
}

// -- All public repositories (the Projects section is built from these) -------------

const reposKey = (username) => `gh-repos:v1:${username.toLowerCase()}`;
const REPO_FIELDS = [
  'name', 'full_name', 'html_url', 'description', 'homepage', 'language', 'topics',
  'stargazers_count', 'created_at', 'pushed_at', 'size', 'fork', 'archived', 'disabled', 'private',
];

/** Only the fields the site uses, to keep the cache and the build snapshot small. */
export function slimRepo(repo) {
  const out = Object.fromEntries(REPO_FIELDS.map((k) => [k, repo[k] ?? null]));
  out.topics = repo.topics || [];
  return out;
}

/** Every public repository the user owns (one request, shared with the activity feed). */
export async function fetchRepos(username, fetchImpl = fetch) {
  const repos = await getUserRepos(username, fetchImpl);
  return repos.filter((r) => !r.private).map(slimRepo);
}

export function readReposCache(username) {
  try {
    const raw = localStorage.getItem(reposKey(username));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Public repositories: fresh cache, then the live API, then a stale cache.
 * Returns null when nothing is known, so callers keep the build-time snapshot.
 */
export async function loadRepos(username, fetchImpl = fetch) {
  const cached = readReposCache(username);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.repos;
  try {
    const repos = await fetchRepos(username, fetchImpl);
    try {
      localStorage.setItem(reposKey(username), JSON.stringify({ at: Date.now(), repos }));
    } catch {
      /* caching is only an optimisation */
    }
    return repos;
  } catch {
    return cached ? cached.repos : null;
  }
}

/**
 * A repository's README as HTML rendered (and sanitised) by GitHub.
 * Returns { status: 'ok', html } | { status: 'missing' } (no README) |
 * { status: 'error' } (offline or rate-limited: the README may well exist).
 */
export async function fetchReadmeHtml(fullName, fetchImpl = fetch) {
  try {
    const res = await fetchImpl(`${API}/repos/${fullName}/readme`, {
      headers: { Accept: 'application/vnd.github.html+json' },
    });
    if (res.ok) return { status: 'ok', html: await res.text() };
    return { status: res.status === 404 ? 'missing' : 'error' };
  } catch {
    return { status: 'error' };
  }
}
