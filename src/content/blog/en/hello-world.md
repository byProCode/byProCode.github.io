---
title: Hello, world
description: The first post, and a quick tour of how this site works.
date: 2026-12-12
tags: [notes]
---

This is the first post on the blog.

The home page is a painting: one tree on a hill, with my things in it and around it. The books at its roots are my posts, the treehouse holds my projects, the telescope shows this term's units, the mailbox on the trunk keeps my résumé, and what I'm busy with is by the campfire. Every day I commit code to GitHub, the tree gets a bright leaf. The painting turns to day or night with the time in Kuala Lumpur.

Each underlined word in the intro matches something in the painting. Click either one.

## Writing a new post

Run this in the project folder:

```bash
npm run new "Post title"
```

It creates a Markdown file in `src/content/blog/`. Open it and start writing. The part between the two `---` lines at the top is the frontmatter, where the title, date and tags live. Posts with `draft: true` only show up in local preview and are never published.

To add an English version, put a file with the same name in `src/content/blog/en/`.

## Markdown examples

A paragraph can have **bold**, *italics*, `inline code` and [links](https://astro.build).

> This is a blockquote.

- A bullet list
- Second item

| Complexity | Meaning |
| --- | --- |
| O(1) | Constant time |
| O(n) | Linear time |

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
