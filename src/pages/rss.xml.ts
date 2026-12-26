import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getPosts, articlePath, SITE_NAME, SITE_DESCRIPTION } from '../lib/site';
export const GET: APIRoute = async ({ site }) => rss({
  title: SITE_NAME, description: SITE_DESCRIPTION, site: site!,
  items: (await getPosts(false)).map(post => ({
    title: post.data.title, description: post.data.description,
    pubDate: post.data.date, link: articlePath(post.id),
  })),
});
