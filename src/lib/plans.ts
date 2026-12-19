// Weekly lesson plans for teachers, one per unit, laid out in DepEd's ILAW format
// (Intentions, Learning experience, Assessment, Ways forward, across Day 1 to Day 5).
// The five days follow the unit loop in the app: real things, a drawing, the numbers or letters, the unit test,
// then reteach and stretch. Wording here is MangoMeow's own; teachers add the competency code from their
// curriculum guide and what they know about their own learners.
import { masterOf, MASTERED, passOf, PASS, PRACTICE_ITEMS, QUICK_CHECK, sizesFor, TEST_ITEMS, typedTests, weeklyTest } from './mastery'
import { SKILLS, type Skill } from './skills'
import { filLastDays } from './plans-fil'

export interface PlanDay {
  fil?: PlanDay
  /** What this session is for, in two or three words. */
  title: string
  pre: string
  /** Steps of the session. They start with "I do", "We do", "You do" or "Close" so the gradual release is easy to see. */
  flow: string[]
  resources: string[]
  check: string
}

export interface Plan {
  area: string
  /** The competency in plain words. The teacher writes the official code beside it. */
  competency: string
  objectives: string[]
  days: PlanDay[]
  integration: string
  extended: string[]
}

export const passMark = Math.ceil((TEST_ITEMS * PASS) / 100)
export const masterMark = Math.ceil((TEST_ITEMS * MASTERED) / 100)
const nextUnit = (skill: Skill) => {
  const same = SKILLS.filter(s => s.subject === skill.subject)
  return same[same.indexOf(skill) + 1]
}

/** Days 4 and 5 are the same for every unit: show mastery, then reteach and stretch. */
export function lastDays(skill: Skill, o: { warm: string; objects: string; stretch: string; oral?: string }): PlanDay[] {
  const following = nextUnit(skill)
  const next = following?.title
  // Test length, pass and mastery marks grow with the grade (see sizesFor).
  const n = sizesFor(skill.stage).test, passMark = passOf(n), masterMark = masterOf(n)
  const week = weeklyTest(skill.stage)
  const [assessment, reteach] = filLastDays(skill, o, n, passMark, masterMark, typedTests(skill.stage), week, following)
  return [
    {
      fil: assessment,
      title: 'Show mastery',
      pre: `${o.warm} Remind learners that the test shows what to practice next. It is not a grade.`,
      flow: [
        `You do: the unit test, ${n} new questions with no hints, each learner alone. On phones, or the printed unit test (Worksheets page, "Unit test") with its answer sheet for learners with no device.${typedTests(skill.stage) ? ' On phones, questions with a number answer have no choices: learners type the answer, so show working on paper.' : ''}`,
        ...(o.oral ? [o.oral] : []),
        'Early finishers: make up one question for a partner to answer.',
        'Close: each learner tells a partner one thing that felt easy and one that felt hard.',
      ],
      resources: ['MangoMeow unit test (works with no signal once the weekly pack is saved)', 'Printed unit test and answer sheet, one per learner with no device; one answer key for you (all from the same set number)', 'Pencils'],
      check: `${passMark} of ${n} right passes and opens the next unit. ${masterMark} of ${n} is mastered. List who is below ${passMark} and which questions they missed. The class page shows this for learners who used the app.`,
    },
    {
      fil: reteach,
      title: 'Reteach and stretch',
      pre: 'Give back results one by one. Praise effort and the exact thing each learner can do now.',
      flow: [
        `I do, with the group below ${passMark}: go back to ${o.objects} and reteach using the very questions they missed.`,
        `We do: that group practices with a partner, then takes the unit test again.`,
        `You do, for learners who passed: ${o.stretch}${next ? ` Learners at ${masterMark} or more may start "${next}".` : ''}`,
        ...(week ? [`Week test, for everyone who has passed: ${n} mixed questions in the app on this week's units and earlier ones (the app opens it once every unit of the week is passed). Or a mixed quiz on paper from this week's and last week's worksheets.`] : []),
        'Close: everyone says one thing they can do now that they could not do on Day 1.',
      ],
      resources: ['The missed questions from Day 4', o.objects.charAt(0).toUpperCase() + o.objects.slice(1), 'A fresh practice sheet or unit test ("New questions" gives a new set)'],
      check: `Retest the reteach group. Record who has now passed.${week ? ` Note anyone below ${passMark} of ${n} on the week test: their weakest unit (shown in the app) goes into next week's warm-ups.` : ''} A learner still below ${passMark} keeps working ${/^g([1-3])$|^prek|^k$/.test(skill.stage) ? 'with real things' : 'on this unit, with worked examples'} next week. They do not move on yet.`,
    },
  ]
}

