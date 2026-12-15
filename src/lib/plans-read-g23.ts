// Weekly teacher lesson plans for the Grade 2 and 3 reading units, in the same ILAW layout as plans.ts.
// Days 1 to 3 follow the unit loop in the app: hear it or see it with real things, build it with cards, read and practice;
// Days 4 and 5 (show mastery, reteach and stretch) are shared with every unit (lastDays in plans.ts).
// Words and stories are taken from the unit's pack, so the plan always matches what the learners see in the app.
import { passOf, QUICK_CHECK, sizesFor } from './mastery'
import { lastDays, type Plan, type PlanDay } from './plans'
import type { Skill } from './skills'

const quick = `Then the quick check: ${QUICK_CHECK} questions, on phones or asked aloud. A learner with all ${QUICK_CHECK} right already knows this unit and can go to the stretch work.`
const practice = (skill: Skill, extra = '') => `You do: practice, ${sizesFor(skill.stage).practice} questions with hints on phones, or the worksheet.${extra ? ' ' + extra : ''}`
const list = (ws: string[], n = 4) => ws.slice(0, n).join(', ')

interface Session { title: string; pre: string; i: string; we: string; you: string; close: string; resources: string[]; check: string }
const day = (s: Session): PlanDay => ({ title: s.title, pre: s.pre, flow: [`I do: ${s.i}`, `We do: ${s.we}`, s.you.startsWith('You do') ? s.you : `You do: ${s.you}`, `Close: ${s.close}`], resources: s.resources, check: s.check })

interface Parts {
  area: string
  competency: string
  can: [string, string, string]
  /** An extra objective beside the unit test, such as reading a passage aloud. */
  goal?: string
  days: [Session, Session, Session]
  warm: string
  objects: string
  stretch: string
  oral?: string
  home: string
  integration: string
}

function plan(skill: Skill, p: Parts, fil: boolean): Plan {
  return {
    area: p.area,
    competency: p.competency,
    objectives: [...p.can, `Score ${passOf(sizesFor(skill.stage).test)} of ${sizesFor(skill.stage).test} or better on the unit test.`, ...(p.goal ? [p.goal] : [])],
    days: [...p.days.map(day), ...lastDays(skill, { warm: p.warm, objects: p.objects, stretch: p.stretch, oral: p.oral })],
    integration: p.integration,
    extended: [
      p.home,
      fil ? 'Learners with a phone at home: every word and story sentence is read by a recorded Filipino voice, with no mobile data once the weekly pack is saved.'
        : 'Learners with a phone at home: every word and story sentence is read by a recorded voice, with no mobile data once the weekly pack is saved.',
      'Send the worksheet home for learners who were absent. Each print has new questions.',
    ],
  }
}

const englishArea = 'English (Reading and Writing)'
const filipinoArea = 'Filipino (Pagbasa at Pagsulat)'
const plainWords = (c: any): string[] => c?.words ?? []
const groupWords = (c: any, i: number): string[] => (c?.groups?.[i]?.words ?? []).map((w: string) => w.replace(/\./g, ''))
const labels = (c: any): string[] => (c?.groups ?? []).map((g: any) => g.label)

/** Phonics steps 4 to 6: a letter pattern inside words (English sounds or Filipino syllables). */
function soundsPlan(skill: Skill, c: any, o: { competency: string; can: [string, string, string]; swap: string; slip: string; home: string; stretch: string; integration: string }): Plan {
  const fil = c?.lang === 'fil'
  const ls = labels(c)
  const ws = plainWords(c)
  const [a, b] = [groupWords(c, 0), groupWords(c, 1)]
  const pattern = ls.join(', ')
  return plan(skill, {
    area: fil ? filipinoArea : englishArea,
    competency: o.competency,
    can: o.can,
    goal: `Read ${Math.ceil(ws.length * 0.9)} of the ${ws.length} unit words aloud correctly (90%).`,
    days: [
      {
        title: fil ? 'Pakinggan (hear it)' : 'Hear the pattern',
        pre: `${fil ? 'Clap the pantig of three learners\' names.' : 'Say three words from last week and blend them together.'} ${quick}`,
        i: fil
          ? `write "${ls[0]}" on the board. Say three words with it slowly, pantig by pantig: ${list(a, 3)}. Underline the ${ls[0]} in each.`
          : `write "${ls[0]}" on the board and say its sound. Say three words with it slowly, sound by sound: ${list(a, 3)}. Then say them fast.`,
        we: `say words aloud, some with ${ls[0]} or ${ls[1]} and some without. Learners show thumbs up when they hear the pattern, and say where they heard it: start, middle or end.`,
        you: `partners make a list of words they know with ${ls.slice(0, 3).join(', ')}. Each pair reads its list to another pair.`,
        close: `"How is ${ls[0]} different from ${ls[1]}?" Take two answers. Learners say both and feel the difference in their mouth.`,
        resources: ['Board and chalk', `MangoMeow lesson "${skill.title}": the Learn step (tap each part to hear it)`, 'No devices: voices are enough today'],
        check: `Note who hears the pattern in a spoken word and who cannot yet. Learners who cannot hear ${ls[0]} versus ${ls[1]} need more listening before reading.`,
      },
      {
        title: fil ? 'Buuin (build it)' : 'Build the words',
        pre: `Quick review: hold up a card for each pattern (${pattern}). The class says ${fil ? 'a word with it' : 'its sound'}.`,
        i: fil
          ? `build "${a[0]}" with pantig cards on the board. Read each card, then the whole word. Show that ${ls[0]} stays together in one pantig.`
          : `build "${a[0]}" with letter cards. Put the two letters of the pattern on one card, since they work together. Touch each card and say its sound, then sweep under and read.`,
        we: `${o.swap} Read each new word together and say what changed.`,
        you: `pairs build words from the unit list with cards (${list(b, 4)}), then read them to each other.`,
        close: 'Hold up a word with one part covered. Learners say which pattern is missing.',
        resources: [fil ? 'Pantig cards for each pair (paper or cardboard)' : 'Letter cards, with a card for each pattern, for each pair', 'Board or pocket chart', `MangoMeow lesson "${skill.title}"`],
        check: `Say a word from the list. Can the learner pick the right pattern card? The slip to look for: ${o.slip}.`,
      },
      {
        title: fil ? 'Basahin at isulat (read and write)' : 'Read and spell',
        pre: 'Flash eight word cards. Learners read each one without sounding it out if they can.',
        i: `read a short sentence on the board that uses two unit words. Show how you stop at a new word, find the pattern, and read it by ${fil ? 'pantig' : 'sounds'}.`,
        we: 'read the unit word list together, then row by row, then the girls and the boys in turn.',
        you: practice(skill, `The app mixes three kinds of question: find the word you hear, fill in the missing letters, and spot the word with the pattern. Learners can type the word to practice spelling.`),
        close: 'Each learner reads one word of their choice and spells it aloud.',
        resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet with the unit word list', 'Word cards made from the list'],
        check: `Listen to four or five learners read the list. Reading slowly by ${fil ? 'pantig' : 'sound'} is fine. Guessing from the first letter is the habit to catch and correct.`,
      },
    ],
    warm: `Read eight of the unit words together from the board.`,
    objects: fil ? 'pantig cards and spoken words' : 'letter cards and spoken words',
    stretch: o.stretch,
    oral: `While the class works, call learners one at a time to read the word list aloud (${ws.length} words). Tick each word read right. ${Math.ceil(ws.length * 0.9)} of ${ws.length} is the goal.`,
    home: o.home,
    integration: o.integration,
  }, fil)
}

