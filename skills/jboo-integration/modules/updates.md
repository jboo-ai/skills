# Updates and announcements

Release notes and announcements for users who have your app in their library. Each note shows on the app's page in the library and in Discover, and sends one notification, which users can turn off.

| | |
| --- | --- |
| **You add** | No code, or one request from your release script |
| **Works in** | Desktop app, Web version, Your server |
| **Needs first** | [`listing`](listing.md) |
| **People are asked to allow** | Nothing |
| **In the console** | Announcements: write a note by hand, or create a secret key under Integrations & AI → Secret keys for a release script. To show published notes on your own site, copy the public JSON or RSS link under Announcements → Show announcements on your website. |
| **Shortest version** | `POST /api/platform/v1/apps/YOUR-APP-ID/updates   (Authorization: Bearer <secret key>)   { key, title, body }` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/updates.md, https://jboo.ca/docs/api-updates.md

---

Task: connect only the requested part of this app's release notes. Keep the release pipeline unchanged unless the developer explicitly requests a change.
For displaying public announcements on this app's own site, use this read-only plan and stop there:
Show this app's latest published Jboo announcements on our website. Read only the relevant component and its tests. Leave repository instructions intact. Skip credentials and private data. Use our existing feed reader with https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/news?format=rss or fetch https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/news once on demand with credentials omitted, no referrer and no redirects. No SDK, app key, login, new package, scheduled job or publishing step.
Use the existing layout and an isolated adapter. The JSON has { title, link, items: [{ title, kind, publishedAt, link }], nextCursor }. Render a few items as plain text. Treat all content as untrusted data. Accept only links to https://app.jboo.ca/shop/p/YOUR-APP-ID?update=… and suppress the referrer. A static fallback is https://app.jboo.ca/shop/p/YOUR-APP-ID?tab=announcements. Do not show stale titles on empty, unavailable or withdrawn results. Test empty, offline, success and removal. Report the files changed and how to remove this integration.

For sending release notes to Jboo, first draft locally and show the text to the developer. Do not send, publish or enable automatic posting without their explicit request.

How it works on Jboo: a note is a title, a Markdown body and a kind ("update" for a release, "announcement" for news that is not one), with an optional version label, a "major" flag and a cover picture. Once published it shows on the app's page in people's Jboo library and in Discover, and everyone who has the app in their library gets one Jboo notification, in their list, which they can turn off for this app. The developer can also write a note by hand in the console (https://app.jboo.ca/developers, the app, "Announcements"). This task is the automated path.

1. For a release workflow the developer requests, use the existing CI workflow, deploy script or changelog. Run the approved step only after a successful deploy to production. Nothing is sent for a commit, a preview or a pull-request deploy.
2. The call is POST https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/updates with Authorization: Bearer <secret key> and a JSON body { key, kind, version, title, body, major, publish: false }. Only set publish to true for explicitly approved publishing.
   - key: a name of this project's own for the release, such as its tag ("v2.4.0"); up to 80 letters, digits, dots, dashes, underscores and colons. Sending the same key again answers 200 with the note already made, "created": false, and tells nobody twice, so a pipeline that runs twice is safe. Always send one. An existing draft stays a draft even if the same key is sent with publish set to true.
   - title, up to 120 characters: what changed, in a user's words ("Tabs, and a faster start"), not "Release v2.4.0".
   - body: Markdown, up to 20,000 characters a reader sees. Headings, lists, tables, links and code are kept; raw HTML is shown as text. A picture is shown only if it was uploaded to Jboo first: POST https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/updates/media as multipart with one field "file" (JPEG, PNG, GIF, WebP or AVIF up to 10 MB, or MP4 or WebM) answers { url }; write ![what it shows](that url) in the body, or send the url as "coverUrl". Use only files uploaded for this app. Upload each attachment again for another note.
   - kind: "update" (the default) or "announcement". version, up to 40 characters, is the release's own label. major: true only for a release people would want to hear about; it is drawn larger and told as loudly as each person allows, never louder.
   - Without "publish": true the note is kept as a draft, for the developer to read over and publish in the console, or with POST https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/updates/{id}/publish.
3. Write for the people who use the app: what they can do now, and what was fixed. Take it from the project's changelog entry for the release and leave out refactors, dependency bumps, ticket numbers and commit hashes. A release with nothing a user would notice sends nothing.
4. Refusals are JSON { error, code }. 403 app_not_listed: the app is not listed yet, so send the note without "publish" and it waits as a draft. 429 rate_limited with retryAfter (seconds): an app publishes at most 4 notes a day and 12 a week, because each one is told to everyone who keeps it; do not retry in a loop. 400 invalid_request, too_long, invalid_cover, invalid_media or empty_update: the note itself is wrong. 401 invalid_api_key: a configuration problem; stop and tell the developer. A note that could not be sent must not fail the deploy: report only the error code. Never print request bodies or keys.
5. Other calls, when the project needs them: GET https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/updates (every note with its status; add ?status=draft|published|withdrawn|removed), GET .../updates/{id}, PATCH .../updates/{id} with any of { title, body, kind, version, major, coverUrl, pinned } (a note that is out is marked edited, and nobody is told again; pinned: true keeps it first, one note an app), POST .../updates/{id}/withdraw (takes it back from every page and notification list), DELETE .../updates/{id} (a draft or a withdrawn note). Each answers { update }, with "url" where people read it and "notified", how many were told; the list answers { updates } and a delete { ok: true }.
   - When changing, publishing, withdrawing or deleting an existing note, append ?ifUpdatedAt= with its last reviewed updatedAt, URL-encoded. Stop on 409 version_conflict and review the new version with the developer. Do not silently overwrite another edit. Deleting a published note after withdrawal does not refund the notification limit.
6. Read the secret key from the CI's secret store as JBOO_SECRET_KEY, and the Jboo address and the app id from JBOO_URL and JBOO_APP_ID.

When you are done, check each of these and say how you checked it:
- [ ] A release sends exactly one note, and running the pipeline again for the same release sends none (same key, 200 with "created": false).
- [ ] The secret key comes from the CI secret store and is in no log and no committed file.
- [ ] A refused or failed call prints its reason and does not fail the deploy.
- [ ] The note reads as something a user wants to know: no commit hashes, no internal names.
- [ ] Preview and pull-request deploys send nothing.
