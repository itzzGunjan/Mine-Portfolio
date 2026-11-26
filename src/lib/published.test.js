import { describe, expect, it } from 'vitest';

import { fetchActivity, fetchPublishedRepos, normalizeUrl } from './github';
import { isPublished } from './usePublishedProjects';

describe('normalizeUrl', () => {
  it('ignores case, trailing slashes and .git', () => {
    expect(normalizeUrl('https://github.com/itzzGunjan/DocChat.git/')).toBe(
      'https://github.com/itzzgunjan/docchat',
    );
  });
});

describe('isPublished', () => {
  const published = new Set(['https://github.com/itzzgunjan/docchat']);

  it('shows projects whose repository exists, whatever the URL casing', () => {
    expect(isPublished({ github: 'https://github.com/itzzGunjan/DocChat' }, published)).toBe(true);
  });

  it('hides projects whose repository has not been pushed', () => {
    expect(isPublished({ github: 'https://github.com/itzzGunjan/sql-lora' }, published)).toBe(false);
  });

  it('always shows projects without a GitHub link', () => {
    expect(isPublished({ title: 'Client work' }, published)).toBe(true);
  });
});

describe('fetchPublishedRepos', () => {
  it('shares one repos request with the activity feed', async () => {
    let userCalls = 0;
    const fakeFetch = async (url) => {
      if (url.includes('/users/')) {
        userCalls += 1;
        return Response.json([
          { name: 'DocChat', full_name: 'u/DocChat', html_url: 'https://github.com/u/DocChat', private: false,
            fork: false, archived: false, disabled: false, created_at: '2026-01-01T00:00:00Z', pushed_at: '2026-01-02T00:00:00Z' },
        ]);
      }
      return Response.json([{ sha: 'abc', commit: { message: 'init' } }]);
    };
    const [urls] = await Promise.all([
      fetchPublishedRepos('shared-user', fakeFetch),
      fetchActivity({ username: 'shared-user', max: 3 }, fakeFetch),
    ]);
    expect(urls).toEqual(['https://github.com/u/docchat']);
    expect(userCalls).toBe(1);
  });
});
