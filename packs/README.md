# Weekly lesson packs

A pack is one week of lessons that a family downloads on Wi-Fi so the child can learn all week with no mobile data.

- `<id>.json` holds the lesson content (stories, word lists, questions) and lists any media files in `assets`.
- Media files (narration, animation, worksheets) go in `<id>/` and are listed in `assets` by URL, e.g. `/packs/grade1-week1/intro.opus`.
- The server lists every pack at `GET /api/packs` with its total size, so the app can show "about 40 KB" before downloading.
- Skills point at their pack in `src/lib/skills.ts` (`pack: 'grade1-week1'`).

Keep packs small: text and vector drawings first, audio as Opus, and no video in the kid pack.
