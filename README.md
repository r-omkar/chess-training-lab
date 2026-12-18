# Chess Lab

A free, browser-based trainer for rapid chess. Solve tactical positions on an interactive board, revisit mistakes from completed games and build a practice routine around your own rating goal.

## Start training

Choose **Set up profile** on the dashboard to enter a display name, an optional Chess.com username, a starting rating, a target and a goal date. Pick 20, 30, 45 or 60 minutes per day. You can also practise immediately as a guest. The profile menu lets you add players, switch between them, change your plan and log a rating.

- **Today** combines short lessons, five interactive exercises and reflection. On play days, play a rapid game on Chess.com and come back to log the result. Use Next training day when you are ready.
- **Practice** offers 612 built-in positions. Tap a piece and its destination. The app schedules earlier reviews for missed or assisted exercises. It adapts later sessions to your weaker skills.
- **Game review** imports PGN files or pasted text. With an optional username, Sync Chess.com requests your public rapid rating and up to 15 games from the last six active months. If syncing is unavailable, import a PGN and check the player side. Use only completed games. Local Stockfish 17.1 Lite analysis at depth 10 suggests up to five positions to revisit. These are quick estimates, and other moves can work.
- **Progress** shows session history, unaided accuracy by topic and rating updates. A rating goal is a personal target, not a prediction.

## Coaching

Open **Coach notebook** to copy a practice summary. Review the notes, names and positions before sharing them with a coach. No messages are sent automatically. Use **Add assignment** to paste a topic and a short instruction on one line, for example:

```text
Knight forks | Name both targets before playing a knight check.
```

The assignment focuses three study sessions over the next seven training days. It leaves the current session intact.

## Privacy and backups

Profiles, games and notes stay in this browser's local storage. They do not sync across devices and are not password-protected. Anyone with access to this browser profile can switch players. Other pages on the same web origin may share storage. Avoid shared devices for personal notes. Chess.com requests happen when you choose Sync. No Chess.com password is needed.

Export a JSON backup from the profile menu before clearing browser data, switching devices or moving from a local file to a hosted version. On the new device create or choose the destination profile, then use **Restore backup**. Restoring replaces only the selected profile. Older version 1 backups without a profile retain the destination player settings. Only restore files you trust.

The hosted app can be added to a home screen. After its first successful online load and offline cache installation, lessons, drills and analysis can run offline on supported browsers. The first load includes about 10 MB of app and engine data. Sync and online games need a connection.

## Development

Use Node.js 22.12 or newer and npm. From the repository root run

```sh
npm ci
npm test
npm run build
node check-build.mjs
npm start
```

Open [the local app](http://127.0.0.1:15000). Rebuild after edits. The generated `dist/` directory stays out of Git. For portable practice you can open `dist/index.html` in a desktop browser. Home screen installation requires a secure web origin.

The application uses chess.js for legal moves and Stockfish in a Web Worker. The UI is in `src/app.js`. Profile settings and storage are in `src/profiles.js`. The study plan and PGN parser are in `src/coach.js`. Lesson text is in `src/lessons.js`. The generator uses Python with chess 2.0.0 and is optional. Keep existing drill IDs stable when changing the included bank because saved review schedules refer to them.

## Publishing

**CI** tests and builds changes to main and pull requests. **Publish App** is manual. Select GitHub Actions as the Pages source in repository settings, then open **Actions → Publish App → Run workflow** on main. The workflow runs the checks again and deploys only the generated site. Pushes alone never deploy the app.

## License and credits

Code is licensed under GPL-3.0-only. See [LICENSE](LICENSE). The app includes third-party notices in the profile menu. Stockfish.js 17.1 Lite single is embedded unmodified from stockfish@17.1.0 under GPLv3. [Stockfish.js source and build instructions](https://github.com/nmrugg/stockfish.js). Chess pieces by Cburnett and Rfc1394, adapted by shaack, retain their [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) license and attribution in `src/pieces.svg`. The interface uses Lucide and DM Sans.
