# Procode 的博客

个人博客。首页是一幅画：山坡上一棵树，树上树下的东西分别通向文章、项目、课程、提交记录、近况和简历。白天和夜晚跟着吉隆坡时间走，中文在 `/`，英文在 `/en/`。基于 [Astro](https://astro.build)，部署在 GitHub Pages：<https://byprocode.github.io>

## 自动更新的部分

| 内容 | 怎么更新 | 多久一次 |
| --- | --- | --- |
| 全站配色、首页的白天和夜晚 | 浏览器按吉隆坡时间计算 | 实时 |
| GitHub 动态（首页那句话、「此刻」页） | 访客浏览器直接读 GitHub 公开接口 | 实时（每 2 分钟刷新） |
| 学期周数 | 浏览器按日期计算 | 实时 |
| 首页的叶子（提交记录）、项目列表、语言统计、简历 | `deploy.yml` 定时重建 | 每 6 小时 |
| 周报文章（中英文各一篇） | `weekly.yml` 运行 `scripts/weekly.mjs` | 每周日 23:00 |

## 需要手动改的地方

- `src/data/study.ts`：学期起止日期和课程，每学期改一次
- `src/data/now.ts`：在听 / 在读 / 在玩
- `src/consts.ts`：站点名、不想展示的仓库
- `src/i18n.ts`：所有固定文字的中英文
- `src/content/blog/en/`：文章的英文版，文件名和中文版相同；没有的会在英文页标明 Chinese only

## 首页的画

画的底稿在 `art/`，`brush.js` 用笔触把它们重画一遍，导出成 `public/art/*.webp`。改完底稿运行 `bash art/export.sh`（需要本机有 Chrome 和 cwebp）。

## 常用命令

```bash
npm run dev            # 本地预览 http://localhost:4321
npm run new "文章标题"   # 新建一篇草稿
npm run build          # 构建到 dist/
```

本地想看到真实的提交记录，需要带上令牌：`GITHUB_TOKEN=$(gh auth token) npm run dev`
