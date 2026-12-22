# Theme matching

Your app follows the user's light or dark theme in Jboo and can use Jboo's theme colors.

| | |
| --- | --- |
| **You add** | A few lines of code in your page |
| **Works in** | Desktop app, Web version |
| **Needs first** | [`listing`](listing.md) |
| **People are asked to allow** | Nothing |
| **Shortest version** | `Jboo.onTheme(({ mode, colors }) => applyTheme(mode, colors));` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/theme.md

---

Task: make this app look at home inside Jboo by following the person's theme.

1. Jboo.onTheme(({ mode, colors }) => ...) is called as soon as the theme is known and again whenever the person changes it. mode is "light" or "dark". colors holds Jboo's own: paper (page background), card (raised surface), ink (body text), muted (secondary text), rule (hairlines and borders), accent (primary action) and accentInk (text on the accent).
2. Map them onto the app's own design tokens, as CSS custom properties on :root, and set color-scheme to mode so native controls and scrollbars follow. Keep the app's identity: take what makes it sit well in the page around it (background, text, perhaps the accent) and leave the rest.
3. Opened on its own, nothing calls onTheme: keep the app's existing light and dark behaviour (prefers-color-scheme) as the fallback.

When you are done, check each of these and say how you checked it:
- [ ] Switching Jboo between light and dark changes the app at once, without a reload.
- [ ] Text keeps a contrast of at least 4.5:1 against its background in both.
- [ ] Opened outside Jboo, the app looks as it did before.
