# Privacy notes for launch

Not legal advice. This is what the code already does, and what still needs a person (and ideally a lawyer) before real children use it.

## What the code does now

| Principle | How |
| --- | --- |
| Collect the minimum | Nickname, random learner number, class code, and per answer: skill, right/wrong, time. Nothing else. |
| Nothing shared by default | Without a class code, nothing leaves the phone (`src/lib/store.ts`, `sync`). |
| Consent first | Joining a class needs a parent, guardian or teacher to tick the consent box. The time is stored (`consent_at`). The server refuses syncs without it. |
| Tiny transfers | Answers travel in a compact text format, about 4 bytes each (`src/lib/wire.ts`). |
| See and delete | "My data" in the app shows what is kept and deletes it from the phone and server. `GET/DELETE /api/learners/:id`. Teachers can delete a class. |
| Automatic deletion | 13 months after the last lesson (`RETENTION_MS`, `cleanup` in `server/app.ts`, runs daily). |
| No third parties | Fonts are self-hosted, no analytics, no ads, no cookies. The Content Security Policy blocks any outside script, font or frame. |
| No IP logs in the app | The Node server does not log requests. Check the proxy too (see below). |

## Still to do before launch

**Everyone**
- Add the operator's legal name, address and a privacy contact email to `/privacy`.
- Have a lawyer review `/privacy` (`src/views/Privacy.tsx`).
- Choose where the Coolify server is hosted, and sign the host's data processing agreement.
- Turn off or shorten access logs in Coolify's proxy (Traefik or Caddy), which can record IP addresses.
- Back up `/data/mangomeow.db`, and keep backups for no longer than the 13-month retention period.

**Philippines (Data Privacy Act, RA 10173, and NPC rules)**
- Name a Data Protection Officer.
- Write a Privacy Impact Assessment. Children's education data needs extra care.
- Check whether you must register with the NPC. That depends on the number of people and the kind of data.
- Have a breach plan: the NPC must be told within 72 hours.

**United States (COPPA, plus FERPA when working with schools)**
- A tick box is not "verifiable parental consent" under COPPA. Today the app syncs only through teacher-made classes, which fits the FTC's school-authorization approach for classroom use. For parents in the US who join without a school, add a proper consent method (for example a parent email confirmation) or keep those children phone-only.
- Give schools a short written agreement saying the data is used only for teaching and is deleted on request.

**European Union (GDPR, Article 8)**
- Children under 13 to 16 (depending on the country) need a parent's consent. The consent box covers this for parents. For schools, the school is the controller and MangoMeow is its processor, which needs a short data processing agreement.
- Keep a simple record of processing (what, why, how long, where). This file is a good start.
- If the server is outside the EU, note the transfer basis (for example the host's standard contractual clauses).
