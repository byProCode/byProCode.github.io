// 构建时从 GitHub 拉取公开数据：仓库、语言占比、贡献日历。
// 有 GITHUB_TOKEN（GitHub Actions 里自动提供）时走 GraphQL，能拿到贡献日历；
// 没有时退回公开 REST 接口，只有仓库列表。
import { GITHUB_USER, PROJECT_EXCLUDE } from '../consts';

export interface Repo {
  name: string;
  description: string;
  url: string;
  stars: number;
  pushedAt: string;
  language: string | null;
}
export interface Lang { name: string; percent: number }
export interface Day { date: string; count: number }
export interface GitHubData {
  repos: Repo[];
  languages: Lang[];
  contributions: { total: number; weeks: Day[][] } | null;
  fetchedAt: string;
}

let cache: Promise<GitHubData> | undefined;
export function getGitHub(): Promise<GitHubData> {
  return (cache ??= load());
}

const empty = (): GitHubData => ({ repos: [], languages: [], contributions: null, fetchedAt: new Date().toISOString() });

async function load(): Promise<GitHubData> {
  const token = process.env.GITHUB_TOKEN;
  try {
    return token ? await viaGraphQL(token) : await viaRest();
  } catch (err) {
    console.warn('[github] 拉取失败，本次构建不显示 GitHub 数据：', err);
    return empty();
  }
}

function topLanguages(sizes: Map<string, number>): Lang[] {
  const total = [...sizes.values()].reduce((a, b) => a + b, 0);
  if (!total) return [];
  return [...sizes.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, size]) => ({ name, percent: Math.round((size / total) * 100) }))
    .filter((l) => l.percent > 0);
}

async function viaGraphQL(token: string): Promise<GitHubData> {
  const query = `query($login: String!) {
    user(login: $login) {
      repositories(first: 50, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, orderBy: {field: PUSHED_AT, direction: DESC}) {
        nodes {
          name description url stargazerCount pushedAt
          primaryLanguage { name }
          languages(first: 8, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name } } }
        }
      }
      contributionsCollection {
        contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
      }
    }
  }`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'blog-build' },
    body: JSON.stringify({ query, variables: { login: GITHUB_USER } }),
  });
  const json: any = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors ?? res.status));
  const user = json.data.user;
  const sizes = new Map<string, number>();
  const repos: Repo[] = [];
  for (const node of user.repositories.nodes) {
    if (PROJECT_EXCLUDE.includes(node.name)) continue;
    repos.push({
      name: node.name,
      description: node.description ?? '',
      url: node.url,
      stars: node.stargazerCount,
      pushedAt: node.pushedAt,
      language: node.primaryLanguage?.name ?? null,
    });
    for (const edge of node.languages.edges) sizes.set(edge.node.name, (sizes.get(edge.node.name) ?? 0) + edge.size);
  }
  const cal = user.contributionsCollection.contributionCalendar;
  return {
    repos,
    languages: topLanguages(sizes),
    contributions: {
      total: cal.totalContributions,
      weeks: cal.weeks.map((w: any) => w.contributionDays.map((d: any) => ({ date: d.date, count: d.contributionCount }))),
    },
    fetchedAt: new Date().toISOString(),
  };
}

async function viaRest(): Promise<GitHubData> {
  const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed&type=owner`, {
    headers: { 'User-Agent': 'blog-build', Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) throw new Error(`REST ${res.status}`);
  const list: any[] = await res.json();
  const sizes = new Map<string, number>();
  const repos: Repo[] = [];
  for (const r of list) {
    if (r.fork || PROJECT_EXCLUDE.includes(r.name)) continue;
    repos.push({ name: r.name, description: r.description ?? '', url: r.html_url, stars: r.stargazers_count, pushedAt: r.pushed_at, language: r.language });
    if (r.language) sizes.set(r.language, (sizes.get(r.language) ?? 0) + (r.size || 1));
  }
  return { repos, languages: topLanguages(sizes), contributions: null, fetchedAt: new Date().toISOString() };
}
