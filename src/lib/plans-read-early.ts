// Weekly teacher lesson plans for the early reading units, in the same ILAW layout as plans.ts.
// Written for whoever sits with the child: a parent, a Child Development Center worker or a Kindergarten teacher.
// The five days follow the unit loop in the app with the young learners' names for its steps:
// hear it (real things and voices), see it (pictures and cards), play it (practice), show me (the check), reteach and stretch.
// Pre-K sessions are 10 to 15 minutes and play-based; Kindergarten sessions can run 20 to 30 minutes.
import { PRACTICE_ITEMS, QUICK_CHECK, TEST_ITEMS } from './mastery'
import { masterMark, passMark, type Plan, type PlanDay } from './plans'
import type { Skill } from './skills'

interface Session { pre?: string; i: string; we: string; you: string; close: string; resources: string[]; check: string }

interface Parts {
  area: string
  competency: string
  can: [string, string, string]
  /** A song, chant or game to open Day 1. */
  warm: string
  hear: Session
  see: Session
  /** Day 3: what the group does together before the app practice, and a game for after it. */
  play: { we: string; game: string; check: string }
  /** Day 4: what the grown-up asks each child alone, beside the app check. */
  oral: string
  /** Day 5: what to go back to with a child who is not there yet. */
  objects: string
  stretch: string
  home: string
  integration: string
}

const young = (s: Skill) => s.stage !== 'k'
const length = (s: Skill) => (young(s) ? 'Keep each session to 10 to 15 minutes, as play.' : 'A session of 20 to 30 minutes.')
const quick = `Then the warm-up in the app: ${QUICK_CHECK} questions, played as a game while the grown-up watches. A child who gets all ${QUICK_CHECK} already knows this and can go to the stretch work.`

function plan(skill: Skill, p: Parts): Plan {
  const day = (title: string, s: Session, pre: string): PlanDay => ({
    title, pre: s.pre ?? pre,
    flow: [`I do: ${s.i}`, `We do: ${s.we}`, `You do: ${s.you}`, `Close: ${s.close}`],
    resources: s.resources, check: s.check,
  })
  return {
    area: p.area,
    competency: p.competency,
    objectives: [...p.can, `Get ${passMark} of ${TEST_ITEMS} right in the app's "Show me" round, with no hints.`],
    days: [
      day('Hear it', p.hear, `${length(skill)} ${p.warm} ${quick}`),
      day('See it', p.see, 'Play yesterday\'s game once more, quickly. Praise every try.'),
      {
        title: 'Play it',
        pre: 'Two minutes of yesterday\'s cards or pictures, then into the game.',
        flow: [
          `We do: ${p.play.we}`,
          `You do: the "Play" step in the app, ${PRACTICE_ITEMS} questions with hints. The child taps; the grown-up stays beside them and only helps after a wrong try. No device: play the same game with the cards.`,
          `You do, as a game: ${p.play.game}`,
          'Close: the child shows a family member or classmate one thing they learned.',
        ],
        resources: [`MangoMeow lesson "${skill.title}": the Learn and Play steps`, 'The picture or letter cards from Day 2', 'A phone with the weekly pack saved, if there is one'],
        check: p.play.check,
      },
      {
        title: 'Show me',
        pre: 'A favourite game from this week first. Tell the child it is a chance to show what they know, not a test to worry about.',
        flow: [
          `You do: the "Show me" round in the app, ${TEST_ITEMS} new questions with no hints. The child answers alone; the grown-up watches and does not point. No device: ask the same kind of questions with the cards.`,
          `You do, one child at a time: ${p.oral}`,
          'Close: a song, a clap game or a story, whatever the child enjoys most.',
        ],
        resources: ['MangoMeow "Show me" round (works with no signal once the weekly pack is saved)', 'Printed worksheet and answer key for a child with no device', 'The cards from Day 2'],
        check: `${passMark} of ${TEST_ITEMS} right passes and opens the next lesson; ${masterMark} of ${TEST_ITEMS} is mastered. Write down which questions a child missed. The class page shows this for children who used the app.`,
      },
      {
        title: 'Reteach and stretch',
        pre: 'Start with something the child can already do, so they begin with a win.',
        flow: [
          `I do, with a child below ${passMark}: go back to ${p.objects}, using the very items they missed. In the app, "Learn it again" starts with a missed question.`,
          'We do: play the Day 3 game together, then the child tries the "Show me" round again. It has new questions every time.',
          `You do, for a child who passed: ${p.stretch}`,
          'Close: the child says or shows one thing they can do now that they could not do on Day 1.',
        ],
        resources: ['The missed items from Day 4', p.objects.charAt(0).toUpperCase() + p.objects.slice(1), 'A fresh worksheet (each print has new questions)'],
        check: `A child still below ${passMark} keeps playing this lesson next week, with no hurry. Children learn this at different speeds, and the app gives new questions every round.`,
      },
    ],
    integration: p.integration,
    extended: [p.home, 'With a phone at home: the lesson speaks every instruction, so a child can play it with any grown-up beside them, with no mobile data once the weekly pack is saved.', 'Send the worksheet home for a child who was absent.'],
  }
}

