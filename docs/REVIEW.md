# Review list: Grades 2 to 12 build (15 December 2026)

Nothing here is committed yet. This list covers what was built, what was checked, what needs a decision, and what a teacher should check before families use it.

## What was built

| Band | Skills | Packs | Audio | Where |
| --- | --- | --- | --- | --- |
| Grades 2 and 3, Math | 14 | 7 | Yes (questions, word problems) | `src/lessons/g23/math/`, `skills-math-g23.ts` |
| Grades 2 and 3, English and Filipino | 14 | 7 | Yes (sounds, stories) | `src/lessons/g23/read/`, `skills-read-g23.ts` |
| Grades 3 to 6, Science (new subject) | 16 | 12 | Grades 3 and 4 only | `src/lessons/sci36/`, `skills-sci-g36.ts` |
| Grades 4 to 6, Math | 16 | 9 | No | `src/lessons/g46/math/`, `skills-math-g46.ts` |
| Grades 4 to 6, English and Filipino | 16 | 9 | No | `src/lessons/g46/read/`, `skills-read-g46.ts` |
| Grades 7 to 10, Math | 20 | 11 | No | `src/lessons/g710/math/`, `skills-math-g710.ts` |
| Grades 7 to 10, English and Filipino | 16 | 8 | No | `src/lessons/g710/read/`, `skills-read-g710.ts` |
| Grades 7 to 10, Science | 18 | 10 | No | `src/lessons/sci710/`, `skills-sci-g710.ts` |
| Grades 11 and 12 | 16 | 10 | No | `src/lessons/shs/`, `skills-shs.ts` |

That is 146 new skills, for 181 in the app. Every skill has a worksheet (`/worksheet?unit=<id>`) and a 5-day ILAW lesson plan (`/plan?unit=<id>`). The plan index at `/plan` lists them all by level.

How to try a level: open `/learn`, tap "Change level", and pick the grade. A level's skills unlock in order, so only the first skill in each subject is open on a new phone.

## What was checked

- `tsc` is clean, `npm run build` passes, and `npm test` passes (11 tests, 0 failures).
- Each band's builder ran its own script: hundreds of rounds per skill, checking for no repeats in a round, the answer among the choices, no blank or "undefined" text, spoken phrases matching recorded clips, and plans with 5 days.
- In the browser at phone size (375 × 812), all 146 new skills were played from the road into questions with no console errors.
- All 118 Grade 3 Science and Grade 4 to 12 skills were also stepped through Learn and practice by an automatic check that looks for drawings or text running off the screen. It found these problems, which are now fixed:
  - the periodic table's last column was cut off;
  - a coordinate point could fall off the grid;
  - term lists, grammar tables, value tables and narrow bar labels ran wider than a phone.
- All 118 plans and worksheets open and print without blank or "undefined" text.
- A high-contrast check on 8 sampled lessons, at least one from each band, found no text below 4.5:1.
- Not checked by a person yet: whether every question and answer is right. The builders checked their own maths with independent scripts, but reading and science answers need a teacher's eye (see below).

## Decisions for you

1. **Download size.** The average week is about 0.5 MB across all levels (median about 0.1 MB, since Grade 5 and up have no audio). Two weeks are over the 2 MB budget, both in Grade 3: Grade 3 week 3 is about 3.8 MB with Science, because spoken word problems are heavy. You said to leave this for now.
2. **Skill counts.** Some bands came in one to five skills over the target. Each builder suggested a cut if you want one: Grade 4 to 6 Math could drop `g6-probability`; Grade 7 to 10 Math could merge inequalities into equations and polynomials into sequences.
3. **Science in Filipino.** Science questions are in English, with Filipino on group labels and in Learn. Grade 3 Science could be fully bilingual if you want.
4. **Pass marks.** Every unit passes at 80%. The curriculum map asks for 90% on Grade 3 times tables and Kinder bonds; a per-skill pass mark is not built yet.
5. **Not started:** Araling Panlipunan, MAPEH, EPP/TLE, GMRC and Values Education, Makabansa, Life and Career Skills, Kasaysayan at Lipunang Pilipino, and STEM electives beyond pre-calculus basics.

## For a teacher to check

### Grades 2 and 3
- Filipino terms: place value, "pinarami", fraction words, clock phrases, panlapi terms, kambal-katinig splits, borrowed-letter words (KWF 2014), and all 20 Filipino passages with their word-meaning answers and festival facts.
- Listen to the sound clips "shh", "chuh", "thuh", "ay", "eye", "ar", "or", "err", "eh", "aw", "uh", and Filipino syllables such as "pru" and "tsi" (plus `fil/e.mp3` and `fil/u.mp3`).

