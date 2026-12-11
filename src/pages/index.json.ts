// 给终端命令（ls / cat / grep）用的站内索引
import { getPosts, formatDate } from '../utils';
import { getGitHub } from '../lib/github';

export async function GET() {
  const posts = await getPosts();
  const gh = await getGitHub();
  return new Response(
    JSON.stringify({
      posts: posts.map((p) => ({ id: p.id, title: p.data.title, date: formatDate(p.data.date), tags: p.data.tags })),
      projects: gh.repos.map((r) => ({ name: r.name, description: r.description, url: r.url, language: r.language })),
    }),
    { headers: { 'Content-Type': 'application/json; charset=utf-8' } },
  );
}
