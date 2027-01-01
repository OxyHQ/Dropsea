import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import generate from '../scripts/generate-app-routes.js';
import patterns from '../worker/app-routes.generated.json';
import worker from '../worker/index.js';
import { stringsFor } from '../lib/strings';
import { ECOSYSTEM_LINKS, HOME, HOME_URL } from '../worker/pages.js';

const read = (file) => readFileSync(path.join(import.meta.dir, '..', file), 'utf8');
const SHELL = read('public/index.html');
const env = {
  ASSETS: {
    fetch: async () => new Response(SHELL, { headers: { 'content-type': 'text/html' } }),
  },
};
const get = (pathname) => worker.fetch(new Request(new URL(pathname, HOME_URL)), env);

describe('the web Worker', () => {
  test('knows the screens app/ has now', () => {
    expect(patterns).toEqual(generate.appRoutePatterns());
  });

  test('gives the home page its own head and words', async () => {
    const response = await get('/');
    const html = await response.text();
    expect(response.status).toBe(200);
    expect(response.headers.get('x-robots-tag')).toBeNull();
    expect(html.match(/<h1>/g)).toHaveLength(1);
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html).toContain(`<title>${HOME.title}</title>`);
    expect(html.match(/property="og:title"/g)).toHaveLength(1);
    expect(html).toContain('<meta name="description"');
    expect(html).toContain(`<link rel="canonical" href="${HOME_URL}">`);

    const words = html
      .match(/<main[\s\S]*<\/main>/)?.[0]
      .replace(/<style>[\s\S]*?<\/style>/, '')
      .replace(/<[^>]+>/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
    expect(words?.length).toBeGreaterThanOrEqual(150);

    const data = JSON.parse(html.match(/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? '');
    expect(data['@graph'].map((node) => node['@type'])).toEqual([
      'Organization',
      'WebSite',
      'SoftwareApplication',
    ]);
  });

  test('hides the prerender from JS-enabled browsers via a head style, keeps it for noscript', async () => {
    const response = await get('/');
    const html = await response.text();

    // The SEO text content must still be present (for crawlers).
    expect(html).toContain(`<h1>${HOME.heading}</h1>`);
    expect(html).toContain(`<p>${HOME.intro}</p>`);

    // The prerender-hide style must appear in <head>, before <body.
    const headEnd = html.indexOf('</head>');
    const bodyStart = html.indexOf('<body');
    const headSection = html.slice(0, bodyStart);
    const hideStyle =
      headSection.includes('id="seo-prerender-hide"') &&
      headSection.includes('display:none!important');
    expect(hideStyle).toBe(true);

    // The noscript override must also be present.
    expect(headSection).toContain('<noscript>');
    expect(headSection).toContain('#static-home{display:block!important}');

    // The prerender element uses the correct id.
    expect(html).toContain('id="static-home"');
  });

  test('links Mention and Oxy from the home page footer, followable', async () => {
    const html = await (await get('/')).text();
    const anchors = [...html.matchAll(/<a\b[^>]*>[^<]*<\/a>/g)].map((match) => match[0]);
    expect(anchors).toEqual([
      '<a href="https://mention.org/">Mention</a>',
      '<a href="https://oxy.so/">Built by Oxy</a>',
    ]);
    expect(anchors.join('')).not.toMatch(/nofollow/i);
    expect(html.match(/href="https:\/\/oxy\.so\/"/g)).toHaveLength(1);
  });

  test('words the footer links as the app does, in every language it speaks', () => {
    const english = stringsFor('en').footer;
    expect(ECOSYSTEM_LINKS.map((link) => link.label)).toEqual([
      english.mention,
      english.builtByOxy,
    ]);
    const spanish = stringsFor('es').footer;
    expect(spanish.builtByOxy).not.toBe(english.builtByOxy);
  });

  test('serves a screen of the app unindexed, without the home page words', async () => {
    for (const pathname of ['/cloud', '/photos', '/albums/al1', '/tags/v1.2', '/files?uri=x']) {
      const response = await get(pathname);
      expect([pathname, response.status]).toEqual([pathname, 200]);
      expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow');
      expect(await response.text()).toBe(SHELL);
    }
  });

  test('answers an unknown page and a missing file with a 404', async () => {
    const unknown = await get('/nope');
    expect(unknown.status).toBe(404);
    expect(unknown.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    for (const pathname of ['/missing.png', '/_expo/static/js/web/gone.js', '/.well-known/x']) {
      const response = await get(pathname);
      expect([pathname, response.status]).toEqual([pathname, 404]);
      expect(response.headers.get('content-type')).toStartWith('text/plain');
    }
  });
});

describe('crawler files', () => {
  test('list the home page, as its canonical spells it', () => {
    const locations = [...read('public/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)];
    expect(locations.map((match) => match[1])).toEqual([HOME_URL]);
    expect(read('public/robots.txt')).toContain(`Sitemap: ${HOME_URL}sitemap.xml`);
  });

  test('keep every screen of a person’s files out of crawling', () => {
    const screens = readdirSync(path.join(import.meta.dir, '../app/(browser)'))
      .filter((name) => name !== 'index.tsx' && name !== '_layout.tsx')
      .map((name) => `Disallow: /${name.replace(/\.tsx$/, '')}`);
    const robots = read('public/robots.txt').split('\n');
    expect(robots.filter((line) => screens.includes(line)).sort()).toEqual(screens.sort());
  });
});