/** Roots and what is added to them: prefixes and suffixes, panlapi, pag-uulit, borrowed letters. */
function partsPlan(skill: Skill, c: any, o: { competency: string; can: [string, string, string]; cut: string; build: string; use: string; home: string; stretch: string; integration: string }): Plan {
  const fil = c?.lang === 'fil'
  const affs: string[] = (c?.affixes ?? []).map((a: any) => a.a)
  return plan(skill, {
    area: fil ? filipinoArea : englishArea,
    competency: o.competency,
    can: o.can,
    days: [
      {
        title: fil ? 'Hatiin ang salita (take words apart)' : 'Take words apart',
        pre: `Write three long words on the board and ask: "Do you see a smaller word inside?" ${quick}`,
        i: o.cut,
        we: `the class reads eight words from the unit. For each, a learner comes up and draws a line between the ${fil ? 'salitang-ugat and the panlapi or the repeated part' : 'root and what was added'}.`,
        you: `pairs sort word cards into groups: ${affs.join(', ')}.`,
        close: fil ? '"Ano ang salitang-ugat?" Learners explain in their own words.' : '"What is a root word?" Learners explain in their own words.',
        resources: ['Word cards from the unit list, and scissors', 'Board and chalk', `MangoMeow lesson "${skill.title}": the Learn step shows each word taken apart`],
        check: 'Note who can find the root in a word and who splits words at random. The second group needs more cutting with cards.',
      },
      {
        title: fil ? 'Bumuo ng salita (build words)' : 'Build new words',
        pre: 'Hand out root cards. Learners read their root word aloud.',
        i: o.build,
        we: 'call out a root and a part. The class builds the new word in the air or on slates, then reads it.',
        you: 'pairs join root cards and part cards to make as many real words as they can, and read them to another pair. The other pair says if each word is real.',
        close: 'Show one wrongly built word from the app (a part in the wrong place). Learners explain how to fix it.',
        resources: ['Root cards and part cards for each pair', 'Slates or paper', `MangoMeow lesson "${skill.title}"`],
        check: 'Watch where learners put each part. Putting it in the wrong place is the most common slip: note who does it.',
      },
      {
        title: fil ? 'Gamitin (use them)' : 'Use them in sentences',
        pre: 'Flash eight words from the unit. Learners read them and say the root of each.',
        i: o.use,
        we: 'read four sentences on the board together. Learners find the built word in each and say its root.',
        you: practice(skill, 'Partners check each other and explain one answer.'),
        close: 'Each learner says one sentence with a word from the unit.',
        resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet', 'Sentence strips'],
        check: 'Listen to how a learner explains a wrong answer. A learner who can take the word apart with cards is close.',
      },
    ],
    warm: 'Read eight unit words together and say the root of each.',
    objects: 'word cards cut into root and parts',
    stretch: o.stretch,
    home: o.home,
    integration: o.integration,
  }, fil)
}

