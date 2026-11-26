import React, { useEffect, useState } from 'react';
import { ArrowUpRight, GitCommitHorizontal, Github, Star } from 'lucide-react';
import { githubFeed, projects } from '../data/mockData';
import { loadActivity, timeAgo } from '../lib/github';

// Colours for common languages, matching GitHub's.
const LANGUAGE_COLORS = {
  Python: '#3572A5',
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Go: '#00ADD8',
  Java: '#b07219',
  HTML: '#e34c26',
  CSS: '#563d7c',
  'Jupyter Notebook': '#DA5B0B',
};

const config = {
  ...githubFeed,
  // Projects already featured above are not repeated here.
  skipUrls: projects.map((p) => p.github).filter(Boolean),
};

function RepoCard({ repo }) {
  return (
    // No entrance animation: cards arrive asynchronously and must never stay hidden.
    <article
      className="group flex flex-col overflow-hidden rounded-2xl border border-text/10 bg-background transition-colors hover:border-terracotta/50"
    >
      <a href={repo.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden bg-text/5">
        <img
          src={repo.image}
          alt={`${repo.name} on GitHub`}
          loading="lazy"
          className="aspect-[2/1] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </a>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <a href={repo.url} target="_blank" rel="noopener noreferrer" className="font-serif text-2xl leading-tight hover:text-terracotta">
            {repo.name}
          </a>
          {repo.isNew && (
            <span className="shrink-0 rounded-full bg-terracotta px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-background">
              New
            </span>
          )}
        </div>
        {repo.description && <p className="text-sm leading-relaxed text-text/70">{repo.description}</p>}

        {repo.latestCommit && (
          <a
            href={repo.latestCommit.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto flex items-start gap-2 rounded-lg bg-text/[0.04] px-3 py-2 text-xs text-text/70 hover:text-text"
            title={`Commit ${repo.latestCommit.sha}`}
          >
            <GitCommitHorizontal className="mt-0.5 h-3.5 w-3.5 shrink-0 text-terracotta" aria-hidden />
            <span className="min-w-0">
              <span className="block truncate font-medium">{repo.latestCommit.message || 'Latest commit'}</span>
              <span className="text-text/50">{timeAgo(repo.latestCommit.date)}</span>
            </span>
          </a>
        )}

        <div className={`flex items-center gap-4 text-xs text-text/60 ${repo.latestCommit ? '' : 'mt-auto'}`}>
          {repo.language && (
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: LANGUAGE_COLORS[repo.language] || '#8A9A8B' }} />
              {repo.language}
            </span>
          )}
          {repo.stars > 0 && (
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5" aria-hidden /> {repo.stars}
            </span>
          )}
          {!repo.latestCommit && <span>Updated {timeAgo(repo.pushedAt)}</span>}
          {repo.homepage && (
            <a href={repo.homepage} target="_blank" rel="noopener noreferrer" className="ml-auto flex items-center gap-1 hover:text-terracotta">
              Live <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/** "Latest on GitHub": the most recently committed public repositories, fetched live. */
export function GitHubActivity({ className = '' }) {
  const [state, setState] = useState({ status: 'loading', cards: [], source: null });

  useEffect(() => {
    let alive = true;
    loadActivity(config)
      .then(({ cards, source }) => alive && setState({ status: 'ready', cards, source }))
      .catch(() => alive && setState({ status: 'error', cards: [], source: null }));
    return () => {
      alive = false;
    };
  }, []);

  // Nothing new beyond the featured projects (or GitHub unreachable): stay out of the way.
  if (state.status === 'error' || (state.status === 'ready' && !state.cards.length)) return null;

  return (
    <div className={className}>
      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="flex items-center gap-2 font-display text-xs uppercase tracking-[0.2em] text-text/60">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terracotta opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-terracotta" />
            </span>
            Live from GitHub
          </p>
          <h3 className="mt-3 font-serif text-4xl tracking-tight md:text-5xl">Latest commits</h3>
        </div>
        <a
          href={`https://github.com/${githubFeed.username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm text-text/70 hover:text-terracotta"
        >
          <Github className="h-4 w-4" aria-hidden /> github.com/{githubFeed.username}
        </a>
      </div>

      {state.status === 'loading' ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-text/[0.05]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {state.cards.map((repo) => (
            <RepoCard key={repo.fullName} repo={repo} />
          ))}
        </div>
      )}
    </div>
  );
}
