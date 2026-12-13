import { getCollection } from 'astro:content';

export type Lang = 'zh' | 'en';

export interface Post {
  id: string;
  lang: Lang;
  title: string;
  description: string;
  date: Date;
  updated?: Date;
  tags: string[];
  minutes: number;
}

export const PAGE_SIZE = 8;

function readingMinutes(body: string | undefined, lang: Lang): number {
  if (!body) return 1;
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/[#>*_`[\]()~-]/g, ' ');
  if (lang === 'zh') {
    const chars = text.replace(/\s/g, '').length;
    return Math.max(1, Math.round(chars / 400));
  }
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

async function loadEntries(lang: Lang) {
  return lang === 'zh' ? getCollection('blogZh') : getCollection('blogEn');
}

export async function getPosts(lang: Lang): Promise<Post[]> {
  const entries = await loadEntries(lang);
  return entries
    .filter((entry) => !entry.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
    .map((entry) => ({
      id: entry.id,
      lang,
      title: entry.data.title,
      description: entry.data.description,
      date: entry.data.date,
      updated: entry.data.updated,
      tags: entry.data.tags,
      minutes: readingMinutes(entry.body, lang),
    }));
}

export async function hasPost(lang: Lang, id: string): Promise<boolean> {
  const entries = await loadEntries(lang);
  return entries.some((entry) => entry.id === id && entry.data.draft === false);
}

export interface TagCount {
  tag: string;
  count: number;
}

export function collectTags(posts: Post[]): TagCount[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'zh-Hans-CN'));
}

export function postsByTag(posts: Post[], tag: string): Post[] {
  return posts.filter((post) => post.tags.includes(tag));
}

export function groupByYear(posts: Post[]): { year: number; posts: Post[] }[] {
  const groups = new Map<number, Post[]>();
  for (const post of posts) {
    const year = post.date.getFullYear();
    const list = groups.get(year) ?? [];
    list.push(post);
    groups.set(year, list);
  }
  return [...groups.entries()]
    .map(([year, list]) => ({ year, posts: list }))
    .sort((a, b) => b.year - a.year);
}

export function formatDate(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: lang === 'zh' ? 'long' : 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function paginate<T>(items: T[], page: number): T[] {
  const start = (page - 1) * PAGE_SIZE;
  return items.slice(start, start + PAGE_SIZE);
}

export function totalPages<T>(items: T[]): number {
  return Math.max(1, Math.ceil(items.length / PAGE_SIZE));
}

export function prevNext(posts: Post[], id: string): { newer?: Post; older?: Post } {
  const index = posts.findIndex((post) => post.id === id);
  if (index === -1) return {};
  return { newer: posts[index - 1], older: posts[index + 1] };
}
