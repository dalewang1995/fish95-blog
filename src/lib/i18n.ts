import type { Lang } from './posts';

export function homePath(lang: Lang): string {
  return lang === 'zh' ? '/' : '/en/';
}

export function pagePath(lang: Lang, page: number): string {
  if (page <= 1) return homePath(lang);
  return lang === 'zh' ? `/page/${page}/` : `/en/page/${page}/`;
}

export function postPath(lang: Lang, id: string): string {
  return lang === 'zh' ? `/blog/${id}/` : `/en/blog/${id}/`;
}

export function archivePath(lang: Lang): string {
  return lang === 'zh' ? '/archive/' : '/en/archive/';
}

export function tagsPath(lang: Lang): string {
  return lang === 'zh' ? '/tags/' : '/en/tags/';
}

export function tagPath(lang: Lang, tag: string): string {
  return `${tagsPath(lang)}${encodeURIComponent(tag)}/`;
}

export function aboutPath(lang: Lang): string {
  return lang === 'zh' ? '/about/' : '/en/about/';
}

export function weeklyIndexPath(lang: Lang): string {
  return lang === 'zh' ? '/weekly/' : '/en/weekly/';
}

export function weeklyRssPath(lang: Lang): string {
  return lang === 'zh' ? '/weekly/rss.xml' : '/en/weekly/rss.xml';
}

export function rssPath(lang: Lang): string {
  return lang === 'zh' ? '/rss.xml' : '/en/rss.xml';
}

export const labels = {
  zh: {
    htmlLang: 'zh-CN',
    nav: { weekly: '试验田', archive: '归档', tags: '标签', about: '关于' },
    skip: '跳到正文',
    themeToDark: '切换到深色模式',
    themeToLight: '切换到浅色模式',
    searchOpen: '搜索文章',
    searchTitle: '搜索文章',
    searchPlaceholder: '搜索标题、描述或标签…',
    searchEmpty: '没有找到匹配的文章',
    searchLoading: '正在加载…',
    searchHint: '输入关键词开始搜索',
    searchKeys: '↑↓ 选择 · Enter 打开 · Esc 关闭',
    searchResults: (n: number) => `${n} 个结果`,
    switchTo: 'English',
    switchToShort: 'EN',
    minutes: (n: number) => `约 ${n} 分钟`,
    newest: '最新文章',
    allPosts: '全部文章',
    tag: (name: string) => `标签：${name}`,
    taggedCount: (n: number) => `${n} 篇文章`,
    postsCount: (n: number) => `共 ${n} 篇文章`,
    older: '下一篇',
    newer: '上一篇',
    backHome: '返回首页',
    translated: 'English version',
    notFoundTitle: '页面不存在',
    notFoundText: '你要找的页面可能已经被移动或删除。',
    archiveTitle: '归档',
    tagsTitle: '标签',
    aboutTitle: '关于',
    publishedOn: '发布于',
    updatedOn: '更新于',
    rss: 'RSS 订阅',
    comments: '评论',
    commentsNote: '评论由 GitHub Discussions 提供，登录 GitHub 后即可参与。',
  },
  en: {
    htmlLang: 'en',
    nav: { weekly: 'Field Notes', archive: 'Archive', tags: 'Tags', about: 'About' },
    skip: 'Skip to content',
    themeToDark: 'Switch to dark mode',
    themeToLight: 'Switch to light mode',
    searchOpen: 'Search posts',
    searchTitle: 'Search posts',
    searchPlaceholder: 'Search titles, descriptions, tags…',
    searchEmpty: 'No matching posts',
    searchLoading: 'Loading…',
    searchHint: 'Type a keyword to start',
    searchKeys: '↑↓ select · Enter open · Esc close',
    searchResults: (n: number) => `${n} result${n === 1 ? '' : 's'}`,
    switchTo: '中文',
    switchToShort: '中',
    minutes: (n: number) => `${n} min read`,
    newest: 'Latest posts',
    allPosts: 'All posts',
    tag: (name: string) => `Tag: ${name}`,
    taggedCount: (n: number) => `${n} post${n === 1 ? '' : 's'}`,
    postsCount: (n: number) => `${n} post${n === 1 ? '' : 's'} in total`,
    older: 'Older post',
    newer: 'Newer post',
    backHome: 'Back to home',
    translated: '中文版本',
    notFoundTitle: 'Page not found',
    notFoundText: 'The page you are looking for may have moved or been removed.',
    archiveTitle: 'Archive',
    tagsTitle: 'Tags',
    aboutTitle: 'About',
    publishedOn: 'Published',
    updatedOn: 'Updated',
    rss: 'RSS feed',
    comments: 'Comments',
    commentsNote: 'Comments are powered by GitHub Discussions. Sign in with GitHub to join.',
  },
} as const;

export function getLabels(lang: Lang) {
  return labels[lang];
}
