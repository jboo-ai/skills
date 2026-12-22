#!/usr/bin/env node
// Checks, the way Jboo reads them, the three things a listing needs from the app's own address:
// the ownership file, headers that let Jboo frame the app, and a front page that describes itself.
//   node check-listing.mjs <app URL> <app id> [jboo origin]
//   node check-listing.mjs <app URL> [jboo origin]      (before the app exists in Jboo: no ownership file yet)
// A failed page load or requested file check exits 1. Metadata and framing are advisory.
const HELP = `Checks what a Jboo listing needs from an app's own address, the way Jboo reads it: the ownership file,
headers that let Jboo show the app in a frame, and a front page with a title, a description and a picture.

usage: node check-listing.mjs <app URL> [app id] [jboo origin] [--json]

  <app URL>      the address people open, path included. https, or http on localhost.
  [app id]       also checks <origin>/.well-known/jboo-app.txt for this app. Leave it out when the app
                 is not in Jboo yet, or when its domain was verified another way.
  [jboo origin]  the Jboo that has to be allowed to frame the app.
  --json         prints one JSON object: status, and every check with its status and message.

examples:
  node check-listing.mjs https://your-app.example https://app.jboo.ca
  node check-listing.mjs http://localhost:3000/play your-app-id https://app.jboo.ca --json

exit codes: 0 the page and the ownership file passed (framing, metadata and cover only warn)
            1 the page or the ownership file failed
            2 wrong arguments

It requests only the app's address, changes nothing, and cannot tell whether a review will pass.
Needs Node.js 18.17 or later.`;
if (process.argv.slice(2).some((arg) => arg === '--help' || arg === '-h')) {
  console.log(HELP);
  process.exit(0);
}
const json = process.argv.slice(2).includes('--json');
const args = process.argv.slice(2).filter((arg) => arg !== '--json');
const appArg = args[0];
// The second argument is the app id, unless it is an address: then there is no app id yet and it is Jboo's address.
const [appId, jbooArg] = args[1] && /^https?:\/\//i.test(args[1]) ? [null, args[1]] : [args[1] ?? null, args[2]];
const usage = 'usage: node check-listing.mjs <app URL> [app id] [jboo origin] [--json]   (--help explains each part)';
function usageError(message) {
  if (json) console.log(JSON.stringify({ version: 1, status: 'invalid_arguments', submissionStatus: 'not_checked', checks: [], message }));
  else console.error(message);
  process.exit(2);
}
// Kept inline so this script still runs as a single downloaded file. See shared/developer-address.ts.
function hasPrivateLinkData(raw, depth = 0) {
  // A public address can include filters and language. Never put a bearer link on a listing.
  let url;
  try { url = new URL(raw, 'https://example.invalid/'); } catch { return true; }
  if (url.username || url.password || /(?:jboo?_sk_[a-z0-9]{40}|eyJ[\w-]{8,}\.[\w-]{4,}\.[\w-]{6,})/i.test(raw)) return true;
  const hash = url.hash.slice(1);
  const fragment = hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : hash;
  for (const params of [url.searchParams, new URLSearchParams(fragment)]) {
    for (const [name, value] of params) {
      if (!value) continue;
      const key = name.toLowerCase().replace(/[\s._\-[\]]/g, '');
      if (/^(?:token|accesstoken|idtoken|refreshtoken|authtoken|session|sessionid|sessionkey|sessiontoken|auth|authorization|bearer|password|passwd|apikey|apisecret|secret|clientsecret|secretkey|privatekey|passwordresettoken|resettoken|signature|sig|x(?:amz|goog)(?:credential|securitytoken|signature)|jbootoken|jbotoken|shtoken)$/.test(key)) return true;
      if (key === 'code' && (params.has('state') || params.has('iss') || value.length >= 16)) return true;
      if (key === 'key' && value.length >= 16) return true;
      if (depth < 2 && /[?#]|^https?:/i.test(value) && hasPrivateLinkData(value, depth + 1)) return true;
    }
  }
  return false;
}

// The preflight requests only the public URL supplied by the developer. Do not accept credentials or fragments.
// The requested page may use public query parameters (e.g. ?lang=en), but never print them.
function isWebAddress(value, originOnly = false) {
  if (!URL.canParse(value) || /[\u0000-\u001f\u007f#\\]/.test(value)) return false;
  const url = new URL(value);
  if (hasPrivateLinkData(value) || (originOnly && (url.pathname !== '/' || url.search))) return false;
  return url.protocol === 'https:' || (url.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname));
}
if (!isWebAddress(appArg) || (appId !== null && !/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(appId))
  || (jbooArg !== undefined && !isWebAddress(jbooArg, true)) || args.length > (appId ? 3 : 2)) {
  usageError(usage);
}
const app = new URL(appArg);
const origin = app.origin;
const jboo = jbooArg ? new URL(jbooArg).origin : null;
const line = `jboo-app=${appId}`;
// Jboo also takes the file and the line an app set up under the product's earlier names (Jbo, StudyHub) has.
const NAMES = ['jboo-app', 'jbo-app', 'studyhub-app'];
let failed = false;
const checks = new Map();
const marks = { passed: 'OK  ', failed: 'FAIL', warning: 'NOTE', skipped: '--  ' };
function report(check, status, message, print = true) {
  checks.set(check, { check, status, message });
  if (!json && print) console.log(`${marks[status]}  ${message}`);
}

// Use the same byte limit as the verifier, including for a host that serves its HTML fallback.
async function readPrefix(response, limit) {
  const reader = response.body?.getReader();
  if (!reader) return '';
  const chunks = [];
  let remaining = limit;
  try {
    while (remaining > 0) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = value.subarray(0, remaining);
      chunks.push(chunk);
      remaining -= chunk.byteLength;
    }
  } finally { await reader.cancel(); }
  return Buffer.concat(chunks).toString('utf8');
}

if (!appId) report('ownership_file', 'skipped', 'Ownership file check skipped. Confirm ownership in the developer console before submission.');
else {
  const deadline = AbortSignal.timeout(8000);
  let found = null, problem = null;
  for (const name of NAMES) {
    if (deadline.aborted) break;
    const url = `${origin}/.well-known/${name}.txt`;
    try {
      const res = await fetch(url, { redirect: 'manual', headers: { accept: 'text/plain' }, signal: deadline });
      if (res.status !== 200) {
        problem ??= `${url} answered ${res.status}. The file must answer directly with 200.`;
        await res.body?.cancel();
        continue;
      }
      const lines = (await readPrefix(res, 64 * 1024)).split(/\r?\n/).map((l) => l.trim());
      const held = NAMES.map((n) => `${n}=${appId}`).find((l) => lines.includes(l));
      if (held) { found = { url, held }; break; }
      problem ??= `${url} does not hold the line ${line}`;
    } catch { problem ??= `${url} could not be read.`; }
  }
  if (!found) { failed = true; report('ownership_file', 'failed', problem ?? 'Ownership check timed out.'); }
  else report('ownership_file', 'passed', `${found.url} holds ${found.held}`);
}

/** Whether one source of a frame-ancestors list lets this Jboo in: any origin, its scheme, a wildcard over its name, or its origin. */
const covers = (source, host) => {
  const token = source.toLowerCase();
  if (token === "'none'" || token === "'self'") return false;
  if (token === '*' || token === 'http:') return true;
  if (token === 'https:') return host.protocol === 'https:';
  try {
    const name = (token.includes('://') ? token.slice(token.indexOf('://') + 3) : token).split('/')[0];
    if (name.startsWith('*.')) return host.hostname.toLowerCase().endsWith(name.slice(1));
    return new URL(token.includes('://') ? token : `${host.protocol}//${token}`).origin === host.origin;
  } catch { return false; }
};

// Examine each redirect *before* issuing the next request. A preview server on a different port is another app.
async function readPage() {
  const signal = AbortSignal.timeout(8000);
  let target = app;
  for (let count = 0; count <= 4; count++) {
    const res = await fetch(target, { headers: { accept: 'text/html' }, signal, redirect: 'manual', credentials: 'omit' });
    if (res.ok) return res;
    await res.body?.cancel();
    const location = res.headers.get('location');
    if (![301, 302, 303, 307, 308].includes(res.status) || !location || !URL.canParse(location, target)) {
      throw new Error(`HTTP ${res.status}`);
    }
    const next = new URL(location, target);
    const www = !app.port && !next.port && next.protocol === 'https:' &&
      (next.hostname === `www.${app.hostname}` || app.hostname === `www.${next.hostname}`);
    if (!isWebAddress(next.href) || (next.origin !== origin && !www)) {
      throw new Error('redirect leaves this app. Check the final public URL directly.');
    }
    target = next;
  }
  throw new Error('too many redirects');
}

// 2 and 3. The front page: may Jboo frame it, and does it say what it is?
try {
  const res = await readPage();
  const landed = new URL(res.url);
  report('page', 'passed', 'The app page answered successfully on its own host.', false);
  // As browsers do, and as Jboo does when it drafts the app page: a frame-ancestors list decides, every such list
  // (there is one for each policy sent) has to let Jboo in, and X-Frame-Options counts only when there is none.
  const lists = (res.headers.get('content-security-policy') || '').split(/[;,]/).map((d) => d.trim())
    .filter((d) => /^frame-ancestors(\s|$)/i.test(d)).map((d) => d.split(/\s+/).slice(1));
  // Without the Jboo origin only a list that lets every https site in can be called open.
  const host = jboo ? new URL(jboo) : new URL('https://jboo.invalid');
  const shut = lists.find((sources) => !sources.some((s) => covers(s, host)));
  const xfo = (res.headers.get('x-frame-options') || '').split(',')[0].trim().toUpperCase();
  const elsewhere = /^ALLOW-FROM\s/.test(xfo) && !covers(xfo.replace(/^ALLOW-FROM\s+/, ''), host);
  if (shut) report('framing', 'warning', `frame-ancestors does not explicitly allow ${jboo ?? 'Jboo'}. Add the Jboo origin, or turn "Web instant play" off in the console.`);
  else if (!lists.length && (xfo === 'DENY' || xfo === 'SAMEORIGIN' || elsewhere)) report('framing', 'warning', `X-Frame-Options stops Jboo showing the app in a frame on the web. Send Content-Security-Policy: frame-ancestors 'self' ${jboo ?? '<the Jboo origin>'} in its place, or turn "Web instant play" off in the console.`);
  else report('framing', 'passed', 'the front page may be shown in a frame by Jboo');
  const html = await readPrefix(res, 400_000);
  const has = (re) => re.test(html);
  // The icon is not looked for: an app page in Discover shows the cover picture, and takes no icon from the page.
  const missing = [
    !has(/<title[^>]*>\s*[^<\s]/i) && 'no <title>',
    !has(/<meta[^>]+(name=["']description["']|property=["']og:description["'])/i) && 'no description (meta description or og:description)',
  ].filter(Boolean);
  if (missing.length) report('metadata', 'warning', `the front page has ${missing.join(' and ')}. Jboo drafts the app page from these.`);
  else report('metadata', 'passed', 'the front page has a title and a description');
  const image = /<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/i.exec(html)?.[1] ?? /<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i.exec(html)?.[1];
  let picture = null;
  try { picture = image ? new URL(image.trim(), landed) : null; } catch { /* not an address */ }
  if (!image) report('cover', 'warning', 'the front page has no og:image. Check the drafted cover in the console.');
  else if (!picture || !/^https?:$/.test(picture.protocol) || picture.username || picture.password) report('cover', 'warning', 'Use a public picture URL without credentials for og:image.');
  else if (picture.search || picture.hash || picture.origin !== origin) report('cover', 'warning', 'Check that og:image is public, approved and free of private parameters.');
  else if (!/^https:\/\//i.test(image)) report('cover', 'passed', `the front page has a picture (og:image), which Jboo reads as ${picture.origin + picture.pathname}. A whole https address is what other readers of og:image expect.`);
  else report('cover', 'passed', 'the front page has a picture (og:image)');
} catch (e) { failed = true; report('page', 'failed', `the app page could not be read: ${e.message}`); }

if (json) {
  for (const check of ['framing', 'metadata', 'cover']) {
    if (!checks.has(check)) report(check, 'skipped', 'The app page could not be read.');
  }
  console.log(JSON.stringify({
    version: 1,
    status: failed ? 'failed' : 'passed',
    submissionStatus: 'not_checked',
    message: 'This preflight reads the site from this machine. The developer console verifies the deployed public address and tracks submission and review.',
    checks: [...checks.values()],
  }));
}
process.exitCode = failed ? 1 : 0;
