# MangoMeow Pre-K to Grade 12 Curriculum Map (v1)

Dec 10, 2026 · Shady

The parts the app uses are kept as data in [src/lib/curriculum.ts](../src/lib/curriculum.ts), and shown to parents and teachers at `/curriculum`. Change both together.

## Summary

MangoMeow follows the DepEd curriculum as its spine, so a learner who studies at home stays in step with school and can rejoin class at any time. On top of that spine it adds three things DepEd does not give a home learner: Singapore-style math teaching (concrete, then pictorial, then abstract), a systematic phonics ladder in English and Filipino, and self-paced mastery levels where a learner who scores high moves up instead of waiting.

The map runs from age 3 (Pre-K1) through Grade 12. Each stage lists its learning areas, the core competencies per area, and the check a learner must pass to move on. Grade 11 to 12 adds a college-entrance readiness strand aimed at UPCAT, ACET, DCAT and USTET.

Key decisions in this version:

- **DepEd alignment first.** Competencies follow MATATAG (K to 10) and the Strengthened Senior High School curriculum (Grades 11 to 12), so teachers like Ant can use the materials in class without translation.
- **Mastery, not seat time.** Two different perfect tests complete a unit. The quick check can skip instruction. (Thresholds are a proposal, to be tuned with teachers.)
- **Original content, open sources.** We write our own lessons and adapt openly licensed material (CC BY) with attribution. We do not copy Singapore Math textbooks or Hooked on Phonics, which are proprietary; we use their published methods, which anyone may use.
- **Bilingual.** Filipino and English are the languages of instruction from Kindergarten, matching current law, with regional-language glossaries as a later add-on.

Items marked *(proposed)* are design choices to validate. Items marked *(to verify)* are facts not yet confirmed from a primary source.

## The Philippine system we align to

As of December 2026, Kindergarten through Grade 9 run on MATATAG, Grade 10 moves to it next school year, and Grade 11 runs on the new two-track Senior High School curriculum.

| Stage | Ages | Official program | Learning areas | Status in SY 2026-2027 |
| --- | --- | --- | --- | --- |
| Pre-K1 | 3.0 to 3.11 | ECCD Council, National Early Learning Curriculum (NELC) | Developmental domains through play (domain list to verify in NELC) | Child Development Centers |
| Pre-K2 | 4.0 to 4.11 | ECCD Council, NELC; themes match DepEd Kindergarten | Same, transition to K | Child Development Centers |
| Kindergarten | 5 | DepEd MATATAG | Integrated themes: literacy, numeracy, socio-emotional, physical, arts | MATATAG since SY 2024-2025 |
| Grade 1 | 6 | MATATAG | Language, Reading and Literacy, Mathematics, Makabansa, GMRC | MATATAG |
| Grade 2 | 7 | MATATAG | Filipino, English, Mathematics, Makabansa, GMRC | MATATAG |
| Grade 3 | 8 | MATATAG | Grade 2 areas plus Science | MATATAG |
| Grades 4 to 6 | 9 to 11 | MATATAG | Filipino, English, Mathematics, Science, Araling Panlipunan, EPP/TLE, GMRC, MAPEH | MATATAG |
| Grades 7 to 9 | 12 to 14 | MATATAG | Same areas as Grades 4 to 6 (TLE, Values Education) | MATATAG |
| Grade 10 | 15 | MATATAG | Same | MATATAG from SY 2027-2028 (to verify) |
| Grade 11 | 16 | Strengthened SHS | 5 core subjects + Academic or TechPro electives | New curriculum since June 2026 |
| Grade 12 | 17 | Strengthened SHS | Electives + work immersion or field experience | Old SHS curriculum until SY 2027-2028 |

**Language of instruction.** RA 12027 (October 2024) made Filipino and English the main languages of instruction in K to 3 again. Regional languages are auxiliary, and optional only in monolingual classes that meet KWF conditions. MangoMeow teaches in Filipino and English and will offer regional-language glossaries and audio later.

