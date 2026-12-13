---
title: Building a quiet blog
description: Trade-offs behind this site — static generation, no client framework, minimal typography, and why quiet is a feature.
date: 2026-12-02
tags: [Writing, Frontend]
---

Before building this site, I wrote down three requirements: **fast to open, free of distractions, and maintainable ten years from now**. They sound modest, but they ruled out most off-the-shelf options.

## Static first

A blog post is fixed the moment it is published. There is no reason to query a database on every visit. So the site turns Markdown into HTML at build time and ships as plain static files.

The benefits are straightforward:

- The first screen barely waits for JavaScript
- Hosting costs close to nothing; it can live on any object storage or CDN
- The content is plain text in a Git repository, so it's easy to move

## Less client-side JavaScript

The site uses no frontend framework. The few interactions it needs — dark mode, search — are a few dozen lines of vanilla script:

```ts
const root = document.documentElement;
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

root.dataset.theme = prefersDark ? 'dark' : 'light';
```

Search needs no backend either: a JSON index is generated at build time, loaded on the first search, and filtered locally. No accounts, no request logs, no tracking.

| Approach | First-load size | Maintenance | Fits |
| --- | --- | --- | --- |
| Static site | Tiny | Low | Personal blogs, docs |
| Server rendering | Medium | Medium | Content behind login |
| Client-side app | Large | High | Highly interactive products |

## Typography is the interface

No sidebar, no floating buttons, no recommendations. The reading column stays around 46rem, Chinese text uses a serif face, and line height runs looser than the browser default. Whitespace isn't waste; it gives attention somewhere to land.

> Good design isn't what makes you notice the design. It's what makes you notice the content.

## Wrapping up

None of this is novel — it's almost retro. But for a text-first personal site, simple, controllable, and portable matter far more than fashionable. Next I'll write about accessibility, which isn't extra work either. It's part of good design.
