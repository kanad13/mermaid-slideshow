/**
 * Post-deploy smoke test for live https://mermaid-slides.com on Cloudflare Workers.
 * Excluded from offline `npm run validate:all` so CI PR checks never depend on live DNS or external network state.
 *
 * Usage: npm run smoke:site
 */
import assert from 'node:assert/strict';

const ORIGIN = process.env.BASE_URL || 'https://mermaid-slides.com';

function checkSecurityHeaders(res, label) {
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff', `${label}: missing X-Content-Type-Options: nosniff`);
  assert.equal(res.headers.get('x-frame-options'), 'DENY', `${label}: missing X-Frame-Options: DENY`);
  assert.equal(res.headers.get('referrer-policy'), 'no-referrer', `${label}: missing Referrer-Policy: no-referrer`);
  assert.ok((res.headers.get('strict-transport-security') || '').includes('max-age=31536000'), `${label}: missing HSTS`);
  assert.ok((res.headers.get('content-security-policy') || '').includes("frame-ancestors 'none'"), `${label}: missing frame-ancestors none`);
}

const rootRes = await fetch(`${ORIGIN}/`);
assert.equal(rootRes.status, 200, 'GET / must return 200');
checkSecurityHeaders(rootRes, 'GET /');
const rootHtml = await rootRes.text();
assert.ok(!/GitHub Pages/i.test(rootHtml), 'GET / HTML must not mention GitHub Pages');

const assetMatch = /\/assets\/[^"']+\.js/.exec(rootHtml);
assert.ok(assetMatch, 'GET / must reference a hashed /assets/*.js bundle');
const assetRes = await fetch(`${ORIGIN}${assetMatch[0]}`);
assert.equal(assetRes.status, 200, `GET ${assetMatch[0]} must return 200`);
assert.ok((assetRes.headers.get('cache-control') || '').includes('immutable'), `GET ${assetMatch[0]} must set immutable Cache-Control`);

const guidesRes = await fetch(`${ORIGIN}/guides/`);
assert.equal(guidesRes.status, 200, 'GET /guides/ must return 200');
checkSecurityHeaders(guidesRes, 'GET /guides/');
const guidesHtml = await guidesRes.text();
assert.ok(!/GitHub Pages/i.test(guidesHtml), 'GET /guides/ must not mention GitHub Pages');

const llmsRes = await fetch(`${ORIGIN}/llms.txt`);
assert.equal(llmsRes.status, 200, 'GET /llms.txt must return 200');
assert.ok(!/GitHub Pages/i.test(await llmsRes.text()), 'GET /llms.txt must not mention GitHub Pages');

const headersFileRes = await fetch(`${ORIGIN}/_headers`);
assert.equal(headersFileRes.status, 404, 'GET /_headers must return 404 (not publicly served)');

const notFoundRes = await fetch(`${ORIGIN}/nonexistent-page-check`);
assert.equal(notFoundRes.status, 404, 'GET /nonexistent-page-check must return 404');
checkSecurityHeaders(notFoundRes, 'GET /nonexistent-page-check');
assert.ok((await notFoundRes.text()).includes('Page not found'), 'GET /nonexistent-page-check must serve 404.html');

for (const wwwUrl of ['https://www.mermaid-slides.com/', 'http://www.mermaid-slides.com/']) {
  const res = await fetch(wwwUrl, { redirect: 'manual' });
  assert.equal(res.status, 301, `${wwwUrl} must return 301`);
  assert.equal(res.headers.get('location'), `${ORIGIN}/`, `${wwwUrl} must redirect to ${ORIGIN}/`);
}

console.log(`Live smoke test passed for ${ORIGIN}.`);
