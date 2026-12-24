import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_CONFIG } from '../config/site';
import { getPostSlug, getPublishedPosts } from '../lib/posts';

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();

  return rss({
    title: `${SITE_CONFIG.title} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
    site: context.site ?? SITE_CONFIG.url,
    customData: `<language>${SITE_CONFIG.htmlLang}</language>`,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description,
      link: `/posts/${getPostSlug(post.id)}/`,
      categories: [...post.data.categories, ...post.data.tags],
    })),
  });
}