**Senior High School.** Grade 11 now has 5 core subjects, each 160 hours over the year: Effective Communication / Mabisang Komunikasyon, General Mathematics, General Science, Life and Career Skills, and Pag-aaral ng Kasaysayan at Lipunang Pilipino. Learners pick the Academic track (Arts, Social Sciences and Humanities; Business and Entrepreneurship; STEM; Sports, Health and Wellness; Field Experience) or the TechPro track (10 clusters, from ICT and Computer Programming to Agri-Fishery and Hospitality).

**Career exam.** The CB-NCAE is a free, computer-based aptitude and interest profile for Grades 9 and 10. It covers verbal, numerical, abstract, logical, mechanical and spatial reasoning plus an interest inventory. It is not pass or fail, but it uses the same reasoning skills as the college entrance tests.

Sources: MATATAG FAQ (DepEd), Rappler on MATATAG learning areas and rollout, SSHS Key Features (DepEd), Manila Bulletin on SSHS full rollout, ECCD Council early learning programs, Inquirer on RA 12027, CB-NCAE overview. The two MATATAG sources disagree on the full-rollout year (SY 2026-2027 vs 2028); the grade-by-grade dates above follow Rappler.

## Mastery model (proposed)

Every subject is a ladder of small units, and a learner climbs it at their own pace: pass the check, move up; miss it, get targeted practice and try again.

**Structure.** Subject → Grade band → Unit (one DepEd competency or a small cluster, about 1 to 2 weeks of class time) → Lesson (5 to 10 minutes of video or animation plus practice). Each unit carries the DepEd competency code so teachers can match it to their lesson plans.

**The learning loop for each unit** (built in the app: `src/lessons/Unit.tsx`)

1. **Quick check** (pre-test, 5 items). Score 90% or more and the learner may skip straight to the unit test.
2. **Learn.** Short animated lesson with a MangoMeow character, Concrete → Pictorial → Abstract for math.
3. **Practice.** Auto-graded items, instant feedback, hints that show the picture or model again.
4. **Unit tests** have 10, 15, 20 or 25 items by grade. Two different complete tests with all first answers correct open the next unit in that subject.
5. **Any miss** leads to a review of the missed items. The learner can retry and keeps earlier perfect tests.
6. **Spaced review.** Mastered skills come back in mixed review at about 1, 7 and 30 days so they stick.

**Placement.** A new learner takes an adaptive placement test per subject (about 20 minutes). It starts at their age's grade level and moves down or up until it finds the first unit they have not mastered. *(Not built yet.)*

**Grade-level gate.** At the end of each grade band, a cumulative test (30 to 40 items, mixed units) confirms readiness for the next band. This is also the report a parent or teacher can show the school. *(Not built yet.)*

**Progress reporting** shows recent accuracy and the count of distinct perfect unit tests, up to two. Only a complete in-app unit test counts towards unlocking. Paper assessments are tracked separately. Warm-ups, extra practice, weekly tests and reviews cannot open or relock a unit.

**Year-round pacing** uses Monday through Friday for five linked sessions. Saturday and Sunday are optional. Each week focuses on one unit and rotates through the subjects in grade order. When all units have appeared, they return with different sets and extension tasks. The calendar is a planning aid. A learner who needs more time continues with the current unit, and can take extra rounds at any time.

## How we teach math and reading

### Math: Singapore method on the DepEd syllabus

We teach the DepEd math competencies in the order DepEd sets, using the Singapore method. The method is public and free to use; only the Singapore textbooks (Primary Mathematics, Dimensions, Math in Focus) are copyrighted, so we write our own lessons and problems.

- **Concrete → Pictorial → Abstract (CPA).** Every new idea starts with objects the child has at home (bottle caps, sticks, coins, mangoes), then a drawing of them, then numbers and symbols. In the app: a short animation with real objects, then on-screen counters and drawings, then the equation.
- **Bar model.** From Grade 2, word problems are drawn as bars (part-whole and comparison). The same model carries into fractions, ratio and percent (Grades 4 to 6) and into algebra (Grade 7). This is the single most useful tool to adopt.
- **Number bonds and mental math.** Number bonds to 10 and 20 in K to Grade 1, then make-10 and compensation strategies for mental addition and subtraction.
- **Fewer topics, deeper.** Singapore covers fewer topics per year and spirals back each year. MATATAG was also decongested, so the two fit well.
- **Three strands.** Numbers and Algebra, Geometry and Measurement, Statistics and Probability. These map onto DepEd's math strands.

