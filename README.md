# MangoMeow

Free home learning for Filipino children, Pre-K to Grade 12. This first release covers the Grades 1 to 3 pilot: math with Singapore-style bar models and phonics-first reading. It is built to stay light on data over weak LTE as well as 5G and to keep working offline.

## What is in it

| Page | What it does |
| --- | --- |
| `/` | Website: the level road from Pre-K to the college test, how lessons work, data use. |
| `/learn` | Kid app. Nickname only, optional class code. A grown-up picks the level: Pre-K1 (age 3), Pre-K2 (age 4), Kindergarten (age 5), or Grade 1 to 12. |
| `/teacher` | Make a class, share its 6-letter code, see each learner's mastery per skill and who needs help. Delete the class. |
| `/signin` | Sign in on a new phone: open the QR code on the sign-in card with the camera, or type the code. Lost card: parent email recovery. |
| `/curriculum` | Year-round monthly planner at `#calendar` and Pre-K to Grade 12 curriculum map for parents and teachers (full version with sources: [docs/CURRICULUM.md](docs/CURRICULUM.md)). |
| `/resources` | Download the character art at `#characters`. Search recordings, read transcripts and save English and Filipino MP3s at `#audio`. |
| `/worksheet?unit=<skill>` | Printable practice, unit tests and separate matching answer keys. |
| `/plan?unit=<skill>` | One-week teacher lesson plan for a unit in DepEd's ILAW format (Intentions, Learning experience, Assessment, Ways forward, Day 1 to Day 5). Prints in landscape. The teacher types their own details into the shaded fields; those stay on the device. |
| `/privacy` | Plain-language privacy policy (draft, needs legal review). |

**Unit progression** uses two different completed unit tests at 100% per unit. Recent accuracy is a separate rolling score over the last test-length window of answers. Earlier scores have no attempt boundaries, so they cannot certify a perfect test. A saved learner's perfect test IDs sync with consent. Paper tests are tracked by the teacher.

**Tests grow with the grade** (`sizesFor` in `src/lib/mastery.ts`):

| Level | Practice | Unit test | Required twice | Review per skill |
|---|---|---|---|---|
| Pre-K to Grade 3 | 5 | 10 | 10 / 10 | 3 |
| Grades 4 to 6 | 6 | 15 | 15 / 15 | 5 |
| Grades 7 to 10 | 8 | 20 | 20 / 20 | 5 |
| Grades 11 and 12 | 8 | 25 | 25 / 25 | 5 |

From Grade 7, a test question with a number answer has no choices: the learner types (or says) it, so it can't be guessed. From Grade 4, a **week test** opens once every skill of a week is passed: the unit-test length, half on this week's skills and half on the four before, with a score for each skill. It counts towards each skill's score like any test, and its result is kept on the phone (`mm.weekly`).

