import type { APIRoute } from 'astro';
import { pathFor } from '../lib/site';
export const GET: APIRoute = ({ site }) => new Response(
  'User-agent: *\nAllow: /\nSitemap: ' + new URL(pathFor('sitemap-index.xml'), site).href + '\n',
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
);
