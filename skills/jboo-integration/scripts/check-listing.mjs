#!/usr/bin/env node
// Checks, the way Jboo reads them, the three things a listing needs from the app's own address:
// the ownership file, headers that let Jboo frame the app, and a front page that describes itself.
//   node check-listing.mjs <app URL> <app id> [jboo origin]
//   node check-listing.mjs <app URL> [jboo origin]      (before the app exists in Jboo: no ownership file yet)
// A failed page load or requested file check exits 1. Metadata and framing are advisory.
const HELP = {
  en: `Checks what a Jboo listing needs from an app's own address, the way Jboo reads it: the ownership file,
headers that let Jboo show the app in a frame, and a front page with a title, a description and a picture.

usage: node check-listing.mjs <app URL> [app id] [jboo origin] [--json] [--lang en|zh]

  <app URL>      the address people open, path included. https, or http on localhost.
  [app id]       also checks <origin>/.well-known/jboo-app.txt for this app. Leave it out when the app
                 is not in Jboo yet, or when its domain was verified another way.
  [jboo origin]  the Jboo that has to be allowed to frame the app.
  --json         prints one JSON object: status, and every check with its status and message.
  --lang         the language of the messages, en or zh. Without it, the computer's. The fields and statuses of
                 --json are the same in both.

examples:
  node check-listing.mjs https://your-app.example https://app.jboo.ca
  node check-listing.mjs http://localhost:3000/play your-app-id https://app.jboo.ca --json

exit codes: 0 the page and the ownership file passed (framing, metadata and cover only warn)
            1 the page or the ownership file failed
            2 wrong arguments

It requests only the app's address, changes nothing, and cannot tell whether a review will pass.
Needs Node.js 18.17 or later.`,
  zh: `按 Jboo 读取的方式，检查上架对应用自己的网址有什么要求：验证文件、允许 Jboo 用框架显示应用的响应头，
以及有标题、简介和图片的首页。

用法：node check-listing.mjs <应用网址> [应用 ID] [Jboo 地址] [--json] [--lang en|zh]

  <应用网址>     用户打开的网址，包括路径。用 https；localhost 上可以用 http。
  [应用 ID]      同时检查 <网址的源>/.well-known/jboo-app.txt 里有没有这个应用。应用还没在 Jboo 里建好，
                 或者域名是用别的方式验证的，就不用写。
  [Jboo 地址]    要允许它用框架显示应用的那个 Jboo。
  --json         输出一个 JSON 对象：总的状态，以及每项检查的状态和说明。
  --lang         提示信息的语言，en 或 zh。不写时跟随电脑的语言。--json 的字段名和状态值不随语言变。

例子：
  node check-listing.mjs https://your-app.example https://app.jboo.ca
  node check-listing.mjs http://localhost:3000/play your-app-id https://app.jboo.ca --json

退出码：0 页面和验证文件都通过（嵌入、标题简介和图片只提醒）
        1 页面或验证文件没有通过
        2 参数不对

它只请求应用的网址，不改动任何东西，也不能判断审核会不会通过。
需要 Node.js 18.17 或更高版本。`,
};
const json = process.argv.slice(2).includes('--json');
const args = process.argv.slice(2).filter((arg) => arg !== '--json');
const langAt = args.indexOf('--lang');
const asked = langAt < 0 ? undefined : args.splice(langAt, 2)[1] ?? '';
const lang = ['en', 'zh'].includes(asked) ? asked : /^zh\b/i.test(Intl.DateTimeFormat().resolvedOptions().locale) ? 'zh' : 'en';
/** One message in the language of this run. */
const say = (en, zh) => (lang === 'zh' ? zh : en);
if (args.some((arg) => arg === '--help' || arg === '-h')) {
  console.log(HELP[lang]);
  process.exit(0);
}
const appArg = args[0];
// The second argument is the app id, unless it is an address: then there is no app id yet and it is Jboo's address.
const [appId, jbooArg] = args[1] && /^https?:\/\//i.test(args[1]) ? [null, args[1]] : [args[1] ?? null, args[2]];
const usage = say('usage: node check-listing.mjs <app URL> [app id] [jboo origin] [--json] [--lang en|zh]   (--help explains each part)',
  '用法：node check-listing.mjs <应用网址> [应用 ID] [Jboo 地址] [--json] [--lang en|zh]   （每一项的说明见 --help）');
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
if ((asked !== undefined && asked !== lang) || !isWebAddress(appArg) || (appId !== null && !/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(appId))
  || (jbooArg !== undefined && !isWebAddress(jbooArg, true)) || args.length > (appId ? 3 : 2)) {
  usageError(usage);
}
const app = new URL(appArg);
const origin = app.origin;
const jboo = jbooArg ? new URL(jbooArg).origin : null;
const line = `jboo-app=${appId}`;
// Jboo also takes the file and the line an app set up under the product's earlier name (Jbo) has.
const NAMES = ['jboo-app', 'jbo-app'];
let failed = false;
const checks = new Map();
const marks = lang === 'zh' ? { passed: '通过', failed: '失败', warning: '注意', skipped: '跳过' } : { passed: 'OK  ', failed: 'FAIL', warning: 'NOTE', skipped: '--  ' };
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

