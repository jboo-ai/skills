# Preset widgets

A widget users can place on their profile. Jboo draws it from a preset and the data you send.

| | |
| --- | --- |
| **You add** | A few lines of code in your page |
| **Works in** | Desktop app, Web version, Your own site, Your server |
| **Needs first** | [`launch`](launch.md) |
| **People are asked to allow** | Nothing |
| **In the console** | Integrations & AI → Widgets: add a widget and choose a preset. |
| **Shortest version** | `await Jboo.widgets.update('wins', { value: 42, label: 'Wins' });` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/widgets.md, https://jboo.ca/docs/widgets-reference.md

---

Task: give people a ready-made widget for their Jboo profile, drawn by Jboo from data this app sends. (For a fully custom look, use the module "Custom widgets" instead.)

1. In the developer console (My apps → YOUR-APP-ID → Integrations & AI → Widgets) create a widget with a key, a name, the sizes it comes in (1x1, 2x1, 2x2, 3x1, 3x2, 3x3, 4x2, 4x4, 6x2, 6x3; WxH grid cells), and one of these kinds. The data each accepts (anything else is refused):
   - stat ("Number" in the console): { value: number|string, label?, unit?, trend?: 'up'|'down'|'flat', delta?, caption?, items?: [{ label, value }] (≤4), path? }
   - progress ("Progress"): { title?, items: [{ label, value, max, caption? }] (1–4), path? }
   - list ("List"): { title?, items: [{ title, subtitle?, value?: string, image?: https URL, path? }] (≤8), empty?, path? }
   - room ("Rooms"): { title?, rooms: [{ roomCode, name, players?, maxPlayers?, status?: 'open'|'full'|'playing' }] (≤4), empty? }
   - image ("Picture"): { src: https URL, alt, caption?, path? }
   - leaderboard ("Leaderboard"): { title? } and nothing else; it shows the owner and their friends on the leaderboard chosen for the widget in the console.
   "path" is where a press on the widget opens the app.
2. Send data for one person: Jboo.widgets.update(key, data) from a page, or PUT https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/users/{sub}/widgets/{key} with { "data": ... } and the secret key. For everyone at once: PUT https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/widgets/{key}. Up to 8 KB.
3. Send it when the underlying numbers change, not on a timer.

When you are done, check each of these and say how you checked it:
- [ ] The widget appears with real data on a test account's profile.
- [ ] Invalid data is caught by a test before it reaches Jboo.
