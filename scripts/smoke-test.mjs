import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';

const base = (process.env.BASE_PATH || '/').replace(/\/$/, '');
const read = path => readFile(join('dist', path), 'utf8');
const home = await read('index.html');
const article = await read('writing/designing-my-own-ai-software-factory/index.html');
assert.ok(home.includes('Engineering leader building with'));
assert.ok(home.includes('tomasz-portrait.webp'));
assert.ok(home.includes('data-typewriter'));
assert.ok(home.includes(base + '/writing/designing-my-own-ai-software-factory/'));
assert.ok(!home.includes('/writing/engineering-leadership/'), 'Draft articles must be excluded');
assert.ok(article.includes('In this article'));
assert.ok(article.includes('GitHub Issue'));
assert.ok(article.includes('flow-node'), 'Design diagram must remain rendered');
assert.ok(article.includes('The most important lesson came from a failed test'));
assert.ok(!article.includes('demo.maxencewolff.com'));
for (const path of ['about/index.html','privacy/index.html','404.html','rss.xml','robots.txt','sitemap-index.xml','sitemap-0.xml','images/tomasz-portrait.webp']) await access(join('dist',path));
await assert.rejects(access('dist/writing/agent-workflows/index.html'));
const rss = await read('rss.xml');
assert.ok(rss.includes('Designing My Own AI Software Factory'));
assert.ok(!rss.includes('agentic workflows</title>'));
const sitemap = await read('sitemap-0.xml');
assert.ok(sitemap.includes('designing-my-own-ai-software-factory'));
assert.ok(!sitemap.includes('engineering-leadership'));
if (process.env.SITE_URL && new URL(process.env.SITE_URL).hostname !== 'tomaszpilat.com') {
  assert.ok(home.includes('noindex, follow'));
  assert.ok(!home.includes('static.cloudflareinsights.com'));
}
console.log('PASS: home, portrait, article, diagram, draft filtering, RSS, sitemap, routes');