if (!appId) {
  report('ownership_file', 'skipped', say('Ownership file check skipped. Confirm ownership in the developer console before submission.',
    '没有检查验证文件。提交审核前，请在开发者控制台确认网址已经验证。'));
}
else {
  const deadline = AbortSignal.timeout(8000);
  let found = null, problem = null;
  for (const name of NAMES) {
    if (deadline.aborted) break;
    const url = `${origin}/.well-known/${name}.txt`;
    try {
      const res = await fetch(url, { redirect: 'manual', headers: { accept: 'text/plain' }, signal: deadline });
      if (res.status !== 200) {
        problem ??= say(`${url} answered ${res.status}. The file must answer directly with 200.`, `${url} 返回 ${res.status}。这个文件必须直接返回 200。`);
        await res.body?.cancel();
        continue;
      }
      const lines = (await readPrefix(res, 64 * 1024)).split(/\r?\n/).map((l) => l.trim());
      const held = NAMES.map((n) => `${n}=${appId}`).find((l) => lines.includes(l));
      if (held) { found = { url, held }; break; }
      problem ??= say(`${url} does not hold the line ${line}`, `${url} 里没有这一行：${line}`);
    } catch { problem ??= say(`${url} could not be read.`, `读不到 ${url}。`); }
  }
  if (!found) { failed = true; report('ownership_file', 'failed', problem ?? say('Ownership check timed out.', '检查验证文件超时。')); }
  else report('ownership_file', 'passed', say(`${found.url} holds ${found.held}`, `${found.url} 里有 ${found.held}`));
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
      throw new Error(say('redirect leaves this app. Check the final public URL directly.', '跳转到了别的网站。请直接检查最终的公开网址。'));
    }
    target = next;
  }
  throw new Error(say('too many redirects', '跳转次数太多'));
}

