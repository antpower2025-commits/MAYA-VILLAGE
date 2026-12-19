# Maya Village

A 3D horror village survival game that runs in the browser.

By day you farm, fish and loot old temples. At night, keep your candle lit, or the ghost turns you into one.

## Play

Open `index.html` in a browser, or play the GitHub Pages link for this repository.

## Controls

| Key | Action |
|---|---|
| W A S D / arrows | Walk |
| Shift | Run |
| Click on the ground | Walk there (click a field to start working) |
| Drag / mouse wheel | Turn and zoom the camera |
| E | Work, feed the bonfire, store food |
| Q | Light or put out your candle |
| T | Take 3 food from the village store |
| L | Light the store lantern |
| C | Costumes |
| Enter | Chat |

## Places

- **Maya village**: houses, fields, animal pen, fishing dock, candle workshop, bonfire, village store and graveyard, inside a black wall
- **River shrine**: small gold, safe
- **Purana Gaon** (east gate): old temple, cursed chest, stairs down to the **Temple vault**
- **Hill fort** (west gate): lots of gold
- **Sunken stepwell** (south gate): diamonds, guarded by a ghost from dusk
- **Forest temple** (north gate): always dark, big chest, stairs down to the **Catacombs**, where a ghost lives day and night

Loot refills 3 minutes after you take it. Spend gold and diamonds on Halloween costumes.

## Horror games in the village

- **Haunted well** (night): pull up the bucket for gold or a diamond. Sometimes a hand grabs you: mash E to escape.
- **Graveyard hide & seek** (night, at the graveyard gate): find 5 ghost children hiding behind the graves in 90 seconds.
- **Cursed mirror house** (north-west): only one reflection copies you. Pick the right mirror twice to win gold.
- **Ouija board** (by the chapel): answer the spirit's riddle once a day. Right: a diamond. Wrong: the ghost comes early.

## Saving

Your gold, diamonds, costumes and food save in your browser every few seconds. "Start over" in Help deletes them.

## Day and night

One day lasts 15 minutes: dawn 1 min, day 10, dusk 1, night 3.

## Multiplayer server

Everyone who opens the game link plays in the same village: you see each other, chat, and share the bonfire, the store and the ghost. Add `?room=yourname` to the link to give your group its own village.

The game page stays on GitHub Pages. A small server on Render (`server.js`) passes players' moves and chat between them.

### Put the server online (Render, free)

1. On render.com click **New → Web Service** and pick this **MAYA-VILLAGE** repository.
2. Fill in: Name `maya-village`, Runtime **Node**, Build command `npm install`, Start command `npm start`, Instance type **Free**.
3. Click **Create Web Service** and wait 2–3 minutes.
4. If Render's address is not `https://maya-village.onrender.com`, change `MAYA_SERVER` near the multiplayer part of `index.html` to your address, starting with `wss://` instead of `https://`.

The Render address also works as a game link by itself. `/health` on it shows how many players are online.

Good to know: the free server sleeps after about 15 minutes with no players. The first player then waits 30–60 seconds while the chat box says "waking up the server".

### Before you share it widely

Chat is not moderated, and anyone with the link can join. The server allows 60 players at once (change `MAX_PLAYERS` in `server.js`), limits how fast each player can send, and caps message size. Nothing is saved on the server.
