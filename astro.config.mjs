// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// 部署到 GitHub Pages 时：
//   用户站点仓库 (byProCode.github.io) → base 保持 '/'
//   项目仓库 (例如 blog)              → base 改成 '/blog'
export default defineConfig({
  site: 'https://byprocode.github.io',
  base: '/',
  integrations: [mdx(), sitemap()],
  markdown: {
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
  },
});
