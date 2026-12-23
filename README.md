# Starhop

[Play Starhop](https://starhop-starlit-paws.aravindksubhash.chatgpt.site/) · A pixel-art platform game for one or two players.

Pick one of six cats, jump between floating islands and collect stars. Tap or press **Space** to jump, then jump again in midair. Ten stars in a single run unlock a crown.

## Run locally

Use Node.js 24 with npm. The game uses only built-in modules.

```sh
git clone https://github.com/aravindksubhash17/starhop.git
cd starhop
npm start
```

Open [localhost:8362](http://localhost:8362/). Press Ctrl+C to stop the server. To use a different port, set the `PORT` environment variable before starting.

## Play together

- **Online** — On the [live game](https://starhop-starlit-paws.aravindksubhash.chatgpt.site/), choose **2 Players → Create room**. Enter a nickname, pick a cat and send the invite link or six-digit code to your friend. Both players press **Ready**. The highest score after 45 seconds wins.
- **Split screen** — Choose **2 Players → Same device**. Each player picks a name and cat. Use Space for the top cat and Up Arrow for the bottom cat, or tap your half of the screen.
- **Take turns** — Play a solo run, then choose **Challenge a friend** to pass the same course to the next player.

The local server listens on this computer only. To test rooms locally, open two tabs on the same local URL. Rooms use in-memory SQLite and disappear when you restart the server. The browser remembers your best score, sound preference and player choices.

## Development

- `npm run build` bundles the client into `dist/index.html` and the multiplayer Worker into `dist/server/index.js`. The HTML file works offline for solo and same-device games. Room play from a file opens the live site.
- `npm test` builds the game and exercises the room API, including joining, player selection, synchronized starts and rematches.
- `src/` contains the game loop, artwork code, controls, cat picker and race logic. The background images and generation notes live in `assets/`.
- `server/worker.js` handles rooms and serves the bundled page. For Worker hosting, bind a D1 database as `DB` and apply the schema in `drizzle/`. The local server uses the same SQL with Node's SQLite module.

