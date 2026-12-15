// Weekly lesson plans for the early math units (Pre-K1, Pre-K2, Kindergarten), in the same ILAW layout as plans.ts.
// Written for a parent, a Child Development Center worker or a Kinder teacher. The five days follow the unit loop:
// real things, pictures, play and practice (numerals where they apply), "show me", then reteach and stretch.
// Sessions are short (10 to 15 minutes for Pre-K, 20 to 30 for Kinder) and always with a grown-up beside the child.
import { PRACTICE_ITEMS, QUICK_CHECK, TEST_ITEMS } from './mastery'
import { masterMark, passMark, type Plan, type PlanDay } from './plans'
import { SKILLS, type Skill } from './skills'

interface Parts {
  competency: string
  can: [string, string, string]
  /** Day 1: songs or games to warm up. */
  warm: string
  /** Day 1 flow with real things. */
  real: [string, string, string]
  realCheck: string
  /** Day 2: what the pictures show, and how to use them. */
  pictures: [string, string, string]
  pictureCheck: string
  /** Day 3: symbols (numerals, the words for shapes and colors) and practice. */
  practice: string
  practiceCheck: string
  /** Real things to go back to on Day 5. */
  objects: string
  stretch: string
  home: string
  integration: string
  /** Kindergarten checks that need more than the usual pass mark. */
  goal?: string
}

const young = (s: Skill) => s.stage !== 'k'
const minutes = (s: Skill) => (young(s) ? '10 to 15 minutes' : '20 to 30 minutes')
const nextInLevel = (s: Skill) => {
  const same = SKILLS.filter(x => x.subject === s.subject && x.stage === s.stage)
  return same[same.indexOf(s) + 1]?.title
}

