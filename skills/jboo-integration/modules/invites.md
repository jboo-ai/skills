# Friends and invites

Users invite Jboo friends into a room of your app from Jboo's friend picker. A friend who accepts opens the app in that room.

| | |
| --- | --- |
| **You add** | A few lines of code in your page |
| **Works in** | Desktop app, Web version, Your own site |
| **Needs first** | [`launch`](launch.md) |
| **People are asked to allow** | Nothing |
| **In the console** | Only if an invite should open your own site: Integrations & AI → Sign in with Jboo, “Room address outside Jboo”. |
| **Shortest version** | `await Jboo.invite({ roomCode: 'K7QX', label: 'Round two' });` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/friends-invites.md, https://jboo.ca/docs/rooms.md, https://jboo.ca/docs/invite-flow.md

---

Task: let people invite their Jboo friends into what they are doing in this app (a room, a match, a document, a session), and bring invited friends straight in.

1. An invite points at a place in the app, named by a room code: letters, digits, "_" or "-", 64 characters at most, starting with a letter or digit; its case is kept. A code is a route, never a password. Check membership on the server. If the app has no such place yet, building one is the real work of this module: the server needs to know which rooms exist and who is in them, a room can end (an invite lasts a day), and joining has to be safe to do twice. Tell the developer this before you start. If they only want people to send the app to a friend, Jboo.share({ text, path }) does that with no room.
2. Add an "Invite friends" button that calls await Jboo.invite({ roomCode, label: 'short description', message: 'optional note', path: '/optional/path' }) from the click. Jboo shows its own friend picker, in which the person may choose several friends; the app never sees the friends list. It resolves { sent: number, cancelled: boolean }: how many were invited, and whether the person closed the picker. It rejects with an Error when the picker cannot open (a blocked pop-up on the app's own site has code "popup_blocked"). Show the person what happened.
3. Each friend gets a card in their Jboo chat and a notification. Pressing Join opens the app inside Jboo, at the page given as path or else its usual start page, loaded as the app's own address with a launch token. The room arrives through Jboo.onRoom(code => joinRoom(code)): it is called at once when the app opened into a room, and again whenever Jboo hands an app that is already open another one. Register it once and make joinRoom do nothing when the person is already in that room. (connect().roomCode holds the same code on the web, but not in the desktop app: rely on onRoom.)
4. Confirm the token belongs to this app on your server. For a private room, verify the signed-in person’s membership or ask the host to approve them. Never grant entry from a code, link or webhook alone.
5. On the app's own site (outside Jboo) Jboo.invite() opens the same picker in a pop-up, for whoever is signed in to Jboo in that browser. It needs only the SDK tag with data-app, on a page of the app's own address or of an origin listed in the console. To bring a friend back to the site rather than into Jboo, the developer sets "Room address outside Jboo" on the console's Sign-in tab (for example https://your-app/join/{room}).
6. Optional, with the "invites" scope granted at sign-in: POST https://app.jboo.ca/api/platform/v1/me/invites with { to: [sub, ...], roomCode, label, message, path } invites friends who already use the app, by sub (get them from GET https://app.jboo.ca/api/platform/v1/me/friends, which needs the "friends" scope). GET https://app.jboo.ca/api/platform/v1/me/invites lists invites received (?direction=out for sent); POST https://app.jboo.ca/api/platform/v1/me/invites/{id}/accept or /decline answers one. History, API answers and invite webhooks require both people to share invites and keep the app visible. Expect null personal notes and an empty name without the sender’s profile grant.
7. Limits: friends only; twenty people in one invite; six an hour to the same friend for one app; an invite lasts a day.

When you are done, check each of these and say how you checked it:
- [ ] One press of the button opens Jboo's picker once, and the page then says how many friends were invited, or that it was cancelled.
- [ ] Opening the invite lands the friend in the same room, also when the app was already open, and arriving twice changes nothing.
- [ ] A malformed room code is never produced, and the server refuses one.
- [ ] Nothing in the app reads or stores the friends list unless the friends scope was granted.
