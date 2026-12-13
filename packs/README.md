# Lesson packs

The app is a small base program (about 75 KB) that already works offline. All lesson content comes in packs, like expansion packs: each grade is a set of weekly packs, and a family downloads one week at a time on Wi-Fi. A child only ever holds the weeks they are on.

## Pack file

- `<id>.json`: `id`, `title`, `grade`, `week`, `skills`, `lessons` (stories, word lists, questions per skill), and `assets` (media URLs).
- The server lists every pack at `GET /api/packs` with its total size, so the app shows "about 40 KB" before downloading.
- Skills point at their pack in `src/lib/skills.ts` (`pack: 'grade1-week1'`).

## Shared media library

Each word or sound is recorded once and reused everywhere. Voice clips are in `media/<lang>/<word>.mp3` (served at `/packs/media/...`), named by the text they say (`src/lib/voice.ts`, `clipUrl`), and made by `npm run voices`, which also fills in each pack's `assets`. A clip shared by many packs, such as the numbers, is downloaded once and served from the phone's cache after that.

## Size budget

"Good enough to hold attention", never top quality:

| Kind | Format | Target |
| --- | --- | --- |
| Speech (letter sounds, words, instructions) | MP3, mono, 22 kHz, 32 kbps, silence trimmed | about 2 KB per word |
| Music and effects | Opus, mono, 32 kbps, short loops | under 30 KB each |
| Pictures and characters | SVG, or WebP at 60 to 70% quality | under 20 KB each |
| In-app animation | Lottie or Rive vector, reusing the characters | under 200 KB per lesson |
| Video | none in packs; YouTube only, 360p | |
| One week pack | all of the above | under 2 MB, aim for 500 KB |

Rough total for Pre-K to Grade 12 at about 36 weeks a year and 500 KB a week: 14 levels × 36 × 0.5 MB ≈ 250 MB on the server, before shared media is deduplicated. A child's phone only holds two weeks at a time.
