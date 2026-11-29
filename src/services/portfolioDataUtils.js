const PORTFOLIO_DATA_BRANCH_URL =
  'https://api.github.com/repos/muditgarg48/portfolio_data/branches/master';

/**
 * Fetches the latest commit date on portfolio_data/master at build time.
 */
export async function fetchPortfolioDataLastUpdated() {
  try {
    const res = await fetch(PORTFOLIO_DATA_BRANCH_URL, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);
    const data = await res.json();
    return data.commit.commit.committer.date;
  } catch (error) {
    console.error('Error fetching portfolio_data last updated:', error);
    return new Date().toISOString();
  }
}

function formatProjectLastUpdated(dateString) {
  const options = { year: 'numeric', month: 'short', day: '2-digit' };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

async function fetchRepoLastUpdated(github) {
  if (!github?.repo_owner || !github?.repo_name || !github?.repo_branch) {
    return { lastUpdated: null, lastUpdatedAt: null, error: null };
  }

  const repo = `${github.repo_owner}/${github.repo_name}@${github.repo_branch}`;
  const endpoint = `https://api.github.com/repos/${github.repo_owner}/${github.repo_name}/branches/${github.repo_branch}`;

  try {
    const res = await fetch(endpoint, { next: { revalidate: 3600 } });
    if (!res.ok) {
      // Expected outcomes, not crashes: one clear line each, no stack trace.
      // GitHub answers 404 for private repos too, so "private" can't be told apart from "missing" anonymously.
      const reason = res.status === 404
        ? 'repo or branch not found (private, renamed or deleted)'
        : res.status === 403 || res.status === 429
          ? 'GitHub API rate limit hit'
          : `GitHub API error ${res.status}`;
      console.warn(`[projects] ${repo}: ${reason}`);
      // "404: …" keeps isPrivateRepo() treating it as a non-public repo
      return { lastUpdated: null, lastUpdatedAt: null, error: `${res.status}: ${reason}` };
    }
    const data = await res.json();
    const commitDate = data.commit.commit.committer.date;
    return {
      lastUpdated: formatProjectLastUpdated(commitDate),
      lastUpdatedAt: commitDate,
      error: null,
    };
  } catch (error) {
    // Network failure or an unexpected response shape
    console.warn(`[projects] ${repo}: couldn't read last update (${error.message || error})`);
    return {
      lastUpdated: null,
      lastUpdatedAt: null,
      error: error.message || String(error),
    };
  }
}

const FAVICON_TIMEOUT_MS = 8000;

// href of every <link rel="...icon..."> in a page, in document order
export function findIconHrefs(html) {
  return [...html.matchAll(/<link\b[^>]*>/gi)]
    .map(([tag]) => tag)
    .filter(tag => /\brel=["'][^"']*\bicon\b/i.test(tag))
    .map(tag => tag.match(/\bhref=["']([^"']+)["']/i)?.[1])
    .filter(Boolean);
}

async function isServedIcon(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(FAVICON_TIMEOUT_MS), next: { revalidate: 86400 } });
    return res.ok && /image|icon|octet-stream/i.test(res.headers.get('content-type') || '');
  } catch {
    return false;
  }
}

// The site's own favicon (declared icon first, then favicon.ico), or null when it serves none
async function fetchSiteFavicon(deployment) {
  if (!deployment || /\.pdf$/i.test(deployment)) return null;
  // Resolve against the app's folder, not the host: GitHub Pages projects live under /<repo>/
  const base = new URL(deployment.split('#')[0].replace(/([^/])$/, '$1/'));
  const candidates = [];
  try {
    const res = await fetch(base, { signal: AbortSignal.timeout(FAVICON_TIMEOUT_MS), next: { revalidate: 86400 } });
    if (res.ok) candidates.push(...findIconHrefs(await res.text()).map(href => new URL(href, base).href));
  } catch {
    // Site down or slow: fall through to favicon.ico
  }
  candidates.push(new URL('favicon.ico', base).href);
  for (const url of candidates) {
    if (await isServedIcon(url)) return url;
  }
  return null;
}

/**
 * Resolves each project's favicon once at build time, so visitors' browsers never probe project sites.
 */
export async function enrichProjectsWithFavicon(projects) {
  return Promise.all(
    projects.map(async (project) => ({ ...project, favicon: await fetchSiteFavicon(project.deployment) }))
  );
}

/**
 * Resolves each project's repo last-updated date once at build time.
 */
export async function enrichProjectsWithRepoLastUpdated(projects) {
  return Promise.all(
    projects.map(async (project) => {
      if (!project.github) return project;

      const { lastUpdated, lastUpdatedAt, error } = await fetchRepoLastUpdated(project.github);
      return {
        ...project,
        repoLastUpdated: lastUpdated,
        repoLastUpdatedAt: lastUpdatedAt,
        repoLastUpdatedError: error,
      };
    })
  );
}