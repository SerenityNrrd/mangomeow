# Privacy notes for launch

Not legal advice. This is what the code already does, and what still needs a person (and ideally a lawyer) before real children use it.

## What the code does now

| Principle | How |
| --- | --- |
| Collect the minimum | Nickname, random learner number, class code, seat number, grade, lesson steps, review dates, weekly scores, perfect test IDs, and for each answer a random ID, skill, right/wrong and time. No real names: the teacher's own list maps seats to students. |
| Nothing shared by default | Guests keep work locally. Sync requires a consented seat or parent confirmation. |
| Consent first | Each seat has a printable parent consent form (`/forms/consent`). The school keeps the signed paper. The teacher marks the seat "Received"; until then the server refuses that seat's data (403) and answers wait on the phone. Withdrawing deletes the seat's data. One school agreement per school (`/forms/school`). |
| Tiny transfers | Answers travel in a compact text format, about 4 bytes each (`src/lib/wire.ts`). |
| See and delete | "My data" in the app shows what is kept and deletes it from the phone and server. `GET/DELETE /api/learners/:id`. Teachers can delete a class. |
| Sign in anywhere | Saved learners get a 10-character sign-in code and QR card (`server/accounts.ts`). Guessing is limited to 10 tries per 10 minutes per network address (kept in memory only). |
| Parent email, hashed | Home learners send a nickname and learner ID when requesting the link. Lesson results stay local until the parent chooses **Confirm and sync** on the page. Recovery matches the typed address to a peppered SHA-256 hash. Unconfirmed requests are deleted after 7 days. |
| Automatic deletion | 13 months after the last lesson (`RETENTION_MS`, `cleanup` in `server/app.ts`, runs daily). |
| No third parties | Fonts are self-hosted, no analytics, no ads, no cookies. The Content Security Policy blocks any outside script, font or frame. |
| No IP logs in the app | The Node server does not log requests. Check the proxy too (see below). |

## Still to do before launch

**Everyone**
- Translate the consent form into Filipino and the local languages where it will be used (Ant can help for Mindanao).
- Add the operator's legal name, address and a privacy contact email to `/privacy`.
- Have a lawyer review `/privacy` (`src/views/Privacy.tsx`).
- Choose where the Coolify server is hosted, and sign the host's data processing agreement.
- Pick an email provider for SMTP_URL, sign its data processing agreement, and turn off its open and click tracking.
- Turn off or shorten access logs in Coolify's proxy (Traefik or Caddy), which can record IP addresses.
- Back up `/data/mangomeow.db`, and keep backups for no longer than the 13-month retention period.

**Philippines (Data Privacy Act, RA 10173, and NPC rules)**
- Name a Data Protection Officer.
- Write a Privacy Impact Assessment. Children's education data needs extra care.
- Check whether you must register with the NPC. That depends on the number of people and the kind of data.
- Have a breach plan: the NPC must be told within 72 hours.

**United States (COPPA, plus FERPA when working with schools)**
- The emailed link a parent must open is close to COPPA's "email plus" method, which the FTC allows only when data is not shared with others. That is true here, but have the lawyer confirm it.
- Data is shared only through teacher-made classes, with a signed paper parent form held by the school and a signed school agreement. That covers both a parent's signed consent and the FTC's school-authorization approach for classroom use. Children without a class stay phone-only.
- Have a lawyer check the consent form and school agreement wording (`src/views/Forms.tsx`).

**European Union (GDPR, Article 8)**
- Children under 13 to 16 (depending on the country) need a parent's consent. The consent box covers this for parents. For schools, the school is the controller and MangoMeow is its processor, which needs a short data processing agreement.
- Keep a simple record of processing (what, why, how long, where). This file is a good start.
- If the server is outside the EU, note the transfer basis (for example the host's standard contractual clauses).