Source: TIMSS 2015 Encyclopedia, Singapore mathematics curriculum.

### Reading: a systematic phonics ladder in English and Filipino

We build our own explicit, systematic phonics sequence, the approach Hooked on Phonics also uses, without copying its books, songs or sequence. Filipino is taught first or alongside, because Filipino spelling is regular (one letter, one sound) and gives early wins.

| Step | Typical age | English | Filipino | Mastery check |
| --- | --- | --- | --- | --- |
| 1. Sound play | 3 to 4 | Rhymes, syllable clapping, first sounds | Tugma, pantig (syllable) clapping | Identifies first sound of 8 of 10 spoken words |
| 2. First letters | 4 to 5 | s a t p i n m d (blend CVC: sat, pin) | m s a i o e u b (Marungko-style start: m, s, a) | Names sound of each taught letter; blends 3-sound words |
| 3. All single letters | 5 | Remaining letters, short vowels, CVC words | Full Abakada consonants, syllables (ma, me, mi) | Reads 20 CVC or 2-syllable words, 90% accuracy |
| 4. Blends and digraphs | 6 | sh ch th ck, consonant blends (st, bl), CCVC/CVCC | Kambal-katinig (pr, bl, ts), ng | Reads decodable text at 90% accuracy |
| 5. Long vowels | 6 to 7 | Silent e, vowel teams (ai, ee, oa), y as vowel | Longer words, affixes (mag-, -um-, -in-) | Decodable passages, about 60 words per minute |
| 6. Complex patterns | 7 to 8 | r-controlled (ar, or, er), diphthongs, syllable types, prefixes and suffixes | Reduplication, borrowed spellings (c, f, j, q, v, x, z) | Grade-level passage, about 90 words per minute, answers 4 of 5 questions |
| 7. Fluency to comprehension | 8 and up | Morphology, vocabulary, reading for meaning | Pag-unawa sa binasa (comprehension) | Moves to the comprehension ladder in Grades 4 to 12 |

Each step pairs sight words (high-frequency words in English; common function words such as *ang, ng, sa, mga* in Filipino) with decodable stories that use only the letters taught so far, starring the MangoMeow characters. Words-per-minute targets are *(proposed)* and should be checked against DepEd reading assessments (CRLA, Phil-IRI) *(to verify)*.

Sources: Marungko Approach slides (letter order m, s, a). The English letter order follows the common "s a t p i n" sequence used by many public phonics programs.

## Curriculum map, age 3 to Grade 12

The map below gives the core competencies per learning area and the check that moves a learner up. Competency lists are a first-version summary of the DepEd scope; the next step is to pull the exact competency codes from each DepEd curriculum guide *(to verify)*.

### Early years: Pre-K1 (age 3) and Pre-K2 (age 4)

Learning is play-based: 10 to 15 minute sessions, songs and story animations, with a parent or older sibling guiding. No timed tests; "checks" are short games the parent watches.

| Area | Age 3 (Pre-K1) | Age 4 (Pre-K2) | Check to move up |
| --- | --- | --- | --- |
| Language and early literacy | Listens to stories, names objects and family, rhymes and songs in Filipino and English | Phonics Step 1 to start of Step 2; recognizes own name; retells a short story | Says the first sound of spoken words; names 10 letters |
| Early math | Counts to 10 by rote, matches and sorts by color, shape, size | Counts objects to 20 (one-to-one), compares more/fewer, basic shapes, simple patterns (AB) | Counts 10 objects correctly; continues an AB pattern |
| Socio-emotional and values | Names feelings, takes turns, says po and opo | Follows 2-step instructions, shares, simple chores | Parent checklist |
| Physical and health | Gross motor games, handwashing | Holding a crayon, tracing lines and curves | Traces lines and circles |
| World around me | My family, my body, animals, Filipino lore stories | Community helpers, weather, plants, Philippine places | Parent checklist |
| Creative arts | Drawing, singing, moving to music | Colors, simple crafts from home materials | Parent checklist |

