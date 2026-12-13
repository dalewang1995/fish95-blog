import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getWeeklyIssues, issueLabel, weeklyPath } from '../../lib/weekly';

export async function GET(context: APIContext) {
  const issues = await getWeeklyIssues('zh');

  return rss({
    title: '试验田 · fish95',
    description: '每周做一个小实验，记录过程、数据和结论。',
    site: context.site ?? 'https://example.com',
    items: issues.map((issue) => ({
      title: `${issueLabel(issue.issue)} · ${issue.title}`,
      description: issue.description,
      pubDate: issue.date,
      link: weeklyPath('zh', issue.id),
    })),
    customData: '<language>zh-CN</language>',
  });
}