/** The plan for a story or paragraph unit. */
function passagePlan(skill: Skill, c: any, o: { competency: string; can: [string, string, string]; main: boolean; expr?: boolean; home: string; stretch: string; integration: string }): Plan {
  const fil = c?.lang === 'fil'
  const ps: any[] = c?.passages ?? []
  const [p1, p2, p3] = ps
  const t = (p: any) => (p ? `"${p.title}"` : 'a story from the unit')
  const qWords = fil ? 'Sino, Ano, Saan, Kailan, Bakit' : 'Who, What, Where, When, Why'
  return plan(skill, {
    area: fil ? filipinoArea : englishArea,
    competency: o.competency,
    can: o.can,
    goal: `Read a ${skill.stage === 'g2' ? 'Grade 2' : 'Grade 3'} passage from the unit aloud and answer 4 of 5 questions about it.`,
    days: [
      {
        title: o.main ? (fil ? 'Tungkol saan ito? (what is it about?)' : 'What is it mostly about?') : (fil ? 'Makinig at magkuwento (listen and tell)' : 'Listen and talk'),
        pre: `${o.main ? `Read only the first sentence of ${t(p1)} aloud` : `Show the title or picture of ${t(p1)}`} and ask learners to guess what it is about. ${quick}`,
        i: o.main
          ? `read ${t(p1)} aloud. Draw an umbrella on the board: the main idea is the umbrella, and the details are the things under it. Write one detail under it, then the main idea on top.`
          : `read ${t(p1)} aloud with expression, pointing under each line. Stop once to ask "What do you think happens next?"`,
        we: o.main
          ? 'read the paragraph again together. Learners name the other details. Then vote: which sentence fits over all of them?'
          : `ask ${qWords} questions about the story. Learners point to the sentence that has each answer.`,
        you: o.main ? 'pairs say the main idea in one sentence, in their own words, and share it with another pair.' : 'partners retell the story to each other in order: first, next, last.',
        close: o.main ? '"How is a main idea different from a detail?"' : `"Which question word asks for a place? A reason?"`,
        resources: [`The story ${t(p1)}, from the app's Learn step or the printed worksheet`, 'Board and chalk', `MangoMeow lesson "${skill.title}": tap a sentence to hear it`],
        check: o.main ? 'Note who picks a detail as the main idea. That is the most common mistake: they need more umbrella practice.' : 'Note who can answer by pointing to the sentence, and who answers from memory or guesses.',
      },
      {
        title: fil ? 'Hanapin sa teksto (find it in the text)' : 'Find it in the story',
        pre: `Make a chart of question words: ${qWords}${o.main ? (fil ? ', at Pangunahing ideya' : ', and Main idea') : ''}. Learners say what each one asks for.`,
        i: `read ${t(p2)} with the class. Ask one question and show how you look back, find the sentence, and underline the answer.`,
        we: `ask three more questions about ${t(p2)}. Learners come up and underline the sentence that answers each.${o.main ? ' Then choose the best title together and say why the others are too small or too big.' : ''}`,
        you: `pairs read ${t(p3)} together, one sentence each, and answer two questions by underlining.${o.expr ? ' Then they read the sentences that end in ? and ! aloud, with the right voice.' : ''}`,
        close: `"When you are not sure, what do you do?" (${fil ? 'Balikan ang kuwento.' : 'Look back in the story.'})`,
        resources: ['Printed stories from the worksheet', 'Pencils for underlining', `MangoMeow lesson "${skill.title}"`],
        check: 'Collect one answer sheet per pair. Did they underline the right sentence? Pairs who underlined the wrong one need Day 1 again.',
      },
      {
        title: fil ? 'Basahin nang mag-isa (read on your own)' : 'Read on your own',
        pre: 'Read the question chart together. Each learner picks the question word they find hardest.',
        i: o.expr
          ? 'read two sentences aloud, one flat and one with feeling. Learners say which is right and why, looking at the mark at the end (. ? !).'
          : 'think aloud while answering one "why" question: show how the answer is not always in one sentence, and you put two sentences together.',
        we: 'read one more story from the unit together, taking turns by row.',
        you: practice(skill, 'Each round gives new stories and new questions. "Hear the story" reads each sentence aloud for learners who need it.'),
        close: 'Each pair writes one question about a story for another pair to answer.',
        resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet (stories and questions)', 'The question word chart'],
        check: 'Look at which kind of question each learner misses most (who, why, main idea, word meaning). Group learners by it for Day 5.',
      },
    ],
    warm: `Read one short story from the unit together, then answer two questions aloud.`,
    objects: 'a printed story, the question word chart and underlining',
    stretch: o.stretch,
    oral: 'While the class works, call learners one at a time to read one story aloud and answer two questions by talking. Note words read wrong, and whether they read with expression.',
    home: o.home,
    integration: o.integration,
  }, fil)
}