function plan(skill: Skill, p: Parts): Plan {
  const who = young(skill) ? 'child' : 'learner'
  const next = nextInLevel(skill)
  const days: PlanDay[] = [
    {
      title: 'Real things',
      pre: `${p.warm} Then the warm-up game in the app: ${QUICK_CHECK} questions the ${who} answers while you watch. It is not a test. All ${QUICK_CHECK} right means the ${who} already knows this and can go to the stretch play.`,
      flow: [`I do: ${p.real[0]}`, `We do: ${p.real[1]}`, `You do: ${p.real[2]}`, 'Close: praise one exact thing the child did ("You touched each one only once!").'],
      resources: [p.objects.charAt(0).toUpperCase() + p.objects.slice(1), 'No phone needed today: real things are best', `Session length: ${minutes(skill)}`],
      check: p.realCheck,
    },
    {
      title: 'Pictures',
      pre: 'Do yesterday\'s game once more with real things, then say: "Today the same things are in pictures."',
      flow: [
        `I do: open the MangoMeow lesson "${skill.title}". Every instruction is spoken; press "Hear it again" as often as needed. ${p.pictures[0]}`,
        `We do: ${p.pictures[1]}`,
        `You do: ${p.pictures[2]}`,
        'Close: put the phone away and do one more round with real things.',
      ],
      resources: [`MangoMeow lesson "${skill.title}", Learn step (works with no signal once the weekly pack is saved)`, p.objects.charAt(0).toUpperCase() + p.objects.slice(1), 'Paper and crayons'],
      check: p.pictureCheck,
    },
    {
      title: young(skill) ? 'Play and practice' : 'Numbers and practice',
      pre: 'One quick round with real things to start.',
      flow: [
        `I do: ${p.practice}`,
        `We do: the Play round in the app, ${PRACTICE_ITEMS} questions. A wrong touch gets a "Subukan ulit" and a hint for the grown-up to read out. Sit beside the ${who}; let them touch the answer themselves.`,
        `You do: the printed worksheet, with the grown-up reading each question aloud.${young(skill) ? ' Circling is enough; no writing needed.' : ''}`,
        'Close: the child shows a family member one thing they learned.',
      ],
      resources: [`MangoMeow Play round for "${skill.title}"`, 'Printed worksheet (new questions every time it is opened)', 'The real things, kept nearby'],
      check: p.practiceCheck,
    },
    {
      title: 'Show me',
      pre: `Keep it light: "Show me what you know!" Only start if the ${who} is rested and happy. Stop and try another day if not.`,
      flow: [
        `You do: the "Show me" round, ${TEST_ITEMS} new questions with no hints. The grown-up sits beside but does not point or help; the app reads every question aloud.`,
        'No device: ask the worksheet questions aloud with real things or the printed pictures and tick each one.',
        'Close: celebrate the effort, whatever the score.',
      ],
      resources: ['MangoMeow "Show me" round', 'Or the printed worksheet and answer key', 'A sticker or a clap for finishing'],
      check: `${passMark} of ${TEST_ITEMS} right opens the next unit; ${masterMark} of ${TEST_ITEMS} is mastered.${p.goal ? ` ${p.goal}` : ''} Note which questions were missed: they come back in Learn tomorrow.`,
    },
    {
      title: 'Reteach and stretch',
      pre: 'Start with something the child got right yesterday, so they begin with a win.',
      flow: [
        `I do, if below ${passMark}: go back to ${p.objects}. Use the very questions that were missed (the app's "Learn it again" starts with one of them).`,
        `We do: play the missed kind of question together with real things, then try the "Show me" round again another day. A ${who} still below ${passMark} stays on this unit next week: there is no rush.`,
        `You do, if passed: ${p.stretch}${next ? ` At ${masterMark} or more, start "${next}".` : ''}`,
        'Close: "What can you do now that you could not do on Monday?"',
      ],
      resources: ['The missed questions from Day 4', p.objects.charAt(0).toUpperCase() + p.objects.slice(1), 'A fresh worksheet'],
      check: `Record who has now passed. The app brings this unit back for a short review in a few days, so it sticks.`,
    },
  ]
  return {
    area: young(skill) ? 'Early Math (Mathematics domain, early childhood)' : 'Mathematics (Kindergarten numeracy)',
    competency: p.competency,
    objectives: [...p.can, `Get ${passMark} of ${TEST_ITEMS} or more right in the "Show me" round.${p.goal ? ` ${p.goal}` : ''}`],
    days,
    integration: p.integration,
    extended: [p.home, 'With a phone at home: the lesson, Play and review rounds work with no mobile data once the weekly pack is saved.', 'Keep sessions short and stop while the child is still enjoying it.'],
  }
}

const counting = (skill: Skill, c: any): Parts => {
  const max: number = c?.max ?? 10
  const [a, b]: [number, number] = c?.learn?.counts ?? [3, 5]
  const to20 = max > 10
  return {
    competency: to20
      ? 'Counts objects up to 20 one by one, touching each object once, and tells how many there are.'
      : `Counts objects up to ${max}, saying one number for each object, and tells how many there are (the last number said).`,
    can: [
      `Say the numbers from 1 to ${max} in order.`,
      'Touch or move each object once while counting, without skipping or counting twice.',
      'Answer "How many?" with the last number said.',
    ],
    warm: `Sing a counting song or count claps and jumps together up to ${max}.`,
    real: [
      `line up ${a} real things (mangoes, bottle caps, slippers). Touch each one and say its number slowly. Stop on the last one: "${a}! There are ${a}."`,
      `count together with ${b} things. Push each one to the side as it is counted, so nothing is counted twice.`,
      `ask the child to count out a small pile for you ("Give me ${Math.min(a + 1, max)} stones"). Watch the touching, not just the answer.`,
    ],
    realCheck: 'Watch for skipping, counting one thing twice, or saying numbers faster than touching. Note who can answer "How many?" without counting again.',
    pictures: [
      'Touch each picture once; the phone says its number and marks it.',
      'count two sets of pictures together. After the last one, ask "So how many?" and wait for the child to say the last number.',
      'the child counts a set of pictures alone. Then draw that many circles on paper together.',
    ],
    pictureCheck: 'Can the child count pictures that stay still (no moving them aside)? Marking each one with a finger tap is the key habit.',
    practice: `show a numeral card for one of the numbers with dots under it, like the app's answer buttons. Count the dots together and say the number.${to20 ? ' For 11 to 20, show that one full ten frame is 10 and count on from there.' : ''}`,
    practiceCheck: 'Note which numbers are mixed up. Counting past 10 (eleven, twelve…) is often where children slip; practice those aloud in daily routines.',
    objects: 'real things to count and push aside (stones, bottle caps, kalamansi)',
    stretch: to20 ? 'count larger piles by making groups of 10 first, then counting the rest.' : `count things that cannot be touched: steps on the stairs, birds on a wire, jeepneys passing.`,
    home: `At home: count plates at mealtime, slippers at the door, or mangoes in the bag. Ask "How many?" after each count.`,
    integration: 'Language: count in English and in Filipino (isa, dalawa, tatlo…). Music and movement: counting songs and clapping games. World around me: count things in the market, the yard and the sari-sari store.',
  }
}