### Kindergarten (age 5)

DepEd Kindergarten is theme-based (myself, my family, my school and community, the world around me). We teach in themes but track literacy and numeracy as ladders.

| Area | Core competencies | Check to move up |
| --- | --- | --- |
| Literacy (Filipino and English) | Phonics Steps 2 to 3: letter sounds, blending CVC words, Filipino syllables; print awareness; writing own name and letters | Reads 20 CVC or 2-syllable words; writes all letters |
| Numeracy | Counting and writing numbers to 100; number bonds to 10 (CPA); add and subtract within 10 with objects; ordinal numbers; measurement by comparison (longer, heavier); days of the week, money (coins) | Adds and subtracts within 10; number bonds to 10 at 90% |
| Socio-emotional, values, health | Self-care, safety, feelings, respect for elders and others | Parent or teacher checklist |
| Science and environment | Five senses, living and non-living things, weather and seasons | Short picture quiz |
| Arts and movement | Drawing, Filipino songs and games (larong Pinoy) | Not tested |

### Grades 1 to 3 (ages 6 to 8): foundational literacy and numeracy

MATATAG puts reading and math first here. Science starts formally in Grade 3, and Makabansa covers community, history and the arts.

| Area | Grade 1 | Grade 2 | Grade 3 | Check to move up |
| --- | --- | --- | --- | --- |
| Language / Reading and Literacy (Filipino) | Phonics Steps 3 to 4; reads simple sentences; writes words and sentences | Phonics Step 5; reads short stories; paragraph writing | Step 6; reads with expression; summarizes; simple essays | Grade-level passage with comprehension questions |
| English | Oral English, vocabulary, Phonics Steps 3 to 4 | English reading and writing formally starts; Steps 4 to 5; sentences and nouns, verbs | Step 6; paragraphs; tenses; reading for main idea | Same as Filipino, in English |
| Mathematics | Whole numbers to 100; place value; add/subtract within 100 (number bonds, make-10); shapes; length; time to the hour; money | Numbers to 1,000; add/subtract with regrouping; multiplication and division meaning (2, 3, 4, 5, 10); bar model for word problems; unit fractions; mass, time, money | Numbers to 10,000; multiplication tables to 10; division with remainders; fractions (equivalent, compare); perimeter; bar graphs | Unit tests + band test: 90% on facts fluency (addition within 20 by end G1; tables by end G3) |
| Makabansa | Self, family, school; Filipino identity; songs and art | Community and its helpers; local history and culture | Province and region; geography basics; local heroes and lore | Short quizzes per unit |
| GMRC | Respect, honesty, helping at home | Responsibility, kindness, caring for the environment | Fairness, cooperation, love of country | Scenario questions (not scored hard) |
| Science (Grade 3) | (inside Makabansa) | (inside Makabansa) | Living things and their needs, matter (solid, liquid, gas), force and motion basics, earth and weather | Unit tests |

### Grades 4 to 6 (ages 9 to 11): building blocks for high school

| Area | Grade 4 | Grade 5 | Grade 6 | Check to move up |
| --- | --- | --- | --- | --- |
| Filipino | Reading comprehension (main idea, details), parts of speech, composing paragraphs | Text types (narrative, informational), opinion writing, Philippine folk literature | Inference, figurative language, essays, literary analysis basics | Passage + comprehension test per band |
| English | Reading for main idea and details; grammar (tenses, agreement); paragraph writing | Text structures; vocabulary from context; persuasive and informative writing | Inference and author's purpose; figures of speech; multi-paragraph essays | Same, in English; tracks UPCAT-type skills from here |
| Mathematics | Multiplication and division of large numbers; factors and multiples; fractions (add, subtract like and unlike); decimals intro; angles; area and perimeter | Fractions multiply and divide; decimals operations; percent intro; ratio intro; volume of cubes and prisms; line graphs | Ratio and proportion; percent problems; rates and speed; circles; integers intro; simple algebraic expressions; probability basics | Unit tests; band test; bar model problems must be solved without hints at 80% |
| Science | Matter and its properties; plant and animal life cycles; force, motion, energy; earth materials | Human body systems; mixtures; heat, light, sound; weather and climate | Ecosystems; electricity and magnetism; solar system; earthquakes and volcanoes (local hazards) | Unit tests with a simple home experiment per unit |
| Araling Panlipunan | Philippine geography and regions; natural resources | Pre-colonial to Spanish-era Philippines | American period to the present Republic; government and citizenship | Unit tests |
| EPP / TLE | Home and garden skills, basic ICT, entrepreneurship intro | Agriculture, home economics, ICT | ICT, simple business | Project-based, not gated |
| MAPEH | Music, arts, PE, health by grade | Same | Same | Not gated; health units have short quizzes |
| GMRC | Honesty, responsibility, respect for diversity | Same, deeper | Same, deeper | Not gated |

