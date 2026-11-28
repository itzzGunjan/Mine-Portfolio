import { describe, expect, it } from 'vitest';

import {
  absolutizeReadme,
  buildProjects,
  categoryFor,
  isEmptyRepo,
  prettyName,
  repoToProject,
  wrap,
} from './autoProjects';
import { fetchActivity, fetchRepos, normalizeUrl } from './github';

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

const config = { username: 'itzzGunjan', exclude: ['Ethara-ti', 'trial'] };

describe('normalizeUrl', () => {
  it('ignores case, trailing slashes and .git', () => {
    expect(normalizeUrl('https://GitHub.com/u/Repo.git/')).toBe('https://github.com/u/repo');
  });
});

describe('buildProjects', () => {
  const curated = [
    { id: 'jobpilot', title: 'jobpilot', github: 'https://github.com/itzzGunjan/jobpilot', techStack: ['Python'] },
    { id: 'sql-lora', title: 'sql-lora', github: 'https://github.com/itzzGunjan/sql-lora', techStack: ['MLX'] },
    { id: 'hackathon', title: 'Smart India Hackathon', techStack: [] },
  ];

  it('shows every public repo, newest first, with curated ones keeping their case study', () => {
    const repos = [
      repo('jobpilot', { pushed_at: '2026-11-28T00:00:00Z', homepage: 'https://jobpilot.onrender.com' }),
      repo('brand-new-thing', { pushed_at: '2026-11-29T00:00:00Z' }),
      repo('old-script', { pushed_at: '2025-01-01T00:00:00Z' }),
    ];
    const out = buildProjects(curated, repos, config);
    expect(out.map((p) => p.id)).toEqual(['brand-new-thing', 'jobpilot', 'old-script', 'hackathon']);
    const jobpilot = out.find((p) => p.id === 'jobpilot');
    expect(jobpilot.auto).toBeUndefined();
    expect(jobpilot.live).toBe('https://jobpilot.onrender.com'); // homepage on GitHub -> Live button
    expect(out.find((p) => p.id === 'brand-new-thing').auto).toBe(true);
  });

  it('hides curated projects that are not pushed yet', () => {
    const out = buildProjects(curated, [repo('jobpilot')], config);
    expect(out.map((p) => p.id)).not.toContain('sql-lora');
  });

  it('skips forks, archived, private, excluded, empty and profile repos', () => {
    const repos = [
      repo('forked', { fork: true }),
      repo('old', { archived: true }),
      repo('secret', { private: true }),
      repo('Ethara-ti'),
      repo('TRIAL'),
      repo('itzzGunjan'),
      repo('empty', { size: 0, pushed_at: '2026-01-01T00:00:00Z' }),
      repo('just-pushed', { size: 0, pushed_at: '2026-01-01T00:05:00Z' }),
      repo('kept'),
    ];
    const ids = buildProjects([], repos, config).map((p) => p.id);
    expect(ids.sort()).toEqual(['just-pushed', 'kept']);
  });

  it('can be limited to hand-described projects', () => {
    const out = buildProjects(curated, [repo('jobpilot'), repo('other')], { ...config, autoProjects: false });
    expect(out.map((p) => p.id)).toEqual(['jobpilot', 'hackathon']);
  });
});

describe('repoToProject', () => {
  it('builds a complete card with a generated cover', () => {
    const p = repoToProject(repo('Weather-Bot', { description: 'Telegram bot for <weather> & alerts', topics: ['automation', 'telegram'], stargazers_count: 3 }));
    expect(p).toMatchObject({
      id: 'weather-bot', title: 'Weather Bot', category: 'Automation', year: '2026',
      subtitle: 'Telegram bot for <weather> & alerts', techStack: ['Python', 'telegram'], auto: true,
    });
    expect(p.image.startsWith('data:image/svg+xml')).toBe(true);
    const svg = decodeURIComponent(p.image.split(',')[1]);
    expect(svg).toContain('&lt;weather&gt; &amp; alerts'); // escaped, so the SVG stays valid
    expect(svg).toContain('github.com/itzzGunjan/Weather-Bot');
  });

  it('works without a description or language', () => {
    const p = repoToProject(repo('notes', { description: null, language: null }));
    expect(p.subtitle).toBe('Project on GitHub');
    expect(p.techStack).toEqual(['Code']);
  });
});