const shapes = (skill: Skill, c: any): Parts => {
  const list: { id: string; name: { fil: string } }[] = c?.shapes ?? []
  const names = list.map(s => `${s.id} (${s.name.fil})`).join(', ')
  return {
    competency: `Recognizes and names the basic shapes ${names}, and matches real objects to their shape.`,
    can: [`Point to a ${list[0]?.id ?? 'circle'} and the other shapes when named.`, 'Find the same shape in different colors and sizes.', 'Match real things (a clock, a window, a door) to their shape.'],
    warm: 'Draw the shapes in the air with a finger while saying their names in Filipino and English.',
    real: [
      'show real things one at a time: a plate or bibingka (bilog), a window or a biscuit (parisukat), a sandwich cut in half (tatsulok)' + (list.length > 3 ? ', a door or a book (parihaba)' : '') + '. Run a finger around the edge and say the shape.',
      'go on a shape hunt around the house or classroom. Each find is held up and named together.',
      'sort a pile of cut-out paper shapes in different colors into groups by shape.',
    ],
    realCheck: 'Watch who sorts by color instead of shape. Mix colors on purpose so only the shape is the same.',
    pictures: ['Touch each shape to hear its name and see a real thing with that shape.', 'the "find all" game: touch every circle (or square) among mixed shapes.', 'draw one shape on paper and let the child color it in, saying its name.'],
    pictureCheck: 'Can the child find a shape when it is a different color or size from the one in the lesson?',
    practice: 'count the sides and corners of each shape together (a circle has none, a triangle has three). Show how a rectangle is a long box and a square has all sides the same.',
    practiceCheck: list.length > 3 ? 'Square and rectangle are the most often mixed up. Compare a door and a window side by side.' : 'Note any shape the child guesses at. Give more turns tracing that shape with a finger.',
    objects: 'paper cut-out shapes and real things with clear shapes',
    stretch: 'make a picture from paper shapes (a bahay kubo from a square and a triangle) and name each piece.',
    home: 'At home: find three things of each shape in the house or on the way to the market.',
    integration: 'Arts: shape pictures and collages. Language: shape names in Filipino and English. World around me: shapes in houses, jeepneys and road signs.',
  }
}

