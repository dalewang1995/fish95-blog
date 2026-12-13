import type { APIRoute } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { isoDate } from '../lib/posts';
import { postPath } from '../lib/i18n';
import { weeklyPath } from '../lib/weekly';
import type { Lang } from '../lib/posts';

type AnyEntry =
  | CollectionEntry<'blogZh'>
  | CollectionEntry<'blogEn'>
  | CollectionEntry<'weeklyZh'>
  | CollectionEntry<'weeklyEn'>;

function toDoc(entry: AnyEntry, lang: Lang) {
  const body = (entry.body ?? '').replace(/\s+/g, ' ').slice(0, 1200);
  const isWeekly = 'issue' in entry.data;
  return {
    id: entry.id,
    lang,
    title: entry.data.title,
    description: entry.data.description,
    tags: entry.data.tags,
    date: isoDate(entry.data.date),
    url: isWeekly ? weeklyPath(lang, entry.id) : postPath(lang, entry.id),
    body,
  };
}

export const GET: APIRoute = async () => {
  const [zh, en, weeklyZh, weeklyEn] = await Promise.all([
    getCollection('blogZh'),
    getCollection('blogEn'),
    getCollection('weeklyZh'),
    getCollection('weeklyEn'),
  ]);

  const docs = [
    ...zh.filter((entry) => !entry.data.draft).map((entry) => toDoc(entry, 'zh')),
    ...en.filter((entry) => !entry.data.draft).map((entry) => toDoc(entry, 'en')),
    ...weeklyZh.filter((entry) => !entry.data.draft).map((entry) => toDoc(entry, 'zh')),
    ...weeklyEn.filter((entry) => !entry.data.draft).map((entry) => toDoc(entry, 'en')),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return new Response(JSON.stringify(docs), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
