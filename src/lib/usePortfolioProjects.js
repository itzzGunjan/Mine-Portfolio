import { useEffect, useMemo, useState } from 'react';

import buildTimeRepos from '../data/github-repos.json';
import { githubFeed, projects as curated } from '../data/mockData';
import { buildProjects } from './autoProjects';
import { loadRepos, readReposCache } from './github';

/**
 * Every project to show: the hand-described ones plus one card per public GitHub
 * repository, newest first. Starts from the browser's cache (or the snapshot taken at
 * build time) so nothing flashes, then refreshes from GitHub. Pushing a new repository
 * is enough for it to appear; no redeploy needed.
 * `ready` turns true once the live check has finished (or failed).
 */
export function usePortfolioProjects() {
  const [state, setState] = useState(() => ({
    repos: readReposCache(githubFeed.username)?.repos ?? buildTimeRepos.repos,
    ready: false,
  }));

  useEffect(() => {
    let alive = true;
    loadRepos(githubFeed.username).then((repos) => {
      if (alive) setState((s) => ({ repos: repos ?? s.repos, ready: true }));
    });
    return () => {
      alive = false;
    };
  }, []);

  const projects = useMemo(() => buildProjects(curated, state.repos, githubFeed), [state.repos]);
  return { projects, ready: state.ready };
}