/** The plan for one Grade 2 or 3 reading unit. `content` is the unit's lesson content from its weekly pack. */
/** What each spelling unit practises, in a few words, and a tip for the trickiest part. */
const SPELLING: Record<string, { pattern: string; tip: string; stretch: string }> = {
  'g1-spell': { pattern: 'short a and short i words (consonant, vowel, consonant)', tip: 'Say the word slowly and write one letter for each sound: c-a-t. Short a and short i are the sounds most often mixed up; stretch the middle sound.', stretch: 'spell a word, then change one letter to make a new one (cat, hat, hit, hip) and spell that too.' },
  'g1-fil-baybay': { pattern: 'mga salitang may pantig na katinig at patinig (ba·ta, ta·sa, ga·tas)', tip: 'Hatiin ang salita sa pantig at isulat ang bawat pantig: ba-ta. Sa Filipino, ang bawat titik ay may sariling tunog, kaya isulat ang naririnig.', stretch: 'bumuo ng bagong salita sa pagpapalit ng isang pantig (bata, bala, mata) at baybayin ito.' },
  'g2-spell': { pattern: 'words with digraphs (sh, ch, th, ck) and blends (st, bl, sp, fl, gr, tr)', tip: 'A digraph is two letters for one sound: write both (sh, not s). A blend is two sounds said fast: write both letters (st, not s).', stretch: 'sort the words into digraph words and blend words, then add one of their own to each group.' },
  'g2-fil-baybay': { pattern: 'mga salitang may kambal-katinig (pr, bl, pl, tr, gr, ts) at ng', tip: 'Ang kambal-katinig ay dalawang katinig sa isang pantig: isulat pareho (pru·tas, hindi pu·tas). Ang ng ay isang tunog pero dalawang titik.', stretch: 'gumawa ng pangungusap gamit ang tatlong salita mula sa listahan at isulat ito.' },
  'g3-spell': { pattern: 'words with r-controlled vowels (ar, or, er)', tip: 'When r follows a vowel, the vowel changes its sound. Listen for /ar/, /or/ or /er/, and remember -er at the end of words like sister and winter.', stretch: 'find more ar, or and er words in a storybook and add them to a class word wall.' },
  'g3-fil-baybay': { pattern: 'mga salitang inuulit (may gitling) at mga salitang may hiram na titik (c, f, j, q, v, x, z)', tip: 'Sa pag-uulit na buo, ulitin ang buong salitang-ugat at lagyan ng gitling (araw-araw). Sa pag-uulit na parsyal, ulitin lang ang unang pantig (tatakbo). Ang hiram na salita ay isinusulat gaya ng orihinal (pizza, zipper).', stretch: 'sumulat ng maikling talata tungkol sa araw-araw na gawain gamit ang limang salita mula sa listahan.' },
}

/** Hear it, spell it (Grades 1 to 3): words from the unit's phonics lessons, said aloud and written from memory. */
function spellPlan(skill: Skill, c: any): Plan | null {
  const s = SPELLING[skill.id]
  if (!s) return null
  const fil = c?.lang === 'fil'
  const ws: string[] = c?.words ?? []
  const n = sizesFor(skill.stage).test
  return plan(skill, {
    area: fil ? filipinoArea : englishArea,
    competency: fil
      ? `Nababaybay nang wasto ang mga salitang napakinggan: ${s.pattern}. (Spells dictated words correctly.)`
      : `Spells dictated words correctly: ${s.pattern}.`,
    can: [
      fil ? `Hatiin sa pantig o tunog ang salitang naririnig, at isulat ang titik ng bawat isa (${list(ws)}).` : `Break a spoken word into its sounds and write the letters for each (${list(ws)}).`,
      fil ? 'Gamitin ang "Tingnan, sabihin, takpan, isulat, suriin" para matandaan ang baybay.' : 'Use "look, say, cover, write, check" to learn a spelling.',
      fil ? 'Isulat nang wasto ang salitang idinikta, sa app o sa papel.' : 'Write a dictated word correctly, in the app or on paper.',
    ],
    goal: `Spell ${Math.ceil(n * 0.8)} of ${n} dictated words correctly on the paper spelling test.`,
    days: [
      {
        title: fil ? 'Pakinggan at hatiin' : 'Hear the sounds',
        pre: `Say three words from last week's phonics unit; learners show with fingers how many sounds (or syllables) each has. ${quick}`,
        i: `say a word slowly, then once more at normal speed. Tap one finger for each ${fil ? 'pantig' : 'sound'}, then write a letter (or syllable) under each finger on the board. ${s.tip}`,
        we: `do the same with four more words from the list: ${list(ws.slice(1), 4)}. Learners say the ${fil ? 'pantig' : 'sounds'} with you before you write.`,
        you: 'partners: one says a word from the list, the other taps the sounds and writes it on a slate or paper. Then swap.',
        close: '"Which letters were hard to hear?" Circle them on the board.',
        resources: ['Board and chalk', 'Slates or paper', `The word list: ${ws.join(', ')}`],
        check: 'Note who leaves out a sound (writes "sip" for "ship", "putas" for "prutas"). They need the tapping step every time this week.',
      },
      {
        title: fil ? 'Tingnan, takpan, isulat' : 'Look, cover, write',
        pre: 'Two words from yesterday, written from memory on slates. Check together.',
        i: 'model "look, say, cover, write, check" with one word: look at it, say each sound while pointing, cover it, write it, then uncover and check letter by letter.',
        we: `the Learn step in the app does the same: it shows a word, says it, hides it, and the learner types it. Do three words together.`,
        you: `practice in the app: ${sizesFor(skill.stage).practice} words. Each word is said aloud; the learner types it. In practice, the number of letters is shown and a wrong spelling shows the right one.`,
        close: 'Each learner picks their hardest word and writes it three times, saying the sounds.',
        resources: [`MangoMeow lesson "${skill.title}": Learn and Practice`, 'Paper folded in three for look, cover, write', 'A phone with the weekly pack saved, if there is one'],
        check: 'Look at the mistakes, not just the score: a missing letter, a wrong vowel, or letters in the wrong order each need a different reteach.',
      },
      {
        title: fil ? 'Pagsasanay na idinikta' : 'Dictation practice',
        pre: 'Play "Spelling hop": say a word; learners spell it aloud together, one clap per letter.',
        i: 'print the spelling test as a practice sheet (Worksheets, "Practice sheet"): it has numbered writing lines, and its answer key lists the words to read aloud.',
        we: 'read each word, say it in a short sentence, then say it again. Learners write. Check each word together right away.',
        you: 'learners fix their own mistakes in a different color, then write each fixed word once more.',
        close: '"What will you remember for the test?" Two or three learners share a tip.',
        resources: ['Printed practice sheet and its answer key (same set number)', 'Pencils and a colored pencil for fixing'],
        check: `A learner with ${Math.ceil(n * 0.8)} or more right is ready for the test. Others practise their missed words in the app tonight.`,
      },
    ],
    warm: 'Spell three words from the list aloud together, one clap per letter.',
    objects: 'tapping the sounds and look-say-cover-write with the missed words',
    stretch: s.stretch,
    oral: `Paper spelling test for learners with no device: print the unit test (Worksheets, "Unit test"). Read each word from its answer key, say it in a sentence, then say it again.`,
    home: fil ? 'Sa bahay: idikta ng nakatatanda ang tatlong salita mula sa listahan; isulat at suriin nang magkasama.' : 'At home: a grown-up says three words from the list; the learner writes them, then they check together.',
    integration: fil ? 'Pagsulat: gamitin ang mga salita sa sariling pangungusap. English: ihambing ang baybay sa Ingles at Filipino.' : 'Writing: use the words in their own sentences. Filipino: compare how sounds are spelled in English and in Filipino.',
  }, fil)
}

