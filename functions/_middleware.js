// Security headers for everything + secret-path admin page.
import { ADMIN_HTML } from '../src/adminHtml.js';

const BASE_CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' blob:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'";
const ADMIN_CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'";

function secure(res, csp, noindex, pathname) {
  const r = new Response(res.body, res);
  r.headers.set('Content-Security-Policy', csp);
  r.headers.set('X-Content-Type-Options', 'nosniff');
  r.headers.set('X-Frame-Options', 'DENY');
  r.headers.set('Referrer-Policy', 'no-referrer');
  r.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  r.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  if (pathname === '/sw.js') { r.headers.set('Cache-Control', 'no-cache'); r.headers.set('Service-Worker-Allowed', '/'); }
  if (noindex) { r.headers.set('X-Robots-Tag', 'noindex, nofollow'); r.headers.set('Cache-Control', 'no-store'); }
  return r;
}

export async function onRequest(ctx) {
  const { request, env, next } = ctx;
  const url = new URL(request.url);
  const secret = env.ADMIN_PATH;
  if (secret && secret.length >= 12 && url.pathname.replace(/\/+$/, '') === '/' + secret && request.method === 'GET') {
    return secure(new Response(ADMIN_HTML, { headers: { 'content-type': 'text/html; charset=utf-8' } }), ADMIN_CSP, true);
  }
  const res = await next();
  return secure(res, BASE_CSP, url.pathname.startsWith('/api/'), url.pathname);
}
