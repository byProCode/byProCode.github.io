// 用法：npm run new "文章标题" [文件名]
// 想加英文版：在 src/content/blog/en/ 下放一个同名文件。没有英文版的文章，英文页面会标明「Chinese only」
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [title, slugArg] = process.argv.slice(2);
if (!title) {
  console.error('用法：npm run new "文章标题" [英文文件名]');
  process.exit(1);
}

const now = new Date();
const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const ascii = (slugArg ?? title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const slug = ascii || `post-${date}`;
const file = join('src', 'content', 'blog', `${slug}.md`);

if (existsSync(file)) {
  console.error(`已存在：${file}，换一个文件名`);
  process.exit(1);
}

writeFileSync(file, `---\ntitle: ${JSON.stringify(title)}\ndescription: ""\ndate: ${date}\ntags: []\ndraft: true\n---\n\n`);
console.log(`已创建 ${file}（draft: true，写完改成 false 再发布）`);