export function g23ReadPlan(skill: Skill, content: any): Plan | null {
  const c = content
  if (skill.lesson === 'spell') return spellPlan(skill, c)
  switch (skill.id) {
    case 'g2-digraphs': return soundsPlan(skill, c, {
      competency: 'Reads and spells words with the digraphs sh, ch, th and ck, where two letters make one sound.',
      can: ['Hear and say the sounds /sh/, /ch/, /th/ and /k/ (ck) in spoken words.', 'Read one-syllable words with sh, ch, th and ck, such as ship, chin, thin and duck.', 'Spell words with these digraphs from their sounds.'],
      slip: 'mixing up sh and ch, or reading the two letters as two sounds (s-h)',
      swap: 'Swap the digraph and read the new word: ship → chip, shin → chin → thin, shop → chop.',
      home: 'At home: find three things whose names have sh, ch, th or ck (a dish, a chair, a sock) and write their names.',
      stretch: 'write a silly sentence with one word for each digraph (for example "The fish had a thick lunch in a sock.") and read it to the class.',
      integration: 'Language: use the words in spoken sentences. Science and health: name body parts with these sounds (chin, neck, teeth). Filipino: compare English ch with Filipino ts (tsinelas).',
    })
    case 'g2-blends': return soundsPlan(skill, c, {
      competency: 'Reads and spells words with consonant blends (st, bl, sp, fl, gr, tr), saying both sounds of the blend.',
      can: ['Hear both sounds of a blend at the start or end of a spoken word.', 'Read words with blends such as stop, black, spin, flag, grin and trip.', 'Spell words with blends without dropping a sound.'],
      slip: 'dropping a sound of the blend (sop for stop, fag for flag)',
      swap: 'Change the blend and read the new word: trip → grip, stop → flop, spin → grin. Ask which new words are real words.',
      home: 'At home: say a word with a blend for each thing at the table (plate, glass, spoon) and tap the two sounds of the blend.',
      stretch: 'sort the unit words by where the blend is (start or end) and add two more words to each group.',
      integration: 'Language: tongue twisters with blends. Mathematics: count the sounds in each word (stop has 4). Filipino: compare with kambal-katinig (tren, gripo).',
    })
    case 'g2-long-vowels': return soundsPlan(skill, c, {
      competency: 'Reads and spells words with long vowels: silent e (a_e, i_e, o_e) and vowel teams (ai, ee, oa).',
      can: ['Tell a short vowel from a long vowel in pairs of spoken words (cap and cape, rod and road).', 'Read words with silent e and with the vowel teams ai, ee and oa.', 'Choose the right spelling of a long vowel sound in a word.'],
      slip: 'reading the short vowel in a long-vowel word (cap for cape, ran for rain)',
      swap: 'Add and take away the silent e: cap → cape, kit → kite, hop → hope. Then change the vowel team: rain, road; feet, boat.',
      home: 'At home: write cap, kit and hop on paper. Add an e to each with a grown-up and read the new words.',
      stretch: 'find words with the same long sound but different spellings (cake and rain, bone and boat) and make a chart for the class.',
      integration: 'Language: use the words in sentences about home and school. Arts: draw a "magic e" character. Filipino: notice that Filipino vowels keep one sound, unlike English.',
    })
    case 'g3-r-vowels': return soundsPlan(skill, c, {
      competency: 'Reads and spells words with r-controlled vowels: ar, or and er.',
      can: ['Hear /ar/, /or/ and /er/ in spoken words.', 'Read words with ar, or and er, such as farm, fork, her and sister.', 'Tell look-alike words apart (barn and born, card and cord).'],
      slip: 'mixing up ar and or (barn and born), or saying the vowel and the r apart',
      swap: 'Change the vowel before the r and read the new word: barn → born, card → cord, park → pork.',
      home: 'At home: look for ar, or and er words on food packs, signs and calendars, and write five of them.',
      stretch: 'write a short story of three sentences that uses at least two words from each pattern.',
      integration: 'Language: use the words to describe the farm and the weather (farm, barn, storm, winter). Science: words for the seasons and the weather.',
    })
    case 'g2-fil-kambal': return soundsPlan(skill, c, {
      competency: 'Nababasa at naisusulat ang mga salitang may kambal-katinig (pr, bl, pl, tr, gr, ts) at may ng. (Reads and writes words with consonant clusters and ng.)',
      can: ['Hear the two consonants of a kambal-katinig in one pantig (pru·tas, gri·po).', 'Read words with kambal-katinig and with ng, such as prutas, blusa, tsinelas, ngipin and bangka.', 'Write the missing kambal-katinig or ng in a word that is said aloud.'],
      slip: 'adding a vowel inside the kambal-katinig (pu·ru·tas for pru·tas), or reading ng as two sounds, n and g',
      swap: 'Keep the kambal-katinig and change the rest: pla·to, pla·ka, pla·ne·ta; gri·po, gra·do, gru·po. Then ng versus n: sa·nga and sa·na.',
      home: 'Sa bahay: maghanap ng limang bagay na may kambal-katinig o ng ang pangalan (plato, tsinelas, gripo, plantsa) at isulat ang mga ito.',
      stretch: 'sumulat ng dalawang pangungusap na may tig-isang salita mula sa bawat pangkat, at basahin sa klase.',
      integration: 'English: compare ts with English ch, and pr, tr, gr with English blends. Makabansa: names of things at home and in the community (tren, traysikel, gripo).',
    })
    case 'g2-fil-panlapi': return partsPlan(skill, c, {
      competency: 'Nakikilala at nagagamit ang mga panlaping mag-, -um- at -in- sa pagbuo ng salita. (Recognizes and uses the affixes mag-, -um- and -in- to build words.)',
      can: ['Find the salitang-ugat in a word with mag-, -um- or -in-.', 'Build words by putting mag- in front, and -um- or -in- inside, a root.', 'Read and use words such as maglaro, kumain and sinulat in sentences.'],
      cut: 'write "kumain" on a card. Cut it to show k | um | ain, then put the k and ain together: kain is the salitang-ugat. Do the same with maglaro and sinulat.',
      build: 'take the root card "sulat". Put mag- in front (magsulat), then put -um- inside after the s (sumulat), then -in- (sinulat). Read each one and act it out.',
      use: 'say a sentence with each new word: "Sumulat si Ana ng liham." and "Sinulat ni Ana ang liham." Point out the panlapi and the salitang-ugat in each.',
      home: 'Sa bahay: pumili ng tatlong salitang-ugat (luto, linis, kain) at bumuo ng salita na may mag-, -um- o -in-. Gamitin sa pangungusap kasama ang isang nakatatanda.',
      stretch: 'bumuo ng tatlong salita mula sa iisang salitang-ugat (magsulat, sumulat, sinulat) at gamitin ang bawat isa sa pangungusap.',
      integration: 'English: compare with English prefixes and suffixes (re-, -ed). GMRC: use action words for helping at home (maglinis, magluto, magdilig).',
    })
    case 'g3-word-parts': return partsPlan(skill, c, {
      competency: 'Reads words with the prefixes un- and re- and the suffixes -s, -ed and -ing, and uses the parts to work out meaning.',
      can: ['Find the root word in words such as unhappy, replanted and painting.', 'Say what un- (not, or undo) and re- (again) add to a word.', 'Build words with -s, -ed and -ing and read them in sentences.'],
      cut: 'write "replanted" on a card. Cut it into re | plant | ed. Say what each part means: re- is again, plant is the root, -ed means it already happened.',
      build: 'take the root card "paint". Add re- in front (repaint), -ed at the end (painted), and both (repainted). Read each and say what it means.',
      use: 'read sentences such as "The box was unsafe, so Tatay rebuilt it." and "Lina is refilling the water jug." Ask what each built word means, using its parts.',
      home: 'At home: find words with un-, re-, -ed or -ing in a newspaper, a label or a comic, and write the root word of each.',
      stretch: 'make a word tree: one root in the middle (play, paint, fill) and every word they can build from it around it.',
      integration: 'Filipino: compare with panlapi (mag-, -um-, -in-), which also change a word. Science and health: instructions use these words (reheat, unpack, refill).',
    })
    case 'g3-fil-salita': return partsPlan(skill, c, {
      competency: 'Nababasa ang mga salitang inuulit (buo at parsyal) at ang mga salitang may hiram na titik (c, f, j, q, v, x, z). (Reads reduplicated words and words with borrowed letters.)',
      can: ['Tell whole repeating (araw-araw) from first-syllable repeating (tatakbo), and find the salitang-ugat.', 'Write a whole repeated word with a gitling (hyphen) and repeat only the first pantig for actions still to come.', 'Read names and borrowed words with c, f, j, q, v, x and z, such as Cebu, Filipino, Quezon and zipper.'],
      cut: 'write "araw-araw" and "tatakbo" on cards. Cover one half of araw-araw: the root is araw, repeated whole with a gitling. In tatakbo, cover the first "ta": the root is takbo, and only "ta" is repeated.',
      build: 'take the root "sulat". Repeat the first pantig (susulat) and say "bukas". Take "gabi" and repeat it whole (gabi-gabi). Then show the borrowed letters on a chart with a name or word for each: Cebu, Filipino, jacket, Quezon, video, taxi, zipper.',
      use: 'read sentences such as "Araw-araw akong nagbabasa." and "Tatakbo kami mamaya sa plasa." Ask which part is repeated and why. Then read a short list of place names with borrowed letters (Cavite, Vigan, Zamboanga).',
      home: 'Sa bahay: maghanap ng tatlong salitang inuulit sa usapan ng pamilya, at ng tatlong pangalan o salitang may c, f, j, q, v, x o z sa mga label, kalendaryo o diyaryo.',
      stretch: 'sumulat ng maikling talata tungkol sa gagawin bukas gamit ang tatlong salitang may parsyal na pag-uulit (kakain, susulat, lalangoy).',
      integration: 'Makabansa: place names of the Philippines with borrowed letters (Cebu, Quezon, Vigan, Zamboanga). English: borrowed words keep their English spelling (zipper, jacket).',
    })
    case 'g2-nouns-verbs': {
      const ss: any[] = c?.sentences ?? []
      const [s1, s2] = ss
      return plan(skill, {
        area: englishArea,
        competency: 'Identifies naming words (nouns) and action words (verbs) in sentences, and uses them to build simple sentences.',
        can: ['Say that a naming word names a person, an animal, a place or a thing.', 'Say that an action word tells what someone or something does.', 'Find the naming words and action words in a sentence, and fill a blank with the right kind of word.'],
        days: [
          {
            title: 'Words that name and do',
            pre: `Play "I spy" with things in the room. ${quick}`,
            i: 'point to things and people in the room and say their names: these are naming words. Then act out actions (jump, clap, sing) and say them: these are action words.',
            we: 'call out words. Learners point to something if it is a naming word, and act it out if it is an action word.',
            you: 'pairs make two lists on paper: five naming words and five action words from their own lives.',
            close: '"Is mango a naming word or an action word? What about eat?"',
            resources: ['Things in the room', 'Paper for each pair', `MangoMeow lesson "${skill.title}": the Learn step`],
            check: 'Note who mixes the two kinds. Words like "play" and "run" can be both: accept either if the learner can explain.',
          },
          {
            title: 'Find them in sentences',
            pre: 'Act out three actions. The class names the action words.',
            i: `write "${s1?.s ?? 'The dog runs to the gate.'}" on the board. Circle the naming words in green and underline the action word in red.`,
            we: `do the same with "${s2?.s ?? 'Ana eats a ripe mango.'}" and two more sentences. Learners come up and mark the words.`,
            you: 'pairs get sentence strips and color the naming words and action words.',
            close: '"Can a sentence have no action word?" Try to say one. (It is hard: every sentence needs one.)',
            resources: ['Sentence strips', 'Crayons in two colors', `MangoMeow lesson "${skill.title}": tap the words in a sentence to see which kind each is`],
            check: 'Collect the strips. Did each pair find every naming word, including names of people like Ana and Lolo?',
          },
          {
            title: 'Write sentences',
            pre: 'Read the colored sentences from yesterday together.',
            i: 'write a sentence with a blank: "The cat _____ on the mat." Show that only an action word fits. Then "The _____ barks." Only a naming word fits.',
            we: 'fill four blank sentences together and say which kind of word each blank needs.',
            you: practice(skill, 'Then each learner writes two sentences of their own and circles the naming words and action words.'),
            close: 'Each learner reads one of their sentences to the class.',
            resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet', 'Paper and pencils'],
            check: 'Look at the sentences learners wrote. Does each one have a naming word and an action word?',
          },
        ],
        warm: 'Act out three action words and name three things in the room together.',
        objects: 'real things, actions acted out and colored sentence strips',
        stretch: 'write a short paragraph about their family, then list every naming word and action word in it.',
        home: 'At home: write five naming words for things in the kitchen and five action words for what the family does there.',
        integration: 'Filipino: compare with pangngalan and pandiwa. Makabansa: naming words for people in the community (farmer, teacher, doctor) and what they do.',
      }, false)
    }
    case 'g3-tenses': {
      const v = c?.verbs?.[0] ?? { base: 'water', s: 'waters', ed: 'watered', ing: 'watering', rest: 'the plants' }
      const irr = (c?.verbs ?? []).find((x: any) => x.ed !== x.base + 'ed' && x.ed !== x.base + 'd') ?? { base: 'eat', ed: 'ate' }
      return plan(skill, {
        area: englishArea,
        competency: 'Uses the simple past, simple present and present progressive forms of verbs to match time words (yesterday, every day, right now).',
        can: ['Use -ed and common irregular past forms (ate, went) for things that already happened.', 'Use -s for one person and no -s for more than one when something happens every day.', 'Use is + -ing for something happening right now, and tell which time a sentence shows.'],
        days: [
          {
            title: 'Yesterday, every day, right now',
            pre: `Ask learners what they did yesterday, what they do every day, and what they are doing right now. ${quick}`,
            i: `draw a time line on the board: yesterday, every day, right now. Write "${v.ed} ${v.rest}", "${v.s} ${v.rest}" and "is ${v.ing} ${v.rest}" under each, and act them out.`,
            we: 'say a time word. The class says the right form of a verb you show (cook, wash, play).',
            you: 'pairs tell each other three sentences about their day, one for each time.',
            close: '"Which ending tells us it already happened?"',
            resources: ['Board time line', `MangoMeow lesson "${skill.title}": the Learn step`],
            check: 'Listen for learners who use the base form for everything ("Yesterday I play"). They need more spoken practice before writing.',
          },
          {
            title: 'Change the time word',
            pre: 'Read the time line from yesterday together.',
            i: `write "Every day, Ana ${v.s} ${v.rest}." Change "Every day" to "Yesterday" and change the verb with it. Do the same with "Right now". Then show a word that changes its spelling: ${irr.base} becomes ${irr.ed}.`,
            we: 'give sentence strips with the time word covered. Learners guess the time word from the verb.',
            you: 'pairs change four sentences from every day to yesterday, and say them aloud.',
            close: '"Ben and Rosa ___ (play) every day." Why is there no -s?',
            resources: ['Sentence strips', 'A chart of common irregular verbs (ate, went, swam, ran, bought, wrote)', `MangoMeow lesson "${skill.title}"`],
            check: 'Note who adds -ed to irregular verbs ("eated"). Add those verbs to a class chart to read each morning.',
          },
          {
            title: 'Write about your week',
            pre: 'Read the irregular verb chart together.',
            i: 'write three sentences about your own week, one for each time. Think aloud about which form each needs.',
            we: 'learners help you fix three sentences with the wrong verb form.',
            you: practice(skill, 'Then learners write three sentences about their own week, one for each time.'),
            close: 'Each learner reads one sentence; the class says when it happens.',
            resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet', 'Paper and pencils'],
            check: 'Check the written sentences: is the verb right for its time word?',
          },
        ],
        warm: 'Say three sentences about yesterday, every day and right now together.',
        objects: 'the time line, actions acted out and sentence strips',
        stretch: 'write a short diary entry for yesterday, and a plan for tomorrow, then underline every verb.',
        home: 'At home: tell a grown-up three things you did yesterday and three things you do every day, in English.',
        integration: 'Filipino: compare with aspekto ng pandiwa (kumain, kumakain, kakain). Science: write what happened in a simple experiment, in the past.',
      }, false)
    }
    case 'g2-stories': return passagePlan(skill, c, {
      competency: 'Reads short stories with understanding and answers questions about the characters, setting, events in order, and word meanings from context.',
      can: ['Answer who, what, where, when and why questions about a short story by looking back at it.', 'Tell the events of a story in order (first, next, last).', 'Work out the meaning of a new word from the sentences around it.'],
      main: false,
      home: 'At home: read one story from the worksheet to a grown-up, then ask them two questions about it.',
      stretch: 'write a new ending for one story in two or three sentences, and read it to a partner.',
      integration: 'Filipino: read a story with the same kind of questions in Filipino (Sino, Ano, Saan). Makabansa: the stories happen in the palengke, the barangay and the farm.',
    })
    case 'g3-main-idea': return passagePlan(skill, c, {
      competency: 'Identifies the main idea and supporting details of a paragraph, chooses a fitting title, and summarizes.',
      can: ['Tell the main idea of a paragraph from its details.', 'Choose the best title for a paragraph and explain why other titles are too small or off the topic.', 'Answer detail and word-meaning questions by looking back in the paragraph.'],
      main: true,
      home: 'At home: read one paragraph from the worksheet to a grown-up and tell them its main idea in one sentence.',
      stretch: 'write their own paragraph of four sentences about their barangay, with the main idea in the first sentence.',
      integration: 'Science: paragraphs about animals and plants (tarsier, mangroves, coconut). Makabansa: bayanihan and the jeepney.',
    })
    case 'g2-fil-kwento': return passagePlan(skill, c, {
      competency: 'Nauunawaan ang binasang maikling kuwento: nasasagot ang mga tanong na sino, ano, saan, kailan at bakit, at naisasalaysay muli ang mga pangyayari. (Understands a short story read, answers who, what, where, when and why, and retells events.)',
      can: ['Answer Sino, Ano, Saan, Kailan and Bakit questions by looking back at the story.', 'Retell the events of a story in order.', 'Work out the meaning of a new word (makulimlim, tumila) from the story.'],
      main: false,
      home: 'Sa bahay: basahin ang isang kuwento mula sa worksheet sa isang nakatatanda, at magtanong sa kanila ng dalawang tanong.',
      stretch: 'sumulat ng bagong wakas ng isang kuwento sa dalawa o tatlong pangungusap, at basahin ito sa kapareha.',
      integration: 'English: the same kinds of questions in English. GMRC: helpfulness and honesty in the stories (Lito and his umbrella, Carlo and the wallet).',
    })
    case 'g3-fil-ideya': return passagePlan(skill, c, {
      competency: 'Natutukoy ang pangunahing ideya ng talata, nakapipili ng angkop na pamagat at buod, at nakababasa nang may wastong damdamin ayon sa bantas. (Identifies the main idea, a fitting title and summary, and reads with expression.)',
      can: ['Tell the pangunahing ideya of a paragraph and choose a fitting pamagat.', 'Choose the best buod (summary) of a short text.', 'Read sentences that end in ., ? and ! with the right voice.'],
      main: true,
      expr: true,
      home: 'Sa bahay: basahin nang malakas ang isang talata mula sa worksheet sa isang nakatatanda, at sabihin ang pangunahing ideya nito sa isang pangungusap.',
      stretch: 'sumulat ng sariling talata na may apat na pangungusap tungkol sa kanilang barangay, at ng isang pangungusap na buod nito.',
      integration: 'English: main idea and summary in English paragraphs. Science and Makabansa: pawikan, sampaguita, bahay-kubo, the river clean-up.',
    })
  }
  return null
}