interface MathParts {
  competency: string
  can: [string, string, string]
  /** The picture this unit uses: bar model, number bond, ten frames. */
  picture: string
  story: string
  /** Day 1: what the teacher does with real things. */
  concrete: string
  pairs: string
  /** Day 2: how to draw it. */
  draw: string
  drawCheck: string
  /** Day 3: the number sentence. */
  sentence: string
  watch: string
  home: string
  stretch: string
}

function mathPlan(skill: Skill, m: MathParts): Plan {
  const counters = '10 to 20 counters for each pair: bottle caps, stones, sticks or seeds'
  return {
    area: 'Mathematics',
    competency: m.competency,
    objectives: [...m.can, `Score ${passMark} of ${TEST_ITEMS} or better on the unit test.`],
    days: [
      {
        title: 'Real things',
        pre: `Count aloud together. Then the quick check: ${QUICK_CHECK} questions, on phones or asked aloud. A learner with all ${QUICK_CHECK} right already knows this unit and can go to the stretch work.`,
        flow: [
          `I do: tell the story with real things. "${m.story}" ${m.concrete}`,
          `We do: ${m.pairs}`,
          'You do: each pair makes up its own story with the counters and tells it to another pair.',
          'Close: "When do we do this at home or at the market?" Take two or three answers.',
        ],
        resources: [counters, `MangoMeow lesson "${skill.title}", first step`, 'No devices: the counters alone are enough for today'],
        check: m.watch,
      },
      {
        title: 'Draw it',
        pre: 'Act out one story from yesterday with counters. Ask: "How could we show this on paper so we do not need the counters?"',
        flow: [
          `I do: draw the ${m.picture} on the board for the story. ${m.draw}`,
          `We do: tell two new stories. Learners draw the ${m.picture} for each on paper or a slate and hold it up.`,
          'You do: partners tell each other a story and draw each other\'s.',
          `Close: point to one part of a drawing and ask, "What does this part show?"`,
        ],
        resources: ['Board and chalk', 'Paper or slates, crayons in two colors', `MangoMeow lesson "${skill.title}": the drawing step shows the same ${m.picture}`],
        check: m.drawCheck,
      },
      {
        title: 'Write it',
        pre: `Show a ${m.picture} with no story. Ask learners to make up a story that fits it.`,
        flow: [
          `I do: write the number sentence under the drawing. ${m.sentence}`,
          'We do: match four drawings on the board to their number sentences. Learners say why each one matches.',
          `You do: practice, ${PRACTICE_ITEMS} questions with hints on phones, or the worksheet. Partners check each other and explain one answer.`,
          'Close: "When is it faster to write it? When would you still draw it?"',
        ],
        resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet (new questions each time it is opened)', 'Counters kept on the table for anyone who wants them'],
        check: 'Listen to how a learner explains a wrong answer. A learner who can fix it with counters or a drawing is close. A learner who guesses needs Day 1 again.',
      },
      ...lastDays(skill, { warm: 'Three warm-up questions answered aloud as a class.', objects: 'counters and drawings', stretch: m.stretch }),
    ],
    integration: 'Language and reading: learners tell and listen to number stories in full sentences, in Filipino and English. Makabansa: use the market, the sari-sari store and family meals for the stories.',
    extended: [m.home, 'Learners with a phone at home: the lesson and review work with no mobile data once the weekly pack is saved.', 'Send the worksheet home for learners who were absent.'],
  }
}

interface ReadParts {
  area: string
  competency: string
  can: [string, string, string]
  words: string[]
  /** Day 1 to 3 flows: hear it, build it, read it. */
  hear: PlanDay
  build: PlanDay
  read: PlanDay
  objects: string
  home: string
  stretch: string
  integration: string
}

function readPlan(skill: Skill, r: ReadParts): Plan {
  const goal = Math.ceil((r.words.length * MASTERED) / 100)
  return {
    area: r.area,
    competency: r.competency,
    objectives: [...r.can, `Score ${passMark} of ${TEST_ITEMS} or better on the unit test, and read ${goal} of the ${r.words.length} unit words aloud.`],
    days: [
      r.hear, r.build, r.read,
      ...lastDays(skill, {
        warm: 'Read five of the unit words together from the board.',
        objects: r.objects,
        stretch: r.stretch,
        oral: `While the class works, call learners one at a time to read the word list aloud. Tick each word read right. ${goal} of ${r.words.length} is the goal.`,
      }),
    ],
    integration: r.integration,
    extended: [r.home, 'Learners with a phone at home: the words are read by a recorded voice in the app, with no mobile data once the weekly pack is saved.', 'Send the word list home on the worksheet for learners who were absent.'],
  }
}

