# H1 Indoor Hockey Coaching App

A standalone, installable PWA for live indoor-hockey tracking. It works offline after the first visit and keeps match data in IndexedDB on the device.

## MVP features

- Large H1/opponent counters for seven KPIs in Q1–Q4
- Event-backed counters with one-tap undo for the last registration
- First-half totals and a maximum of three priority-ranked `Keep / Improve / Exploit / Priority` recommendations
- Observed opponent-press context per quarter
- Separate, editable `tactical-rules.json` knowledge base with source and threshold status
- Quarter notes, observed press and a half-time team message
- Protected sourced principles with validated local coach-rule changes
- Autosave, reset confirmation, new match, match history and CSV export
- Offline service worker, web manifest and iPad home-screen support

## Run and test locally

Service workers do not work when `index.html` is opened as a local file, so use a local web server:

```bash
npm test
npm run serve
```

Then visit `http://localhost:8080`. In another device on the same network, use the computer's local IP address instead of `localhost` (the PWA installation requirement may still require HTTPS).

## Free GitHub Pages deployment

Nothing in this repository is published automatically.

1. Create a GitHub repository, for example `h1-indoor-coach`.
2. Commit these files to the repository's `main` branch and push them.
3. On GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main`, folder `/ (root)`, then **Save**.
6. Wait for the Pages workflow to finish. The site will normally be available at `https://YOUR-USER.github.io/h1-indoor-coach/`.
7. Open the published URL once while online. The service worker then caches the app for offline use.

The app uses only relative URLs, so it works from a GitHub Pages project subfolder. Publishing makes the app code and bundled tactical rules visible to anyone who can access a public repository/site. Match records and locally edited rules remain in that browser's IndexedDB and are not uploaded by the app.

## Install on iPad

1. Open the HTTPS GitHub Pages URL in **Safari**.
2. Tap **Share** (square with upward arrow).
3. Choose **Add to Home Screen**.
4. Confirm the name and tap **Add**.
5. Launch **H1 Coach** from the home screen and open it once while online before relying on offline mode.

Safari/IndexedDB data is local to that iPad/browser profile. Clearing website data or removing browser data can remove match history, so export CSV regularly. This MVP does not sync data between iPad and Mac.

## Tactical evidence model

The bundled knowledge base deliberately separates:

- `principles[].status = "sourced-principle"`: coaching principles drawn from inspected project materials, especially *Coachinghandboek Zaalhockey Compleet* (21 November 2026), which itself synthesises the FIH/Tobias Walter and other project sources.
- `rules[].thresholdStatus = "provisional"`: operational triggers chosen for this MVP. Values such as `< 40%` circle-to-shot rate or `≥ 5` defensive turnovers are coaching hypotheses, not official benchmarks.

Use the **Knowledge base** screen to edit, validate, import or export JSON. Local edits affect recommendations on that device without changing the bundled source file.
