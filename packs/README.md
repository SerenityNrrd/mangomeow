# Lesson packs

The app is a small base program (about 75 KB) that already works offline. All lesson content comes in packs, like expansion packs: each grade is a set of weekly packs, and a family downloads one week at a time on Wi-Fi. A child only ever holds the weeks they are on.

## Pack file

- `<id>.json`: `id`, `title`, `grade`, `week`, `skills`, `lessons` (stories, word lists, questions per skill), and `assets` (media URLs).
- The server lists every pack at `GET /api/packs` with its total size, so the app shows "about 40 KB" before downloading.
- Skills point at their pack in `src/lib/skills.ts` (`pack: 'grade1-week1'`).

## Shared media library (planned)

Record each sound once and reuse it everywhere. Media goes in `/media/<kind>/<id>.<ext>`, for example `/media/sounds/a-short.opus` or `/media/words/fil/aso.opus`. Packs list the files they need in `assets`. Files are named by content, so a sound shared by many packs is downloaded once and served from the phone's cache after that.

## Size budget

"Good enough to hold attention", never top quality:

| Kind | Format | Target |
| --- | --- | --- |
| Speech (letter sounds, words, instructions) | Opus, mono, 16 to 24 kbps | about 2 to 3 KB per second |
| Music and effects | Opus, mono, 32 kbps, short loops | under 30 KB each |
| Pictures and characters | SVG, or WebP at 60 to 70% quality | under 20 KB each |
| In-app animation | Lottie or Rive vector, reusing the characters | under 200 KB per lesson |
| Video | none in packs; YouTube only, 360p | |
| One week pack | all of the above | under 2 MB, aim for 500 KB |

Rough total for Pre-K to Grade 12 at about 36 weeks a year and 500 KB a week: 14 levels × 36 × 0.5 MB ≈ 250 MB on the server, before shared media is deduplicated. A child's phone only holds two weeks at a time.
