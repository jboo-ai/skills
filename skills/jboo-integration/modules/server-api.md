# Platform API

An HTTP API your server calls with a secret key. It reads and writes a user's data by sub: rich presence, saves, widgets, achievements, scores and invites.

| | |
| --- | --- |
| **You add** | Code on your server |
| **Works in** | Your server |
| **Needs first** | [`launch`](launch.md) |
| **People are asked to allow** | Nothing |
| **In the console** | Integrations & AI → Secret keys: create a secret key for your server. It is shown once. |
| **Shortest version** | `GET /api/platform/v1/apps/YOUR-APP-ID/users/SUB   (Authorization: Bearer <secret key>)` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/platform-api.md, https://jboo.ca/docs/api-basics.md

---

Task: connect the existing backend to just the Jboo operations this app needs.

On an existing Node.js server, reuse its HTTP client or use the optional single file https://app.jboo.ca/sdk/node/1.2.0/jboo-server.mjs. Before use check SHA-256 02f1ac3ba2c1b1e5b1d29a833c094689e87acb701c528ea128321e330da9bcfc. Keep it beside the server adapter, outside public assets. No npm install, root config change or new service. Import createJbooServer from './jboo-server.mjs' if chosen. Pass jbooUrl, appId and a server-only secretKey only when needed. Never fall back to a secret key for a missing user token. For a targeted notification require a nonempty recipient list. Omitting to requests a broadcast.

1. Two ways to call: as a person, with Authorization: Bearer <their access token from Sign in with Jboo, or the launch token inside Jboo>, on https://app.jboo.ca/api/platform/v1/me/...; as the app, with Authorization: Bearer <secret key>, on https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/... and https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/users/{sub}/... .
2. Operations for a person: GET /me (app-specific sub. An actual launch includes name and picture. OAuth needs profile for either, and for preferred_username and profile), GET /me/friends (friends who use the app; "friends" scope), PUT|DELETE /me/activity, GET /me/saves, GET|PUT|DELETE /me/saves/{slot}, PUT|DELETE /me/widgets/{key}, GET /me/achievements, POST /me/achievements/{key}, POST /me/achievements/{key}/progress { value }, POST /me/leaderboards/{key}, GET|POST /me/invites, POST /me/invites/{id}/accept|decline. GET /leaderboards/{key} (add ?scope=friends for the person's friends; "friends" scope).
3. App-only: POST https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/users/{sub}/notifications { title (≤120), body? (≤300), path?, topic?, tag?, quiet? } sends the person a Jboo notification, and POST https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/notifications sends one to many; both need the person to have allowed the app's notifications, and are limited to 20 a day per person (module "Notifications" has the whole of it: topics, the permission prompt, sending to many). PUT|DELETE https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/widgets/{key} (data for everyone), GET https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/leaderboards/{key}, GET https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/entitlements/{sub}.
4. Errors: always JSON { error, code } — invalid_token, invalid_api_key, invalid_name, insufficient_scope (+ scope), unknown_user, not_friends, version_conflict (+ current), conflict, invalid_widget_data, too_large, rate_limited (+ retryAfter seconds, and a Retry-After header), read_only, server_error. Answers carry RateLimit-Limit, RateLimit-Remaining and RateLimit-Reset. On 429 wait retryAfter seconds; retry 5xx and 409 conflict with backoff; never retry any other 4xx unchanged.
5. Keep the adapter in one small module (a function per operation, the base URL and key from configuration) so tests can mock it, and keep the question of who a token is for (GET https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/me with the token as the Bearer, no key), the ID-token check and the webhook signature check in the same module.

When you are done, check each of these and say how you checked it:
- [ ] The client reads the secret key from JBOO_SECRET_KEY only, and a wrong or ended key (401, code "invalid_api_key") is reported as a configuration problem, not retried.
- [ ] Every call has a test with a mocked response, including an error.
- [ ] Notifications are only sent for people who allowed them, and not more than needed.
