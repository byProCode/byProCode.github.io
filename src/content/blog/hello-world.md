---
title: 你好，世界
description: 博客的第一篇文章，顺便说明这个站点怎么用。
date: 2026-12-12
tags: [随笔]
---

这是博客的第一篇文章。

首页是一幅画：山坡上一棵树，我的东西都在树上树下。树根的书是文章，树屋里是项目，望远镜看到的是这学期的课，树干上的信箱装着简历，火堆旁是我最近在忙的事。每个往 GitHub 交过代码的日子，树上会多一片亮叶子。画会跟着吉隆坡的时间变成白天或夜晚。

介绍里画了线的词和画里的东西一一对应，点哪边都行。

## 怎么写新文章

在项目目录下运行：

```bash
npm run new "文章标题"
```

会在 `src/content/blog/` 里生成一个 Markdown 文件，打开它直接写就行。文件开头两条 `---` 之间的部分叫 frontmatter（文章元信息），可以改标题、日期、标签；`draft: true` 的文章只在本地预览时出现，不会发布。

想加英文版，就在 `src/content/blog/en/` 里放一个同名文件。

## Markdown 示例

普通段落里可以有 **加粗**、*斜体*、`行内代码` 和[链接](https://astro.build)。

> 引用块长这样。

- 无序列表
- 第二项

| 复杂度 | 含义 |
| --- | --- |
| O(1) | 常数时间 |
| O(n) | 线性时间 |

```python
def binary_search(items, target):
    lo, hi = 0, len(items) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```
