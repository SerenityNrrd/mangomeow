# MangoMeow

Free home learning for Filipino children, Pre-K to Grade 12. This first release covers the Grades 1 to 3 pilot: math with Singapore-style bar models and phonics-first reading. It is built to stay light on data over weak LTE as well as 5G and to keep working offline.

## What is in it

| Page | What it does |
| --- | --- |
| `/` | Website: the level road from Pre-K to the college test, how lessons work, data use. |
| `/learn` | Kid app. Nickname only, optional class code. Playable lessons: adding by joining, taking away, short a words, short i words. |
| `/teacher` | Make a class, share its 6-letter code, see each learner's mastery per skill and who needs help. |

**Mastery rule** (`src/lib/mastery.ts`, shared by the app and the server): a skill's score is the share right among the last 10 answers. 80% passes and unlocks the next skill, 90% is mastered.

**Offline and data:** answers are saved on the phone first and sent in one batch when online (`src/lib/store.ts`). The service worker (`public/sw.js`) keeps the app on the phone after the first visit. The phone's own voice reads sounds and numbers, so there are no audio files. The first visit is about 70 KB.

**Privacy:** no accounts, emails, photos or location. Kids give a nickname. Teachers see their class only with the private teacher key that comes with the class.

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

To back up, copy `/data/mangomeow.db` from the volume.

## API

| Method and path | Purpose |
| --- | --- |
| `GET /api/health` | Health check. |
| `POST /api/classes` `{name}` | Make a class. Returns `{code, teacherKey, name}`. |
| `GET /api/classes/:code/exists` | Check a join code. |
| `GET /api/classes/:code` + header `x-teacher-key` | Class grid: nickname and mastery per skill. |
| `POST /api/sync` `{learnerId, nickname, classCode, answers[]}` | Send queued answers. |

## Next steps

- Lessons for the "coming soon" skills, then Kinder and Pre-K.
- Recorded Filipino and English audio to replace the phone's voice for letter sounds.
- Shady's folklore characters in place of the placeholder mango cat (`src/Art.tsx`).
- Placement check for new learners, spaced review of old skills, parent summary page.
- Parent consent step before a child joins a class (PH Data Privacy Act).