const words = (content: any): string[] => (Array.isArray(content?.words) ? content.words : []).map((p: any) => (typeof p === 'string' ? p : String(p.w).replace(/·/g, '')))
const list = (ws: string[], n = 4) => ws.slice(0, n).join(', ')

function picturePlan(skill: Skill, c: any, topic: { en: string; fil?: string; things: string; group: string }): Plan {
  const fil = c?.lang === 'fil'
  const ws = words(c)
  const lang = fil ? 'Filipino' : 'English'
  return plan(skill, {
    area: fil ? 'Language and early literacy (Filipino)' : 'Language and early literacy (English)',
    competency: `Listens to and names ${topic.en} in ${lang}, and points to the right picture when the word is said.`,
    can: [`Point to the right picture when a grown-up says the ${lang} word (${list(ws)}).`, `Say the ${lang} names of at least 8 ${topic.en}.`, 'Listen to a whole question before answering.'],
    warm: fil ? `Sing a Filipino action song the child knows about ${topic.fil ?? topic.en}.` : `Sing an action song the child knows about ${topic.en}.`,
    hear: {
      i: `show ${topic.things} one at a time and say each name slowly, twice: "${ws[0]}… ${ws[0]}." Let the child hold or touch it.`,
      we: `say the names together. Then the grown-up says a name and the child points to the thing or picture.`,
      you: `the child picks up a thing and says its name. Any try is praised; repeat the word back clearly instead of correcting.`,
      close: `"Which one do you like best?" The child points and says the name.`,
      resources: [topic.things.charAt(0).toUpperCase() + topic.things.slice(1), `MangoMeow lesson "${skill.title}", the Warm-up`],
      check: 'Notice which words the child already knows and which they have not heard before. Use the new ones more this week.',
    },
    see: {
      i: `show the pictures in the app's Learn step, or drawn picture cards. Tap or touch each one and say its name.`,
      we: `lay three cards down. Say one name; the child points. Mix them up and play again.`,
      you: `the child "teaches" a toy or a younger sibling: points to a card and says its name.`,
      close: 'Match two or three cards to the real things from Day 1.',
      resources: [`MangoMeow lesson "${skill.title}": Learn step`, 'Picture cards (drawings on paper are enough)', topic.things.charAt(0).toUpperCase() + topic.things.slice(1)],
      check: 'Can the child find the right card out of three? Note any two words they mix up and put those side by side tomorrow.',
    },
    play: {
      we: `"Nasaan? Where is it?" Hide the cards around the room; the grown-up calls a name and the child finds it.`,
      game: `${topic.group} Ask a question that is not just the name, the way the app sometimes does (for example "which one do we sit on?" or "which animal says moo?").`,
      check: 'Watch whether the child waits for the whole word before tapping. A child who taps at once can be asked to "listen first, then touch".',
    },
    oral: `point to five pictures and ask "Ano ito? What is this?" Note which names the child says.`,
    objects: `${topic.things} and the picture cards`,
    stretch: fil ? 'name the same things in English too, or say a short sentence: "Ito ay aso."' : 'name the same things in Filipino too, or say a short sentence: "This is a dog."',
    home: fil ? `Sa bahay: ituro at pangalanan ang mga ${topic.fil ?? topic.en} na makikita sa bahay o sa labas.` : `At home: point to ${topic.en} in the house or outside and say their English names together.`,
    integration: 'World around me: my family, my body, animals and home. Music: action songs. Language: Filipino and English side by side.',
  })
}