### Science, Grades 3 to 6
- Facts:
  - seasons (wet June to November, habagat June to September, amihan November to February);
  - about 20 cyclones a year enter the Philippine Area of Responsibility;
  - PAGASA signals 1 to 5 and the rainfall warning colours;
  - Yolanda in Tacloban, November 2013;
  - Taal, January 2020; Mayon's danger zone; Pinatubo 1991;
  - PHIVOLCS alert levels 0 to 5; the Bohol earthquake, 15 October 2013, magnitude 7.2;
  - the food chains used, the soil layers, Romblon marble, capiz as translucent, Venus as the brightest planet.
- Filipino:
  - group labels (May buhay / Walang buhay, Solido / Likido / Gas, Tulak / Hila, Lumulutang / Lumulubog, Nangingitlog / Nanganganak);
  - "uod" or "higad" for caterpillar; "butete" (it also means pufferfish).
- Left in English: transparent / translucent / opaque, loam, and the rock types.

### Science, Grades 7 to 10
- Simplified on purpose: g = 10 m/s², air cools 6 °C per 1,000 m, the 10% energy rule.
- Philippine facts:
  - about 7,641 islands; Mount Apo about 2,950 m; Baguio about 1,500 m;
  - the Chocolate Hills are limestone; Semirara coal; geothermal plants in Albay and Leyte;
  - the West Valley Fault (about 100 km, a possible magnitude 7.2, strike-slip); the Philippine Sea and Eurasian Plates;
  - the endemic animals listed.
- Dates: Hooke 1665, Ørsted 1820, Darwin 1859, Wegener 1912.
- The three home labs: salt on ice, a balloon on a kitchen scale, a TV remote seen through a phone camera.

### Math, Grades 4 to 6
- The Taglish cue under each question, for example "Panatilihin, palitan, baligtarin." for keep-change-flip, and "Ang presyong may VAT ay 112%."
- Prices:
  - jeepney ₱13 to 15 for the first 4 km, then ₱2 to 3 per km;
  - galunggong ₱140 to 240 a kilo, rice ₱42 to 60 a kilo, eggs ₱7 to 10;
  - VAT at 12%.

### English and Filipino, Grades 4 to 6
- `g4-fil-bahagi` word tags: possessives such as "aming" and "niya" tagged as panghalip; pang-uri written with the linker attached, such as "magandang"; "bahay-kubo" as one pangngalan.
- `g5-fil-kuwentong-bayan`: retellings of Alamat ng Pinya, Ang Pagong at ang Matsing and Juan Tamad, plus invented legends and fables.
- `g5-fil-konteksto` word meanings: manghahabi, banga, taludtod, maramot, salat, mapanglaw.
- `g6-fil-hinuha` facts: Taal 2020; Pahiyas on May 15 with kiping.
- `g6-fil-tayutay`: is "Lumundag ang puso ko sa tuwa" pagmamalabis or pagsasatao? Are "Bato ang puso" and "Ahas ang kaibigan" pagwawangis?

### English and Filipino, Grades 7 to 10
- Public-domain quotes: Poe, Dickinson, Whitman, Wordsworth, Shelley, and "For Brutus is an honourable man;".
- Florante at Laura: 4 two-line quotes from the 1838 original. Check the spelling against an 1838-based edition.
- The summaries, all in our own words: 10 of Ibong Adarna, 10 of Florante, 11 of Noli Me Tangere and 10 of El Filibusterismo. Elias's last words are paraphrased on purpose.
- Gramatika (pokus and aspekto items) and panghihikayat items.
- Two caveats: "kahapon" can go with the imperpektibo in narration; the pokus ganapan and direksiyon forms can both use -an.

### Grades 11 and 12
- Filipino labels in `src/lessons/shs/kit.tsx`, the reading tags in `Passage.tsx`, and the timer line "Oras: … · mithiin: …".
- Wastong gamit rules:
  - rin and raw after w and y;
  - the senses given for subukin / subukan, pahirin / pahiran, and hatiin / hatian;
  - "mayroon" before "pa ba" and "daw".
- The Filipino reading passages, including a paraphrase of the 1987 Constitution, Article XIV.
- Science facts: IR8 released in 1966; lagundi for cough and mild asthma.
- The fares and interest rates are made up.

## Small known limits

- After a wrong answer, "Not this time. It is …" shows the raw answer: a letter for figure puzzles, and a number without ₱ for money.
- The worksheet bar-model drawing appears only for the Grade 1 bar lessons.
- Bilingual cues are Taglish on purpose, following DepEd's English maths terms.
