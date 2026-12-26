import { getCollection } from 'astro:content';

export const SITE_NAME = 'Tomasz Piłat — Engineering Notes';
export const SITE_DESCRIPTION = 'Notes on software engineering, leadership and AI.';
export function pathFor(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return base + '/' + path.replace(/^\//, '');
}
export function articlePath(id: string): string {
  return pathFor('writing/' + id + '/');
}
export async function getPosts(includeDrafts = import.meta.env.DEV) {
  return (await getCollection('blog', ({ data }) => includeDrafts || !data.draft))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
export function readingTime(body = ''): number {
  return Math.max(1, Math.ceil(body.trim().split(/\s+/).length / 220));
}
export const formatDate = (date: Date) =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