/** Writing numerals by tracing: big movements first, then a finger on pictures, then a pencil on lines. */
const writingNumerals = (_skill: Skill, c: any): Parts => {
  const g: string[] = Array.isArray(c?.glyphs) ? c.glyphs : ['1', '2', '3', '4', '5']
  const span = `${g[0]} to ${g[g.length - 1]}`
  return {
    competency: `Writes the numerals ${span}, starting each stroke in the right place and moving the right way, and matches each numeral to its amount.`,
    can: [`Trace the numerals ${span} with a finger, from the start dot, following the arrows.`, 'Hold a pencil or crayon with a relaxed grip and stay on the dotted lines.', `Write the numerals ${span} alone on writing lines, sitting on the base line.`],
    warm: 'Draw numbers in the air with a big arm, saying each stroke: "Down! … Around!" Then count that many claps.',
    real: [
      `write a numeral large in a tray of sand, rice or flour with one finger. Say the strokes aloud: "Start at the top, go down." Put that many bottle caps beside it.`,
      'the child traces your numeral in the tray with a finger, then shakes the tray to erase it. Do each numeral twice.',
      'the child makes the numeral with play dough snakes or sticks, then counts out that many things to go with it.',
    ],
    realCheck: 'Watch where each numeral starts. Starting at the bottom, or going round the wrong way, is the habit to catch now, before it sets.',
    pictures: [
      'Tap a number in Learn to watch it written stroke by stroke, with numbers on the strokes and small arrows. Then trace it on the screen with a finger.',
      'trace the numeral together: the grown-up\'s finger first, then the child\'s on top. Say the strokes aloud.',
      'the child traces each numeral in the app. Praise a good start at the green dot more than neatness.',
    ],
    pictureCheck: 'Can the child start at the green dot without being shown? The app checks the order and direction gently and shows the strokes again after a wrong start.',
    practice: 'print the tracing page (Worksheets, "Practice sheet"): the first numeral in each row has stroke numbers and arrows, then dotted copies to trace, then two empty boxes. Use a thick pencil or crayon.',
    practiceCheck: 'A wobbly line is fine at this age. Look for: starts at the dot, goes the way of the arrow, sits on the base line. Reversed numerals (a backwards 2 or 3) are normal; trace the right one together.',
    objects: 'the sand or rice tray, play dough, and real things to count',
    stretch: 'write the numeral for a small group of real things, without dots to trace.',
    home: 'At home: write numbers with a finger on a grown-up\'s back, in the sand, or on a fogged window, and guess which number it is.',
    integration: 'Physical: big arm movements and finger strength (play dough, picking up seeds). Arts: crayons and drawing. Language: saying the strokes aloud.',
  }
}

