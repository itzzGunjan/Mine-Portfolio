/**
 * The Projects section, built from GitHub.
 *
 * Every public repository becomes a project card automatically: push a new repository
 * and it appears, newest first. Projects described by hand in mockData.js keep their
 * full case study and are matched to their repository by URL. A hand-described project
 * whose repository isn't on GitHub yet stays hidden, so no "Source" link ever 404s.
 */

import { normalizeUrl } from './github';

// A GitHub topic on the repository sets its category explicitly.
const CATEGORY_TOPICS = {
  'ai-engineering': 'AI Engineering',
  ai: 'AI Engineering',
  llm: 'AI Engineering',
  'machine-learning': 'Machine Learning',
  ml: 'Machine Learning',
  'full-stack': 'Full Stack',
  fullstack: 'Full Stack',
  automation: 'Automation',
  backend: 'Backend',
  frontend: 'Web',
  web: 'Web',
  android: 'Mobile',
  mobile: 'Mobile',
};

const ACCENTS = {
  'AI Engineering': '#C76A4A',
  Automation: '#C76A4A',
  'Machine Learning': '#8A9A8B',
  'Full Stack': '#A9846A',
  Backend: '#6F8AA3',
  Web: '#6F8AA3',
  Mobile: '#8A9A8B',
  Software: '#A9846A',
};

const LANGUAGE_COLORS = {
  Python: '#3572A5',
  'Jupyter Notebook': '#DA5B0B',
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Go: '#00ADD8',
  Java: '#b07219',
  Kotlin: '#A97BFF',
  HTML: '#e34c26',
  CSS: '#663399',
  'C++': '#f34b7d',
  C: '#555555',
  Rust: '#dea584',
  Shell: '#89e051',
  Dart: '#00B4AB',
};

/** "MultiAgent-Research-Agent" -> "MultiAgent Research Agent"; "jobpilot" stays as is. */
export function prettyName(name) {
  return name.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/** A category from the repository's topics, else from its name, description and language. */
export function categoryFor(repo) {
  const topics = repo.topics || [];
  for (const t of topics) if (CATEGORY_TOPICS[t]) return CATEGORY_TOPICS[t];
  const text = `${repo.name} ${repo.description || ''} ${topics.join(' ')}`
    .toLowerCase()
    .replace(/[-_]+/g, ' ');
  if (/\b(llm|llms|rag|agent|agents|agentic|genai|gpt|claude|openai|gemini|langchain|mcp|prompt|chatbot)\b/.test(text)) {
    return 'AI Engineering';
  }
  if (
    repo.language === 'Jupyter Notebook' ||
    /\b(ml|machine learning|deep learning|model|prediction|predict|classifier|regression|neural|data science|churn|sklearn|pandas)\b/.test(text)
  ) {
    return 'Machine Learning';
  }
  if (/\b(automation|automate|bot|scraper|scraping|workflow|n8n|selenium|playwright)\b/.test(text)) return 'Automation';
  if (/\b(api|backend|server|microservice|gateway|database)\b/.test(text)) return 'Backend';
  if (
    ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'Vue', 'Svelte'].includes(repo.language) ||
    /\b(react|next|website|portfolio|frontend|landing|web app|ui)\b/.test(text)
  ) {
    return 'Web';
  }
  if (['Kotlin', 'Swift', 'Dart'].includes(repo.language)) return 'Mobile';
  return 'Software';
}

const escapeXml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

