# ADR 0071: Online rooms

## Status
Accepted (0.66.0, 2026-11-29). Ships V3 and V4 of [ONLINE_VERSUS.md](../ONLINE_VERSUS.md) together. Live since 2026-11-29 at `chess-rpg-versus.jca2016satx.workers.dev`, deployed by Cloudflare Workers Builds (see that page, "Turning it on").

## Context
- The person asked for online versus for 2–4 players on Cloudflare, with "as many settings as possible" decided by the host.
- Hot-seat (ADR 0067), rule sets (0068), the Team Builder (0069) and the groundwork (0070) gave the game:
  - every match setting as one validated object;
  - teams that are checked, not trusted;
  - dice that can be recorded and replayed, and state as data.

## Decision
**The room is plain code.** `core/Room.ts` (`RoomLogic`) holds the lobby and the match with no network in it. The tests drive it directly: a full match, timeouts, drop-outs, rejoins and a room woken from storage.

The server (`server/`) is a thin Cloudflare shell:
- A Worker hands out room codes (`POST /rooms`) and routes `/room/CODE` sockets to that room's Durable Object.
- The Durable Object carries messages in and out with WebSocket Hibernation, keeps the room's state in its SQLite storage, and sets an alarm for `nextWake()`.
- The server bundles the game's own engine, so the room plays by exactly the browsers' rules.

**A match is a seed and a log.**
- The room rolls with a secret seed (`recordingRng`) and logs every decision: a person's intent, AUTO, a timeout, the AI's choice, a take-over, a forfeit.
- A room woken from storage rebuilds its battle by replaying the log: same seed, same decisions, same battle. A test checks it.

**What a browser does.**
- **A turn from the room:** it gets the rolls the turn used and the state after it (`played`). It feeds the rolls to its dice (`tapeRng`), draws the turn with the game's own code (`playPlan`), and takes the room's state at the start of the next turn. So it draws every turn with its own effects and animations, and can't drift.
- **Measured:**
  - A test follows a whole match the way a browser does: no state differs from the room's, and no roll is missed.
  - In two real browsers on a local server, a match ended with identical units on both sides and no missed rolls.
- **Your own turn:** you move (no traps are sprung locally), pick an ability, then a facing. The whole turn goes to the room as one intent, which the room checks with the engine's `check`. A refused turn is put back for you to try again.
- **Online turns are move, then act,** as the engine's intent is.

**The host decides everything:**
- every rule from ADRs 0067, 0068 and 0070 (budgets, sources, bans, the clock, raising, weather, the round limit…);
- the number of seats and their sides;
- which seats are open to people and which the AI plays;
- who sits where: the host can give a taken seat to someone else.

Players choose only their own name and team (a preset, a built team, or their campaign squad), then press Ready. The host starts when every person is in and ready and the setup is valid. Guests see every setting, greyed out.

**Online-only rules:**
- a **disconnect grace** (none to 10 min), after which the AI plays the dropped seat or it forfeits;
- **hidden teams** (nobody sees the others' picks before the start);
- the turn clock and bank, enforced by the room's alarm.

**Rejoining.**
- A seat is kept by a token in the browser.
- A dropped socket reconnects by itself, and a reload comes back through `?room=CODE`.
- The room sends the match as it stands (`start` with `rejoin`).
- In the lobby a dropped player's seat frees at once, and the host role passes on.

**Fair play:**
- The room validates every team and intent and rolls every die. The seed never leaves it.
- Snapshots leave out the other sides' hidden traps.
- The room accepts sockets only from known origins (GitHub Pages, itch.io's hosts, jeremyanderson.tech, localhost), drops messages over 64 KB, and allows 20 messages a second per socket.
- Names are trimmed to 16 plain characters.

**After the match:** the host can call a rematch, which goes back to the lobby with the same settings. If the host has left by then (or leaves after), the first player still connected becomes host, and everyone is told who can call it (0.66.2). An empty room clears itself after two idle hours.

**Leaving mid-match:** Quit to title asks first, since leaving an online match forfeits it (0.66.2). It can be used on anyone's turn, because the room plays on without you. A hot-seat match asks too, because it isn't saved.

**Text chat:** the room relays chat (0.67.0, protocol 2). It cleans each line to one line of plain text of at most 200 characters, lets each player send five lines in any ten seconds, and keeps the last 50 in its state for anyone who joins or comes back. A player over the limit is told in the chat itself, as a line from the room (seat -1), because an `error` during a match would read as a refused turn. Mute is per browser and only hides other players' lines. There is no reporting or moderation: rooms are private and joined by code.

**Voice chat:** the game has none of its own. The room, the Online screen and the Menu during an online match link to the Chess RPG Tactics voice channel on the Jeremy Anderson Tech Discord, with a permanent invite that works for people who aren't in the server yet (0.66.3). Building voice into the game (WebRTC between players, with a TURN relay) or making the game a Discord Activity are bigger steps, left for later.

**Versions.**
- The browser's game version and protocol must match the room's; an old cached build is told to reload.
- `.github/workflows/server.yml` deploys the server from the same commit as the Pages build, once `CLOUDFLARE_API_TOKEN` is set.
- The Pages build reads the server's address from the repository variable `VERSUS_SERVER`. Without it, the Online button explains that online play isn't on yet.

## Consequences
- **Message size:** a `played` message is about 12 KB, since it carries the whole state. Outgoing messages are free on Cloudflare, so it costs nothing. Sending only what changed would trim it if it ever matters.
- **Small visual differences:** a browser that can't see a foe's trap draws that walk wrongly until the snapshot lands. Ki Flow's heal on walking isn't in the engine, so it doesn't happen online, as for the AI.
- **Possible next steps:**
  - replays (the log is already a replay);
  - spectators;
  - a public room list or quick match (one more Durable Object);
  - accounts and rankings (needs sign-in and a database such as D1).
