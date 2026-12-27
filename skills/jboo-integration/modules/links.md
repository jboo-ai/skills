# App links

Open the app, a public room, the app page or its community with a link. No SDK or account access needed.

| | |
| --- | --- |
| **You add** | One ordinary link |
| **Works in** | Desktop app, Web version, Your own site |
| **Needs first** | Nothing |
| **People are asked to allow** | Nothing |
| **In the console** | My apps → Versions & settings → App links |
| **Shortest version** | `<a href="https://app.jboo.ca/shop/p/YOUR-APP-ID?tab=community" rel="noreferrer">Community</a>` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/app-links.md, https://jboo.ca/docs/sdk-reference.md

---

Task: add one public Jboo link at the requested sharing or feedback action. Use the project's own link component. No SDK installation, OAuth, API key, cookies, new dependency or account changes are needed.
- For the listing use https://app.jboo.ca/shop/p/YOUR-APP-ID. Append ?tab=community, ?tab=reviews or ?tab=announcements for that section.
- To open the app use https://app.jboo.ca/apps/YOUR-APP-ID. Use URLSearchParams with an explicit public path or a public room code. Never copy location.search, a fragment, an invitation secret or a user ID. A room code is for routing only. Check access on the app's server.
- If the page already loads the SDK (1.6.0 or later) with data-app, Jboo.createLink({ destination: 'community' }) or Jboo.createLink({ path: '/play', roomCode: 'DEMO' }) returns the same URL locally. It throws without an app ID.
- Set referrerpolicy="no-referrer" and use rel="noopener noreferrer" when opening a new tab. Keep the original standalone experience.

When you are done, check each of these and say how you checked it:
- [ ] The destination belongs to this app.
- [ ] No authorization or API request is made while constructing the link.
- [ ] The link works by keyboard and touch, including without the SDK.
