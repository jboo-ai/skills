# Achievements and leaderboards

Achievements show on users' Jboo profiles. One with a target, such as 100 shells, counts up to it and unlocks itself there. Leaderboards rank scores among all users, or among a user's friends once they allow it.

| | |
| --- | --- |
| **You add** | A few lines of code in your page |
| **Works in** | Desktop app, Web version, Your own site, Your server |
| **Needs first** | [`launch`](launch.md) |
| **People are asked to allow** | Nothing |
| **In the console** | Integrations & AI → Achievements and leaderboards: define them before your code uses their keys. |
| **Shortest version** | `await Jboo.achievements.unlock('first-win');` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/achievements.md, https://jboo.ca/docs/leaderboards.md

---

Task: add achievements and leaderboards. They show on people's Jboo profiles (with how rare each one is) and let friends compare scores.

1. Define them in the console (My apps → YOUR-APP-ID → Integrations & AI → Achievements and leaderboards). Achievement: key, name, description, icon (https), points, hidden until unlocked, and an optional target (2 to 1,000,000) for one that counts up, such as "Collect 100 shells". Leaderboard: key, name, order (desc: higher is better; asc: lower is better), format (number, time in milliseconds, percent), reset (never, daily at 00:00 UTC, or weekly on Monday 00:00 UTC).
2. Unlock: Jboo.achievements.unlock(key) → { new, achievement }, or POST https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/users/{sub}/achievements/{key} with the secret key. Unlocking twice is harmless. If the console says "Unlock only from my server", only the server call works, for progress too: use it for anything worth cheating for.
   - An achievement with a target: report the running count with Jboo.achievements.progress(key, value) → { unlocked, new, achievement }, or POST https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/users/{sub}/achievements/{key}/progress { "value": 37 }. Send the total so far, not the increase. A lower value than before changes nothing, values stop at the target, and reaching it unlocks the achievement (new is true on that call). achievement.progress and achievement.target give "37/100" for the app's own display.
3. Scores: Jboo.leaderboards.submit(key, score) → { best, improved, display, rank, friendsRank, period }; only a better score replaces the person's best in the active period. Read: Jboo.leaderboards.top(key, { limit: 10 }) → { leaderboard, period, entries: [{ rank, sub, name, picture, score, display, me }], me, nextCursor }. { friends: true } gives the person's friends only and needs the "friends" scope: on 403 insufficient_scope, offer a button that calls Jboo.signIn({ scope: 'openid friends' }) and read again. Server: POST https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/users/{sub}/leaderboards/{key} { score }, GET https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/leaderboards/{key}?period=current|previous.
   - On a daily or weekly board, Jboo.leaderboards.top(key, { limit: 10, period: 'previous' }) reads the last finished period. For the next page pass nextCursor back as cursor, with the same period and audience. Prefer Jboo.friendPage({ limit: 5 }) to a complete list only where a friends list is needed. Use Jboo.achievements.page({ limit: 5 }) for paged achievements.
   - friendsRank is null unless the player granted "friends". Skip that part of the UI when absent. Where name is empty and picture is null, show a neutral player label. Do not fetch another profile or request more access just to fill it.
4. Decide scores and unlocks from the app's own state on the server where possible; a page can be tampered with.

When you are done, check each of these and say how you checked it:
- [ ] Each achievement unlocks exactly when its condition is met, once.
- [ ] Progress is reported as the total so far, and the bar reads the same as in the app.
- [ ] The best score only ever improves.
- [ ] A player without friends permission can see a score without a friends rank.