### Grades 7 to 10 (ages 12 to 15): Junior High School

Science in MATATAG is spiral: each year covers biology, chemistry, physics and earth science. Math moves from arithmetic to algebra, geometry, statistics and trigonometry.

| Area | Grade 7 | Grade 8 | Grade 9 | Grade 10 | Check to move up |
| --- | --- | --- | --- | --- | --- |
| Mathematics | Integers and rational numbers; algebraic expressions; linear equations and inequalities; geometry of lines and angles; statistics (data collection, mean, median, mode) | Factoring; rational expressions; linear functions and graphs; systems of linear equations; triangle congruence; probability | Quadratic equations and functions; variation; radicals; quadrilaterals and similarity; trigonometric ratios | Sequences and series; polynomials; circles; coordinate geometry; permutations and combinations; measures of position | Unit + quarterly cumulative tests; UPCAT-style items from Grade 9 |
| Science | Scientific method; cells; mixtures and solutions; motion; Philippine geography and earth processes | Ecosystems; atoms and periodic table; forces and Newton's laws; earthquakes and faults | Body systems; genetics; chemical bonding; energy and work; volcanoes and climate | Evolution and biodiversity; chemical reactions; electromagnetism and waves; plate tectonics; reproduction and heredity | Unit tests; lab-at-home or simulation per unit |
| English | Philippine literature in English; grammar review; expository writing | Afro-Asian literature; argument writing | Anglo-American literature; research basics | World literature; critical reading; formal essays | Reading and essay tasks; vocabulary tests |
| Filipino | Ibong Adarna; Filipino grammar; essays | Florante at Laura; persuasive writing | Noli Me Tangere | El Filibusterismo | Same |
| Araling Panlipunan | Asian studies | World history | Economics | Contemporary issues and citizenship | Unit tests |
| TLE | Exploratory courses: ICT, agriculture, home economics, industrial arts | Same | Specialization start | Specialization | Project-based |
| MAPEH, Values Education | Per grade | Per grade | Per grade | Per grade | Not gated |

The literature titles above are the traditional JHS anchors; confirm each against the MATATAG English and Filipino guides *(to verify)*.

### Grades 11 to 12 (ages 16 to 17): Senior High School

We build the 5 Grade 11 core subjects first, because every learner takes them, then STEM and ASSH (Arts, Social Sciences and Humanities) electives, because they feed college entrance tests. TechPro electives need hands-on practice and are lower priority for an app.

| Subject | Hours (DepEd) | Core content | Check |
| --- | --- | --- | --- |
| Effective Communication / Mabisang Komunikasyon | 160 | Reading and writing across text types, oral communication, academic writing, both languages | Essay + reading test |
| General Mathematics | 160 | Functions, financial math (interest, annuities, loans), logic, statistics and data | Unit tests; mock entrance-exam math |
| General Science | 160 | Integrated earth, life and physical science; science, technology and society | Unit tests; mock entrance-exam science |
| Life and Career Skills | 160 | Self-understanding, career planning, financial literacy, wellbeing | Portfolio, not gated |
| Pag-aaral ng Kasaysayan at Lipunang Pilipino | 160 | Philippine history from primary sources, society and governance | Unit tests |
| STEM electives (to verify list) | 80 each | Pre-calculus, basic calculus, general biology, chemistry, physics | Unit tests; entrance-exam level |
| Grade 12 | 320 to 640 work immersion | Electives plus work immersion or field experience | Not in app scope, except reflections and journals |

