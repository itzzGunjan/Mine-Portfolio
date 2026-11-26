import { describe, expect, it } from 'vitest';

import { fetchActivity, selectRepos, timeAgo, toCard } from './github';

const NOW = Date.parse('2026-11-26T12:00:00Z');

function repo(name, overrides = {}) {
  return {
    name,
    full_name: `itzzGunjan/${name}`,
    html_url: `https://github.com/itzzGunjan/${name}`,
    description: `${name} description`,
    fork: false,
    archived: false,
    disabled: false,
    private: false,
    language: 'Python',
    stargazers_count: 0,
    topics: [],
    homepage: null,
    size: 120,
    created_at: '2026-01-01T00:00:00Z',
    pushed_at: '2026-06-01T00:00:00Z',
    ...overrides,
  };
}

const config = { username: 'itzzGunjan', exclude: ['Ethara-ti'], max: 3 };

describe('selectRepos', () => {
  it('orders by latest push and drops forks, archives, profile and excluded repos', () => {
    const repos = [
      repo('old', { pushed_at: '2025-01-01T00:00:00Z' }),
      repo('newest', { pushed_at: '2026-11-25T00:00:00Z' }),
      repo('middle', { pushed_at: '2026-10-01T00:00:00Z' }),
      repo('forked', { fork: true, pushed_at: '2026-11-26T00:00:00Z' }),
      repo('gone', { archived: true }),
      repo('itzzGunjan'),
      repo('ETHARA-TI'),
    ];
    expect(selectRepos(repos, config).map((r) => r.name)).toEqual(['newest', 'middle', 'old']);
  });

  it('skips featured projects and can require a topic', () => {
    const repos = [repo('docchat'), repo('tagged', { topics: ['portfolio'] }), repo('plain')];
    const skipUrls = ['https://github.com/itzzGunjan/docchat/'];
    expect(selectRepos(repos, { ...config, skipUrls }).map((r) => r.name)).toEqual(['tagged', 'plain']);
    expect(selectRepos(repos, { ...config, topic: 'portfolio' }).map((r) => r.name)).toEqual(['tagged']);
  });
});

describe('toCard', () => {
  it('flags new repos and keeps only the commit headline', () => {
    const commit = {
      sha: 'abcdef1234567',
      html_url: 'https://github.com/itzzGunjan/x/commit/abcdef1',
      commit: { message: 'Add search\n\nLong body', committer: { date: '2026-11-24T12:00:00Z' } },
    };
    const card = toCard(repo('x', { created_at: '2026-11-20T00:00:00Z' }), commit, NOW);
    expect(card.isNew).toBe(true);
    expect(card.latestCommit).toEqual({
      message: 'Add search',
      date: '2026-11-24T12:00:00Z',
      url: 'https://github.com/itzzGunjan/x/commit/abcdef1',
      sha: 'abcdef1',
    });
    expect(card.image).toBe('https://opengraph.githubassets.com/1/itzzGunjan/x');
    expect(toCard(repo('y'), null, NOW).isNew).toBe(false);
  });
});

describe('timeAgo', () => {
  it('formats relative times', () => {
    expect(timeAgo('2026-11-24T12:00:00Z', NOW)).toBe('2 days ago');
    expect(timeAgo('2026-11-26T11:00:00Z', NOW)).toBe('1 hour ago');
    expect(timeAgo('2026-11-26T11:59:30Z', NOW)).toBe('just now');
  });
});

describe('fetchActivity', () => {
  it('shows a just-pushed repo (size 0) and drops repos with no commits', async () => {
    const calls = [];
    const fakeFetch = async (url) => {
      calls.push(url);
      if (url.includes('/users/')) {
        return Response.json([
          // GitHub reports size 0 right after the first push.
          repo('just-pushed', { size: 0, pushed_at: '2026-11-26T10:00:00Z' }),
          repo('empty', { size: 0, pushed_at: '2026-11-25T00:00:00Z' }),
          repo('flaky', { pushed_at: '2026-11-24T00:00:00Z' }),
        ]);
      }
      if (url.includes('/repos/itzzGunjan/just-pushed/commits')) {
        return Response.json([{ sha: '123456789', html_url: 'u', commit: { message: 'first commit', committer: { date: '2026-11-26T10:00:00Z' } } }]);
      }
      if (url.includes('/repos/itzzGunjan/flaky/commits')) return new Response('{}', { status: 500 });
      return new Response('{"message":"Git Repository is empty."}', { status: 409 });
    };
    const cards = await fetchActivity(config, fakeFetch);
    expect(cards.map((c) => c.name)).toEqual(['just-pushed', 'flaky']);
    expect(cards[0].latestCommit.message).toBe('first commit');
    expect(cards[1].latestCommit).toBeNull(); // commit lookup failed: falls back to pushed_at
    expect(calls[0]).toContain('sort=pushed');
  });

  it('never shows more than max cards', async () => {
    const many = Array.from({ length: 10 }, (_, i) => repo(`r${i}`, { pushed_at: `2026-11-${10 + i}T00:00:00Z` }));
    const fakeFetch = async (url) =>
      url.includes('/users/') ? Response.json(many) : Response.json([{ sha: 'x', commit: { message: 'm' } }]);
    expect(await fetchActivity({ ...config, max: 3 }, fakeFetch)).toHaveLength(3);
  });

  it('reports rate limiting clearly', async () => {
    const limited = async () =>
      new Response('{}', { status: 403, headers: { 'x-ratelimit-remaining': '0' } });
    await expect(fetchActivity(config, limited)).rejects.toThrow('rate limit');
  });
});