/** Writing letters by tracing: big movements, a finger in sand, a finger on the screen, then a pencil on lines. */
function writingPlan(skill: Skill, c: any): Plan {
  const fil = c?.lang === 'fil'
  const gs: string[] = Array.isArray(c?.glyphs) ? c.glyphs : []
  const few = gs.slice(0, 4).join(', ')
  const all = gs.join(' ')
  return plan(skill, {
    area: fil ? 'Language and early literacy (Filipino): writing' : 'Language and early literacy (English): writing',
    competency: fil
      ? `Naisusulat ang malaki at maliit na titik (${all}) sa tamang ayos ng guhit at direksiyon. (Writes the capital and small letters in the right stroke order and direction.)`
      : `Writes the capital and small letters ${all}, starting each stroke in the right place and moving the right way.`,
    can: [
      `Trace each letter with a finger, from the start dot and following the arrows (${few} and the rest).`,
      'Hold a pencil or crayon with a relaxed grip and keep tall letters between the top and base lines, small letters under the dashed line.',
      'Write each letter alone in a box, after tracing it, and say its name or sound.',
    ],
    warm: fil ? 'Isulat sa hangin ang mga titik gamit ang buong braso, habang sinasabi ang guhit: "Pababa! Paikot!"' : 'Write letters in the air with a whole arm, saying each stroke: "Down! Around!"',
    hear: {
      i: 'write a letter large in a tray of sand, rice or flour. Say its name and the strokes aloud: "m: down, up and over, up and over."',
      we: 'the child traces your letter in the tray, then shakes it smooth. Do each letter of the day twice, capital then small.',
      you: 'the child makes the letter with play dough snakes or sticks and says its name.',
      close: '"Which letter was the easiest? Which was tricky?"',
      resources: ['A tray with sand, rice or flour', 'Play dough or sticks', `MangoMeow lesson "${skill.title}", the Warm-up`],
      check: 'Watch where each letter starts. Starting at the bottom, or circling the wrong way (a, c, d, o go counterclockwise, starting at the top right), is the habit to catch now.',
    },
    see: {
      i: 'open the Learn step: tap a letter to watch it written stroke by stroke, with stroke numbers and small arrows. Say the strokes along with it.',
      we: 'trace in the app together: the grown-up\'s finger first, then the child\'s. Press "Watch" to see the strokes again.',
      you: 'the child traces three letters alone in the app. The app checks gently and shows the strokes again after a wrong start.',
      close: 'Trace one letter on the child\'s palm or back with a finger; the child guesses which one.',
      resources: [`MangoMeow lesson "${skill.title}": Learn step`, 'The sand tray from Day 1'],
      check: 'Can the child start at the green dot without being shown? Praise a good start more than a neat line.',
    },
    play: {
      we: 'print the tracing page (Worksheets, "Practice sheet"). The first letter of each row has stroke numbers and arrows; then dotted copies to trace, then two empty boxes. Trace the first row together, with a thick pencil or crayon.',
      game: '"Sulat-hula": write a letter with a finger in the air or on a back, and the other person guesses it. Take turns.',
      check: 'Look at each row: started at the dot, went the way of the arrow, sat on the base line. Reversed letters (b and d) are normal at this age; trace the right one together.',
    },
    oral: 'say five letters, one at a time; the child writes each in a box on paper with no dots to trace. Note the start and direction, not only the shape.',
    objects: 'the sand tray and play dough, and tracing big in the air',
    stretch: fil ? 'isulat ang sariling pangalan, o isang salitang kilala (aso, bata), sa mga linya.' : 'write their own name, or a short word they know (cat, sun), on the lines.',
    home: fil ? 'Sa bahay: magsulat ng titik gamit ang daliri sa buhangin, sa likod ng kasama, o sa malabong salamin, at hulaan ito.' : 'At home: write letters with a finger in sand, on a grown-up\'s back, or on a fogged window, and guess which letter it is.',
    integration: 'Physical: finger strength and big arm movements. Arts: crayons and drawing. Language: letter names and sounds said while writing.',
  })
}

