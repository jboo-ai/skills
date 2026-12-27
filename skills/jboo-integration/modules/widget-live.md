# Live widgets

A page of your app, with its scripts, shown as a widget in a sandboxed frame. Use it when the widget must run code.

| | |
| --- | --- |
| **You add** | A few lines of code in your page |
| **Works in** | Desktop app, Web version |
| **Needs first** | [`listing`](listing.md) |
| **People are asked to allow** | Nothing |
| **In the console** | Integrations & AI → Widgets: the path of the page. |
| **Shortest version** | `if (Jboo.widget) renderWidget(Jboo.widget.size);` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/widgets-live.md

The key `live`, its sizes and the path `/jboo-widget` below are a sample. Before you build, agree on the widget's name, key, sizes and path with the developer, and use those everywhere the sample appears.

---

Task: build a live Jboo widget — "live" (key "live") — a page of this app at /jboo-widget that Jboo shows in a sandboxed frame on people's Jboo profiles. Use this only when the widget must run code (live data, animation driven by script); otherwise a custom widget (module "Custom widgets") is lighter and safer.

How it works:
- Sizes: 2x2 (172×172 px), 4x2 (356×172 px). The page is loaded at exactly that canvas size and scaled. Its address carries #jbo_token=…&jbo_widget=live&jbo_size=WxH&jbo_viewer=self|friend|public. Read them from Jboo.widget, { key, size, viewer }: the SDK takes the fragment off the address when it loads, so the page cannot read it afterwards.
- Load the SDK: <script src="https://app.jboo.ca/sdk/jboo-app.js" data-app="YOUR-APP-ID" data-navigation="manual" referrerpolicy="no-referrer"></script>. await Jboo.connect() gives the token and theme; Jboo.onTheme(fn) follows light/dark.
- The token names the widget's owner (its sub is theirs). An owner viewing their own widget can use existing permissions. A widget grants no new launch permissions. Check GET https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/me online before returning data. On 401 clear old content and wait for a fresh token. A visitor token is read-only. GET https://app.jboo.ca/api/platform/v1/me returns the owner’s basic identity. /leaderboards/{key} shows only their score and global rank. /me/achievements needs a current friendship and visible achievements (403 otherwise). Never show cached personal data after a 401 or 403. Saves, invites, friends and writes are unavailable. To show more of the owner's progress to visitors, have this app's server find out who the token is for (the request under Deliverables) and return only fields the owner explicitly shares with this widget’s audience. Keep private reads, writes and account sessions outside the viewer route.
- Jboo.widgets.open(path) asks Jboo to open the app at a path (or the app page for viewers who don't have it).
- The page must allow framing by https://app.jboo.ca (Content-Security-Policy: frame-ancestors https://app.jboo.ca) and must not use cookies for identity; use the token.
- Keep it light: it may be one of many widgets on a page. No autoplaying sound, no polling faster than every 30 seconds, pause work when document.hidden.

Deliverables: the page, its styles for each size and both themes, a separate read route if needed (never use a widget token for login. Check current visibility with GET https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/me with it as the Bearer. The answer has "read_only": true for a visitor. Check the signed widget key and allow only public fields. Never use a secret key to bypass a visibility check. With the Node helper, whoIs(token, { allowWidget: true }) accepts a widget token; without that option it answers null for one.), and the console settings (kind "Your page", path /jboo-widget, sizes 2x2, 4x2).

When you are done, check each of these and say how you checked it:
- [ ] The page renders correctly at each size and theme.
- [ ] As a friend viewing a profile, nothing can be changed.
- [ ] Pressing it opens the app.