**Unit loop** (`src/lessons/Unit.tsx`, from the curriculum map's mastery model): quick check (5 questions; all right skips to the test), learn (concrete then pictorial), practice (hints, not scored), two perfect unit tests. Misses lead to targeted review and optional extra rounds. Completed units stay open and come back in mixed review after about 1, 7 and 30 days (`src/lib/review.ts`, kept on the phone). A new skill only needs an engine in `src/lessons/engines.ts`: question maker, question view, hint, plain-text form for worksheets, and a learn step.

**Levels** (`src/lib/skills.ts`, `STAGES`): every skill belongs to one level, and the road, the week's packs, reviews and the teacher grid show only the child's level. A grown-up picks it at setup and can change it from the road ("Change level"); progress on every level is kept.

- **Pre-K1, Pre-K2 and Kindergarten** (26 skills, `src/lib/skills-math-early.ts` and `skills-read-early.ts`, engines in `src/lessons/early/`): every instruction is spoken (Filipino, then English) with a big "Hear it again" button, answers are big pictures, colours, shapes, letters or numerals, and the child hears "Tama!" or "Subukan ulit." The steps are called Warm-up, Play and Show me. Math: counting, colours, shapes, big and small, more and fewer, AB patterns, numbers to 100, number bonds, adding and taking away with pictures, coins. Reading: picture words in Filipino and English, family and body, clapping syllables, first sounds, rhymes, letter names, letter sounds, ma me mi mo mu, two-syllable Filipino words, blending sat, pin, map.
- **Grades 2 and 3** (28 skills, `src/lib/skills-math-g23.ts` and `skills-read-g23.ts`, engines in `src/lessons/g23/`): questions are on screen with "Hear it" buttons for weaker readers, and number answers can be typed or said (up to 10,000; spoken English, Filipino and Spanish-style number words are understood). Math: place value to 1,000 and 10,000, adding and subtracting with regrouping, bar model word problems, equal groups and sharing, times tables to 10, division with remainders, fractions, time, perimeter, bar graphs. Practice draws the blocks, bars, arrays, strips and clocks; tests show the numbers alone. Reading: digraphs, blends, long and r-controlled vowels, nouns and verbs, prefixes and suffixes, tenses, kambal-katinig, panlapi, pag-uulit and borrowed letters, and original short stories in English and Filipino with comprehension and main-idea questions.
- **Grades 4 to 12, and Grade 3 Science** (118 skills, built from `src/lib/skills-{math,read}-g46.ts`, `skills-{math,read}-g710.ts`, `skills-sci-g36.ts`, `skills-sci-g710.ts` and `skills-shs.ts`; engines in `src/lessons/g46/`, `g710/`, `sci36/`, `sci710/` and `shs/`): Math, English, Filipino and Science per grade. Questions are read on screen (only Grades 3 and 4 Science have "Hear it"), figures and graphs are drawn in code, and typed answers take negatives and decimals. Grades 4 to 6: fractions, decimals, percent, ratio, volume, circles, integers, first algebra; main idea, grammar, paragraphs, context clues, fact and opinion, figures of speech and essays in both languages. Grades 7 to 10: algebra through quadratics, trigonometry, sequences, circles and counting; Philippine and world literature (public-domain works, summarised in our own words), argument, research and essays; Ibong Adarna, Florante at Laura, Noli Me Tangere and El Filibusterismo. Science from Grade 3: a spiral of life, matter, energy and earth science with Philippine hazards, and a safe home activity in every plan. Grade 11: General Mathematics, Effective Communication, Mabisang Komunikasyon and General Science. Grade 12: college-entrance practice (numerical, abstract and verbal reasoning, timed reading in both languages, pre-calculus basics).
- **Every round is new:** questions are made at random from rules and pools (14 counting things, every colour and shape taught, about 15 to 25 picture words per reading skill), so a child who repeats a unit many times keeps getting new questions.
- **Pictures** are small hand-drawn SVGs in `packs/media/pics/` (about 1 KB each) that download with the week's packs. Each lesson lists them in `pics`, and the phrases it speaks in `say`. Run `npm run voices` to check the recordings and list both in the pack’s `assets`.

**Weekly Wi-Fi packs:** lesson content lives in weekly packs (`packs/`). Once a week the family taps "Get this week's lessons" anywhere with Wi-Fi; this week's and next week's packs are saved on the phone, and the whole week then runs with no mobile data. The service worker (`public/sw.js`) keeps the app itself on the phone. Mango’s saved recordings of words, syllables, letter sounds and numbers play offline in Philippine English and Filipino. A week downloads in two parts: the lessons (text and pictures, usually under 0.2 MB) and the voices (about 8.9 MB for the Kindergarten pack with all the letter stories). When online, the app plays individual recordings as needed, even on mobile data or when the browser cannot identify the connection. By default it saves a whole voice pack automatically only on Wi-Fi. The week card lets families choose whether to ask first, always download, or never download new voices (`mm.voicedl`). Saved recordings play offline. The device voice is a fallback for unavailable recordings and families who opt out. The homepage demos also save their small set of recordings for offline use, as described under Voices.

**Progress sync** uses the same learner card on the Android test app and website. Scored answers queue locally and upload in batches when connected. A teacher must confirm a signed form or a parent must confirm by email before the server stores results.

**Sign in anywhere:** every saved child gets a sign-in card with a QR code and a 10-character code. Any phone's camera opens the QR and brings the progress back. Teachers can reprint cards for their class; parents of home learners can get the links again by email.

**Privacy:** Kids give a nickname. Home progress stays local until a parent confirms. Requesting confirmation sends the nickname, learner ID and parent address. Only a keyed hash of the email is retained. Parents can see and delete a child's data from "My data"; data is deleted automatically 13 months after the last lesson. See [docs/PRIVACY-NOTES.md](docs/PRIVACY-NOTES.md) for what is done and what to finish before launch (PH Data Privacy Act, US COPPA, EU GDPR).

## Stack

- Front end: Preact + TypeScript, built with Vite.
- Server: Hono on Node 22, which serves the built site and a small API.
- Database: PostgreSQL in production and optional SQLite for local development. See [progress storage](docs/PROGRESS.md).

## Saying and typing answers

Kids can answer three ways: tap a choice (always), type it (always, no signal needed), or say it (optional).

- **Typing** (`src/lessons/Answer.tsx`): math answers on the number keys, and phonics words spelled out. An engine opts in with `input()`.
- **Saying** uses the speech recognition built into the phone's browser, which is free: Chrome on Android and Safari on iPhone and iPad. Firefox cannot listen, and most phones need a signal for it. Where a phone can recognize speech on the device itself, that is used and nothing is uploaded.
- **Read aloud** (`src/lessons/ReadAloud.tsx`): on the reading tabs, a child reads 8 words from the unit and the phone listens. They can ask for help with a word (hear it, then read it), and skip at most 2 words a round. It is practice only and never changes a score.
- **Off until a grown-up turns it on** (`src/views/VoiceSetup.tsx`), because the phone's speech service (Google's or Apple's) may receive the sound. MangoMeow never records, stores or uploads audio; it only gets the words back.
- **Fair to every child** (`src/lib/listen.ts`): phones mishear young voices and accents, so a spoken answer is never marked wrong by the phone alone. A clear right answer counts; a different one is offered back ("I heard 9. Is that your answer?"); anything unclear is dropped. Numbers are understood in English, Filipino and Spanish-style counting ("eight", "walo", "otso"), and a word one letter off still counts unless it is another word being taught.
- **Limits to know:** the browser only returns words, so this checks whether the right word was heard, not how well it was pronounced. Regional languages (Cebuano, Hiligaynon, Maranao and others) are not recognized by phones yet; those children tap or type.

## Lesson plans

Each unit has a ready weekly plan for teachers (`src/lib/plans.ts`, shown by `src/views/Plan.tsx`), laid out like DepEd's ILAW lesson plan form so a teacher can submit it as is. The five days follow the unit loop: real things, a drawing, the numbers or letters, the unit test, then reteach and stretch. Math units share one builder and reading units another, so a new unit only needs its own wording.

- The plans are MangoMeow's own starting point, not an official DepEd document. Competencies are in our words; the teacher adds the code from the curriculum guide (the codes are still on the to-do list in `docs/CURRICULUM.md`).
- The form has a "Declaration of AI use" row. It is pre-filled to say the plan was drafted with an AI assistant and reviewed by the teacher, and the teacher can edit it.
- Learning Context and Reflections are left for the teacher, since they are about that teacher's own class.
- The Filipino wording in the two Filipino plans needs a teacher's review, like the Filipino word lists.

## Design

The look has to earn a parent's and a teacher's trust and still feel friendly to a six-year-old: a calm, warm "paper" shell with the play kept inside the lessons. The rules are at the top of `src/styles.css`.

- **Type:** Lexend (made for reading fluency) for headings and lesson content; body text uses the phone's own font to save data.
- **Low blue light:** cream paper instead of white, warm brown ink instead of black, accents from mango, leaf green and clay, a warm dark mode, and no blue or purple surfaces. Keep the blue channel of any large area low.
- **Eye rest:** after 20 minutes of lessons the kid app pauses between lessons for 20 seconds and asks the child to look far away (the 20-20-20 rule, `RestEyes` in `src/views/Learn.tsx`). Breaks do more for tired eyes than colors do.
- **The mascot grows up:** on the road (home page and curriculum map) it starts as a plain mango at Pre-K and gains a face, ears, whiskers and a tail stage by stage, ending as a cat in a graduation cap at the college test (`Grow` in `src/Art.tsx`). Each stop on the home page's road links to that stage's plan (`/curriculum#g1-3`).
- **On phones** the kid app keeps only the logo in the header, so lessons get the whole screen.

## Accessibility adjustments

A round button in the lower-left corner opens a small panel (`src/A11y.tsx`): text size (Default, Large, Larger), high contrast, readable font, more spacing, underline links, stop motion (animations off, videos paused) and reset. A dot on the button shows when anything is changed.

- Each setting is a `data-a11y-*` attribute on `<html>`, styled at the end of `src/styles.css`, and saved on the phone (localStorage `mm.a11y`).
- A tiny script in `index.html`'s `<head>` puts them back before the page draws. The security policy allows only that one inline script, by its hash, which the server works out from `dist/index.html` when it starts (`server/index.ts`).
- High contrast keeps every text and background pair at 4.5:1 or better, in light and dark mode (checked page by page; the lowest pair is about 7:1).
- First-party only: nothing is loaded from outside the site.

## Voices

[Letter stories with Mango and Jack](docs/ALPHABET-STORIES.md) use continuous fal narration and timed captions. Open `/try?activity=mango` to start with A or select a letter with `&letter=M`. Mango leads A and M. Seven helpers narrate the other letters in their own voices. Each story models a sound, then guides uppercase and lowercase air tracing. The language switch chooses the alphabet. The optional Kindergarten week one voice download includes all 54 stories.

Mango uses the Sulafat voice on fal (`google/gemini-3.8-flash-tts`) for both languages, including the demos. Jack the bird is silent. The app plays the saved MP3s directly. It never sends lesson text or learner information to fal. The homepage demos save about 400 KB of recordings after startup unless voice downloads are off.

### Resource kit artwork

The website offers full-body illustrations of the seven helpers, Mango the cat and Jack the bird. Each character has a standalone SVG and a transparent 1200 × 1200 PNG in `downloads/characters/`. The gallery uses the SVGs for previews. The web build copies `downloads/` separately so the classroom app and weekly packs stay small.

When the artwork changes, replace both exports for that character and rebuild the full set from the project root with `zip -j -FS downloads/MangoMeow-cats.zip downloads/characters/*.svg downloads/characters/*.png`.

### Helper voices

The seven cats each have a greeting, a cheer and a gentle invitation to try again in both languages. Select a cat to hear the greeting. The audio library’s **Helper voices** filter lists all 42 clips. For practice, the helper responds to the answer and Mango continues to read the learning material. A graded miss never asks the learner to retry a closed question.

The [helper scripts and voice choices](src/lib/helperVoice.ts) supply the transcripts and filenames. Record each cat’s three lines together in one language for consistent delivery, then split them at the pauses. Store the MP3s under `public/audio/helpers/`. The classroom app bundles these small files. The website saves the chosen cat’s lines for offline use in the current language when voice downloads are enabled.

### Add or change a recording

1. Update lesson phrases or the demo scripts. Run `npm run voices -- --plan` to list missing files and their fal inputs. The command only reads local files.
2. Use the signed-in fal MCP to record missing lines. Keep fragments exact, especially where a lesson inserts a number. Listen for extra words or clipped consonants. Trim excess silence and export each file at its listed path as mono MP3, 24 kHz and 48 kbps. Keep credentials and temporary jobs outside the repository.
3. Check any unused files against the lesson scripts and remove retired clips. Run `npm run voices` to validate media, update weekly pack manifests and rebuild `src/lib/audio-library.json`. The library page loads the index on demand and reuses the same MP3s as the lessons.
4. When replacing a recording at an existing path, bump `voiceRevision` in `src/lib/voice.ts`. The web player uses versioned URLs. A family can refresh saved voices from the week card. Earlier copies still work offline until replaced. Signed classroom packs keep their original paths.
5. Run `npm run packs:snapshot`, `npm test` and `npm run build`. The test suite includes a read-only check of the library, pack manifests and files on disk.

## Worksheets and tests on paper

For learners with no phone, every unit has two papers at `/worksheet?unit=<id>` (`src/views/Worksheet.tsx`):

- **Practice sheet:** 8 questions for Pre-K and Kindergarten, 12 from Grade 1, on one skill.
- **Unit test:** as long as the in-app test at that grade (10, 15, 20 or 25), with a score box.

Choose **Generate new worksheet**, **5 versions for the week** or **30 versions for a class**. A teacher can print the whole batch or download separate A4 student and answer key PDFs. Each page has a worksheet ID. Enter the full ID in **Reprint by worksheet ID** on the directory or a lesson page to reopen that version. Save the batch URL to reopen a whole class set. Use one version for shared dictation, since different spelling and writing tests have different teacher prompts.

Easier versions can give letter clues, fewer choices or more tracing guides. Challenging versions favor longer calculations and inference where available and ask for an explanation or a recall task. The generator avoids copying a whole sequence within a batch and favors questions seen less recently on this browser. Individual facts, passages and words can recur, especially in small topics.

From Grade 4, the default is a separate answer sheet with numbered spaces, letters for multiple choice and room for calculations. Younger learners normally write beside the questions. Both layouts are available except for tracing and dictation. Keep the teacher key apart from the student copy.

The W1 ID records the unit, paper type, difficulty, layout, language and a random seed. Both copies regenerate from the same lesson pack. Preserve the W1 generator, its engines and inputs when introducing another edition. Run `node scripts/check-worksheet-generator.mjs` with Chromium installed to check both kinds, all three difficulties and 30 versions per unit. Old four-digit set links such as `/worksheet?unit=add10&set=4821`, the guide and the dated calendar still use their original generation rules.

The worksheet directory includes a JPG overview and a linked PDF with every student page from practice and test set 5461. The files live in `downloads/` and only download on request. To refresh them after a worksheet or pack change, install Playwright with Chromium and PyMuPDF in the release tooling environment. Run `npm run build`, then `node scripts/render-worksheets.cjs /tmp/papers` and `python3 scripts/worksheet-guide.py /tmp/papers`. Inspect the previews, then rebuild to include the refreshed files.

### Monthly and school-year printing

Choose a grade, month and course start at `/curriculum#calendar`. Each weekday uses the planner's practice or test set. Weekends and the extra daily practice set are optional. Print from the browser, download the A4 or Letter plans, worksheets and keys individually, or download the monthly ZIP. Keep the course start the same when reprinting a key. The set numbers and dates appear on both copies.

The [whole school year section](https://meow.nrrdy.net/curriculum#school-year) offers direct downloads from GitHub Releases for each grade and the entire school. The prepared June 2027 through May 2028 edition uses English instructions, A4 paper and weekdays with the first teaching week beginning June 7, 2027. The direct links require no PDF generation. Each grade includes 12 monthly folders with separate plans, student worksheets and teacher keys. The school ZIP contains 15 grade folders and 540 PDFs.

Open **Customize dates, language or print settings** to use another calendar, language, size or practice schedule. The browser uses a prepared file when the settings match, including the teaching week. Otherwise it assembles the ZIP using the monthly downloads. Keep the page open to pause and resume a custom school download. To discard it, pause and select Cancel.

To publish another English A4 weekday edition, first verify the 12-month school ZIP and its teaching dates. Run `python3 scripts/prepare-year.py /path/to/MangoMeow-all-grades-2027-06-to-2028-05-en-A4.zip /tmp/new-edition --start 2027-06-07 --tag school-year-2027-28-v1` with the new date, an unused output directory and a new release tag. Upload the 16 ZIPs as public GitHub release assets. Verify sizes and hashes before copying the generated `prepared-year.ts` into `src/lib/` and updating this description. Keep the files out of the repository and retain existing releases so old links work.

The Docker image supplies Chromium for `/api/worksheets/month` and `/api/worksheets/versions`. For local PDF downloads, run `npx playwright-core install chromium` once or set `CHROMIUM_PATH` to a compatible browser, then run `npm run build` and `npm start`. The server prints the built preview from local assets and receives only calendar and print options or worksheet IDs and the requested copy. Browser printing from the preview works independently of the PDF service.

## Sharing lessons

Public pages and sample activities have an HTML title, description, canonical link, Open Graph and X cards, and structured data. The server includes a reading view for browsers without JavaScript. The player updates the address when a family picks a different letter or language. For example, [/try?activity=mango](https://meow.nrrdy.net/try?activity=mango) opens A and [/try?activity=mango&letter=Ng&lang=fil](https://meow.nrrdy.net/try?activity=mango&letter=Ng&lang=fil) opens Filipino Ng.

`src/lib/share.ts` defines the public pages and the `discoveryEnabled` switch. With discovery off, sharing services can still fetch approved pages and card images. Turning it on also enables public search and AI search, `/sitemap.xml` and `/llms.txt`. The production server handles `/robots.txt` according to that setting. The static file denies indexing by default.

Both modes exclude personal and classroom routes, account links, nonpublic API responses, and worksheet answers from previews and search. The crawler rules in `server/bots.ts` also exclude training crawlers. These rules are instructions to crawlers and cannot replace account permissions.

## Run it locally

```bash
npm install
npm run build && npm start          # http://localhost:3000
```

For front-end work with hot reload, run `npm run dev:server` in one terminal and `npm run dev` in another (Vite proxies `/api` to port 3000).

`npm test` runs the API tests.

## Deploy on Coolify

1. In Coolify: **New Resource → Application**, pick this GitHub repo (with the GitHub App, or as a private repo with a deploy key), branch `main`.
2. **Build pack:** Dockerfile (it is at the repo root).
3. **Ports exposed:** `3000`.
4. Provision a private PostgreSQL database with persistent storage. Follow [the migration procedure](docs/PROGRESS.md) before switching the website.
5. **Health check path:** `/api/health`.
6. Add your domain and turn on HTTPS. The service worker only works over HTTPS.

Environment variables for the server

| Name | Default |
| --- | --- |
| `PORT` | `3000` |
| `DATABASE_URL` | Required at runtime for Docker. Private PostgreSQL connection. |
| `DATABASE_PATH` | Local SQLite path for development without PostgreSQL. |
| `PUBLIC_URL` | `https://mangomeowph.com`. Set the public origin explicitly for other environments. |
| `SMTP_URL` | none. Set it to turn on parent email (e.g. `smtps://user:pass@smtp.example.com:465`) |
| `MAIL_FROM` | none. A verified sender address is required along with `SMTP_URL`. |
| `MAIL_DEV` | local only. With SMTP unset, `1` captures development messages in the console. Disabled in production. |

Schedule PostgreSQL backups and test a restore to an isolated database.

## API

| Method and path | Purpose |
| --- | --- |
| `GET /api/health` | Health check. |
| `POST /api/classes` `{name}` | Make a class. Returns `{code, teacherKey, name}`. |
| `GET /api/classes/:code/exists` | Check a join code. |
| `GET /api/classes/:code` + header `x-teacher-key` | Class grid: nickname and mastery per skill. |
| `GET /api/packs` | Weekly packs with sizes (`bytes` in all, `voiceBytes` of that in voice clips). |
| `DELETE /api/classes/:code` + header `x-teacher-key` | Delete a class and all its learners' data. |
| `POST /api/sync` | Exchange attempts, perfect test IDs, grade, review dates and weekly scores. See [progress storage](docs/PROGRESS.md). |
| `POST /api/signin` `{code}` | Sign in with a card code; returns the learner and saved answers. |
| `POST /api/email/status` `{}` | Check whether the sender is configured. |
| `POST /api/learners/:id/email` `{email, n, consent, lang}` | Email a parent a confirmation link (home learners). |
| `POST /api/confirm` | `{token, preview:true}` shows the nickname. `{token, consent:true}` approves sync and returns the sign-in card code. |
| `POST /api/recover` `{email}` | Email the parent their children's sign-in links. |
| `GET /api/learners/:id` | Everything stored about one learner. |
| `DELETE /api/learners/:id` | Delete one learner's data. |

## Next steps

- Lessons for the "coming soon" skills, then Kinder and Pre-K.
- Listen to the letter-sound clips (`packs/media/en/sss.mp3` and friends): text-to-speech is weak at single sounds, so these may need a real person's recording.
- Mango's folklore characters in place of the placeholder mango cat (`src/Art.tsx`).
- Placement test per subject and the grade-band gate test (see docs/CURRICULUM.md), parent summary page.
- DepEd competency codes on each skill, once pulled from the MATATAG guides.
- Finish the launch privacy checklist in docs/PRIVACY-NOTES.md.
- Opus audio and Lottie animation files inside the weekly packs.

## Offline classroom sharing

The Android and iPhone classroom builds share signed whole-grade or quarter selections on local Wi-Fi. An iPhone can also send directly over Bluetooth to compatible iPhones and Android 10+ phones. Each phone checks storage before saving. The website has a size planner at `/classroom`. See the [teacher and build guide](docs/CLASSROOM.md) and [grade size report](docs/CLASSROOM-SIZES.md). Run `npm run packs:report` before adding large content sets.
