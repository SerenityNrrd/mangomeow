# MangoMeow

Free home learning for Filipino children, Pre-K to Grade 12. This first release covers the Grades 1 to 3 pilot: math with Singapore-style bar models and phonics-first reading. It is built to stay light on data over weak LTE as well as 5G and to keep working offline.

## What is in it

| Page | What it does |
| --- | --- |
| `/` | Website: the level road from Pre-K to the college test, how lessons work, data use. |
| `/learn` | Kid app. Nickname only, optional class code. Playable lessons: adding by joining, taking away, short a words, short i words. |
| `/teacher` | Make a class, share its 6-letter code, see each learner's mastery per skill and who needs help. Delete the class. |
| `/signin` | Sign in on a new phone: open the QR code on the sign-in card with the camera, or type the code. Lost card: parent email recovery. |
| `/privacy` | Plain-language privacy policy (draft, needs legal review). |

**Mastery rule** (`src/lib/mastery.ts`, shared by the app and the server): a skill's score is the share right among the last 10 answers. 80% passes and unlocks the next skill, 90% is mastered.

**Weekly Wi-Fi packs:** lesson content lives in weekly packs (`packs/`). Once a week the family taps "Get this week's lessons" anywhere with Wi-Fi; this week's and next week's packs are saved on the phone, and the whole week then runs with no mobile data. The service worker (`public/sw.js`) keeps the app itself on the phone. The phone's own voice reads sounds and numbers, so there are no audio files yet. The first visit is about 75 KB.

**Teacher sync:** only children who joined a class, with a parent, guardian or teacher's consent, send anything. Answers queue on the phone and go in one batch in a compact format of about 4 bytes per answer (`src/lib/wire.ts`), well under 1 KB a week.

**Sign in anywhere:** every saved child gets a sign-in card with a QR code and a 10-character code. Any phone's camera opens the QR and brings the progress back. Teachers can reprint cards for their class; parents of home learners can get the links again by email.

**Privacy:** no accounts, emails, photos, location, cookies, ads or analytics. Kids give a nickname. Without a class, nothing leaves the phone. Parents can see and delete a child's data from "My data"; data is deleted automatically 13 months after the last lesson. See [docs/PRIVACY-NOTES.md](docs/PRIVACY-NOTES.md) for what is done and what to finish before launch (PH Data Privacy Act, US COPPA, EU GDPR).

## Stack

- Front end: Preact + TypeScript, built with Vite.
- Server: Hono on Node 22, which serves the built site and a small API.
- Database: SQLite through Node's built-in `node:sqlite`, one file at `DATABASE_PATH`. Answers are stored as one row per sync batch.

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
4. **Persistent storage:** add a volume mounted at `/data`. Without it, class and progress data is lost on every redeploy.
5. **Health check path:** `/api/health`.
6. Add your domain and turn on HTTPS. The service worker only works over HTTPS.

Environment variables (optional, these are the defaults):

| Name | Default |
| --- | --- |
| `PORT` | `3000` |
| `DATABASE_PATH` | `/data/mangomeow.db` |
| `PUBLIC_URL` | taken from the request; set it to your domain, e.g. `https://mangomeow.ph`, so email links are right |
| `SMTP_URL` | none. Set it to turn on parent email (e.g. `smtps://user:pass@smtp.example.com:465`) |
| `MAIL_FROM` | `MangoMeow <no-reply@localhost>` |
| `MAIL_DEV` | set to `1` to print emails in the log instead of sending them (local testing) |

To back up, copy `/data/mangomeow.db` from the volume.

## API

| Method and path | Purpose |
| --- | --- |
| `GET /api/health` | Health check. |
| `POST /api/classes` `{name}` | Make a class. Returns `{code, teacherKey, name}`. |
| `GET /api/classes/:code/exists` | Check a join code. |
| `GET /api/classes/:code` + header `x-teacher-key` | Class grid: nickname and mastery per skill. |
| `GET /api/packs` | Weekly packs with sizes. |
| `DELETE /api/classes/:code` + header `x-teacher-key` | Delete a class and all its learners' data. |
| `POST /api/sync` `{id, n, c, k, a}` | Send queued answers (class members with consent only; `a` is the compact format). |
| `POST /api/signin` `{code}` | Sign in with a card code; returns the learner and saved answers. |
| `POST /api/learners/:id/email` `{email, n, consent}` | Email a parent a confirmation link (home learners). |
| `POST /api/confirm` `{token}` | The parent's click: saves the learner. |
| `POST /api/recover` `{email}` | Email the parent their children's sign-in links. |
| `GET /api/learners/:id` | Everything stored about one learner. |
| `DELETE /api/learners/:id` | Delete one learner's data. |

## Next steps

- Lessons for the "coming soon" skills, then Kinder and Pre-K.
- Recorded Filipino and English audio to replace the phone's voice for letter sounds.
- Shady's folklore characters in place of the placeholder mango cat (`src/Art.tsx`).
- Placement check for new learners, spaced review of old skills, parent summary page.
- Finish the launch privacy checklist in docs/PRIVACY-NOTES.md.
- Opus audio and Lottie animation files inside the weekly packs.
