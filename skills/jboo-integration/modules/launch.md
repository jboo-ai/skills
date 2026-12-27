# Identify users in Jboo

Users are signed in when they open your app in Jboo, with no password or sign-up form. Your server passes the launch token to Jboo in one request and learns the user's sub and entitlement.

| | |
| --- | --- |
| **You add** | Your page and your server |
| **Works in** | Desktop app, Web version |
| **Needs first** | [`listing`](listing.md) |
| **People are asked to allow** | Nothing |
| **Shortest version** | `GET /api/platform/v1/apps/YOUR-APP-ID/me   (Authorization: Bearer <the token from Jboo.getToken()>)` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/identify-users.md, https://jboo.ca/docs/sdk.md, https://jboo.ca/docs/tokens.md

---

Task: make this app know who is using it when it is opened inside Jboo, where it runs in a frame (web) or a desktop view, and trust nothing the browser says about who that is.

1. Preserve existing version pins. For a reviewed, pinned file use https://app.jboo.ca/sdk/1.10.0/jboo-app.js with integrity="sha384-PB+gVre8vYvHDR5JH5QE3hi2wTc1JBkJfw1yYuVrzESB4bClqeit/N/tkin/iV5z" crossorigin="anonymous". Keep the digest and URL together. For automatic updates load the SDK once at the app's integration boundary, on the entry point that needs it: <script src="https://app.jboo.ca/sdk/jboo-app.js" data-app="YOUR-APP-ID" data-navigation="manual" referrerpolicy="no-referrer"></script>. Leave it out of frames the app makes of its own pages: there Jboo.embedded is true but this parent cannot answer a Jboo handshake. If the app sends a Content-Security-Policy, allow https://app.jboo.ca in script-src and connect-src. Guard every use, because the script can fail to load: if (window.Jboo?.embedded || window.Jboo?.launched) { ... }.
2. When Jboo.embedded is true, await Jboo.connect(). It resolves { mode, token, expiresAt (an ISO time), entitlement ("owned" | "free" | "developer"), app, sections, rest, roomCode, theme }. An entitlement describes the Jboo launch, not access to features on the app’s own website. It does not say who the person is: that is in the token, which only the server can trust. For legacy launches with Jboo.launched true and embedded false, skip connect() and use the token below. For an ordinary direct visit keep the existing sign-in.
3. For the specific Jboo identity request to this app's trusted backend only, const token = await Jboo.getToken() and send it as Authorization: Bearer <token>. getToken() is cheap: it hands back the token it holds and asks Jboo for a new one only when that one is about to run out. Do not keep a token in a variable of your own. (Jboo opens the app's address with the first token in the URL fragment, #jbo_token=...; the SDK reads it and removes it. The app never parses it.)
4. On the server, find out who the token is for by asking Jboo, before using anything the page said: GET https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/me with the header Authorization: Bearer <the token the page sent>. No secret, no key and no JWT library are needed. 200 answers { sub, name, picture, ent, gate (only when ent is "free"), via: "launch", jti (app launches only), expires_at (seconds since 1970), scopes }. Anything else means the person is not signed in: 401 code "invalid_token" (not a token of Jboo's, or run out) and 403 code "wrong_app" (a real token, made for another app) are both a plain "no". Treat 429 and 5xx as "try again", never as "yes".
   The app id in that address is what makes this safe: Jboo refuses a token that was made for any other app. Read the app id from JBOO_APP_ID and Jboo's address from JBOO_URL (neither is a secret); when either is missing, refuse every token and stop the server at start with a clear message.
5. If the page sends the token with each request, check it again before private reads or writes: access can be revoked before expires_at. If the app starts a session of its own from the launch and needs it to be one-time, the server can exchange the token first with POST https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/launch/exchange and the secret key: Jboo answers the first exchange and refuses any other, so start the session only after it succeeds.
   An offline signature check cannot see a disconnection or entitlement change. For display-only checks, it is a JWT that Jboo signs with RS256 (header { "alg": "RS256", "typ": "jbo-launch+jwt", "kid": "..." }), checked against https://app.jboo.ca/.well-known/jwks.json with RS256 only, typ === "jbo-launch+jwt", exp, iss === "https://app.jboo.ca" and aud === "YOUR-APP-ID"; its claims are sub, name, ent, gate (only when ent is "free") and exp, with no picture. Skipping the aud check there accepts tokens made for other apps, which is why asking Jboo is the default. To test without Jboo either way, the jboo-integration skill has a stand-in (scripts/dev-jboo.mjs) that answers both; without the skill, stub the fetch.
6. On this launch path require a nonempty sub, via === "launch" and jti in the /me response. Reject read_only. Set a timeout and reject redirects. With offline verification reject signed claims containing widget, viewer, size or wv. Keep widget data on its own endpoint. For apps with accounts, map issuer, app and sub to the local user ID. Support Sign in with Jboo on direct visits and verified account linking. Offer Continue once or let the person reauthenticate at the site and confirm what they will keep. Only a temporary account without another login may move into a verified one. Apps without accounts need only one qualifying feature.
7. To show who is signed in, ask this app's own server (it has the verified name), or await Jboo.me().
8. Inside a frame, browsers may block or partition cookies, localStorage, sessionStorage and IndexedDB. Do not rely on a cookie session there, and wrap storage access in try/catch so a refusal cannot stop the page.
9. Following Jboo's theme is a module of its own ("Theme matching"). Build it only if the developer asked for it.

When you are done, check each of these and say how you checked it:
- [ ] Opening the app inside Jboo signs the person in to this app without a password, and the same local records open after sign-in on the site.
- [ ] The app's own sign-in or name form is gone from the page once they are in. Look at the page as it is drawn: a CSS display rule keeps an element on screen that has the hidden attribute.
- [ ] A token Jboo refuses (401), one made for another app (403 "wrong_app"), and a Jboo that cannot be reached all leave the person signed out, and there is a test for each.
- [ ] A token sent with a request is checked again before private reads or writes. If the app starts its own session from a launch, it does so from the verified sub (and, when it uses the exchange, only after the exchange succeeded).
- [ ] The app still works when opened outside Jboo, and when the SDK script fails to load.
