#!/usr/bin/env node
// A stand-in for Jboo, so an app's server can be exercised without Jboo. It hands out launch tokens, the good ones and
// the ones a server must refuse, and answers the two ways a server finds out who a token is for: by asking
// (GET /api/platform/v1/apps/<app id>/me with the token as Bearer) and by checking the signature against the key set
// it publishes (/.well-known/jwks.json).
//
//   node dev-jboo.mjs --app <app id> [--port 8787] [--lang en|zh]
//
// Then start the app's server with JBOO_URL=http://localhost:8787 and JBOO_APP_ID=<app id>, and ask for tokens:
//
//   curl -s "http://localhost:8787/token"              a good one: someone who has the app in their library
//   curl -s "http://localhost:8787/token?ent=free"     someone who opened it without adding it
//   curl -s "http://localhost:8787/token?bad=expired"  each of these must be refused
//                                                       (asked about them, this answers 401, or 403 for bad=aud):
//       bad=expired     run out            bad=aud    made for another app     bad=iss    from another Jboo
//       bad=key         signed by someone else, under the same key id          bad=typ    an ID token, not a launch token
//       bad=hs256       HS256, with the public key used as its secret          bad=none   not signed at all
//
//   curl -s "http://localhost:8787/token?name="        someone who has not shared their name with the app: it is empty
//
//   Other parameters: sub (default dev-user-1), name (Dev Player), ent (owned | free | developer),
//   with ent=free the token's gate: free and paid (comma-separated paths) and rest (free | paid, default free),
//   ttl (1 to 600 seconds, default 600).
//
// The key is made when this starts and kept only in memory: nothing here is a secret, and nothing it signs is
// accepted by a real Jboo or by a server pointed at one. It proves the app's own check, not anything about Jboo.
import crypto from 'node:crypto';
import http from 'node:http';

const HELP = {
  en: `A stand-in for Jboo on this machine, to test how an app's server finds out who a launch token is for.
It runs until it is stopped, listens on 127.0.0.1 only, and nothing it signs is accepted by a real Jboo.

usage: node dev-jboo.mjs --app <app id> [--port 8787] [--lang en|zh]

Start the app's server with JBOO_URL=http://localhost:8787 and JBOO_APP_ID=<app id>, then:

  GET /token                                 a good token: someone who has the app in their library
  GET /token?ent=free                        someone who opened it without adding it
  GET /token?name=                           someone who has not shared their name with the app
  GET /token?bad=<reason>                    a token the server must refuse. <reason> is one of
                                             expired, aud, iss, key, typ, hs256, none
  GET /api/platform/v1/apps/<app id>/me      who the Bearer token is for, answered the way Jboo does
  GET /.well-known/jwks.json                 the public key, for a server that checks signatures itself

/token also takes sub, name, ent (owned, free, developer), ttl (1 to 600 seconds) and, with ent=free,
the gate: free, paid (comma-separated paths) and rest (free, paid).

--lang is the language of what it prints here, en or zh; without it, the computer's. What it answers to requests
does not change with it.

example:
  node dev-jboo.mjs --app your-app-id
  curl -s "http://localhost:8787/token?bad=expired"

exit codes: 2 wrong arguments. Needs Node.js 18.17 or later.`,
  zh: `在这台电脑上充当 Jboo，用来测试应用的服务器怎样查出启动令牌代表谁。
它一直运行到你停掉为止，只监听 127.0.0.1。它签发的令牌，真正的 Jboo 一律不认。

用法：node dev-jboo.mjs --app <应用 ID> [--port 8787] [--lang en|zh]

启动应用的服务器时设置 JBOO_URL=http://localhost:8787 和 JBOO_APP_ID=<应用 ID>，然后请求：

  GET /token                                 正常的令牌：应用库里有这个应用的人
  GET /token?ent=free                        没有加入应用库就打开的人
  GET /token?name=                           没有把名字分享给应用的人，名字是空的
  GET /token?bad=<原因>                      服务器必须拒绝的令牌。<原因> 是下面之一：
                                             expired、aud、iss、key、typ、hs256、none
  GET /api/platform/v1/apps/<应用 ID>/me     Bearer 令牌代表谁，回答和 Jboo 一样
  GET /.well-known/jwks.json                 公钥，给自己验签的服务器用

/token 还接受 sub、name、ent（owned、free、developer）、ttl（1 到 600 秒）；ent=free 时还有
gate 的内容：free、paid（用逗号分隔的路径）和 rest（free、paid）。

--lang 是它在这里输出的语言，en 或 zh；不写时跟随电脑的语言。它对请求的回答不随语言变。

例子：
  node dev-jboo.mjs --app your-app-id
  curl -s "http://localhost:8787/token?bad=expired"

退出码：2 参数不对。需要 Node.js 18.17 或更高版本。`,
};