Grade 12 learners in SY 2026-2027 are still on the old SHS curriculum, so the first cohort that needs our Grade 12 content on the new curriculum starts June 2027.

## College entrance readiness

The big four entrance tests share four skills: math, science, English and reading comprehension, and most add a reasoning section. If a learner masters our math, science and reading ladders through Grade 10 and adds a reasoning strand, they are covered for all four.

| Test | School | Sections | Notes |
| --- | --- | --- | --- |
| UPCAT | University of the Philippines | Language Proficiency and Reading Comprehension (English and Filipino), Mathematics, Science | About 5 hours, no calculators. University Predicted Grade = 60% UPCAT + 40% high school grades |
| ACET | Ateneo de Manila | Mathematics, English, General Knowledge, Abstract Reasoning, essay | No Filipino section |
| DCAT | De La Salle University | English and reading, Mathematics, Science, Mental Ability | Official breakdown not published |
| USTET | University of Santo Tomas | Mental Ability, English, Mathematics, Science | Grades also count |

What we add on top of the grade ladders:

- **Reasoning strand, Grades 7 to 12.** Abstract (figure patterns), verbal (analogies), numerical (number series) and logical reasoning. Short daily puzzles; this also prepares for CB-NCAE in Grades 9 and 10.
- **Math focus.** Algebra carries the most weight on UPCAT, then geometry, trigonometry and statistics. Practice without a calculator from Grade 7.
- **Science.** Earth science, biology, chemistry, physics and astronomy, roughly evenly. MATATAG spiral science covers these each year.
- **Reading stamina.** UPCAT takers often run out of time in Reading Comprehension. Timed passages in both languages from Grade 9, with inference, main idea, tone and fact vs opinion.
- **Mock exams.** Original full-length timed mocks in Grade 12, with a predicted score band and the units to review. We write our own items; we do not use leaked or copyrighted test items.
- **Essay practice.** For ACET, 1 timed essay per month in Grade 12, with AI feedback and teacher spot-checks.

Sources: FilipiKnow UPCAT coverage, SuperTutor comparison of UPCAT, ACET, DCAT, USTET. These are prep-site summaries; UP, Ateneo, DLSU and UST publish little official detail (to verify each year).

## Materials we can reuse, and on what terms

The app can be free, but monetized YouTube videos count as commercial use. So anything licensed "non-commercial" (NC) can go in the free app but must stay out of monetized videos.

| Source | What it has | License | Use in free app | Use in monetized YouTube |
| --- | --- | --- | --- | --- |
| DepEd learning materials (self-learning modules, curriculum guides, LRMDS, DepEd Commons) | Every grade and subject, aligned to DepEd | No copyright in Philippine government works (IP Code Sec. 176), but use for profit needs DepEd's prior approval | Yes, with credit. Some modules include third-party images that remain copyrighted | Only with DepEd approval; safest to make our own versions |
| Illustrative Mathematics K-12, 1st edition | Full math curriculum, lessons, practice, assessments | CC BY 4.0 (2nd edition is CC BY-NC 4.0); name and logo are trademarks | Yes, with attribution; cannot call it "Illustrative Mathematics" | Yes (1st edition only) |
| OpenStax | High school and college textbooks (algebra, biology, chemistry, physics, statistics) | CC BY-NC-SA 4.0; no AI training without permission | Yes, with attribution on every page | No |
| CK-12 | K-12 math and science texts, practice | Own license: education only, no commercial use, no AI training | Yes, if MangoMeow stays non-profit | No |
| Kolibri (Learning Equality) | Free offline-first learning platform plus a library of K-12 content in 173+ languages; syncs work from home devices to a class server | Free to use; check the code license and each channel's content license (to verify) | Option: host our content as a Kolibri channel for schools with no internet | n/a |
| Singapore Math textbooks, Hooked on Phonics | Proprietary programs | All rights reserved | Use the methods only (CPA, bar model, systematic phonics); never copy pages, songs, or sequences | No |