describe('categoryFor', () => {
  it('uses topics first, then name, description and language', () => {
    expect(categoryFor(repo('x', { topics: ['full-stack'] }))).toBe('Full Stack');
    expect(categoryFor(repo('rag-chatbot'))).toBe('AI Engineering');
    expect(categoryFor(repo('churn-prediction-model'))).toBe('Machine Learning');
    expect(categoryFor(repo('nb', { language: 'Jupyter Notebook', description: '' }))).toBe('Machine Learning');
    expect(categoryFor(repo('quiz-app', { language: 'JavaScript', description: '' }))).toBe('Web');
    expect(categoryFor(repo('tool', { language: 'C', description: '' }))).toBe('Software');
  });
});

describe('helpers', () => {
  it('prettyName and wrap', () => {
    expect(prettyName('Machine-Learning_System')).toBe('Machine Learning System');
    expect(wrap('one two three four five six', 9, 2)).toEqual(['one two', 'three…']);
    expect(wrap('short', 20, 3)).toEqual(['short']);
  });

  it('isEmptyRepo only for never-pushed repos', () => {
    expect(isEmptyRepo(repo('a', { size: 0, pushed_at: '2026-01-01T00:00:10Z' }))).toBe(true);
    expect(isEmptyRepo(repo('b', { size: 0, pushed_at: '2026-01-02T00:00:00Z' }))).toBe(false);
  });

  it('absolutizeReadme fixes relative links and drops scripts', () => {
    const html = '<p><img src="docs/shot.png"><a href="LICENSE">l</a><a href="https://x.dev">x</a><a href="#setup">s</a></p><script>alert(1)</script>';
    const out = absolutizeReadme(html, 'u/r');
    expect(out).toContain('src="https://raw.githubusercontent.com/u/r/HEAD/docs/shot.png"');
    expect(out).toContain('href="https://github.com/u/r/blob/HEAD/LICENSE"');
    expect(out).toContain('href="https://x.dev"');
    expect(out).toContain('href="#setup"');
    expect(out).not.toContain('<script');
  });
});

describe('fetchRepos', () => {
  it('shares one repos request with the activity feed and keeps only public repos', async () => {
    let userCalls = 0;
    const fakeFetch = async (url) => {
      if (url.includes('/users/')) {
        userCalls += 1;
        return Response.json([repo('DocChat'), repo('hidden', { private: true })]);
      }
      return Response.json([{ sha: 'abc', commit: { message: 'init' } }]);
    };
    const [repos] = await Promise.all([
      fetchRepos('shared-user', fakeFetch),
      fetchActivity({ username: 'shared-user', max: 3 }, fakeFetch),
    ]);
    expect(repos.map((r) => r.name)).toEqual(['DocChat']);
    expect(Object.keys(repos[0])).not.toContain('owner'); // slimmed down
    expect(userCalls).toBe(1);
  });
});

describe('fetchReadmeHtml', () => {
  it('tells a missing README apart from GitHub being unavailable', async () => {
    const { fetchReadmeHtml } = await import('./github');
    const answer = (status, body = '') => async () => new Response(body, { status });
    expect(await fetchReadmeHtml('u/r', answer(200, '<h1>Hi</h1>'))).toEqual({ status: 'ok', html: '<h1>Hi</h1>' });
    expect(await fetchReadmeHtml('u/r', answer(404))).toEqual({ status: 'missing' });
    expect(await fetchReadmeHtml('u/r', answer(403))).toEqual({ status: 'error' });
    expect(await fetchReadmeHtml('u/r', async () => { throw new Error('offline'); })).toEqual({ status: 'error' });
  });
});