const args = process.argv.slice(2);
const langAt = args.indexOf('--lang');
const asked = langAt < 0 ? undefined : args.splice(langAt, 2)[1] ?? '';
const lang = ['en', 'zh'].includes(asked) ? asked : /^zh\b/i.test(Intl.DateTimeFormat().resolvedOptions().locale) ? 'zh' : 'en';
/** One message in the language of this run. */
const say = (en, zh) => (lang === 'zh' ? zh : en);
if (args.includes('--help') || args.includes('-h')) { console.log(HELP[lang]); process.exit(0); }
const value = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : fallback; };
const app = value('app');
const port = Number(value('port', '8787'));
if ((asked !== undefined && asked !== lang) || !app || !/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(app) || !Number.isInteger(port) || port < 1 || port > 65535) {
  console.error(say('usage: node dev-jboo.mjs --app <app id> [--port 8787] [--lang en|zh]   (--help explains what it answers)', '用法：node dev-jboo.mjs --app <应用 ID> [--port 8787] [--lang en|zh]   （它回答什么，见 --help）'));
  process.exit(2);
}

const origin = `http://localhost:${port}`;
const pair = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const stranger = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const kid = crypto.randomBytes(8).toString('hex');
const jwk = pair.publicKey.export({ format: 'jwk' });
const jwks = { keys: [{ kty: jwk.kty, n: jwk.n, e: jwk.e, kid, use: 'sig', alg: 'RS256' }] };
const b64 = (v) => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');
const paths = (text) => String(text || '').split(',').map((p) => p.trim()).filter(Boolean);

const BAD = ['expired', 'aud', 'iss', 'key', 'typ', 'hs256', 'none'];
/** What a launch token's header says it is. It keeps the spelling it had when the product was called Jbo. */
const LAUNCH_TYPE = 'jbo-launch+jwt';

/** What a launch token allows without the person being asked: the `scopes` the real answer carries for one. */
const LAUNCH_SCOPES = ['openid', 'presence', 'saves', 'widgets', 'achievements', 'leaderboards'];

/** What the real GET /apps/<id>/me answers for a token: 200 and who it is, 403 for another app's token, 401 otherwise. */
function whoIs(appId, authorization) {
  const refuse = (status, code, error) => ({ status, body: { error, code } });
  const given = /^Bearer\s+(.+)$/i.exec(authorization || '')?.[1]?.trim() || '';
  const parts = given.split('.');
  if (parts.length !== 3 || parts.some(s => !/^[\w-]+$/.test(s) || Buffer.from(s, 'base64url').toString('base64url') !== s)) {
    return refuse(401, 'invalid_token', 'Expected a signed token.');
  }
  const [h, p, sig] = parts;
  let header, claims;
  try { header = JSON.parse(Buffer.from(h, 'base64url').toString('utf8')); claims = JSON.parse(Buffer.from(p, 'base64url').toString('utf8')); } catch { /* not a token */ }
  const signed = header?.alg === 'RS256' && header.typ === LAUNCH_TYPE && header.kid === kid && sig
    && crypto.verify('RSA-SHA256', Buffer.from(`${h}.${p}`), pair.publicKey, Buffer.from(sig, 'base64url'));
  if (!signed || typeof claims?.exp !== 'number' || claims.exp * 1000 <= Date.now() || claims.iss !== origin) {
    return refuse(401, 'invalid_token', 'That token is not valid: it has expired, was revoked, or was not issued by this server.');
  }
  if (claims.aud !== appId) return refuse(403, 'wrong_app', 'That token was made for another app.');
  return { status: 200, body: { sub: claims.sub, name: claims.name, picture: null, ent: claims.ent, ...(claims.ent === 'free' ? { gate: claims.gate } : {}), via: 'launch', jti: claims.jti, expires_at: claims.exp, scopes: LAUNCH_SCOPES } };
}

