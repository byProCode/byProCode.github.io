---
title: 你好，世界
description: 博客的第一篇文章，顺便说明这个站点怎么用。
date: 2026-12-12
tags: [随笔]
---

这是博客的第一篇文章。

首页是一幅铺满屏幕的画：一条雨后的夜街，每次打开都会由程序用笔触现场重画一遍。街上每一处都是这个博客的一块内容——书店是文章，工坊是项目，教室是学业，夜宵档是此刻，邮筒里是简历，头顶那串灯是 GitHub（一盏灯是一天，那天提交过代码就亮）。介绍里上了色的词和它们一一对应，点「写下来」就走进书店。

## 怎么写新文章

在项目目录下运行：

```bash
npm run new "文章标题"
```

会在 `src/content/blog/` 里生成一个 Markdown 文件，打开它直接写就行。文件开头两条 `---` 之间的部分叫 frontmatter（文章元信息），可以改标题、日期、标签；`draft: true` 的文章只在本地预览时出现，不会发布。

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
