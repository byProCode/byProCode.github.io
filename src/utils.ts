import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from './i18n';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** 给站内路径加上 base 前缀，换部署位置时链接不会坏；英文页面再加上 /en */
export function url(path: string, lang: Lang = 'zh'): string {
  const p = path.startsWith('/') ? path : '/' + path;
  return base + (lang === 'en' ? '/en' : '') + p;
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
/** 「12 月 12 日」/「Dec 12」 */
export function shortDate(date: Date | string, lang: Lang): string {
  const d = typeof date === 'string' ? new Date(`${date}T00:00:00Z`) : date;
  return lang === 'zh' ? `${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日` : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/** 仓库简介写成「English | 中文」时，各取各的 */
export function pick(text: string, lang: Lang): string {
  const parts = text.split(' | ');
  return parts.length < 2 ? text : lang === 'en' ? parts[0] : parts.slice(1).join(' | ');
}

type Entry = CollectionEntry<'blog'>;
export interface Post {
  /** 不带语言前缀的文件名 */
  slug: string;
  entry: Entry;
  data: Entry['data'];
  href: string;
  /** 英文页面里，这篇还没有英文版，链接会去中文版 */
  onlyZh: boolean;
}

/**
 * 某种语言的文章列表，从新到旧；草稿只在本地开发时可见。
 * 中文放在 content/blog/，英文版放在 content/blog/en/ 下同名文件。没有英文版的文章在英文页里照样列出，标明只有中文。
 */
export async function getPosts(lang: Lang = 'zh'): Promise<Post[]> {
  const all = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  const en = new Map(all.filter((p) => p.id.startsWith('en/')).map((p) => [p.id.slice(3), p]));
  return all
    .filter((p) => !p.id.startsWith('en/'))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
    .map((p) => {
      const tr = lang === 'en' ? en.get(p.id) : undefined;
      const entry = tr ?? p;
      return { slug: p.id, entry, data: entry.data, href: url(`/blog/${p.id}/`, tr ? 'en' : 'zh'), onlyZh: lang === 'en' && !tr };
    });
}
export async function hasEnglish(slug: string) {
  return (await getPosts('en')).some((p) => p.slug === slug && !p.onlyZh);
}