function token(q) {
  const bad = q.get('bad') || '';
  if (bad && !BAD.includes(bad)) return { status: 400, text: `bad is one of: ${BAD.join(', ')}\n` };
  const ent = q.get('ent') || 'owned';
  if (!['owned', 'free', 'developer'].includes(ent)) return { status: 400, text: 'ent is owned, free or developer\n' };
  const ttl = Number(q.get('ttl') || 600);
  if (!Number.isSafeInteger(ttl) || ttl < 1 || ttl > 600) return { status: 400, text: 'ttl must be 1 to 600 seconds\n' };
  const now = Math.floor(Date.now() / 1000);
  const iat = bad === 'expired' ? now - ttl - 60 : now;
  const claims = {
    iss: bad === 'iss' ? 'https://another-jboo.example' : origin,
    aud: bad === 'aud' ? 'another-app' : app,
    sub: q.get('sub') || 'dev-user-1',
    // ?name= with nothing after it is somebody who has not shared their name with the app.
    name: q.get('name') ?? 'Dev Player',
    ent,
    ...(ent === 'free' ? { gate: { free: paths(q.get('free')), paid: paths(q.get('paid')), rest: q.get('rest') === 'paid' ? 'paid' : 'free' } } : {}),
    iat,
    exp: iat + ttl,
    jti: crypto.randomBytes(12).toString('base64url'),
  };
  const header = { alg: bad === 'hs256' ? 'HS256' : bad === 'none' ? 'none' : 'RS256', typ: bad === 'typ' ? 'JWT' : LAUNCH_TYPE, kid };
  const head = `${b64(header)}.${b64(claims)}`;
  let signature;
  if (bad === 'none') signature = '';
  else if (bad === 'hs256') signature = crypto.createHmac('sha256', pair.publicKey.export({ type: 'spki', format: 'pem' })).update(head).digest('base64url');
  else signature = crypto.sign('RSA-SHA256', Buffer.from(head), bad === 'key' ? stranger.privateKey : pair.privateKey).toString('base64url');
  return { status: 200, text: `${head}.${signature}\n` };
}

http.createServer((req, res) => {
  // A local signing simulator is for the developer's test process. Never expose it to arbitrary browser origins.
  if (req.headers.host !== `localhost:${port}` && req.headers.host !== `127.0.0.1:${port}`) return res.writeHead(403).end();
  if (req.headers.origin && !/^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/.test(req.headers.origin)) return res.writeHead(403).end();
  if (!URL.canParse(req.url, origin) || !/^\/(?!\/)/.test(req.url)) return res.writeHead(400).end();
  const url = new URL(req.url, origin);
  if (req.headers.origin) res.setHeader('access-control-allow-origin', req.headers.origin);
  res.setHeader('vary', 'Origin');
  res.setHeader('x-content-type-options', 'nosniff');
  if (req.method === 'GET' && url.pathname === '/.well-known/jwks.json') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'public, max-age=300' });
    res.end(JSON.stringify(jwks));
  } else if (req.method === 'GET' && url.pathname === '/token') {
    const out = token(url.searchParams);
    res.writeHead(out.status, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' });
    res.end(out.text);
  } else if (req.method === 'GET' && /^\/api\/platform\/v1\/apps\/[^/]+\/me$/.test(url.pathname)) {
    const id = url.pathname.split('/')[5];
    if (!/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(id)) return res.writeHead(400).end();
    const out = whoIs(id, req.headers.authorization);
    res.writeHead(out.status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify(out.body));
  } else {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('This is a stand-in for Jboo. It signs test tokens (/token), says who one is for (/api/platform/v1/apps/<app id>/me) and publishes its keys (/.well-known/jwks.json). Nothing else of Jboo is here.\n');
  }
}).listen(port, '127.0.0.1', () => {
  console.log(say(`Stand-in Jboo for app ${app} on ${origin}`, `正在 ${origin} 充当 Jboo，应用是 ${app}`));
  console.log(`  ${say('start your server with:  ', '启动你的服务器：')}JBOO_URL=${origin} JBOO_APP_ID=${app}`);
  console.log(`  ${say('a good token:            ', '正常的令牌：    ')}curl -s "${origin}/token"`);
  console.log(`  ${say('ones to refuse:          ', '要拒绝的令牌：  ')}curl -s "${origin}/token?bad=expired"   (${BAD.join(' | ')})`);
  console.log(`  ${say('who a token is for:      ', '令牌代表谁：    ')}curl -s ${origin}/api/platform/v1/apps/${app}/me -H "Authorization: Bearer <${say('token', '令牌')}>"`);
});
