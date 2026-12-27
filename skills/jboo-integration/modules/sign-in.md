# Sign in with Jboo

Users sign in to your own site with their Jboo account, over OAuth 2.0 and OpenID Connect (OIDC). The user's sub is the same as inside Jboo.

| | |
| --- | --- |
| **You add** | A few lines of code in your page |
| **Works in** | Your own site, Desktop app, Web version |
| **Needs first** | [`listing`](listing.md) |
| **People are asked to allow** | `openid` |
| **In the console** | Integrations & AI → Sign in with Jboo: nothing for a pop-up at your app's address; Redirect addresses for a full-page sign-in. |
| **Shortest version** | `<div data-jboo-signin data-scope="openid"></div>` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/sign-in.md, https://jboo.ca/docs/sign-in-server.md

---

Task: add "Sign in with Jboo" to this app's own website, using OAuth 2.0 authorization code with PKCE and OpenID Connect.

Endpoints (also in https://app.jboo.ca/.well-known/openid-configuration):
- authorize: https://app.jboo.ca/api/connect/authorize/start
- token: https://app.jboo.ca/api/connect/oauth/token (form-encoded; client auth by HTTP Basic or client_id + client_secret in the body, one of the two; public clients send client_id only, with PKCE)
- userinfo: https://app.jboo.ca/api/connect/oauth/userinfo
- JWKS: https://app.jboo.ca/.well-known/jwks.json (ID tokens are RS256)
- revoke: https://app.jboo.ca/api/connect/oauth/revoke, introspect: https://app.jboo.ca/api/connect/oauth/introspect

Start with openid. Only request profile for a name or picture. Scopes: openid (sub), profile (name, preferred_username, picture, profile), email (email, email_verified), friends (also needed to read a leaderboard of the person's friends), presence, invites, notifications, saves, widgets, achievements, leaderboards, offline_access (refresh tokens). Email requires a purpose in Sign-in and a separate choice. Keep the app usable with neither email field. Check sharing on the server and handle email.revoked. Ask only for what the app uses.

Keep the current registered callbacks. Get the developer's approval before removing one, as removal ends the credentials tied to it. Consent is separate for each redirect and popup destination. On consent_required, offer a sign-in button instead of retrying silently. End local sessions separately when access ends.

For a connected app with accounts, pair this with "Identify users in Jboo". Keep the site form visible by default, pin the SDK and handle cancellation. Use the optional login action for standalone website cookies. Offer Continue once on launch and support verified linking of existing accounts. The data-jboo-account component and createAccountLink handle both entries. Let Jboo show the account picker before linking if no name was shared. Store only a cookie digest. Read cookies only without an Authorization header and pass the stored sessionHash for automatic rechecks. For private requests use accounts.check(req, readCookie). Return 503 if retry is true, then 401 for a missing user. Keep the session on 401 or 503. Follow the account-link section of the server sign-in guide. If implementing the protocol directly, follow the checks below.

Build it the way that fits this codebase:
A. The SDK in the page and one request from the server. It is the shortest way and needs no secret key; choose it unless the project already signs people in through an OpenID Connect library, or must keep every Jboo token out of the browser (then B).
   1. On the page load the SDK, <script src="https://app.jboo.ca/sdk/jboo-app.js" data-app="YOUR-APP-ID" data-navigation="manual" referrerpolicy="no-referrer"></script>, and put <div data-jboo-signin data-scope="openid"></div> where the button goes, or call Jboo.signIn({ scope: 'openid' }) from a click on a button of the app's own. It opens a Jboo pop-up, runs PKCE, and resolves { accessToken, idToken, user, scope, expiresAt }; the drawn button raises a "jboo:signin" event with the same object as event.detail. It rejects with an Error that carries a code, such as "popup_blocked", "cancelled" (the pop-up was closed) or "access_denied". Inside Jboo the same call shows Jboo's consent over the app instead of a pop-up.
   2. Send accessToken to this app's server as Authorization: Bearer <token>, and have the server ask Jboo who it is for before it starts a session: GET https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/me with that header answers { sub, name and picture (only with the "profile" scope), ent, via: "sign-in", expires_at (seconds since 1970), scopes }. Require via === "sign-in", a nonempty sub and the openid scope on this OAuth login route. Check the request origin, tie login to this browser session and refuse redirects on credentialed fetches. 401 code "invalid_token" and 403 code "wrong_app" both mean nobody is signed in. Jboo.user in the page is checked by nobody: show it, never decide from it.
   3. Find or create the local user by (provider "jboo", sub). Link to an existing account only when the person proves they own it; never by email alone, and only use email when email_verified is true.
   4. The access token lasts an hour, and the SDK keeps the sign-in for the tab: await Jboo.getAccessToken() gives a valid token or null, and Jboo.signOut() revokes it. Where pop-ups are a problem (phones), Jboo.signIn({ scope, mode: 'redirect' }) leaves the page, and await Jboo.handleRedirect() on load finishes the sign-in when it comes back.
B. The code exchanged on the server, so that no Jboo token reaches the browser: use the project's existing OpenID Connect / OAuth library if it has one (openid-client, Auth.js/NextAuth custom OIDC provider, passport-openidconnect, authlib, omniauth, etc.), configured with issuer https://app.jboo.ca, client_id YOUR-APP-ID, client_secret from JBOO_SECRET_KEY, PKCE S256 on, response_type code. Otherwise implement it directly:
   1. /auth/jboo/login: create state, nonce and a PKCE verifier; keep them in a short-lived, HttpOnly, SameSite=Lax cookie or the session; redirect to authorize with client_id, redirect_uri, response_type=code, scope, state, nonce, code_challenge, code_challenge_method=S256.
   2. /auth/jboo/callback: reject duplicate parameters or a code with an error. Require single-use state and iss = https://app.jboo.ca even on denial. Exchange the code with redirect_uri, code_verifier and the client secret only at the configured issuer, without redirects. Validate the ID token (RS256 from JWKS by kid, typ JWT, iss = https://app.jboo.ca, aud and azp = YOUR-APP-ID, exp, iat, nonce, at_hash for the access token). Keep callback queries, headers, tokens and identity out of logs and AI chats.
   3. Find or create the local user as in A.3.
   4. Keep tokens server-side. Only ask for offline_access if ongoing access is needed. Serialize refresh and keep the replacement token. End the local session and revoke on sign-out or account switch.

Console settings (My apps → YOUR-APP-ID → Integrations & AI → Sign in with Jboo): a pop-up sign-in needs none on a page of the app's own address or of the origin the developer verified; any other origin goes under "More origins for pop-up sign-in and the SDK". A redirect sign-in and B need the exact address the sign-in returns to under "Redirect addresses": https, or http://localhost while developing.

When you are done, check each of these and say how you checked it:
- [ ] A new person can sign in, a returning person lands on the same local account (same sub).
- [ ] The server starts a session only from what Jboo answered about the token (the /me request) or from an id_token it checked, never from what the page says about the person.
- [ ] A token Jboo refuses (401) and one made for another app (403) sign nobody in. With B: changing the state or replaying a code is refused, and an id_token with a wrong aud, iss, nonce or signature is refused.
- [ ] Sign-out revokes the Jboo token and ends the local session.
- [ ] The client secret, where one is used, never reaches the browser.
