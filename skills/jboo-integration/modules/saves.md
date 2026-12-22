# Cloud saves

Each user's progress is saved on Jboo's servers, with versions. It is available on any device, in the desktop app and the web version.

| | |
| --- | --- |
| **You add** | A few lines of code in your page |
| **Works in** | Desktop app, Web version, Your own site, Your server |
| **Needs first** | [`launch`](launch.md) |
| **People are asked to allow** | Nothing |
| **Shortest version** | `await Jboo.saves.save('campaign', progress);` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/cloud-saves.md

---

Task: keep each person's progress on Jboo's servers so it follows them between devices and between Jboo desktop and web.

1. Slots: up to 20 per person per app, names of letters, digits, ".", "_" and "-" starting with a letter or digit, 64 characters at most; each holds up to 64 KB of JSON.
2. Browser: await Jboo.saves.load(slot) → { slot, version, data, updatedAt } or null. await Jboo.saves.save(slot, data, { version }) → { version }. Pass the version you loaded (0 when the slot was empty): if the slot moved on since (another device saved), it rejects with code "version_conflict" and error.details.current holds the newer copy. Merge or ask the person, then save again with the new version. Jboo.saves.list(), Jboo.saves.remove(slot).
3. Jboo.saveCheckpoint(slot, data) → { ok, version } and Jboo.loadCheckpoint(slot) → { ok, data, version } are the simple form (last write wins) over the same slots; a refusal resolves { ok: false, error } instead of rejecting. Inside Jboo they fall back to a copy on the device when Jboo cannot be reached. When this person returns to the app online, Jboo retries against the last known cloud version. A changed cloud slot stays intact. Its conflicting device copy can be downloaded from Page options.
4. Server: GET/PUT/DELETE https://app.jboo.ca/api/platform/v1/me/saves/{slot} (person's token, "saves" scope) or https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/users/{sub}/saves/{slot} (secret key). PUT body { data, version }.
5. Save on meaningful events and when the page is hidden (visibilitychange). Jboo.saves.save(slot, data, { version, idempotencyKey }) accepts a unique crypto.randomUUID() per write. Keep the key only for retrying that same write by that user within 24 h. A conflict requires reloading and comparing the changes. Jboo.saves.page({ limit: 5 }) reads just the visible slot metadata.

When you are done, check each of these and say how you checked it:
- [ ] Progress made on one device shows on another.
- [ ] Two devices saving the same slot never lose the newer progress silently.
- [ ] Oversized or invalid saves are handled with a message, not a crash.