const list = (words: string[], n: number) => words.slice(0, n).join(', ')
const quick = `Then the quick check: ${QUICK_CHECK} questions, on phones or asked aloud. A learner with all ${QUICK_CHECK} right already knows this unit and can go to the stretch work.`

/** The plan for one unit. `content` is the unit's lesson content from its weekly pack. */
export function planFor(skill: Skill, content: any): Plan | null {
  const s = content?.story
  const words: string[] = content?.words ?? []
  switch (skill.id) {
    case 'add10': return mathPlan(skill, {
      competency: 'Adds two numbers with sums up to 10, and shows the addition with objects, a drawing and a number sentence.',
      can: ['Join two groups of objects and say how many there are in all.', 'Draw a bar model with two parts and a whole for a joining story.', 'Write and solve addition number sentences with sums up to 10.'],
      picture: 'bar model',
      story: `${s.en} ${s.fil}`,
      concrete: `Put down ${s.a} counters, then ${s.b} more. Push them together and count all: ${s.a + s.b}.`,
      pairs: 'call out two small numbers. Pairs make the two groups, join them and say "___ and ___ make ___". Do four rounds.',
      draw: `One box for ${s.a}, one box for ${s.b} beside it, and a long bracket over both with "?" for how many in all.`,
      drawCheck: `Exit drawing: a bar model for 4 and 2. Can the learner point to each part and to the whole?`,
      sentence: `${s.a} + ${s.b} = ${s.a + s.b}. Name the signs: "+" means join, "=" means is the same as.`,
      watch: 'Watch how each learner counts. Counting everything from 1 is fine today. Note who already counts on from the bigger group, and who loses track past 5.',
      home: 'At home: join two small groups of real things (spoons, slippers, mangoes) and tell a grown-up "___ and ___ make ___".',
      stretch: 'write joining stories for the class with a missing part ("I had some, got 3 more, now I have 8").',
    })
    case 'sub10': return mathPlan(skill, {
      competency: 'Subtracts numbers within 10, and shows the subtraction with objects, a drawing and a number sentence.',
      can: ['Take objects away from a group and say how many are left.', 'Draw a bar model that shows the whole, the part taken away and the part left.', 'Write and solve subtraction number sentences within 10.'],
      picture: 'bar model',
      story: `${s.en} ${s.fil}`,
      concrete: `Put down ${s.a} counters. Take ${s.b} away and count what is left: ${s.a - s.b}.`,
      pairs: 'call out a number up to 10 and a smaller number to take away. Pairs act it out and say "___ take away ___ leaves ___". Do four rounds.',
      draw: `One long bar for all ${s.a}. Mark off a part for the ${s.b} taken away. The other part gets "?" for what is left.`,
      drawCheck: 'Exit drawing: a bar model for 7 take away 2. Does the learner show the whole first, then the part taken away?',
      sentence: `${s.a} − ${s.b} = ${s.a - s.b}. Name the sign: "−" means take away. The biggest number comes first.`,
      watch: 'Watch for learners who count the ones taken away as the answer, and learners who start again from 1 each time. Both need more turns with counters.',
      home: 'At home: at a meal, count the pieces on a plate, eat some, and tell a grown-up how many are left.',
      stretch: 'check subtraction by adding back ("5 and 3 make 8, so 8 take away 3 is 5") and write three pairs like this.',
    })
    case 'bond10': return mathPlan(skill, {
      competency: 'Breaks numbers up to 10 into two parts in different ways, and finds a missing part when the whole is known.',
      can: ['Split a group of up to 10 objects into two parts in more than one way.', 'Draw a number bond showing a whole and its two parts.', 'Find the missing part when the whole and one part are known.'],
      picture: 'number bond',
      story: `${s.en} ${s.fil}`,
      concrete: `Put ${s.whole} counters in two baskets (or two circles drawn in chalk). Move one counter at a time to the other basket and say each split: "${s.whole - 1} and 1", "${s.whole - 2} and 2".`,
      pairs: `give each pair a number from 5 to 10. They find every way to split it into two baskets and say each one aloud.`,
      draw: `The whole (${s.whole}) in a circle on top, with two lines down to the two parts. Fill the parts in for one split, then rub one out and ask what is missing.`,
      drawCheck: 'Exit drawing: a number bond for 6 with one part given as 4. Can the learner find the other part without counting from 1?',
      sentence: `${s.whole - 3} + ? = ${s.whole}, so the missing part is 3. Say it both ways: "${s.whole - 3} and 3 make ${s.whole}" and "${s.whole} is ${s.whole - 3} and 3".`,
      watch: 'Watch for learners who find one split and stop. Ask "Is there another way?" Note who sees the pattern (one basket goes up as the other goes down).',
      home: 'At home: hide some of 10 small things in one hand, show the rest, and let a grown-up or sibling say how many are hidden. Take turns.',
      stretch: 'find all the pairs that make 10 and say them fast with a partner ("I say 7, you say 3").',
    })
    case 'add20': return mathPlan(skill, {
      competency: 'Adds two one-digit numbers with sums from 11 to 20 by making 10 first.',
      can: ['Fill a ten frame with counters and say how many more make 10.', 'Show an addition on two ten frames by moving counters to make 10 first.', 'Add two one-digit numbers with sums up to 20 by making 10, then adding the rest.'],
      picture: 'ten frames',
      story: `${s.en} ${s.fil}`,
      concrete: `Put ${s.a} counters in one ten frame and ${s.b} beside it. Move ${10 - s.a} across to fill the frame: now it is 10 and ${s.b - (10 - s.a)}, which is ${s.a + s.b}.`,
      pairs: 'call out 9 + 4, 8 + 6, 7 + 5 and 9 + 7. Pairs fill a ten frame first each time and say "10 and ___ make ___".',
      draw: `Two ten frames (two rows of five boxes). Draw ${s.a} dots in the first and ${s.b} in the second, then draw an arrow moving ${10 - s.a} dots across to fill the first frame.`,
      drawCheck: 'Exit drawing: ten frames for 9 + 5. Does the learner fill the 10 first, or count every dot from 1?',
      sentence: `${s.a} + ${s.b} = 10 + ${s.b - (10 - s.a)} = ${s.a + s.b}. Ask each time: "How many more does ${s.a} need to make 10?"`,
      watch: 'Watch for learners who do not yet know the pairs that make 10. They need the number bonds unit again before this one will stick.',
      home: 'At home: an egg tray or two rows of five drawn on paper works as a ten frame. Add two handfuls of small things by filling the tray first.',
      stretch: 'add three numbers by looking for a pair that makes 10 first (for example 6 + 7 + 4).',
    })
    case 'cvc-a':
    case 'cvc-i': {
      const v = skill.id === 'cvc-a' ? 'a' : 'i'
      const [w1, w2, w3] = words
      const sound = (w: string) => w.split('').map(l => `/${l}/`).join(' ')
      return readPlan(skill, {
        area: 'Reading and Literacy (English)',
        competency: `Blends letter sounds to read three-letter words with short ${v}, and writes them from their sounds.`,
        can: [`Say the short ${v} sound and hear it in the middle of a spoken word.`, 'Blend three sounds, said one at a time, into a word.', `Read and spell three-letter short ${v} words such as ${list(words, 3)}.`],
        words,
        hear: {
          title: 'Hear the sounds',
          pre: `Sing or chant the letter sounds learned so far. Sounds, not letter names: /m/, not "em". ${quick}`,
          flow: [
            `I do: say a word slowly, one sound at a time, with a tap for each sound: ${sound(w1)}. Then say it fast: "${w1}". No print yet, ears only.`,
            `We do: the class taps and blends ${list(words.slice(1), 5)}. Then the other way: you say the word, they say the sounds.`,
            `You do: partner game. One says three sounds, the other says the word. Then thumbs up if they hear short ${v} in the middle of a word you say.`,
            'Close: "What do we do when we meet a word we do not know?" (Say each sound, then blend.)',
          ],
          resources: ['No materials needed: voices and hands', `MangoMeow lesson "${skill.title}": tap each sound box to hear it`, 'Objects or drawings for a few of the words'],
          check: 'Note who can blend three spoken sounds into a word, and who can only repeat the sounds. Those who cannot blend by ear yet need more of this before letters.',
        },
        build: {
          title: 'Build the words',
          pre: 'Blend three words by ear as a warm-up. Then show the letter cards and ask for the sound of each.',
          flow: [
            `I do: draw three boxes on the board. Put one letter in each for "${w1}", touch and say each sound, then sweep a finger under and read the word.`,
            `We do: change one letter at a time and read the new word together (${list(words, 4)}). Ask which sound changed.`,
            'You do: pairs build words with letter cards from the sounds you say, then read them back to each other.',
            'Close: "Which sound stayed the same in every word today?"',
          ],
          resources: ['Letter cards for each pair (cut from paper or cardboard)', 'Board with three sound boxes', `MangoMeow lesson "${skill.title}": the sound boxes step`],
          check: `Say "${w2}". Can the learner pick the three letters in order? Mixing up the middle sound is the most common slip: note who does it.`,
        },
        read: {
          title: 'Read and write',
          pre: `Flash five word cards. Learners read them without saying the sounds aloud first if they can.`,
          flow: [
            `I do: read a short sentence made of known words and one new word. Show how to stop, say the sounds of "${w3}", and blend it.`,
            `We do: read the unit word list together, then row by row.`,
            `You do: practice, ${PRACTICE_ITEMS} questions with hints on phones, or the worksheet: say each sound, then write the word. Partners read their words to each other.`,
            'Close: each learner reads one word of their choice to the class.',
          ],
          resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet with the unit word list', 'Word cards made from the list'],
          check: 'Listen to three or four learners read the list. Sounding out slowly is fine. Guessing from the first letter is the thing to catch and correct.',
        },
        objects: 'spoken sounds and letter cards',
        home: `At home: read the word list on the worksheet to a grown-up, and hunt for three things in the house that have the short ${v} sound.`,
        stretch: `read and write short phrases with the unit words (for example "${v === 'a' ? 'a sad cat' : 'a big pig'}"), then draw what they wrote.`,
        integration: 'Language: use each word in a spoken sentence. Mathematics: count the sounds in each word. Filipino: notice that Filipino words are also read by blending sounds.',
      })
    }
    case 'sight1': return readPlan(skill, {
      area: 'Reading and Literacy (English)',
      competency: 'Reads common English sight words on sight and uses them in short sentences.',
      can: [`Recognize the unit words when they hear them (${list(words, 6)} and others).`, 'Read each unit word on sight, without sounding it out.', 'Read and say short sentences built from the unit words.'],
      words,
      hear: {
        title: 'Hear and say',
        pre: `Talk about words we see everywhere and cannot always sound out. ${quick}`,
        flow: [
          `I do: say a sentence and clap on the sight word: "I see the cat." Say which word you clapped on.`,
          `We do: learners clap when they hear today's words (${list(words, 4)}) in sentences you say.`,
          'You do: partners make a spoken sentence with one of the words and share it.',
          'Close: "Why do good readers know these little words by heart?" (They are in almost every sentence.)',
        ],
        resources: ['No materials needed for the oral part', `MangoMeow lesson "${skill.title}": hear each word read aloud`, 'Word cards for the first four words'],
        check: 'Note who can pick the word out of a spoken sentence. Check that the words are understood, not only heard.',
      },
      build: {
        title: 'See, say, spell',
        pre: 'Show yesterday\'s word cards. The class reads them. Add the next four.',
        flow: [
          'I do: for each new word: see it (show the card), say it, spell it aloud letter by letter, write it in the air, say it again.',
          'We do: the same routine as a class for each word, then find the words on a chart or in a big book.',
          'You do: pairs play a matching game with two sets of word cards, reading each card they turn over.',
          'Close: hold up a card. The class reads it in a whisper, then in a big voice.',
        ],
        resources: ['Two sets of word cards per pair', 'A chart, big book or any printed page to hunt for the words', `MangoMeow lesson "${skill.title}"`],
        check: `Flash the cards one by one to a few learners. A word read within about three seconds is known. Keep a pile of "not yet" words for each learner.`,
      },
      read: {
        title: 'Read in sentences',
        pre: 'Speed round: flash all the cards. Then add the last four words with the see, say, spell routine.',
        flow: [
          'I do: build a sentence on the board from word cards and a picture ("I see the" + a drawing of a mango). Read it, pointing under each word.',
          'We do: read four such sentences together. Swap one card and read again.',
          `You do: practice, ${PRACTICE_ITEMS} questions with hints on phones, or the worksheet. Then pairs build and read their own sentence from cards.`,
          'Close: each pair reads their sentence to the class.',
        ],
        resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet with the unit word list', 'Word cards and small drawings'],
        check: 'Listen for words that are sounded out slowly or mixed up (for example "is" and "it"). Those go in the learner\'s "not yet" pile for Day 5.',
      },
      objects: 'word cards and spoken sentences',
      home: 'At home: find the unit words on food packs, signs or a newspaper, and read the word list to a grown-up.',
      stretch: 'write three sentences of their own using at least two unit words in each, and read them to a partner.',
      integration: 'Language: build spoken sentences with each word. Filipino: match some words to Filipino words they know ("and" and "at", "my" and "ko").',
    })
    case 'fil-pantig1':
    case 'fil-pantig2': {
      const first = skill.id === 'fil-pantig1'
      const [w1, w2, w3] = words
      return readPlan(skill, {
        area: 'Reading and Literacy (Filipino)',
        competency: first
          ? 'Nababasa ang mga pantig at salitang may m, s at b at mga patinig. (Reads syllables and words made with m, s, b and the vowels.)'
          : 'Nababasa ang mga salitang may dalawa hanggang tatlong pantig mula sa mga titik ng abakada. (Reads two- and three-syllable words built from abakada letters.)',
        can: first
          ? ['Clap and count the syllables (pantig) in a spoken word.', 'Read the syllables ma, sa, ba and the same letters with the other vowels.', `Read words made of these syllables, such as ${list(words, 3)}.`]
          : ['Clap and count the syllables (pantig) in a spoken word.', 'Join two or three syllables into a word.', `Read everyday words such as ${list(words, 3)} and say what they mean.`],
        words,
        hear: {
          title: 'Pakinggan (hear it)',
          pre: `Awitin ang mga patinig: a, e, i, o, u. ${quick}`,
          flow: [
            `I do: say a word and clap each pantig: "${w1}". Say how many claps.`,
            `We do: clap and count ${list(words.slice(1), 5)}. Then the other way: you clap the pantig one by one and the class says the word.`,
            'You do: partners take turns. One says a word from home, the other claps its pantig.',
            'Close: "Ilang pantig ang pangalan mo?" Each learner claps their own name.',
          ],
          resources: ['No materials needed: voices and hands', `MangoMeow lesson "${skill.title}": hear each word read aloud`, 'Real things or drawings for some of the words'],
          check: 'Note who claps the right number of pantig and who claps once per letter. Check that every word is understood: ask for the thing or a drawing.',
        },
        build: {
          title: 'Buuin (build it)',
          pre: 'Clap three words as a warm-up. Show the letter cards and ask for the sound of each.',
          flow: [
            first
              ? 'I do: put m with each vowel on the board: ma, me, mi, mo, mu. Read them. Do the same with s and b.'
              : `I do: write a word in pantig cards on the board and read each card, then the whole word: "${w1}".`,
            `We do: join pantig cards to make words and read them together (${list(words, 4)}).`,
            'You do: pairs build words from pantig cards you call out, then read them back to each other.',
            'Close: "Aling pantig ang narinig natin nang maraming beses ngayon?"',
          ],
          resources: ['Pantig cards for each pair (cut from paper or cardboard)', 'Board or pocket chart', `MangoMeow lesson "${skill.title}"`],
          check: `Say "${w2}". Can the learner pick the pantig cards in order and read the word back? Note who reads letter by letter and needs more pantig practice.`,
        },
        read: {
          title: 'Basahin (read it)',
          pre: 'Flash five word cards. Learners read them and point to the thing or a drawing of it.',
          flow: [
            `I do: read a short sentence with a unit word on the board, pointing under each pantig, then smoothly: for example a sentence with "${w3}".`,
            'We do: read the unit word list together, then row by row.',
            `You do: practice, ${PRACTICE_ITEMS} questions with hints on phones, or the worksheet. Partners read the word list to each other.`,
            'Close: each learner reads one word and uses it in a spoken sentence.',
          ],
          resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet with the unit word list', 'Word cards made from the list'],
          check: 'Listen to three or four learners read the list. Reading pantig by pantig is fine. Guessing from the first pantig is the thing to catch and correct.',
        },
        objects: 'clapping and pantig cards',
        home: 'Sa bahay: basahin ang listahan ng mga salita sa isang nakatatanda, at maghanap ng tatlong bagay sa bahay na nasa listahan.',
        stretch: 'write two short sentences with the unit words and read them to a partner, then make new words by swapping one pantig.',
        integration: 'Language: use each word in a spoken sentence. Mathematics: count the pantig in each word. Makabansa: the words name things from home and the community.',
      })
    }
  }
  return null
}
