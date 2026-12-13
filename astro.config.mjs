// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// 部署前把 site 改成你的真实域名，Sitemap / RSS / canonical 都依赖它。
export default defineConfig({
  site: 'https://fish95.com',
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/search-index') && !page.endsWith('/404/') && !page.endsWith('/404'),
    }),
  ],
  markdown: {
    shikiConfig: {
      // 和 tw93.fun 类似：正文是暖白纸面，代码块用深色底
      theme: 'one-dark-pro',
    },
  },
  build: {
    inlineStylesheets: 'auto',
  },
});