Other open sources worth reviewing next: StoryWeaver and the Global Digital Library (children's storybooks, including Filipino) and Khan Academy (licenses to verify).

The IP Code note is a law-firm summary, not legal advice; get a lawyer's read before monetizing anything built on DepEd material.

## Delivery, YouTube, and next steps

### Built for any signal, weak LTE to 5G

The curriculum is written so that every lesson works without video. That decision makes the app usable on any data connection.

- **Text and image first.** Each lesson has a light version (text, a few compressed images, audio under about 1 MB) and an optional video. Practice items are plain text and work offline.
- **Download a unit at a time.** Learners download lessons when they have signal, then study offline. Results sync later, the same model Kolibri uses. (In the app these are the weekly Wi-Fi packs, see [packs/README.md](../packs/README.md).)
- **Printable sheets.** Every unit gets a 2 to 4 page PDF worksheet with answer key, for learners and teachers with no device. (In the app: `/worksheet?unit=<skill id>`, printed or saved as PDF from the browser.)
- **Teacher lesson plans.** Every unit gets a one-week plan in DepEd's ILAW format (Intentions, Learning experience, Assessment, Ways forward, across Day 1 to Day 5), so a teacher can adapt it and hand it in. (In the app: `/plan?unit=<skill id>`.)

### YouTube channel

Videos for young children will be set as "made for kids", which YouTube requires under US children's privacy law (COPPA). That setting still allows ads, but turns off comments, the notification bell, channel memberships, end screens and personalized ads, so revenue per view is usually lower.

- Use YouTube to reach learners and send them to the free app; do not rely on it as the main income.
- Keep monetized videos 100% original (our characters, our scripts, CC BY or own assets). No NC material in them.
- Teen-oriented content (entrance-exam prep, Grades 9 to 12) may not be "made for kids" and keeps the normal features (to verify per video).

Source: YouTube Help, set your channel or video's audience.

### Next steps

- [ ] Pull exact competency codes from the DepEd MATATAG curriculum guides for Math, English, Filipino and Science, Grades 1 to 3 first
- [ ] Get the ECCD Council's National Early Learning Curriculum (request form on their site) for the age 3 to 4 domains
- [ ] Review this map with Ant: which grades and subjects Mindanao learners need most, and what teachers need to track
- [x] Pick the pilot slice: Grade 1 to 3 reading (Filipino and English) and math, since everything later builds on them
- [x] Write the first unit in full (lessons, practice bank, unit test, worksheet) as the template for all others: the unit loop in `src/lessons/Unit.tsx` runs every playable skill
- [x] Give teachers a weekly lesson plan per unit in the ILAW format (`/plan`); competency codes still to be added once pulled from the curriculum guides
- [x] Pre-K1, Pre-K2 and Kindergarten: 26 playable skills (math and reading in Filipino and English), 2 to 3 weeks per level, with worksheets and lesson plans; more weeks to add
- [x] Grades 2 and 3: 28 playable skills (math and reading in Filipino and English), 3 to 4 weeks per grade, with worksheets and lesson plans; Makabansa and GMRC not started
- [x] Grades 4 to 12: 114 playable skills (Math, English, Filipino and Science per grade; Grade 11 core subjects; Grade 12 college-entrance practice), plus 4 Grade 3 Science skills, worksheets and lesson plans. Not started: Araling Panlipunan, MAPEH, EPP/TLE, GMRC and Values Education, Life and Career Skills, Kasaysayan at Lipunang Pilipino, STEM electives beyond pre-calculus basics
- [ ] Filipino teacher review of the early lessons' Filipino wording (instructions, animal sounds, syllable splits, coin names)
- [ ] Connect the Filipino-lore characters from Google Flow and assign a character per subject
- [ ] Ask DepEd about prior approval for using its materials in monetized content

### Open questions

- Should Kindergarten to Grade 3 default to Filipino, English, or let the parent choose per subject?
- Which regional languages come first for glossaries (Cebuano, Hiligaynon, Maranao or others for Mindanao)?
- Will we register as a non-profit? That changes which NC-licensed materials we can use.
