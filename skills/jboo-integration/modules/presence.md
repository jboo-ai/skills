# Rich presence

Friends see what a user is doing in your app, with a Join button when the activity has a joinable room.

| | |
| --- | --- |
| **You add** | A few lines of code in your page |
| **Works in** | Desktop app, Web version, Your own site, Your server |
| **Needs first** | [`launch`](launch.md) |
| **People are asked to allow** | Nothing |
| **Shortest version** | `await Jboo.setActivity({ details: 'Ranked match', roomCode, joinable: true });` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/presence.md

---

Task: show friends on Jboo what the person is doing in this app, and let them join.

1. When the state changes (enters a lobby, starts a match, opens a document), call Jboo.setActivity({ details: 'Ranked match', state: 'In the lobby', partySize: 2, partyMax: 4, roomCode: 'abc123', joinable: true }). Each text is 128 characters at most. It lasts five minutes (ttlSeconds, 30–600) and the SDK repeats it while the page is open; call Jboo.clearActivity() when the activity ends.
2. joinable with a roomCode gives friends a Join button that opens the app in that room (handle it with Jboo.onRoom, see the invites integration).
3. From the server: PUT https://app.jboo.ca/api/platform/v1/me/activity with the person's access token ("presence" scope), or PUT https://app.jboo.ca/api/platform/v1/apps/YOUR-APP-ID/users/{sub}/activity with the secret key. DELETE the same address to clear.
4. Never put private information in details or state: friends (and, without the room, group mates) see them. People who hide their activity on Jboo are respected by Jboo; do not work around it.
5. Update it on meaningful changes only, not every frame: at most a few times a minute.

When you are done, check each of these and say how you checked it:
- [ ] Friends see the line within seconds of a change.
- [ ] Join from a friend's list opens the same room.
- [ ] Leaving the room clears it.
