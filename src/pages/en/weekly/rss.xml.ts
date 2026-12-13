import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getWeeklyIssues, issueLabel, weeklyPath } from '../../../lib/weekly';

export async function GET(context: APIContext) {
  const issues = await getWeeklyIssues('en');

  return rss({
    title: 'Field Notes · fish95',
    description: 'A small experiment every week — the process, the data, and what I learned.',
    site: context.site ?? 'https://example.com',
    items: issues.map((issue) => ({
      title: `${issueLabel(issue.issue)} · ${issue.title}`,
      description: issue.description,
      pubDate: issue.date,
      link: weeklyPath('en', issue.id),
    })),
    customData: '<language>en</language>',
  });
}
