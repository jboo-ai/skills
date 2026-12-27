# Custom widgets

A widget drawn from your own HTML and CSS template, in the grid sizes you choose. It runs no scripts.

| | |
| --- | --- |
| **You add** | A few lines of code in your page |
| **Works in** | Desktop app, Web version, Your own site, Your server |
| **Needs first** | [`launch`](launch.md) |
| **People are asked to allow** | Nothing |
| **In the console** | Integrations & AI → Widgets: the template, its sizes and example data. |
| **Shortest version** | `await Jboo.widgets.update('garden', { trees: 12, streak: 4 });` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/widgets-custom.md, https://jboo.ca/docs/widgets-tutorial.md, https://jboo.ca/docs/widgets-reference.md

The key `garden`, its sizes and its file names below are a sample. Before you build, agree on the widget's name, key and sizes with the developer, and use those everywhere the sample appears.

---

Task: design a Jboo widget for this app — "garden" (key "garden") — that people put on their Jboo profile to show what they have done in the app, and that shows other people why the app is worth getting. Think of iOS home-screen widgets: glanceable, beautiful, and different from a screenshot of the app.

How Jboo widgets work:
- The grid: a cell is 80×80 design pixels with 12 px between cells. A size is columns×rows. All sizes and their canvases:
  1x1  → 80×80 px
  2x1  → 172×80 px
  2x2  → 172×172 px
  3x1  → 264×80 px
  3x2  → 264×172 px
  3x3  → 264×264 px
  4x2  → 356×172 px
  4x4  → 356×356 px
  6x2  → 540×172 px
  6x3  → 540×264 px
  This widget comes in: 1x1 (80×80 px), 3x1 (264×80 px), 3x3 (264×264 px). Design each size on purpose (a 1x1 shows one number or one picture; a 3x1 is a strip; a 3x3 has room for a scene). Jboo draws the canvas at exactly that size and scales it as a whole, so use px, not vw/vh.
- What you write is one HTML template (48 KB at most) with a <style> block. Jboo fills it with this app's data using a Mustache subset and shows it in a sandboxed frame:
  {{name}} {{a.b}} — a value, always HTML-escaped (data can never become markup)
  {{#list}}…{{/list}} — repeat for each item of an array (inside, {{.}} is the item, or use its fields); or show once when the value is truthy
  {{^name}}…{{/name}} — show when the value is missing, false, 0, "" or an empty array
  {{! comment }}
- The <body> has classes for the size and theme: size-3x3, w3, h3 and theme-light or theme-dark. Style each size with selectors such as .w1 .detail { display: none } and dark mode with .theme-dark .card { ... }. A 1x1 has both w1 and h1, so write its rules with .size-1x1 (or after the one-row rules) to win over both. These CSS variables follow the viewer's Jboo theme: --jboo-paper, --jboo-card, --jboo-ink, --jboo-muted, --jboo-rule, --jboo-accent, --jboo-accent-ink, and --jboo-unit, --jboo-gap, --jboo-width, --jboo-height.
- Allowed: HTML, inline <style>, CSS animations and transitions, inline SVG, data: images, and images/fonts from this app's own origin and any origin added in the console. Google Fonts work via @import in <style>.
- Not allowed (refused when saving): <script>, <iframe>, <object>, <embed>, <meta>, <base>, <link>, <form> and form controls, on* event attributes, javascript: URLs. Nothing in the widget is clickable: a press anywhere opens the app at the data's "path" (or the app page for people who don't have the app).
- The data: one JSON object per person (or one for everyone), 16 KB at most. Include "path" (starting with "/") to choose where a press opens the app. Keep it small: send counts and the few items the design shows, not raw history.

Deliverables:
1. widgets/garden.html — the template, with a <style> block, designed for every size above in light and dark. Make it delightful and on-brand for this app; it is the app's advertisement on people's profiles.
2. widgets/garden.sample.json — realistic sample data (the console shows it until real data arrives).
3. Code that sends the data whenever it changes: from a page with Jboo.widgets.update('garden', data), or from the server with PUT https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/users/{sub}/widgets/garden body { "data": ... } and Authorization: Bearer <secret key>. Data for everyone at once: PUT https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/widgets/garden.
4. A small local preview page (widgets/preview.html) that renders the template with the sample data at every size in light and dark, using the same Mustache subset, so the design can be checked without Jboo.
5. Instructions for the developer: paste the template and the sample into the console (My apps → YOUR-APP-ID → Integrations & AI → Widgets → "garden", kind "Your design", sizes 1x1, 3x1, 3x3).

When you are done, check each of these and say how you checked it:
- [ ] Every chosen size looks intentional at its exact canvas size, in light and dark.
- [ ] No forbidden tag or attribute is used; all text comes through {{…}} so it is escaped.
- [ ] Images load only from the app's own origin or data: URLs.
- [ ] The data sent stays under 16 KB and includes "path".
- [ ] The widget updates within seconds of the person's progress changing.
