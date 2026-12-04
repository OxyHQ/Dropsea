/**
 * Dropsea's web Worker. The export is one `index.html` plus files, and the asset server answers
 * a miss with a 404 (`not_found_handling = "none"`). This runs for `/` and for every miss: the
 * home page gets its own head and words, a screen of the app (`app-routes.generated.json`) gets
 * the shell, and anything else is a 404. A missing file is never answered with HTML.
 */
import patterns from './app-routes.generated.json';
import { renderHome } from './document.js';

/** Expo Router's own matchers for `app/` (`scripts/generate-app-routes.js`). */
const APP_ROUTES = patterns.map((pattern) => new RegExp(pattern));

/** A path under the export's folders, or one that ends in a file name. */
const FILE_PATH = /^\/(_expo|assets|\.well-known)\/|\.[^/]+$/;

/**
 * The shell, as the home page, a screen of the app or a page that is not there. The 404 is
 * still the shell, so the app draws its own not-found screen.
 */
async function page(request, env, kind) {
  const shell = await env.ASSETS.fetch(new Request(new URL('/', request.url)));
  if (!shell.ok) return shell;
  const html = await shell.text();
  const headers = new Headers(shell.headers);
  // The asset's validator describes the shell, not this page.
  headers.delete('content-length');
  headers.delete('etag');
  if (kind !== 'home') headers.set('x-robots-tag', 'noindex, nofollow');
  if (kind === 'missing') headers.set('cache-control', 'no-store');
  const body = kind === 'home' ? renderHome(html) : html;
  return new Response(request.method === 'HEAD' ? null : body, {
    status: kind === 'missing' ? 404 : 200,
    headers,
  });
}

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (pathname === '/') return page(request, env, 'home');
      if (APP_ROUTES.some((route) => route.test(pathname))) return page(request, env, 'app');
      if (!FILE_PATH.test(pathname)) return page(request, env, 'missing');
    }
    return new Response('Not Found', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  },
};
