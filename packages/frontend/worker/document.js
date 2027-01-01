/**
 * The export is one `index.html` (`web.output: "single"`), served for every screen. What only
 * the home page has (its head and the words readable without the app) is written into that
 * shell here.
 */
import { ECOSYSTEM_LINKS, HOME, HOME_URL } from './pages.js';

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://oxy.so/#organization',
      name: 'Oxy',
      url: 'https://oxy.so',
    },
    {
      '@type': 'WebSite',
      '@id': `${HOME_URL}#website`,
      name: 'Dropsea',
      url: HOME_URL,
      description: HOME.description,
      publisher: { '@id': 'https://oxy.so/#organization' },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${HOME_URL}#app`,
      name: 'Dropsea',
      url: HOME_URL,
      description: HOME.description,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Web',
      publisher: { '@id': 'https://oxy.so/#organization' },
    },
  ],
};

// The social image and the Twitter card type are already in `public/index.html`.
// Hide the prerendered SEO content from JS-enabled browsers (prevents paint flash)
// while keeping it visible for crawlers / noscript clients.
const HEAD_TAGS = [
  `<style id="seo-prerender-hide">#static-home{display:none!important}</style>`,
  `<noscript><style>#static-home{display:block!important}</style></noscript>`,
  `<meta name="description" content="${HOME.description}">`,
  `<link rel="canonical" href="${HOME_URL}">`,
  '<meta property="og:site_name" content="Dropsea">',
  `<meta property="og:url" content="${HOME_URL}">`,
  `<meta property="og:title" content="${HOME.title}">`,
  `<meta property="og:description" content="${HOME.description}">`,
  '<meta property="og:locale" content="en_US">',
  `<meta name="twitter:title" content="${HOME.title}">`,
  `<meta name="twitter:description" content="${HOME.description}">`,
  `<script type="application/ld+json">${JSON.stringify(STRUCTURED_DATA)}</script>`,
].join('');

/**
 * Inside `#root`, so React replaces it when it mounts; the export's reset stops the body
 * scrolling, so it scrolls itself. The prerender is hidden by CSS in the `<head>` on every
 * page with JS (no paint flash) and shown for noscript crawlers.
 */
const HOME_BODY = `<main id="static-home"><style>
#static-home{flex:1;overflow-y:auto;padding:40px 24px;font-family:system-ui,sans-serif;line-height:1.6;background:#f7ebf0;color:#1f031d}
#static-home>*{max-width:640px;margin-left:auto;margin-right:auto}
#static-home h1{font-size:32px;line-height:1.2;font-weight:700}
#static-home h2{font-size:20px;font-weight:600;margin-top:24px}
#static-home p{margin-top:8px}
#static-home footer{display:flex;gap:16px;margin-top:32px}
#static-home footer a{color:inherit}
@media (prefers-color-scheme:dark){#static-home{background:#1f031d;color:#f7ebf0}}
</style><h1>${HOME.heading}</h1><p>${HOME.intro}</p>${HOME.sections
  .map(({ title, text }) => `<h2>${title}</h2><p>${text}</p>`)
  .join('')}<footer>${ECOSYSTEM_LINKS.map(
  ({ href, label }) => `<a href="${href}">${label}</a>`,
).join('')}</footer></main>`;

/** The shell as the home page. */
export function renderHome(shell) {
  return shell
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${HOME.title}</title>`)
    .replace(/<meta property="og:title"[^>]*>/, '')
    .replace('</head>', `${HEAD_TAGS}</head>`)
    .replace('<div id="root"></div>', `<div id="root">${HOME_BODY}</div>`);
}
