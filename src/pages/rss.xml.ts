import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '../lib/posts';
import { postPath } from '../lib/i18n';
import { siteConfig } from '../site.config';

export async function GET(context: APIContext) {
  const posts = await getPosts('zh');

  return rss({
    title: `${siteConfig.title} 的博客`,
    description: siteConfig.description.zh,
    site: context.site ?? 'https://example.com',
    items: posts.map((post) => ({
      title: post.title,
      description: post.description,
      pubDate: post.date,
      link: postPath('zh', post.id),
    })),
    customData: '<language>zh-CN</language>',
  });
}
