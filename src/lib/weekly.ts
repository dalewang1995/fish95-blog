import { getCollection } from 'astro:content';
import type { Lang } from './posts';

export interface WeeklyIssue {
  id: string;
  lang: Lang;
  issue: number;
  title: string;
  description: string;
  date: Date;
  cover?: string;
}

export function weeklyPath(lang: Lang, id: string): string {
  return lang === 'zh' ? `/weekly/${id}/` : `/en/weekly/${id}/`;
}

export function issueLabel(issue: number): string {
  return String(issue).padStart(3, '0');
}

export function weeklyMinutes(body: string | undefined, lang: Lang): number {
  if (!body) return 1;
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/[#>*_`[\]()~-]/g, ' ');
  if (lang === 'zh') {
    return Math.max(1, Math.round(text.replace(/\s/g, '').length / 400));
  }
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

async function loadIssues(lang: Lang) {
  return lang === 'zh' ? getCollection('weeklyZh') : getCollection('weeklyEn');
}

export async function getWeeklyIssues(lang: Lang): Promise<WeeklyIssue[]> {
  const entries = await loadIssues(lang);
  return entries
    .filter((entry) => !entry.data.draft)
    .map(({ id, data }) => ({
      id,
      lang,
      issue: data.issue,
      title: data.title,
      description: data.description,
      date: data.date,
      cover: data.cover,
    }))
    .sort((a, b) => b.issue - a.issue);
}

export async function hasWeeklyIssue(lang: Lang, id: string): Promise<boolean> {
  const entries = await loadIssues(lang);
  return entries.some((entry) => entry.id === id && !entry.data.draft);
}