// 2 and 3. The front page: may Jboo frame it, and does it say what it is?
try {
  const res = await readPage();
  const landed = new URL(res.url);
  report('page', 'passed', say('The app page answered successfully on its own host.', '应用的页面在自己的域名上正常打开。'), false);
  // As browsers do, and as Jboo does when it drafts the app page: a frame-ancestors list decides, every such list
  // (there is one for each policy sent) has to let Jboo in, and X-Frame-Options counts only when there is none.
  const lists = (res.headers.get('content-security-policy') || '').split(/[;,]/).map((d) => d.trim())
    .filter((d) => /^frame-ancestors(\s|$)/i.test(d)).map((d) => d.split(/\s+/).slice(1));
  // Without the Jboo origin only a list that lets every https site in can be called open.
  const host = jboo ? new URL(jboo) : new URL('https://jboo.invalid');
  const shut = lists.find((sources) => !sources.some((s) => covers(s, host)));
  const xfo = (res.headers.get('x-frame-options') || '').split(',')[0].trim().toUpperCase();
  const elsewhere = /^ALLOW-FROM\s/.test(xfo) && !covers(xfo.replace(/^ALLOW-FROM\s+/, ''), host);
  if (shut) report('framing', 'warning', say(`frame-ancestors does not explicitly allow ${jboo ?? 'Jboo'}. Add the Jboo origin, or turn "Web instant play" off in the console.`,
    `frame-ancestors 没有写明允许 ${jboo ?? 'Jboo'}。加上 Jboo 的地址，或者在控制台关掉「网页即开即玩」。`));
  else if (!lists.length && (xfo === 'DENY' || xfo === 'SAMEORIGIN' || elsewhere)) report('framing', 'warning', say(`X-Frame-Options stops Jboo showing the app in a frame on the web. Send Content-Security-Policy: frame-ancestors 'self' ${jboo ?? '<the Jboo origin>'} in its place, or turn "Web instant play" off in the console.`,
    `X-Frame-Options 不让 Jboo 网页版用框架显示应用。改为发送 Content-Security-Policy: frame-ancestors 'self' ${jboo ?? '<Jboo 的地址>'}，或者在控制台关掉「网页即开即玩」。`));
  else report('framing', 'passed', say('the front page may be shown in a frame by Jboo', 'Jboo 可以用框架显示首页'));
  const html = await readPrefix(res, 400_000);
  const has = (re) => re.test(html);
  // The icon is not looked for: a draft takes none from the page. The developer adds one under Photos and video.
  const missing = [
    !has(/<title[^>]*>\s*[^<\s]/i) && say('no <title>', '标题（<title>）'),
    !has(/<meta[^>]+(name=["']description["']|property=["']og:description["'])/i) && say('no description (meta description or og:description)', '简介（meta description 或 og:description）'),
  ].filter(Boolean);
  if (missing.length) report('metadata', 'warning', say(`the front page has ${missing.join(' and ')}. Jboo drafts the app page from these.`, `首页缺少${missing.join('和')}。Jboo 用它们起草应用页面。`));
  else report('metadata', 'passed', say('the front page has a title and a description', '首页有标题和简介'));
  const image = /<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/i.exec(html)?.[1] ?? /<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i.exec(html)?.[1];
  let picture = null;
  try { picture = image ? new URL(image.trim(), landed) : null; } catch { /* not an address */ }
  if (!image) report('cover', 'warning', say('the front page has no og:image. Check the drafted cover in the console.', '首页没有 og:image。请在控制台检查草稿里的封面。'));
  else if (!picture || !/^https?:$/.test(picture.protocol) || picture.username || picture.password) report('cover', 'warning', say('Use a public picture URL without credentials for og:image.', 'og:image 要用公开的图片地址，不能带凭据。'));
  else if (picture.search || picture.hash || picture.origin !== origin) report('cover', 'warning', say('Check that og:image is public, approved and free of private parameters.', '请确认 og:image 是公开的、获准使用的，而且不带私密参数。'));
  else if (!/^https:\/\//i.test(image)) report('cover', 'passed', say(`the front page has a picture (og:image), which Jboo reads as ${picture.origin + picture.pathname}. A whole https address is what other readers of og:image expect.`,
    `首页有图片（og:image），Jboo 读到的地址是 ${picture.origin + picture.pathname}。其他读取 og:image 的地方要求写完整的 https 地址。`));
  else report('cover', 'passed', say('the front page has a picture (og:image)', '首页有图片（og:image）'));
} catch (e) { failed = true; report('page', 'failed', say(`the app page could not be read: ${e.message}`, `读不到应用的页面：${e.message}`)); }

if (json) {
  for (const check of ['framing', 'metadata', 'cover']) {
    if (!checks.has(check)) report(check, 'skipped', say('The app page could not be read.', '读不到应用的页面。'));
  }
  console.log(JSON.stringify({
    version: 1,
    status: failed ? 'failed' : 'passed',
    submissionStatus: 'not_checked',
    message: say('This preflight reads the site from this machine. The developer console verifies the deployed public address and tracks submission and review.',
      '这次检查是从这台电脑读取网站。部署后的公开网址由开发者控制台验证，提交和审核的状态也在那里看。'),
    checks: [...checks.values()],
  }));
}
process.exitCode = failed ? 1 : 0;
