# Procode 的博客

终端风格的个人博客，基于 [Astro](https://astro.build)，部署在 GitHub Pages：<https://byprocode.github.io>

## 自动更新的部分

| 内容 | 怎么更新 | 多久一次 |
| --- | --- | --- |
| 首页 GitHub 动态、`git log` 里的 code 分支 | 访客浏览器直接读 GitHub 公开接口 | 实时（每 2 分钟刷新） |
| 学期周数、学位进度、时钟 | 浏览器按日期计算 | 实时 |
| 项目列表、语言统计、贡献热力图、简历 | `deploy.yml` 定时重建 | 每 6 小时 |
| 周报文章 | `weekly.yml` 运行 `scripts/weekly.mjs` | 每周日 23:00 |

## 需要手动改的地方

- `src/data/study.ts`：学期起止日期和课程，每学期改一次
- `src/data/now.ts`：在听 / 在读 / 在玩
- `src/consts.ts`：站点名、导航、不想展示的仓库

## 常用命令

```bash
npm run dev            # 本地预览 http://localhost:4321
npm run new "文章标题"   # 新建一篇草稿
npm run build          # 构建到 dist/
```

本地想看到贡献热力图，需要带上令牌：`GITHUB_TOKEN=$(gh auth token) npm run dev`
