# Webhooks

Signed events that Jboo sends to your server. For example: someone adding your app, a sign-in grant, an accepted invite, an unlocked achievement, notifications turned off.

| | |
| --- | --- |
| **You add** | Code on your server |
| **Works in** | Your server |
| **Needs first** | [`listing`](listing.md) |
| **People are asked to allow** | Nothing |
| **In the console** | Integrations & AI → Webhooks: set your endpoint URL and choose the events. |
| **Shortest version** | `POST /your/webhook   Jboo-Signature: t=…,v1=…` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/webhooks.md

---

Task: receive Jboo's events on this app's server.

1. Use an existing route convention for POST /jboo/webhooks. Bound the request size. Read the raw bytes before any JSON parsing. Never log the body, signatures or secrets.
2. Verify the signature header: Jboo-Signature-Rotation when it is there, "t=<unix seconds>,v1=<hex>,v1=<hex>" (sent for a while after the developer replaces the signing secret: one signature by the new secret, one by the old), otherwise Jboo-Signature, "t=<unix seconds>,v1=<hex>". Reject duplicate or malformed headers. On an existing Node.js server, reuse its HTTP client or use the optional single file https://app.jboo.ca/sdk/node/1.2.0/jboo-server.mjs. Before use check SHA-256 02f1ac3ba2c1b1e5b1d29a833c094689e87acb701c528ea128321e330da9bcfc. Keep it beside the server adapter, outside public assets. No npm install, root config change or new service. If chosen, import readWebhook from './jboo-server.mjs'. Pass { appId, secret: process.env.JBOO_WEBHOOK_SECRET, rawBody, headers } and reject null. Otherwise compute HMAC-SHA256 with the webhook signing secret (env JBOO_WEBHOOK_SECRET, shown in the console under Webhooks) over the string "<t>.<raw body>", compare in constant time with each v1 (one match is enough), and refuse when |now − t| > 300 seconds.
3. The body is { id, type, version, created, app, data }. Check app === "YOUR-APP-ID", version === 1 and the subscribed event type. Ignore unknown fields in data. Record the work durably once per (app, id) using the existing queue or database, return 2xx within 10 seconds after recording or recognizing a duplicate, and return 503 if it fails. Jboo retries failures after 10 s, 1 min, 5 min, 30 min, 2 h, 6 h, 12 h and 24 h, so handle the same id more than once without doing it twice (store processed ids). An address that takes nothing for 3 days has its deliveries turned off until the developer turns them back on in the console; events from that time are not sent later.
4. Events and data: purchase.created { sub, ent: "owned", gift } (someone added the app to their library or was given it; the sub is the one their launch token will carry, and they may not have opened the app yet), purchase.refunded { sub, reason } (they no longer have it), app.reviewed { what: "app" | "revision", approved, note, status }, grant.created { sub, scopes }, grant.revoked { sub } (stop acting for them; drop stored tokens), user.data_deleted { sub } (delete what you keep for them), invite.sent / invite.accepted / invite.declined { invite_id, from, to, room_code } (only while both people share invites and keep this app visible, never proof of access to a room), achievement.unlocked { sub, achievement }, leaderboard.score { sub, leaderboard, score }, widget.added / widget.removed { sub, widget, placement }, notifications.enabled / notifications.disabled { sub } (the person turned this app's notifications on or off: after disabled, sending to them is refused with 403), test { message }.
5. Show the developer where to set the HTTPS endpoint in My apps → YOUR-APP-ID → Integrations & AI → Webhooks. Test with "Send a test event" before subscribing to the few events in use. Do not silently change the address, remove subscriptions or rotate the secret. Changing an address or removing an event stops the corresponding retries.

When you are done, check each of these and say how you checked it:
- [ ] A tampered body, wrong secret or stale timestamp is refused with 400/401.
- [ ] Only the expected app and version are accepted. A valid test event returns 204 without logging private data.
- [ ] Receiving the same event twice has no extra effect.
- [ ] grant.revoked and user.data_deleted remove what they should.
