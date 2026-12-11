# byProCode 的博客

基于 [Astro](https://astro.build) 的个人博客，推送到 `main` 后由 GitHub Actions 自动发布到 GitHub Pages。

```bash
npm run dev            # 本地预览 http://localhost:4321
npm run new "文章标题"   # 新建一篇草稿
npm run build          # 构建到 dist/
```

文章放在 `src/content/blog/`，站点信息在 `src/consts.ts`。