/** Greedy word wrap, at most maxLines lines; the last line gets an ellipsis if cut. */
export function wrap(text, width, maxLines) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length <= width) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    line = word.length > width ? `${word.slice(0, width - 1)}…` : word;
    if (lines.length === maxLines) break;
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;:]?$/, '').slice(0, width - 1)}…`;
  }
  return lines.slice(0, maxLines);
}

/**
 * A cover in the same style as the hand-made ones (dark paper, grid, warm glow), as an
 * SVG data URI, so every repository gets a good-looking card with no image to upload.
 */
export function autoCover({ title, category, description, language, fullName, stars = 0 }) {
  const accent = ACCENTS[category] || ACCENTS.Software;
  const ink = '#15130f';
  const paper = '#f3efe6';
  const muted = '#9c958a';
  const font = "Inter, 'Helvetica Neue', Arial, sans-serif";
  const mono = "'JetBrains Mono', Menlo, monospace";
  const titleLines = wrap(title, 22, 2);
  const titleSize = titleLines.length > 1 || title.length > 16 ? 64 : 78;
  const descLines = wrap(description || 'Open the project for its README and source code.', 52, 3);
  const descTop = 210 + titleLines.length * (titleSize + 8) + 40;
  const langColor = LANGUAGE_COLORS[language] || accent;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
<defs>
<radialGradient id="g" cx="80%" cy="10%" r="80%"><stop offset="0%" stop-color="${accent}" stop-opacity="0.38"/><stop offset="100%" stop-color="${accent}" stop-opacity="0"/></radialGradient>
<pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${paper}" stroke-opacity="0.05"/></pattern>
</defs>
<rect width="1200" height="800" fill="${ink}"/><rect width="1200" height="800" fill="url(#p)"/><rect width="1200" height="800" fill="url(#g)"/>
<text x="80" y="110" font-family="${mono}" font-size="22" letter-spacing="4" fill="${accent}">${escapeXml(category.toUpperCase())}</text>
${titleLines.map((l, i) => `<text x="80" y="${210 + i * (titleSize + 8)}" font-family="${font}" font-size="${titleSize}" font-weight="700" fill="${paper}">${escapeXml(l)}</text>`).join('')}
${descLines.map((l, i) => `<text x="80" y="${descTop + i * 44}" font-family="${font}" font-size="30" fill="${muted}">${escapeXml(l)}</text>`).join('')}
<line x1="80" y1="660" x2="1120" y2="660" stroke="${paper}" stroke-opacity="0.12"/>
${language ? `<circle cx="92" cy="712" r="10" fill="${langColor}"/><text x="114" y="721" font-family="${font}" font-size="26" fill="${paper}">${escapeXml(language)}</text>` : ''}
${stars ? `<text x="${language ? 114 + language.length * 15 + 40 : 80}" y="721" font-family="${font}" font-size="26" fill="${muted}">★ ${stars}</text>` : ''}
<text x="1120" y="721" text-anchor="end" font-family="${mono}" font-size="20" fill="${muted}">${escapeXml(`github.com/${fullName}`)}</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** A project card for a repository nobody has written a case study for (yet). */
export function repoToProject(repo) {
  const category = categoryFor(repo);
  const title = prettyName(repo.name);
  const topics = (repo.topics || []).filter((t) => !CATEGORY_TOPICS[t]).map(prettyName);
  const techStack = [...new Set([repo.language, ...topics].filter(Boolean))];
  return {
    id: repo.name.toLowerCase(),
    auto: true,
    category,
    year: String(new Date(repo.created_at).getFullYear()),
    title,
    subtitle: repo.description || (repo.language ? `${repo.language} project` : 'Project on GitHub'),
    description: repo.description || '',
    techStack: techStack.length ? techStack : ['Code'],
    github: repo.html_url,
    live: repo.homepage || undefined,
    fullName: repo.full_name,
    stars: repo.stargazers_count || 0,
    pushedAt: repo.pushed_at,
    image: autoCover({
      title,
      category,
      description: repo.description,
      language: repo.language,
      fullName: repo.full_name,
      stars: repo.stargazers_count || 0,
    }),
  };
}

/**
 * A repository that was created but never pushed to. (GitHub can report size 0 for a
 * while after a real first push too, so size alone is not enough.)
 */
export function isEmptyRepo(repo) {
  return repo.size === 0 && Math.abs(new Date(repo.pushed_at) - new Date(repo.created_at)) < 60_000;
}

/**
 * Hand-described projects (matched to their repository) plus one card per other public
 * repository, newest push first. Projects without a GitHub link (a hackathon, say) come
 * last, in their listed order.
 */
export function buildProjects(curated, repos, { username, exclude = [], autoProjects = true } = {}) {
  const byUrl = new Map(repos.filter((r) => !r.private).map((r) => [normalizeUrl(r.html_url), r]));
  const used = new Set();
  const out = [];

  for (const project of curated) {
    if (!project.github) {
      out.push({ ...project, pushedAt: null });
      continue;
    }
    const url = normalizeUrl(project.github);
    const repo = byUrl.get(url);
    if (!repo) continue; // described here but not pushed yet: stay hidden
    used.add(url);
    out.push({
      ...project,
      live: project.live || repo.homepage || undefined,
      fullName: repo.full_name,
      pushedAt: repo.pushed_at,
    });
  }

  if (autoProjects) {
    const excluded = new Set(exclude.map((n) => n.toLowerCase()));
    const ids = new Set(out.map((p) => p.id));
    for (const repo of repos) {
      const url = normalizeUrl(repo.html_url);
      if (used.has(url) || repo.private || repo.fork || repo.archived || repo.disabled) continue;
      if (username && repo.name.toLowerCase() === username.toLowerCase()) continue; // profile README
      if (excluded.has(repo.name.toLowerCase()) || isEmptyRepo(repo)) continue;
      const project = repoToProject(repo);
      if (ids.has(project.id)) project.id = `${project.id}-repo`;
      ids.add(project.id);
      out.push(project);
    }
  }

  const time = (p) => (p.pushedAt ? new Date(p.pushedAt).getTime() : -Infinity);
  return out.sort((a, b) => time(b) - time(a)); // stable: undated ones keep their order
}

/** Makes a README's relative links and images point at the repository on GitHub. */
export function absolutizeReadme(html, fullName) {
  const raw = `https://raw.githubusercontent.com/${fullName}/HEAD/`;
  const blob = `https://github.com/${fullName}/blob/HEAD/`;
  const isRelative = (u) => !/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(u);
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/(<img\b[^>]*?\bsrc=")([^"]+)"/gi, (m, pre, u) => (isRelative(u) ? `${pre}${raw}${u.replace(/^\.?\//, '')}"` : m))
    .replace(/(<a\b[^>]*?\bhref=")([^"]+)"/gi, (m, pre, u) => (isRelative(u) ? `${pre}${blob}${u.replace(/^\.?\//, '')}"` : m));
}
