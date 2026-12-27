# Lesson progress

## Switching devices

Use the same sign-in card on both devices. A teacher issues the card after recording the signed form. Parent confirmation for home learners requires a configured email service. A class code and seat cannot retrieve a child's existing records. Open **My account → My data and sign-in card** on the website and **My account & sync** in Android 1.7. Only combine local work when both records belong to the same learner.

Install the Android update over the existing preview APK. Uninstalling or clearing browser storage removes unsent work. Download lessons before going offline. When connected, keep the app or website open until the sync time updates. Sync resumes at startup, on reconnection, when returning to the foreground, after scoring and every 30 seconds while visible. **Sync now** requests an immediate check.

Attempts, lesson steps, up to two different perfect test forms per unit, weekly results, review dates and grade choices follow the learner. The Android player uses its locally installed grade. Choose the same grade on a second phone if it has different downloads. An unfinished question, timer, game board, device settings and downloaded files stay local. Break reminders count visible lesson time and reset after five minutes away.

## Parent approval and recovery

The web and Android 1.7 forms check `POST /api/email/status` when opened. Both stay unavailable until the server has a verified `MAIL_FROM` and a private `SMTP_URL` using implicit TLS (smtps on 465) or required STARTTLS (smtp on 587). Set `PUBLIC_URL` to the public HTTPS origin. Keep credentials out of the APK, disable email link tracking and use only synthetic data with development mail capture.

Request approval on the device with the original lessons. Open the newest link within seven days, review the nickname and choose **Confirm and sync**. Opening or previewing a link never grants approval. Return to the original device online and check its sync time. Enter the same private card code on the other device. **Lost the card?** sends sign-in links to a confirmed parent. School cards come from the teacher.

## Database switch

1. Back up the live SQLite file using SQLite's online backup API, including committed work in the WAL. Check for earlier deployment volumes. Check row counts, consent and the scope of recovery. Keep backups private. Reconcile writes during the switch before retiring the old volume.
2. Prepare an empty private PostgreSQL database with persistent storage and a dedicated role. Use a protected connection environment outside source control. Build with `npm ci` and `npm run build:server`.
3. Run `node dist-server/server/migrate.js /path/to/backup.db` with `DATABASE_URL` set. The importer works on a temporary copy. It expands legacy answer batches, verifies the source integrity, compares every imported field and commits a marker in the same transaction. It refuses a nonempty destination. Never import an old backup into a live system that has since accepted deletions.
4. Give the runtime role access to the six application tables. The Docker image requires `DATABASE_URL` and the verified import marker. Supply the URL as a runtime secret only. Keep previews isolated. Deploy via the main branch webhook and check `/api/health`. An unavailable database must fail startup rather than create an empty replacement.
5. Compare the migrated counts, test a known fictional sign-in and offline retry, take a PostgreSQL dump and verify a restore to a separate temporary database. Monitor scheduled backups. Keep an off-host copy under the operator's backup policy. Never restore over the running database without reconciling newer writes and deletions.

For local development, `npm start` uses SQLite when no URL is set. For a fresh empty production installation, create a clean SQLite file with `openDb` before the one-time import. To exercise the PostgreSQL tests, set `TEST_DATABASE_URL` to a development database where the test role may create and remove a temporary schema.

## Retry behavior

Each device writes an attempt ID before transmission. The server locks the learner, checks consent, inserts up to 200 attempts with a unique key per learner and event, merges test forms and lesson steps (`learn` → `ready` → `passed`, keeping the furthest step per lesson in `study_state`), and applies the most recent review and weekly records. A revision change from another device triggers a download of the latest 30 attempts per skill. The server retains the full history until erasure or inactivity cleanup. A lost receipt leaves the queue intact. Only acknowledged IDs leave it. Older browsers can still submit the previous compact format. After switching, roll back only to a PostgreSQL-compatible build or plan a separate data conversion.

## Persistent content and backups

The production image keeps a pristine copy of the web build in `/app/bundle`. Set up four Coolify directory mounts on the **website**. The container runs as UID 1000 and needs write access to each directory.

| Container directory | Contents under `current/` |
| --- | --- |
| `/mnt/mangomeow/lessons` | Web lesson packs and Android grade downloads |
| `/mnt/mangomeow/media` | Voices, pictures, helper audio, characters and share images |
| `/mnt/mangomeow/worksheets` | Printable guide, poster and preview |
| `/mnt/mangomeow/downloads` | Android installers, games and other downloads |

Each section has a `releases/` directory. Startup publishes a changed section atomically and updates its relative `current` link. Each running container stays pinned to its version through a rolling update. Only paths present in the web build become public. Extra files in the host folders are private to the server and container. Keep credentials and backups outside these mounts.

Use the repository for permanent changes so the website, grade manifests and signed downloads agree. An edit to an existing file inside a release affects readers of that version and does not carry forward to a new content hash. Avoid editing active releases. Review unused versions for cleanup once rollback is no longer needed. The release archive copies beside `worksheets/current` are separate from the web build. Refresh those copies and verify their checksums when publishing a new school year. Prepared downloads still use GitHub Releases. On-demand worksheets are generated per request and are not kept on disk.

PostgreSQL uses its own named volume. Coolify manages a daily single-database custom-format dump at 02:15 UTC, keeping seven local copies. The host backup folder is a read-only bind mount of the database-specific Coolify backup directory. Verify the mount after moving the database or renaming the team. This is one local copy per dump. A separate off-host backup is still recommended.

For a restore drill, use an isolated PostgreSQL 18 server with no network access. Create a clean database and the application role `mango_progress` with NOLOGIN before running `pg_restore --exit-on-error --single-transaction`. Single-database dumps do not contain cluster roles or passwords. Verify all six application tables, the migration marker, and role grants before discarding the test instance.
