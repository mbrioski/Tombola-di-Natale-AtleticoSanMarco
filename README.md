# Christmas Tombola

A React board for hosting Tombola, the Italian bingo game. You can play with digital cards or use the board on its own with paper cards.

## Cards and prizes

The interface is in Italian. The steps below include the button labels as they appear in the game.

1. Before the first draw, choose **Create cards** (*Crea cartelle*), select 24, 36, 48, or 72 cards, and click **Generate cards** (*Genera cartelle*).
2. Optionally enter each player's first and last name on their cards. Cards without a name can also win. Click **Done** (*Fine*), then **Start game** (*Inizia partita*).
3. Select **View cards** (*Vedi cartelle*) to search by player name or card number. Once the game starts, card assignments stay locked until you restart. In the prize summary, select **View card** (*Vedi cartella*) to see the card as it looked when it won.
4. Each prize announcement shows all winning cards. A gold border highlights the winning row, and red marks the number that completed it. Choose **View all cards** (*Vedi tutte le cartelle*) to browse the cards, then **Close** (*Chiudi*) to return to the announcement. Select **Continue** (*Continua*) to dismiss it.

**Audio off** also mutes the victory fanfare. Enabling reduced motion in your system settings turns off the flashing effect.

In [src/cards.js](src/cards.js), `generate` creates sets of six cards. Each set covers all 90 numbers exactly once. Each card has three rows of five numbers. The `results` function determines the winners from the order in which the numbers were drawn.

| Prize | Requirement |
| --- | --- |
| Ambo | 2 numbers in the same row |
| Terno | 3 numbers in the same row |
| Quaterna | 4 numbers in the same row |
| Cinquina | 5 numbers in the same row |
| Tombola | All 15 numbers on one card |

A row can win more than one prize. Each prize is awarded once, with all ties recognized. When you use digital cards, the game ends at the first Tombola.

**Restart** (*Ricomincia*) clears the draws and prizes but keeps the cards and player names in the browser. To delete them, open the cards before the next draw and select **Remove all** (*Rimuovi tutte*), then **Confirm** (*Conferma*).

## Print and cut out the cards

After generating cards, click the printer icon next to **View cards** or in the cards dialog. The browser prints the full set, including any names you entered, even when a search filter is active. Drawn numbers are left unmarked.

Choose A4 landscape, single-sided printing, and turn off browser headers and footers. Cut along the dashed lines. Each page contains six cards, so 24, 36, 48, and 72 cards use 4, 6, 8, and 12 sheets respectively. Keep the same set in the app so automatic prize announcements match the printed cards.

## Run with Docker Compose

Start Docker Desktop, open a terminal in the project directory, and run

```sh
docker compose up
```

Open [Christmas Tombola](http://127.0.0.1:4180/) once Nginx is ready. On the first run, Docker downloads the dependencies, runs the tests, and builds the site. The build stage includes Node.js and npm. The final container uses Nginx to serve the static files.

- Press Ctrl+C to stop the service when running in the foreground.
- Run `docker compose up -d` to start the service in the background and `docker compose stop` to stop it.
- After changing the code, run `docker compose up --build`.

Use the same URL to resume a game. The browser keeps separate saves even when only the port changes.


## Draws and saved games

In [src/game.js](src/game.js), `start` shuffles the numbers from 1 to 90 using the Fisher–Yates algorithm. If the first number matches the first draw of the previous game, it swaps that number with another one. The `draw` function advances one position, and `restore` validates the saved data.

In [src/main.jsx](src/main.jsx), `extract` saves the draw order and count to `localStorage` before the animation starts. The game asks for confirmation when you select **Restart** (*Ricomincia*).

Host the game in a single tab. The saved game is tied to the browser profile and site origin. Switching devices, domains, or profiles makes the existing save unavailable. Clearing site data deletes it. Anyone with access to the browser can inspect the draw order, so the game is unsuitable for contests with valuable prizes.

## Repeatable tests

The `random` parameter of `start` lets tests simulate two identical shuffles. The same technique is useful when evaluating AI systems that call tools. A simulated tool response lets you test an application rule consistently even when the real tool returns different results.

## Neapolitan Smorfia announcements

With audio on, each draw plays a short Italian voice clip with the number and its traditional Neapolitan expression. Tap the expression to replay it. Some entries contain explicit language. Turning audio off stops playback and keeps the text visible.

The 90 entries in `src/smorfia.json` follow the supplied PDF *The numbers of the tombola (in italian)*. The MP3s in `src/assets/smorfia/` were synthesized offline with Piper's Italian Paola voice. Some include a short joke. Dialect pronunciation is approximate. The browser fetches only the clip for the current number. If the clip fails to load, the browser's speech synthesis can read the text. No speech server or API key is required.