const PARTS: Record<string, (s: Skill, c: any) => Parts> = {
  'pk1-write15': writingNumerals,
  'pk2-write09': writingNumerals,
  'pk1-count5': counting,
  'pk1-count10': counting,
  'pk2-count20': counting,
  'pk1-shape': shapes,
  'pk2-shape': shapes,
  'pk1-color': (_s, c) => {
    const names = ((c?.colors ?? []) as { id: string; name: { fil: string } }[]).map(x => `${x.id} (${x.name.fil})`).join(', ')
    return {
      competency: `Recognizes and names the colors ${names}, and matches and sorts things by color.`,
      can: ['Find a color when it is named.', 'Match a thing to another of the same color.', 'Sort a mixed pile of things into groups by color.'],
      warm: 'Sing a color song, or play "Touch something pula!" around the room.',
      real: [
        'hold up real things one at a time: a tomato (pula), a banana (dilaw), a leaf (berde), a carrot (kahel), something blue (asul). Say each color in Filipino and English.',
        'put out bottle caps or crayons of mixed colors. Together, make a pile for each color.',
        'the child brings you "something dilaw" (yellow) from the room, then something of another color.',
      ],
      realCheck: 'Note which colors are known by name and which only by matching. Matching usually comes first; naming comes later.',
      pictures: ['Touch each color to hear its name and see a thing of that color.', 'the "find all" game: touch every red thing among mixed colors.', 'color a drawing with the color the child names.'],
      pictureCheck: 'Can the child find the color when the object changes (a red ball, a red flower, a red square)?',
      practice: 'play "I spy" with colors: "Nakikita ko ang isang bagay na kulay berde." The child points to it.',
      practiceCheck: 'Orange and yellow, and blue and green, are often mixed up at this age. Give more turns with those pairs.',
      objects: 'bottle caps, crayons or fruit in clear colors',
      stretch: 'sort things by color and then by size, or name the colors of things on the way to the market.',
      home: 'At home: sort laundry or fruit by color, saying each color name.',
      integration: 'Arts: painting and coloring. Language: color names in Filipino and English. World around me: colors of fruits, flowers and jeepneys.',
    }
  },
  'pk1-size': () => ({
    competency: 'Compares two objects by size and uses the words big (malaki) and small (maliit); sorts things by size.',
    can: ['Point to the big one and the small one of two things.', 'Use the words malaki and maliit (big and small).', 'Sort a mixed group of things into big and small.'],
    warm: 'Play "Make yourself big! Make yourself small!" with arms and body.',
    real: [
      'show two of the same thing in different sizes: a big and a small mango, a big and a small spoon. Say "malaki, big" and "maliit, small".',
      'sort a basket of things into a big pile and a small pile together.',
      'ask the child to bring you "something big" and "something small" from the room.',
    ],
    realCheck: 'Note whether the child can choose correctly when the two things are a different kind (a big ball and a small book).',
    pictures: ['Touch the big one and the small one to hear each word.', 'the "find all the big ones" game among mixed sizes.', 'draw a big circle and a small circle together.'],
    pictureCheck: 'Can the child pick the big or small one when the pictures change?',
    practice: 'line up three things from small to big and talk about them: "maliit, mas malaki, pinakamalaki".',
    practiceCheck: 'Watch for guessing. If unsure, go back to holding real things side by side.',
    objects: 'pairs of the same thing in two sizes (mangoes, cups, spoons, slippers)',
    stretch: 'put three or four things in order from smallest to biggest.',
    home: 'At home: compare slippers of family members, or big and small plates when setting the table.',
    integration: 'Language: malaki and maliit, big and small, in stories. World around me: big and small animals (kalabaw and sisiw).',
  }),
  'pk2-more': () => ({
    competency: 'Compares two groups of up to 10 objects by matching one to one, and says which has more and which has fewer.',
    can: ['Match the objects of two groups one to one.', 'Say which group has more (mas marami).', 'Say which group has fewer (mas kaunti).'],
    warm: 'Count to 10 together with claps.',
    real: [
      'put out 5 plates and 3 mangoes. Put one mango on each plate. "Some plates have no mango. There are more plates. There are fewer mangoes."',
      'repeat with cups and spoons, chairs and children. Each time, match one to one and say which has more.',
      'the child makes two groups of bottle caps and tells you which has more, matching them up to check.',
    ],
    realCheck: 'Watch for children who say the longer line has more even when it has fewer things spread out. Matching one to one fixes this.',
    pictures: ['Touch each thing on top to pair it with one below. The one left over shows which group has more.', 'ask "Which has fewer?" as well as "Which has more?"', 'draw two groups of dots and connect them with lines.'],
    pictureCheck: 'Can the child tell more and fewer when the groups differ by only one?',
    practice: 'count each group and compare the numbers: "5 is more than 3."',
    practiceCheck: '"Fewer" is harder than "more". Give extra turns with "Which has fewer?"',
    objects: 'plates and fruit, cups and spoons, bottle caps',
    stretch: 'make two groups the same by adding or taking away.',
    home: 'At home: "Are there enough spoons for everyone?" Match spoons to people at mealtime.',
    integration: 'Language: mas marami and mas kaunti, more and fewer. Values: sharing fairly so everyone has the same.',
  }),
  'pk2-pattern': () => ({
    competency: 'Recognizes, copies and continues simple AB patterns with objects, colors, shapes, sounds and movements.',
    can: ['Say an AB pattern aloud (mangga, saging, mangga, saging).', 'Copy an AB pattern with real things.', 'Tell what comes next in an AB pattern.'],
    warm: 'Clap and tap knees in an AB pattern: clap, tap, clap, tap. The child joins in.',
    real: [
      'lay out real things in an AB pattern: spoon, fork, spoon, fork. Say it aloud like a chant.',
      'build a pattern together with bottle caps of two colors, saying the colors as you go.',
      'the child copies your pattern, then continues it by three more.',
    ],
    realCheck: 'Can the child say the pattern aloud? Children who can chant it usually find the next one.',
    pictures: ['Touch each picture to hear the pattern said aloud, then touch the "?" to see what comes next.', 'chant patterns of fruits, colors and shapes together.', 'draw an AB pattern of circles and squares and color it.'],
    pictureCheck: 'Can the child continue a pattern with pictures they have not seen before?',
    practice: 'show the pattern in pairs ("mangga-saging, mangga-saging") so the repeating part is easy to see.',
    practiceCheck: 'Watch for children who copy the last picture instead of continuing the pattern. Chanting it aloud helps.',
    objects: 'two kinds of real things (spoons and forks, two colors of bottle caps)',
    stretch: 'make ABB or ABC patterns, or a pattern with sounds and movements.',
    home: 'At home: find patterns on clothes, mats (banig) and tiles. Make a pattern with spoons and forks.',
    integration: 'Arts: patterns on banig weaving and borders. Music: clapping patterns. Language: chanting.',
  }),
  'k-num100': () => ({
    competency: 'Reads numbers from 1 to 100, and tells the number just before and just after a given number.',
    can: ['Read numerals up to 100.', 'Tell the number just after a number (one more).', 'Tell the number just before a number (one less).'],
    warm: 'Count by tens to 100 with a clap on each ten.',
    real: [
      'bundle popsicle sticks or straws in tens with rubber bands. Show 23 as 2 bundles and 3 single sticks, and read it.',
      'make numbers together with bundles and singles. Add one stick: "What number now?" Take one away: "What number now?"',
      'pairs show a number with sticks and read it to each other.',
    ],
    realCheck: 'Watch for numbers read backwards (31 for 13) and for numbers in the teens. Bundles make the tens visible.',
    pictures: ['Touch numbers on the hundred chart to hear them.', 'find a number on the chart, then the number just before and after it.', 'fill in missing numbers on a strip of the chart.'],
    pictureCheck: 'Can the learner find a number on the chart when they hear it?',
    practice: 'write a number on the board and ask for the number before and after. Count on and count back aloud.',
    practiceCheck: 'Numbers crossing a ten (29, 30, 31) are the usual slips. Practice those with bundles.',
    objects: 'popsicle sticks or straws bundled in tens, and a hundred chart',
    stretch: 'count on and back by tens from any number (23, 33, 43…).',
    home: 'At home: read numbers on houses, jeepney signs and prices. Ask "What comes after?"',
    integration: 'Language: number words in English and Filipino. World around me: numbers on calendars, houses and the market.',
  }),
  'k-bond10': () => ({
    competency: 'Splits numbers up to 10 into two parts in different ways with objects, shows them as number bonds, and finds a missing part.',
    can: ['Split a group of up to 10 objects into two parts in more than one way.', 'Show a split as a number bond (whole and two parts).', 'Find how many are hidden when the whole and one part are known.'],
    warm: 'Show fingers: "Show me 7 with two hands." Find different ways.',
    real: [
      'put 7 mangoes on the table and a basket beside them. Put some in the basket: "4 outside and 3 inside make 7."',
      'move one at a time between table and basket, saying each split together.',
      'hide some of 10 bottle caps under a cup. The partner tells how many are hidden.',
    ],
    realCheck: 'Watch who counts the hidden ones by counting on from the visible part, and who starts again from 1.',
    pictures: ['Move pictures in and out of the basket and hear each split.', 'draw the number bond (whole on top, two parts below) for each split.', 'find the missing part of a bond drawn on paper.'],
    pictureCheck: 'Can the learner find the missing part without counting from 1?',
    practice: 'write bonds as number sentences: 7 = 4 + 3. Say them both ways.',
    practiceCheck: 'Note who knows the pairs that make 10. These are needed for Grade 1.',
    objects: 'a basket or cup and up to 10 small things',
    stretch: 'find every way to split 10 and say the pairs quickly with a partner ("I say 6, you say 4").',
    home: 'At home: hide some of 10 small things in one hand and let a family member guess how many are hidden. Take turns.',
    integration: 'Language: "and", "make", "in all". World around me: sharing things into two groups at home.',
    goal: 'For the Kindergarten check, aim for 9 of 10 (90%).',
  }),
  'k-addsub10': () => ({
    competency: 'Adds and subtracts within 10 using objects and pictures of objects, and reads the number sentence.',
    can: ['Join two groups and say how many in all.', 'Take some away from a group and say how many are left.', 'Read and answer number sentences like 3 + 2 = ? and 5 − 2 = ? with pictures.'],
    warm: 'Act out stories with children: "3 children are sitting. 2 more come. How many now?"',
    real: [
      'tell a story with real things: "3 mangoes are in the bowl. Nanay adds 2 more." Put them together and count all.',
      'tell a take-away story: "5 sisiw are eating. 2 run away." Move 2 aside and count what is left.',
      'pairs tell their own story with bottle caps and act it out.',
    ],
    realCheck: 'Watch who counts all from 1 and who counts on from the first group. Both are fine at this age.',
    pictures: ['Touch each picture to count them all, or touch some to take them away.', 'say the number sentence for each picture: "3 and 2 make 5", "5 take away 2 is 3".', 'draw a picture for a story and cross out the ones taken away.'],
    pictureCheck: 'Can the learner tell from a picture whether to join or take away?',
    practice: 'write the number sentence under each picture. Name the signs: + means join, − means take away, = means is the same as.',
    practiceCheck: 'Watch for learners who add when they should take away. Ask them to tell the story of the picture first.',
    objects: 'bottle caps, small fruit or stones, up to 10 each',
    stretch: 'make up a story for a number sentence the grown-up writes.',
    home: 'At home: at mealtime, count pieces on a plate, eat some, and say how many are left.',
    integration: 'Language: telling number stories in full sentences, in Filipino and English. World around me: the market and the sari-sari store.',
  }),
  'k-coins': () => ({
    competency: 'Recognizes the 1, 5, 10 and 20 piso coins, counts small amounts of money up to 20 piso, and compares amounts.',
    can: ['Name the 1, 5, 10 and 20 piso coins.', 'Count coins up to 20 piso, starting with the biggest coin and counting on.', 'Tell which of two piles of coins is more money.'],
    warm: 'Play "tindahan" (store) with toy items and prices of 1 to 10 piso.',
    real: [
      'show real coins one at a time. Point to the number on each and say its name: "limang piso, five pesos".',
      'sort a pile of real or paper coins into groups by value.',
      'the child pays for a toy item with coins while you count on together: "10, 15, 16".',
    ],
    realCheck: 'Note who counts each coin as one instead of by its value. Pointing to the number on each coin helps.',
    pictures: ['Touch each coin to hear its name.', 'count on from the biggest coin with the pictures.', 'draw coins with their values on paper and add them up.'],
    pictureCheck: 'Can the learner find a coin by its value when it is said aloud?',
    practice: 'write the total under each pile of coins. Compare two piles: which is more money?',
    practiceCheck: 'Counting on from 5 or 10 is the hard step. Practice "10, 11, 12" with a 10 piso coin and 1 piso coins.',
    objects: 'real coins or paper coins with the values written on them',
    stretch: 'find two different ways to make the same amount (10 piso: one 10, or two 5s).',
    home: 'At home: let the child help count coins for a small purchase at the sari-sari store, with a grown-up.',
    integration: 'World around me: the sari-sari store and the market. Values: saving coins in an alkansya.',
  }),
}

export function earlyMathPlan(skill: Skill, content: any): Plan | null {
  const make = PARTS[skill.id]
  return make ? plan(skill, make(skill, content)) : null
}
