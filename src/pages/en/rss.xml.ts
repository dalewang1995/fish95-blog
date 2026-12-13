import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '../../lib/posts';
import { postPath } from '../../lib/i18n';
import { siteConfig } from '../../site.config';

export async function GET(context: APIContext) {
  const posts = await getPosts('en');

  return rss({
    title: `${siteConfig.title} — notes`,
    description: siteConfig.description.en,
    site: context.site ?? 'https://example.com',
    items: posts.map((post) => ({
      title: post.title,
      description: post.description,
      pubDate: post.date,
      link: postPath('en', post.id),
    })),
    customData: '<language>en</language>',
  });
}
