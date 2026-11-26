import { useEffect, useState } from 'react';

import buildTimeList from '../data/github-published.json';
import { githubFeed, projects as allProjects } from '../data/mockData';
import { loadPublishedRepos, normalizeUrl, readPublishedCache } from './github';

/** A project is shown if it has no GitHub link, or its repository exists publicly. */
export function isPublished(project, publishedUrls) {
  return !project.github || publishedUrls.has(normalizeUrl(project.github));
}

function initialUrls() {
  // Start from what is already known so cards do not flash in and out: the browser's
  // last check if there is one, else the list captured when the site was built.
  const cached = readPublishedCache(githubFeed.username);
  return new Set(cached?.urls ?? buildTimeList.repos);
}

/**
 * Featured projects whose GitHub repository has been pushed. A project hidden here
 * appears on its own as soon as its repository is public; no redeploy needed.
 * `ready` turns true once the live check has finished (or failed).
 */
export function usePublishedProjects() {
  const [state, setState] = useState(() => ({ urls: initialUrls(), ready: false }));

  useEffect(() => {
    if (!githubFeed.hideUnpublished) return undefined;
    let alive = true;
    loadPublishedRepos(githubFeed.username).then((urls) => {
      if (alive) setState((s) => ({ urls: urls ? new Set(urls) : s.urls, ready: true }));
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!githubFeed.hideUnpublished) return { projects: allProjects, ready: true };
  return { projects: allProjects.filter((p) => isPublished(p, state.urls)), ready: state.ready };
}