/** The plan for one early reading unit. `content` is its lesson content from the weekly pack. */
export function earlyReadPlan(skill: Skill, content: any): Plan | null {
  const ws = words(content)
  if (skill.lesson === 'trace' && skill.subject !== 'math') return writingPlan(skill, content)
  switch (skill.id) {
    case 'pk1-hayop': return picturePlan(skill, content, { en: 'animals', fil: 'hayop', things: 'toy animals or animal pictures from a calendar or magazine', group: 'Animal walk: the child moves and makes the sound of the animal the grown-up names.' })
    case 'pk1-animals': return picturePlan(skill, content, { en: 'animals', things: 'toy animals or animal pictures from a calendar or magazine', group: 'Animal walk: the child moves and makes the sound of the animal the grown-up names in English.' })
    case 'pk1-pamilya': return picturePlan(skill, content, { en: 'family members and parts of the body', fil: 'kasapi ng pamilya at bahagi ng katawan', things: 'family photos, and the child\'s own body', group: '"Ituro mo": the grown-up names a body part and the child touches their own, then a family member in a photo.' })
    case 'pk1-home': return picturePlan(skill, content, { en: 'foods and things at home', things: 'real things from the kitchen and the house: a spoon, a cup, a mango, an egg', group: 'Treasure hunt: the child brings the thing the grown-up names (a spoon, a sock, a ball).' })
    case 'pk2-pantig': return plan(skill, {
      area: 'Language and early literacy (Filipino)',
      competency: 'Nakapapalakpak at nabibilang ang pantig ng mga salitang naririnig. (Claps and counts the syllables in spoken Filipino words.)',
      can: ['Clap once for each syllable (pantig) of a spoken word.', 'Say how many claps a word has, from 1 to 4.', `Find the picture with two, three or four claps (${list(ws)}).`],
      warm: 'Clap a simple rhythm and let the child copy it. Then clap each child\'s name: "Ma-ri-a".',
      hear: {
        i: `say a word slowly and clap each pantig: "ka-la-baw", three claps. Then say it fast: "kalabaw".`,
        we: `clap together: ${list(ws.slice(0, 6), 6)}. Count the claps aloud: isa, dalawa, tatlo.`,
        you: 'the child claps the names of people in the family, then things in the room.',
        close: '"Sino ang may pinakamahabang pangalan?" Clap all the names and compare.',
        resources: ['No materials needed: voices and hands', `MangoMeow lesson "${skill.title}", the Warm-up`, 'Real things or pictures for some of the words'],
        check: 'Note whether the child claps once per pantig or once per letter or randomly. Clapping the whole word as one clap is common at first.',
      },
      see: {
        i: 'show a picture, say the word and put down one bottle cap or stone for each clap. Count the caps.',
        we: 'the child claps and puts down a cap for each clap. Compare two words: which has more caps?',
        you: 'in the app\'s Learn step the child taps each part of the word and a dot lights up for each clap.',
        close: 'Line up three pictures from fewest claps to most.',
        resources: [`MangoMeow lesson "${skill.title}": Learn step`, 'Bottle caps, stones or seeds as counters', 'Picture cards'],
        check: 'Can the child match the number of caps to the claps? This links the sound to counting.',
      },
      play: {
        we: 'jump, stomp or tap the table for each pantig instead of clapping.',
        game: '"Hanapin": put out pictures with 2, 3 and 4 claps; the grown-up says "tatlong palakpak" and the child finds one.',
        check: 'Long words (pa-ru-pa-ro) are the hardest. Note them and clap them slowly together.',
      },
      oral: 'say five words from the list; the child claps each and says how many claps.',
      objects: 'clapping with counters for each pantig',
      stretch: 'clap new words from home, and find a word with only one clap or with five.',
      home: 'Sa bahay: palakpakan ang pangalan ng mga kasama sa bahay at ng mga pagkain sa hapag.',
      integration: 'Music: clapping rhythms. Mathematics: counting the claps. Language: Filipino words from home and the community.',
    })
    case 'pk2-first-sound': return plan(skill, {
      area: 'Language and early literacy (English)',
      competency: 'Hears and says the first sound of spoken English words, and finds pictures that start with the same sound.',
      can: ['Say the first sound of a spoken word (/m/ for mango).', 'Find the picture that starts with a given sound, out of three.', 'Find the picture that starts like another word ("starts like moon").'],
      warm: 'Play "I spy with my little eye something that starts with /mmm/", using sounds, not letter names.',
      hear: {
        i: 'hold up a mango and stretch the first sound: "mmm-ango". Say "mango starts with /m/". Do the same with a ball and a sock.',
        we: 'the grown-up says a word, the child says just its first sound. Use sounds you can stretch first: /m/, /s/, /f/, /h/.',
        you: 'the child finds something in the room that starts with /m/ or /s/ and says its name.',
        close: '"My name starts with…" Each person says the first sound of their name.',
        resources: ['Real things: a mango, a ball, a sock, a cup, a spoon', `MangoMeow lesson "${skill.title}", the Warm-up`],
        check: 'Note whether the child gives a sound (/m/) or a letter name ("em") or the whole word. Sounds are the goal.',
      },
      see: {
        i: 'in the app\'s Learn step, play a sound, then tap each picture: "mmm… mango, mmm… moon".',
        we: 'sort picture cards into two piles by first sound (/m/ and /b/).',
        you: 'the child sorts a third pile (/s/) alone, saying each word aloud.',
        close: 'Hold up one card from each pile; the child says the sound.',
        resources: [`MangoMeow lesson "${skill.title}": Learn step`, 'Picture cards (drawings are enough)', 'Two or three small baskets or boxes'],
        check: 'Sounds that are close (/b/ and /p/, /d/ and /t/) are often mixed up. Note them; they come later.',
      },
      play: {
        we: '"Sound basket": the grown-up says a sound, the child drops in a thing that starts with it.',
        game: 'stand in a line: step forward when a word starts with /m/, stay still when it does not.',
        check: 'Watch whether the child says the pictures aloud before choosing. That is good: encourage it, and use the "Say the pictures" button.',
      },
      oral: 'say ten words; the child says the first sound of each. 8 of 10 is the goal from the curriculum map.',
      objects: 'real things and sorting the picture cards by sound',
      stretch: 'think of a new word for each sound, or say the last sound of a word (/t/ in cat).',
      home: 'At home: play "I spy" with first sounds at meals or on the jeepney.',
      integration: 'Music: songs that repeat a sound. Science: sorting things by a feature. Filipino: first sounds of Filipino words (mangga, saging).',
    })
    case 'pk2-rhyme': return plan(skill, {
      area: 'Language and early literacy (English)',
      competency: 'Hears and finds rhyming words in spoken English.',
      can: ['Say whether two spoken words rhyme.', 'Find the picture that rhymes with a word, out of three.', `Name rhyming pairs such as ${list(ws.slice(0, 4), 4).replace(/, /g, ' / ')}.`],
      warm: 'Say a few made-up rhyming lines with actions ("A cat in a hat sat on a mat").',
      hear: {
        i: 'say two words that rhyme, stretching the ending: "c-at, h-at… they sound the same at the end". Then two that do not: "cat, sun".',
        we: 'the grown-up says two words; the child gives a thumbs up if they rhyme, thumbs down if not.',
        you: 'the child says a silly made-up word that rhymes with "cat" (zat, lat). Made-up words count.',
        close: '"What rhymes with your name?" Make up a silly rhyme for each person.',
        resources: ['No materials needed: voices', `MangoMeow lesson "${skill.title}", the Warm-up`],
        check: 'Note whether the child listens to the ending or chooses words that start the same (cat, car). Starting the same is the most common mix-up.',
      },
      see: {
        i: 'in the app\'s Learn step, tap each pair of pictures and listen: "moon, spoon".',
        we: 'lay out picture cards; take turns finding the pair that rhymes.',
        you: 'the child matches all the pairs alone, saying both words.',
        close: 'The child picks a favourite pair and makes a short silly rhyme with it.',
        resources: [`MangoMeow lesson "${skill.title}": Learn step`, 'Picture cards in rhyming pairs', 'A string or a stick to "join" each pair'],
        check: 'Can the child say why two words rhyme ("they end the same")? Saying both words aloud is the key habit.',
      },
      play: {
        we: '"Rhyme or not?": the grown-up says pairs quickly; the child jumps for a rhyme and sits for not.',
        game: 'memory game with the pair cards face down: a match counts only if the child says both words.',
        check: 'A child who guesses fast can be asked to say each picture name first. The "Say the pictures" button in the app helps.',
      },
      oral: 'say five words from the list; the child says or finds a word that rhymes with each.',
      objects: 'saying pairs aloud and the rhyming picture cards',
      stretch: 'make a rhyming chain (cat, hat, mat, bat…) and say a two-line rhyme of their own.',
      home: 'At home: play "rhyme or not" while walking or at bedtime.',
      integration: 'Music: songs and chants with rhymes. Filipino: tugma in Filipino words (bata, mata).',
    })
    case 'pk2-letters': return plan(skill, {
      area: 'Language and early literacy (English)',
      competency: 'Recognizes and names 10 letters (a, b, c, d, i, m, n, p, s, t) in capital and small form.',
      can: ['Point to the letter a grown-up names, out of three.', 'Find both the capital and the small form of each letter.', 'Name 10 letters when shown them.'],
      warm: 'Look at the child\'s name written large. Which letters are in it?',
      hear: {
        i: 'show one letter card at a time, capital and small together (M m), say its name and a word: "M, mango".',
        we: 'trace the letter in the air, on the table, on the child\'s back while saying its name.',
        you: 'the child finds the letter on a food pack, a sign or a calendar.',
        close: 'Hold up three cards; the child names the one they like best.',
        resources: ['Letter cards for the 10 letters, capital and small (paper is enough)', `MangoMeow lesson "${skill.title}", the Warm-up`, 'Old food packs, calendars or newspapers'],
        check: 'Note which letters the child already knows. Letters from their own name often come first.',
      },
      see: {
        i: 'in the app\'s Learn step, tap each letter to hear its name and see a picture.',
        we: 'match capital cards to small cards (M with m).',
        you: 'the child makes the letter shape with sticks, string or playdough and names it.',
        close: 'Find two letters that look alike (b and d, n and m) and talk about how they differ.',
        resources: [`MangoMeow lesson "${skill.title}": Learn step`, 'Letter cards, capital and small', 'Sticks, string, or clay'],
        check: 'b and d, p and d, n and m are often mixed up at this age. That is normal; note them and play matching with just those.',
      },
      play: {
        we: '"Letter hop": spread cards on the floor; the grown-up names a letter and the child hops to it.',
        game: '"Mail": the child "posts" the letter the grown-up names into a box with a slot.',
        check: 'The app shows letters sometimes as capitals, sometimes small, sometimes both. Note which form is harder.',
      },
      oral: 'show the 10 letters one at a time in mixed order; the child names each. Naming 10 is the check from the curriculum map.',
      objects: 'the letter cards and making the shapes',
      stretch: 'find the letters in their own name and in family members\' names, and learn the sound each letter makes.',
      home: 'At home: find the week\'s letters on signs, packs and in a storybook.',
      integration: 'Arts: making letters with clay and sticks. Physical: tracing large letters in the air and in sand. Filipino: the same letters in Filipino words.',
    })
    case 'k-titik1': return plan(skill, {
      area: 'Literacy (Filipino)',
      competency: 'Naiuugnay ang tunog sa titik: m, s, a, i, o, e, u, b. (Matches the sound of each letter to the letter, in the Marungko order.)',
      can: ['Say the sound of each letter m, s, a, i, o, e, u, b.', 'Tap the letter for a sound the child hears.', 'Say which letter a Filipino word starts with (aso, bola, isda).'],
      warm: 'Awitin ang mga patinig: a, e, i, o, u, with a clap for each.',
      hear: {
        i: 'introduce one letter at a time in the order m, s, a, then i, o, e, u, b: show the letter, say its sound ("mmm"), and a word that starts with it ("mangga").',
        we: 'say the sound together while tracing the letter in the air. Then the grown-up says a word and the child says its first sound.',
        you: 'the child finds things at home or in class that start with the letter of the day.',
        close: 'Hold up a letter card; the child says the sound.',
        resources: ['Letter cards m s a i o e u b (paper is enough)', `MangoMeow lesson "${skill.title}", the Warm-up`, 'Real things: mangga, saging, bola, isda'],
        check: 'Note whether the child says the sound or the letter name. In this lesson we want the sound.',
      },
      see: {
        i: 'in the app\'s Learn step, tap each letter: hear its sound and see a picture word.',
        we: 'match each picture card to its first letter card.',
        you: 'the child traces each letter on paper or in sand while saying its sound.',
        close: 'Join m with a: "mmm-a… ma!" This leads to the next lesson, pantig.',
        resources: [`MangoMeow lesson "${skill.title}": Learn step`, 'Picture cards and letter cards', 'A tray of sand or rice for tracing'],
        check: 'Watch e and i, o and u: these vowel pairs are the ones most often mixed up.',
      },
      play: {
        we: '"Tunog ng titik": spread the letter cards; the grown-up says a sound and the child hops or points to its letter.',
        game: 'the grown-up names a picture ("bola") and the child picks the letter it starts with, as the app sometimes asks.',
        check: 'A child who knows the vowels but not b, or the reverse, needs more turns only with those.',
      },
      oral: 'show the 8 letters in mixed order; the child says the sound of each. Tick each one.',
      objects: 'the letter cards with their picture words',
      stretch: 'join each consonant with each vowel and read the syllables (ma, me, mi, mo, mu).',
      home: 'Sa bahay: hanapin ang mga titik m, s, a, i, o, e, u, b sa mga pakete, karatula at kalendaryo.',
      integration: 'Arts: tracing letters in sand. Music: the vowel song. English: the same letters, with different sounds for some vowels.',
    })
    case 'k-sounds1': return plan(skill, {
      area: 'Literacy (English)',
      competency: 'Gives the sound of the letters s, a, t, p, i, n, m, d, and matches each sound to its letter.',
      can: ['Say the sound of each letter s a t p i n m d (sounds, not names).', 'Tap the letter for a sound the child hears.', 'Say which letter a picture word starts with (sun, pig, dog).'],
      warm: 'Sing or chant the letter sounds the child knows: /s/ /a/ /t/…',
      hear: {
        i: 'introduce the letters in order, s a t p i n m d, two a day: show the letter, say its sound clearly ("sss", not "es") and a word ("sun").',
        we: 'say each sound together with an action (a snake for /s/, a tap for /t/).',
        you: 'the child says the sound when the grown-up shows a letter card.',
        close: 'The grown-up says a sound; the child points to the letter card.',
        resources: ['Letter cards s a t p i n m d', `MangoMeow lesson "${skill.title}", the Warm-up`, 'Pictures or things: sun, apple, tomato, pig, nose, mango, dog'],
        check: 'Watch for an "uh" added to sounds (/m/ said as "muh"). Keep sounds short and clean: mmm, sss, nnn.',
      },
      see: {
        i: 'in the app\'s Learn step, tap each letter in order and hear its sound with a picture word.',
        we: 'sort picture cards under their first letter.',
        you: 'the child writes or traces each letter while saying its sound.',
        close: 'Put s, a, t together and say each sound: "sss-a-t". This leads into blending next week.',
        resources: [`MangoMeow lesson "${skill.title}": Learn step`, 'Letter cards and picture cards', 'Paper and crayons, or a slate'],
        check: 'Short a (/a/ in apple) and short i (/i/ in insect) are the hardest to tell apart. Note who mixes them.',
      },
      play: {
        we: '"Sound hop": cards on the floor, the grown-up says a sound, the child hops to the letter.',
        game: 'the grown-up names a picture ("pig") and the child picks its first letter, as the app sometimes asks.',
        check: 'A child who knows the letter names but not the sounds needs more of the action game.',
      },
      oral: 'show the 8 letters in mixed order; the child says the sound of each. Tick each one.',
      objects: 'the letter cards with their actions and picture words',
      stretch: 'blend two or three sounds into a word: s-a-t, p-i-n, m-a-p.',
      home: 'At home: find things that start with each sound, and say the sound of the letters on food packs.',
      integration: 'Physical: actions for each sound. Arts: letter shapes. Filipino: m, s, a also start the Filipino reading ladder.',
    })
    case 'k-cvc1': return plan(skill, {
      area: 'Literacy (English)',
      competency: 'Blends three letter sounds to read CVC words made from s, a, t, p, i, n, m, d, and spells them from their sounds.',
      can: ['Blend three spoken sounds into a word.', `Read CVC words such as ${list(ws)}.`, `Read 20 CVC words with 90% accuracy (the Kindergarten check).`],
      warm: 'Say the sounds of s a t p i n m d with their actions.',
      hear: {
        i: `say a word one sound at a time with a tap for each: /s/ /a/ /t/. Then fast: "sat". No print yet, ears only.`,
        we: `the group blends ${list(ws.slice(1), 5)} by ear. Then the other way: the grown-up says the word, the child says the sounds.`,
        you: 'partner game: one says three sounds, the other says the word.',
        close: '"What do we do with a word we do not know?" Say each sound, then blend.',
        resources: ['No materials needed for the oral part', `MangoMeow lesson "${skill.title}"`, 'Real things or pictures: a map, a pan, a pin'],
        check: 'Note who can blend three spoken sounds and who only repeats them. Blending by ear comes before reading.',
      },
      see: {
        i: 'draw three boxes; put one letter in each for "sat". Touch each box and say its sound, then sweep a finger under and read.',
        we: 'change one letter at a time and read the new word together: sat, sit, sip, tip, tap.',
        you: 'the child builds words with letter cards from sounds the grown-up says, then reads them back.',
        close: '"Which sound changed?"',
        resources: ['Letter cards s a t p i n m d', 'Three sound boxes drawn on paper or the board', `MangoMeow lesson "${skill.title}": Learn step`],
        check: 'The middle vowel (sat or sit) is the most common slip. Note who mixes a and i.',
      },
      play: {
        we: 'read the word list together, then row by row.',
        game: 'read-aloud practice in the app: the child reads a word and the phone listens (practice only, never scored).',
        check: 'Sounding out slowly is fine. Guessing from the first letter is the habit to catch and gently correct.',
      },
      oral: `the child reads the unit words aloud from a list the grown-up writes: ${ws.join(', ')}. 90% right (18 of 20) is the Kindergarten check.`,
      objects: 'spoken sounds, the sound boxes and letter cards',
      stretch: 'read short phrases made only of these letters ("a tin pan", "sad Dad", "Pam sat") and draw them.',
      home: 'At home: read the word list to a grown-up, and play "say the sounds" with words at meals.',
      integration: 'Mathematics: count the sounds in each word. Arts: draw the words read. Filipino: Filipino words are read by blending syllables.',
    })
    case 'k-pantig1': return plan(skill, {
      area: 'Literacy (Filipino)',
      competency: 'Nababasa ang mga patinig at ang mga pantig na may m, s at b: ma me mi mo mu, sa se si so su, ba be bi bo bu.',
      can: ['Join a consonant and a vowel into a syllable (m + a = ma).', 'Read the 15 syllables with m, s and b, and the five vowels.', 'Find the syllable a grown-up says, out of three.'],
      warm: 'Awitin ang mga patinig: a, e, i, o, u.',
      hear: {
        i: 'say a consonant sound, then a vowel, then join them: "mmm… a… ma". Do it with each vowel.',
        we: 'chant the rows together: ma me mi mo mu, then sa…, then ba….',
        you: 'the grown-up says a syllable; the child says which vowel they hear at the end.',
        close: 'Find the syllables in names and words the child knows: "ma" in mama, "ba" in bola.',
        resources: ['No materials needed for the chant', `MangoMeow lesson "${skill.title}", the Warm-up`],
        check: 'Note who hears the vowel change (ma, mi) and who hears only the first sound.',
      },
      see: {
        i: 'write the three rows on the board or paper and read across, pointing under each syllable.',
        we: 'read the rows down (ma, sa, ba) and across. Then point at random.',
        you: 'the child slides a vowel card next to m, s and b and reads each new syllable.',
        close: 'Join two syllable cards: ma + sa = masa. This leads to the next lesson.',
        resources: ['Syllable chart (on the board or paper)', 'Consonant cards m s b and vowel cards a e i o u', `MangoMeow lesson "${skill.title}": Learn step`],
        check: 'e and i, o and u are the vowels most often mixed up. Point to them more.',
      },
      play: {
        we: '"Pantig hop": syllable cards on the floor; the grown-up says one and the child hops to it.',
        game: 'read-aloud practice in the app: the child reads a syllable and the phone listens (practice only, never scored).',
        check: 'Watch for reading letter by letter ("m… a") without joining. Model the smooth "ma" again.',
      },
      oral: 'point to 10 syllables on the chart in mixed order; the child reads each.',
      objects: 'the syllable chart and the consonant and vowel cards',
      stretch: 'join two syllables into a word (masa, basa, mesa) and read it.',
      home: 'Sa bahay: basahin ang tsart ng pantig sa isang nakatatanda araw-araw.',
      integration: 'Music: chanting the syllable rows. Mathematics: counting syllables. English: compare with English letter sounds.',
    })
    case 'k-salita1': return plan(skill, {
      area: 'Literacy (Filipino)',
      competency: 'Nababasa ang mga salitang may dalawang pantig mula sa m, s, b at mga patinig. (Reads two-syllable words built from m, s, b and the vowels.)',
      can: ['Join two syllables into a word and read it.', `Read words such as ${list(ws)} and say what they mean.`, 'Read 20 two-syllable words with 90% accuracy (the Kindergarten check).'],
      warm: 'Chant the syllable rows ma me mi mo mu, sa…, ba….',
      hear: {
        i: 'say a word in two parts and join them: "me… sa… mesa". Show the real thing if there is one.',
        we: `clap and say ${list(ws.slice(0, 6), 6)}, then say what each word means.`,
        you: 'the grown-up says two syllables; the child joins them into the word.',
        close: '"Saan natin makikita ang mesa? ang baso?" Talk about the words.',
        resources: ['Real things: a mesa, a baso, ubas, a picture of an aso', `MangoMeow lesson "${skill.title}", the Warm-up`],
        check: 'Check that the child knows what each word means. Reading a word without its meaning is only half the job.',
      },
      see: {
        i: 'write a word in two syllable cards; read each card, then the whole word, sweeping a finger under it.',
        we: 'swap one syllable to make a new word (masa, mesa, misa) and read together.',
        you: 'the child builds words from syllable cards and reads them back.',
        close: 'Which word changed only one letter?',
        resources: ['Syllable cards', 'Board or paper', `MangoMeow lesson "${skill.title}": Learn step`],
        check: 'Note who reads syllable by syllable and who can read the whole word smoothly. Both are fine this week.',
      },
      play: {
        we: 'read the word list together, then each child reads a row.',
        game: 'read-aloud practice in the app: the child reads a word and the phone listens (practice only, never scored).',
        check: 'Guessing from the first syllable (masa for maso) is the habit to catch: point to the second syllable.',
      },
      oral: `the child reads the unit words aloud from a list the grown-up writes: ${ws.join(', ')}. 90% right (18 of 20) is the Kindergarten check.`,
      objects: 'the syllable cards and real things for the words',
      stretch: 'read short phrases with the words (ang aso, isa ang mesa) and draw them.',
      home: 'Sa bahay: basahin ang listahan ng salita sa isang nakatatanda, at ituro ang mga bagay na nasa listahan.',
      integration: 'Makabansa: words for things at home. Mathematics: count the pantig. English: compare with the English CVC words.',
    })
  }
  return null
}
