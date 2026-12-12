// 自动周报：根据本周（周一到今天，马来西亚时间）在公开仓库的提交记录生成一篇文章，中英文各一份。
// 由 .github/workflows/weekly.yml 每周日运行；也可以本地跑：GITHUB_TOKEN=$(gh auth token) node scripts/weekly.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const USER = 'byProCode';
const TZ = 8 * 3600_000; // UTC+8
const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.error('需要 GITHUB_TOKEN');
  process.exit(1);
}

// 以 UTC+8 的「今天」为准，算出本周一和 ISO 周数
const local = new Date(Date.now() + TZ);
const ymd = (d) => d.toISOString().slice(0, 10);
const today = ymd(local);
const dow = (local.getUTCDay() + 6) % 7; // 周一 = 0
const monday = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - dow));
const thursday = new Date(+monday + 3 * 86_400_000);
const isoYear = thursday.getUTCFullYear();
const week = Math.floor((thursday - Date.UTC(isoYear, 0, 4)) / (7 * 86_400_000) + 0.5) + 1;
const since = `${ymd(monday)}T00:00:00+08:00`;

const q = `author:${USER} is:public author-date:>=${since}`;
const commits = [];
for (let page = 1; page <= 3; page++) {
  const res = await fetch(`https://api.github.com/search/commits?q=${encodeURIComponent(q)}&sort=author-date&order=desc&per_page=100&page=${page}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'blog-weekly' },
  });
  if (!res.ok) {
    console.error(`GitHub 搜索失败：${res.status} ${await res.text()}`);
    process.exit(1);
  }
  const json = await res.json();
  commits.push(...json.items);
  if (json.items.length < 100) break;
}

const byRepo = new Map();
for (const c of commits) {
  const subject = c.commit.message.split('\n')[0].trim();
  if (/^Merge (branch|pull request|remote-tracking)/.test(subject)) continue;
  if (subject.startsWith('周报：')) continue; // 不把周报自己的提交算进去
  const repo = c.repository.full_name;
  if (!byRepo.has(repo)) byRepo.set(repo, { url: c.repository.html_url, description: c.repository.description, items: [] });
  byRepo.get(repo).items.push({ subject, url: c.html_url, sha: c.sha.slice(0, 7), date: c.commit.author.date });
}

const total = [...byRepo.values()].reduce((n, r) => n + r.items.length, 0);
if (total === 0) {
  console.log(`第 ${week} 周没有公开提交，不生成周报`);
  process.exit(0);
}

const md = (s) => s.replace(/([\\`*_{}\[\]<>|])/g, '\\$1');
const repos = [...byRepo.entries()].sort((a, b) => b[1].items.length - a[1].items.length);
const days = new Set([...byRepo.values()].flatMap((r) => r.items.map((i) => ymd(new Date(+new Date(i.date) + TZ)))));

// 仓库简介写成「English | 中文」时，各取各的
const about = (text, lang) => { const parts = text.split(' | '); return parts.length < 2 ? text : lang === 'en' ? parts[0] : parts.slice(1).join(' | '); };
const n = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
const text = {
  zh: {
    title: `周报 · ${isoYear} 年第 ${week} 周`, tag: '周报',
    description: `本周 ${total} 次提交，涉及 ${repos.length} 个仓库。`,
    intro: `> 本文由脚本根据 GitHub 公开提交记录自动生成，统计区间 ${ymd(monday)} ~ ${today}。\n\n这一周共有 **${total}** 次提交，涉及 **${repos.length}** 个仓库，其中 ${days.size} 天有代码产出。\n`,
    commits: (c) => `${c} 次提交`, more: (c) => `…… 以及另外 ${c} 次提交`,
  },
  en: {
    title: `Weekly report · ${isoYear} week ${week}`, tag: 'weekly',
    description: `${n(total, 'commit')} across ${n(repos.length, 'repo')} this week.`,
    intro: `> Written by a script from my public GitHub commits, ${ymd(monday)} to ${today}.\n\n**${total}** ${total === 1 ? 'commit' : 'commits'} across **${repos.length}** ${repos.length === 1 ? 'repo' : 'repos'} this week, on ${n(days.size, 'day')}.\n`,
    commits: (c) => n(c, 'commit'), more: (c) => `…and ${c} more`,
  },
};

const slug = `weekly-${isoYear}-w${String(week).padStart(2, '0')}`;
for (const lang of ['zh', 'en']) {
  const w = text[lang];
  let body = w.intro;
  for (const [name, repo] of repos) {
    body += `\n## ${name.split('/')[1]}\n\n`;
    if (repo.description) body += `${md(about(repo.description, lang))}\n\n`;
    body += `[${name}](${repo.url}) · ${w.commits(repo.items.length)}\n\n`;
    for (const item of repo.items.slice(0, 20)) body += `- ${md(item.subject)} ([\`${item.sha}\`](${item.url}))\n`;
    if (repo.items.length > 20) body += `- ${w.more(repo.items.length - 20)}\n`;
  }
  const front = `---\ntitle: "${w.title}"\ndescription: "${w.description}"\ndate: ${today}\ntags: [${w.tag}]\n---\n\n`;
  const dir = join('src', 'content', 'blog', ...(lang === 'en' ? ['en'] : []));
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${slug}.md`);
  writeFileSync(file, front + body);
  console.log(`已生成 ${file}（${total} 次提交）`);
}
