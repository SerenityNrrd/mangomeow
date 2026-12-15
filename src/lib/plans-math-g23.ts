// Weekly teacher lesson plans for the Grade 2 and 3 math units, in the same ILAW layout as plans.ts.
// The five days follow the unit loop: real things, a drawing, the numbers (with practice), the unit test, then
// reteach and stretch. Competencies are in plain words; the teacher writes the official code beside them.
import { passOf, QUICK_CHECK, sizesFor } from './mastery'
import { lastDays, type Plan } from './plans'
import type { Skill } from './skills'

interface Parts {
  competency: string
  can: [string, string, string]
  /** The drawing this unit uses: bar model, base-ten blocks, array. */
  picture: string
  /** Real things for Day 1 and the Day 5 reteach. */
  objects: string
  warm: string
  /** Day 1: I do, we do, you do with real things. */
  real: [string, string, string]
  realCheck: string
  /** Day 2: how to draw it, then what the class draws together. */
  draw: [string, string]
  drawCheck: string
  /** Day 3: the written form. */
  write: [string, string]
  writeCheck: string
  home: string
  stretch: string
  integration: string
  /** Extra Day 4 step, such as an oral facts check. */
  oral?: string
}

function plan(skill: Skill, p: Parts): Plan {
  return {
    area: 'Mathematics',
    competency: p.competency,
    objectives: [...p.can, `Score ${passOf(sizesFor(skill.stage).test)} of ${sizesFor(skill.stage).test} or better on the unit test.`],
    days: [
      {
        title: 'Real things',
        pre: `${p.warm} Then the quick check: ${QUICK_CHECK} questions, on phones or asked aloud. A learner with all ${QUICK_CHECK} right already knows this unit and can go to the stretch work.`,
        flow: [`I do: ${p.real[0]}`, `We do: ${p.real[1]}`, `You do: ${p.real[2]}`, 'Close: "Where do we see this at home, at the palengke or at the sari-sari store?" Take two or three answers.'],
        resources: [p.objects.charAt(0).toUpperCase() + p.objects.slice(1), `MangoMeow lesson "${skill.title}", first Learn step`, 'No devices: the real things alone are enough today'],
        check: p.realCheck,
      },
      {
        title: 'Draw it',
        pre: 'Do one of yesterday\'s examples again with real things. Ask: "How could we show this on paper, without the things?"',
        flow: [
          `I do: draw the ${p.picture} on the board. ${p.draw[0]}`,
          `We do: ${p.draw[1]}`,
          `You do: partners make up an example for each other and draw the ${p.picture} for it.`,
          'Close: point to one part of a drawing and ask, "What does this part show?"',
        ],
        resources: ['Board and chalk', 'Paper or slates, crayons', `MangoMeow lesson "${skill.title}": the Learn steps show the same ${p.picture}`],
        check: p.drawCheck,
      },
      {
        title: 'Write it',
        pre: `Show a ${p.picture} with no words. Learners say what it shows.`,
        flow: [
          `I do: ${p.write[0]}`,
          `We do: ${p.write[1]}`,
          `You do: practice, ${sizesFor(skill.stage).practice} questions with hints on phones (each question has a "Hear it" button for learners who are still slow readers), or the worksheet. Partners check each other and explain one answer.`,
          'Close: "When is it faster to write it? When would you still draw it?"',
        ],
        resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet (new questions each time it is opened)', `${p.objects.charAt(0).toUpperCase() + p.objects.slice(1)}, kept on the table for anyone who wants them`],
        check: p.writeCheck,
      },
      ...lastDays(skill, { warm: 'Three warm-up questions answered aloud as a class.', objects: p.objects, stretch: p.stretch, oral: p.oral }),
    ],
    integration: p.integration,
    extended: [p.home, 'Learners with a phone at home: the lesson, practice and review work with no mobile data once the weekly pack is saved.', 'Send the worksheet home for learners who were absent.'],
  }
}

const blocks = 'base-ten blocks, or bundles of 10 sticks (tied with rubber bands) and bundles of 100 (ten bundles of 10) with loose sticks for ones'

/** The plan for one Grade 2 or 3 math unit, or null for any other skill. */
export function g23MathPlan(skill: Skill, content: any): Plan | null {
  switch (skill.id) {
    case 'g2-place1000':
    case 'g3-place10000': {
      const big = skill.id === 'g3-place10000'
      const top = big ? 'thousands' : 'hundreds'
      return plan(skill, {
        competency: big
          ? 'Reads, writes and compares numbers up to 10,000, and tells the value of each digit (thousands, hundreds, tens, ones).'
          : 'Reads, writes and compares numbers up to 1,000, and tells the value of each digit (hundreds, tens, ones).',
        can: [
          `Show a number up to ${big ? '10,000' : '1,000'} with blocks or bundles and say how many ${top}, ${big ? 'hundreds, ' : ''}tens and ones it has.`,
          'Write a number in expanded form (400 + 70 + 2) and back again, including numbers with a zero inside (305).',
          `Compare numbers by looking at the biggest place first, and find ${big ? '10, 100 or 1,000' : '10 or 100'} more or less.`,
        ],
        picture: 'place-value chart',
        objects: big ? `${blocks}; for thousands, ten bundles of 100 in a box` : blocks,
        warm: 'Count aloud by 10s to 100, then by 100s to 1,000.',
        real: [
          `build ${big ? '2,345' : '345'} with bundles: ${big ? '2 boxes of 1,000, ' : ''}3 bundles of 100, 4 bundles of 10 and 5 loose sticks. Say each part, then the whole number.`,
          'call out numbers; pairs build them and say them back. Include numbers with a zero inside, like 507, and show that the empty place still counts.',
          'one partner builds a number in secret, the other reads it. Then swap. Trade 10 loose sticks for a bundle whenever you can.',
        ],
        realCheck: 'Watch for learners who read 507 as "fifty-seven" or write 5007. They need more turns building numbers with an empty place.',
        draw: [
          `Draw a chart with columns for ${big ? 'thousands, ' : ''}hundreds, tens and ones. Draw squares for hundreds, lines for tens and dots for ones, then write the digit under each column.`,
          'draw three numbers on the board as squares, lines and dots. Learners write the number for each on slates and hold them up.',
        ],
        drawCheck: 'Exit drawing: show 406 with squares, lines and dots. Does the learner leave the tens column empty and still write the 0?',
        write: [
          `write ${big ? '2,345 = 2,000 + 300 + 40 + 5' : '345 = 300 + 40 + 5'}. Mix up the order (5 + 300 + 40) and ask what number it makes. Then compare two numbers: line them up and look at the biggest place first.`,
          `say "10 more" and "100 more" than a few numbers${big ? ', and "1,000 more"' : ''}. Learners say which digit changes and why.`,
        ],
        writeCheck: 'A learner who writes 300 + 40 + 5 as 300405 does not yet see the parts as one number. Go back to the bundles.',
        home: 'At home: count coins or bills by 10s and 100s with a grown-up, and say how many hundreds, tens and ones.',
        stretch: `order five ${big ? 'four' : 'three'}-digit numbers from least to greatest, and make the greatest and least numbers from the same digits.`,
        integration: 'Makabansa: read prices and the number of people in the barangay or school. Language: read numbers aloud in English and Filipino.',
      })
    }
    case 'g2-addsub100':
    case 'g2-addsub1000': {
      const big = skill.id === 'g2-addsub1000'
      return plan(skill, {
        competency: big
          ? 'Adds and subtracts numbers up to 1,000 with and without regrouping, using blocks, drawings and the column method.'
          : 'Adds and subtracts numbers up to 100 with and without regrouping, using blocks, drawings and the column method.',
        can: [
          'Add with blocks or bundles, trading 10 ones for a ten (and 10 tens for a hundred).',
          'Subtract with blocks or bundles, breaking a ten into 10 ones when there are not enough ones.',
          `Add and subtract ${big ? 'three-digit' : 'two-digit'} numbers in columns, writing the carried or borrowed digits.`,
        ],
        picture: 'place-value mat',
        objects: blocks,
        warm: 'Pairs that make 10, said fast: "7 and…" "3!"',
        real: [
          `put out ${big ? '256 and 167' : '47 and 38'} in bundles on a mat with columns. Join the ones: there are more than 10, so tie 10 into a bundle and move it to the tens. Then join the tens.`,
          `subtract with bundles: ${big ? '432 − 157' : '52 − 27'}. There are not enough ones, so untie a ten into 10 ones first. Pairs do two more of each.`,
          'pairs make their own sum and difference with bundles and explain each trade to another pair.',
        ],
        realCheck: 'Watch for learners who take the smaller digit from the bigger one in each column (52 − 27 = 35). Ask them to show it with bundles.',
        draw: [
          'Draw the place-value mat with lines for tens and dots for ones. Circle 10 dots and draw an arrow to a new line in the tens. For subtracting, cross out a line and draw 10 dots.',
          'draw two sums and two differences together. Learners say when a trade is needed before you draw it.',
        ],
        drawCheck: `Exit drawing: ${big ? '345 + 278' : '36 + 47'}. Does the learner circle 10 ones and show the new ten?`,
        write: [
          'write the same examples in columns. The trade from the mat becomes the small 1 written above the tens (adding), or the crossed-out digit and the new digits above (subtracting).',
          'solve four questions in columns together; for each, ask first: "Do we need to trade?"',
        ],
        writeCheck: 'A learner who forgets the carried 1 gets answers 10 too small. A learner who borrows but does not change the next digit gets answers 10 too big. Note who does which.',
        home: 'At home: add two prices at the sari-sari store, or find the change from 100 pesos, and check with real coins.',
        stretch: 'solve a missing-number question ("___ + 38 = 85") and check a subtraction by adding back.',
        integration: 'Makabansa: shopping and saving in pesos. Language: explain each step aloud in full sentences ("I trade 10 ones for 1 ten").',
      })
    }
    case 'g2-bar': {
      const s = content?.stories?.[0]?.en?.replace('{name}', 'Ana').replace('{name}', 'Ana').replace('{a}', '34').replace('{b}', '25').replace(/\{thing\}/g, 'mangoes') ?? 'Ana picked 34 mangoes in the morning and 25 in the afternoon. How many did she pick in all?'
      return plan(skill, {
        competency: 'Solves one-step word problems involving addition and subtraction (joining, taking away, a missing part, and comparing) using bar models.',
        can: [
          'Read a word problem and tell what is known and what is asked.',
          'Draw a part-whole bar model or a comparison bar model for the problem.',
          'Choose to add or subtract from the bar model, solve, and answer in a sentence.',
        ],
        picture: 'bar model',
        objects: 'strips of paper or cardboard in two colors, and counters (bottle caps or seeds)',
        warm: 'Act out a quick joining story and a taking-away story with learners as the "things".',
        real: [
          `read the story: "${s}" Lay a paper strip for each part, end to end. The two strips together are the whole.`,
          'act out a comparing story: two learners hold strips of different lengths side by side. What is the extra part on the longer strip?',
          'pairs act out two stories with strips: one joining, one comparing.',
        ],
        realCheck: 'Note who can say which strip is the whole and which are parts. That is the key to choosing add or subtract.',
        draw: [
          'Draw one long bar split into two parts with a bracket over the whole, and two bars one above the other for comparing. Put the numbers in, and a "?" where the answer goes.',
          'read three stories; learners say "one bar" or "two bars" and where the "?" goes before you draw.',
        ],
        drawCheck: 'Exit drawing: a bar model for "Biboy has 45 marbles. Carlo has 18 fewer. How many does Carlo have?" Is the "?" on Carlo\'s shorter bar?',
        write: [
          'under each bar model, write the number sentence and a full answer: "Carlo has 27 marbles." Point out: if the "?" is the whole, add; if the "?" is a part or the gap, subtract.',
          'match four bar models on the board to four stories. Learners explain the match.',
        ],
        writeCheck: 'A learner who adds whenever they see "more" (even in "how many more") is matching words, not meaning. Ask them to draw the bars first.',
        home: 'At home: make up a story about family things (slippers, plates, pesos) and draw its bar model for a grown-up.',
        stretch: 'write their own comparing story with a bar model for a partner to solve, then try a two-step story.',
        integration: 'Language and reading: read the story twice, then retell it in your own words in Filipino or English before drawing. Makabansa: stories from the palengke, the jeepney and the fiesta.',
      })
    }
    case 'g2-groups': return plan(skill, {
      competency: 'Shows multiplication as equal groups and arrays, and writes multiplication sentences for the 2, 3, 4, 5 and 10 times tables.',
      can: ['Make equal groups with real things and say "3 groups of 4".', 'Draw an array (rows and columns) and count it by skip counting.', 'Write and solve multiplication sentences such as 3 × 4 = 12 for the 2, 3, 4, 5 and 10 tables.'],
      picture: 'array',
      objects: 'paper plates or circles drawn in chalk, and 30 counters per pair (bottle caps, seeds, calamansi)',
      warm: 'Skip count aloud together by 2s, 5s and 10s, clapping on each number.',
      real: [
        'put 4 plates out with 3 counters on each. Ask how many in all. Count by 3s: 3, 6, 9, 12. Say "4 groups of 3 is 12".',
        'call out "5 groups of 2", "3 groups of 5", "2 groups of 10". Pairs make each and skip count.',
        'one partner makes equal groups, the other says "___ groups of ___ is ___". Then show a set that is NOT equal and ask why it does not count.',
      ],
      realCheck: 'Watch for learners who count every counter one by one. Model skip counting and see who can join in.',
      draw: ['Draw 4 rows of 3 dots. Each row is a group. Tap each row while skip counting by 3.', 'draw arrays for 2 × 5, 3 × 4 and 5 × 10 together; learners skip count each row aloud.'],
      drawCheck: 'Exit drawing: an array for "3 groups of 5". Are the rows really equal?',
      write: ['write 4 × 3 = 12 under the array, and read it "4 groups of 3 is 12". Show that 4 + 3 is a different question.', 'match pictures of plates and arrays to multiplication sentences on the board.'],
      writeCheck: 'A learner who writes 4 + 3 for "4 groups of 3" needs more plates and counters before symbols.',
      home: 'At home: find equal groups (eggs in a tray, slippers in pairs, fingers on hands) and say the multiplication sentence.',
      stretch: 'show that 3 × 4 and 4 × 3 give the same total by turning an array around, and write story problems for a partner.',
      integration: 'Makabansa: equal groups in the community (seats in a jeepney row, eggs in trays). Music: skip count to a song or a clapping game.',
    })
    case 'g2-share': return plan(skill, {
      competency: 'Shows division as sharing equally and as making equal groups, and writes division sentences for dividing by 2, 3, 4, 5 and 10.',
      can: ['Share real things equally, one at a time, and say how many each gets.', 'Make equal groups of a given size and count the groups.', 'Write and solve division sentences such as 12 ÷ 3 = 4, and link them to multiplication.'],
      picture: 'sharing drawing (circles with dots dealt into them)',
      objects: 'paper plates or bags, and 30 counters per pair (bottle caps, seeds, calamansi)',
      warm: 'Skip count by 2s, 3s and 5s. Then ask a few "groups of" questions from last week.',
      real: [
        'share 12 calamansi on 3 plates, giving one to each plate at a time until none are left. Each plate has 4: "12 shared by 3 is 4 each."',
        'now make groups instead: put 12 calamansi into bags of 3. How many bags? Pairs do both kinds with 15, 20 and 18.',
        'pairs make up a fair-sharing story and act it out for another pair.',
      ],
      realCheck: 'Note who deals one at a time and who guesses then fixes. Both are fine today. Watch for learners who stop before the pile is empty.',
      draw: ['Draw 3 circles and deal dots into them one at a time. Then draw 12 dots and ring groups of 3.', 'draw two sharing pictures and two grouping pictures together; learners say which question each one answers.'],
      drawCheck: 'Exit drawing: share 10 dots into 2 circles. Is each circle the same?',
      write: ['write 12 ÷ 3 = 4 under the drawing. Read it "12 shared by 3 is 4". Write the matching 3 × 4 = 12 beside it.', 'solve four division sentences by thinking of the multiplication fact.'],
      writeCheck: 'A learner who answers 12 ÷ 3 with 9 is subtracting. Go back to dealing out real things.',
      home: 'At home: share a snack fairly among family members and tell a grown-up the division sentence.',
      stretch: 'write both division sentences for one array (12 ÷ 3 = 4 and 12 ÷ 4 = 3) and try a sharing problem where some are left over.',
      integration: 'GMRC: fairness when sharing. Makabansa: sharing at family meals and in class.',
    })
    case 'g2-fractions': return plan(skill, {
      competency: 'Recognizes and names one half, one third and one fourth of a whole shape and of a set of objects, using equal parts.',
      can: ['Fold or cut a shape into 2, 3 or 4 equal parts and name one part.', 'Tell whether a shape is cut into equal parts, and write 1/2, 1/3 and 1/4.', 'Find one half, one third or one fourth of a set of up to 20 things by sharing them into equal groups.'],
      picture: 'fraction drawings (shapes in equal parts, and sets in equal groups)',
      objects: 'paper squares and strips to fold, a round kakanin or a paper circle, and counters',
      warm: 'Share 8 counters fairly between 2 learners, then among 4. Ask: "Was it fair?"',
      real: [
        'fold a paper strip in half, open it and shade one part: "one of two equal parts is one half." Do the same with thirds and fourths.',
        'cut a paper circle into 2 parts that are NOT equal. Ask if each part is a half. Pairs fold their own halves and fourths and check by laying one part on the other.',
        'pairs share 12 counters into 3 equal groups and say "one third of 12 is 4".',
      ],
      realCheck: 'Note who calls any piece "a half". The idea to check is that the parts must be equal.',
      draw: ['Draw rectangles, circles and squares cut into 2, 3 and 4 equal parts, with one part shaded. Draw one cut into unequal parts too.', 'learners come up and shade one part, or cross out a shape whose parts are not equal.'],
      drawCheck: 'Exit drawing: shade one fourth of a square. Are the four parts equal?',
      write: ['write 1/4 under the shaded drawing. The bottom number is how many equal parts; the top is how many are shaded.', 'match shaded shapes to 1/2, 1/3 and 1/4, then find 1/2 of 10 and 1/4 of 12 with counters and in writing.'],
      writeCheck: 'A learner who picks 1/4 for a shape cut into 4 unequal parts is counting parts without checking their size.',
      home: 'At home: share bread, a fruit or a bibingka fairly and say what fraction each person gets.',
      stretch: 'shade two parts of a shape cut into fourths and name it (2/4), then find one third of 15 and one fourth of 20.',
      integration: 'GMRC: fair shares. Makabansa: sharing food at home and at fiestas. Art: fold and color paper designs in equal parts.',
    })
    case 'g2-time': return plan(skill, {
      competency: 'Tells and writes time to the hour, half hour and quarter hour on an analog clock, and finds the time 15, 30 or 60 minutes later.',
      can: ['Tell the hour hand from the minute hand and say what each shows.', 'Read and show times to the hour, half past, quarter past and quarter to.', 'Write the time as digits (3:45) and find the time 15, 30 or 60 minutes later.'],
      picture: 'clock face',
      objects: 'a real wall clock or watch, and a paper plate clock with two cardboard hands for each pair',
      warm: 'Talk about the day: what time do we wake up, go to school, eat lunch?',
      real: [
        'turn the hands of a paper plate clock slowly. The long hand goes all the way round while the short hand moves from one number to the next: one hour.',
        'set the clock to 7:00, then move the long hand a quarter turn (7:15), half way (7:30) and three quarters (7:45). Pairs copy each move on their own clocks.',
        'one partner sets a time, the other reads it. Then say a time aloud and both set it.',
      ],
      realCheck: 'Watch for learners who read the hour from the number the short hand is nearest, not the one it has passed (reading 7:45 as 8:45).',
      draw: ['Draw clock faces for 3:00, 3:15, 3:30 and 3:45. Notice where the short hand is in each.', 'draw the hands for times the class calls out, then label each with digits and words.'],
      drawCheck: 'Exit drawing: draw 9:30. Is the short hand halfway between 9 and 10?',
      write: ['write each time as digits and in words: 3:15 is "quarter past 3", 3:45 is "quarter to 4". Show how 15 minutes later moves the long hand one quarter.', 'solve "what time will it be 30 minutes later?" for four start times together.'],
      writeCheck: 'A learner who writes 3:45 as "quarter to 3" needs to see on a real clock that quarter to means the next hour is coming.',
      home: 'At home: read the clock at three times of the day (waking up, lunch, bedtime) and write them down.',
      stretch: 'make a timetable for a school day with times on the quarter hour and find how long each part lasts.',
      integration: 'Makabansa: daily routines and the school bell. Language: say the times in Filipino (alas-tres y medya) and English.',
    })
    case 'g3-times': return plan(skill, {
      competency: 'Knows the multiplication tables up to 10 × 10 and uses arrays and skip counting to work out facts not yet remembered.',
      can: ['Build an array for a multiplication fact and skip count to find the total.', 'Use a known fact to find a nearby one (6 × 7 is 6 × 6 and one more 6) and turn facts around (3 × 8 = 8 × 3).', 'Answer table facts to 10 × 10 quickly and accurately: 90% right by the end of Grade 3.'],
      picture: 'array',
      objects: '50 counters or bottle caps per pair, and a hundred chart or grid paper',
      warm: 'Skip count together by the table of the day (start with 6s, 7s, 8s and 9s, the hardest).',
      real: [
        'build 6 rows of 7 bottle caps. Skip count by 7s. Then add one more row: 7 × 7 is one more 7 than 6 × 7.',
        'turn the array a quarter turn: 7 rows of 6. Same total. Pairs build four facts and turn each one around.',
        'pairs quiz each other with fact cards and build any fact they are unsure of.',
      ],
      realCheck: 'Note which tables each learner already knows by heart. Most know 2, 5 and 10; plan practice for the rest.',
      draw: ['Draw arrays on grid paper. Split a hard array into two easy ones: 7 × 8 = 5 × 8 + 2 × 8.', 'draw and split three arrays together; learners say which easy facts they used.'],
      drawCheck: 'Exit drawing: an array for 6 × 4, split into two easier facts. Is the total right?',
      write: ['write a table in order and look for patterns (the 9s: the digits add to 9; the 5s end in 0 or 5).', 'play "fact chains": one learner says a fact, the next says the fact one group more.'],
      writeCheck: 'Learners who still count every dot need more skip counting. Learners who skip count can now practice remembering.',
      home: 'At home: practice one table a night with a grown-up, using fact cards or the MangoMeow review, which brings back facts on later days.',
      stretch: 'learn the square numbers (1, 4, 9 … 100) and find all the ways to make 24 and 36 as a product.',
      integration: 'Music: chant the tables to a tune. Makabansa: multiplication at the market (packs, trays, bundles).',
      oral: 'While the class works, give each learner a short oral facts check from the hardest tables (6 to 9). The end-of-Grade-3 goal is 9 of 10 right without counting.',
    })
    case 'g3-divrem': return plan(skill, {
      competency: 'Divides numbers up to 100 by one-digit numbers, with and without a remainder, and explains what the remainder means in a story.',
      can: ['Make equal groups with real things and tell how many groups and how many are left over.', 'Write a division with a remainder (23 ÷ 5 = 4 R 3) and check it (4 × 5 + 3 = 23).', 'Decide what the remainder means in a word problem (left over, or one more bag needed).'],
      picture: 'grouping drawing (rings around equal groups, with the leftovers outside)',
      objects: 'counters, small bags or cups, and egg trays',
      warm: 'Quick division facts with no remainder (20 ÷ 5, 18 ÷ 3), answered aloud.',
      real: [
        'put 23 eggs into trays of 5. Four trays are full and 3 eggs are left. Ask: "Can we fill another tray?"',
        'pairs try 17 ÷ 3, 30 ÷ 4 and 25 ÷ 6 with counters and cups, and say the groups and the leftovers.',
        'pairs make up a story with leftovers and act it out for another pair.',
      ],
      realCheck: 'Watch for learners who make a last group smaller than the others. The remainder is what cannot make a full group.',
      draw: ['Draw 23 dots, ring groups of 5, and leave 3 outside the rings.', 'draw three groupings together; learners check each time that the leftovers are fewer than the group size.'],
      drawCheck: 'Exit drawing: 19 ÷ 4. Are there 4 rings of 4 and 3 dots left?',
      write: ['write 23 ÷ 5 = 4 R 3, then check it: 4 × 5 = 20, and 20 + 3 = 23.', 'solve four story problems; for each, ask: "Is the answer the groups, the leftovers, or one more group?"'],
      writeCheck: 'A remainder as big as the divisor (23 ÷ 5 = 3 R 8) means one more group fits. Ask the learner to check with counters.',
      home: 'At home: pack things into groups (spoons into fours, eggs into sixes) and tell a grown-up how many are left over.',
      stretch: 'solve stories where the remainder means one more is needed (27 pupils, 4 per tricycle: how many tricycles?).',
      integration: 'Makabansa: packing goods at the market and sharing in the community. Language: answer each story in a full sentence.',
    })
    case 'g3-fractions': return plan(skill, {
      competency: 'Finds equivalent fractions and compares fractions with the same denominator or the same numerator, using fraction strips.',
      can: ['Use fraction strips to show that two fractions are equal (1/2 = 2/4 = 4/8).', 'Find a missing number in an equivalent fraction (1/3 = ?/6).', 'Compare two fractions with the same bottom number or the same top number, and explain with strips.'],
      picture: 'fraction strips',
      objects: 'paper strips of the same length, folded into halves, thirds, fourths, sixths and eighths, and crayons',
      warm: 'Name a few unit fractions from Grade 2 by folding paper: one half, one third, one fourth.',
      real: [
        'fold one strip in half and another into fourths. Lay them side by side: 1 half is as long as 2 fourths.',
        'pairs fold strips into eighths and sixths and find which pieces line up with 1/2 and 1/3.',
        'pairs compare 3/8 and 5/8, then 1/3 and 1/5, by laying the strips side by side.',
      ],
      realCheck: 'Note who thinks 1/5 is bigger than 1/3 "because 5 is bigger than 3". The strips should change their mind.',
      draw: ['Draw a fraction wall: a whole bar, then halves, fourths and eighths under it, all the same length.', 'shade fractions on the wall together and read off equal ones.'],
      drawCheck: 'Exit drawing: show 2/3 and 4/6 on strips of the same length. Are the shaded parts the same length?',
      write: ['write 1/2 = 2/4 = 4/8 and show the pattern: top and bottom are multiplied by the same number.', 'compare pairs with < and >, saying why: "same size parts, more parts" or "same number of parts, bigger parts".'],
      writeCheck: 'A learner who writes 1/2 = 2/3 (adding 1 to top and bottom) is following a pattern without the strips. Go back to folding.',
      home: 'At home: cut a fruit or bread into equal parts and find two ways to share half of it.',
      stretch: 'order three fractions (1/2, 3/8, 3/4) on a number line and find a fraction between 1/4 and 1/2.',
      integration: 'Makabansa: sharing food fairly. Art: design a fraction wall poster in warm colors.',
    })
    case 'g3-perimeter': return plan(skill, {
      competency: 'Finds the perimeter of squares, rectangles, triangles and other straight-sided shapes in centimeters and meters, and solves perimeter word problems.',
      can: ['Measure and add the sides of a shape to find the distance all the way around.', 'Use shortcuts: 2 × (length + width) for a rectangle and 4 × side for a square.', 'Find a missing side when the perimeter is known, and solve perimeter word problems.'],
      picture: 'shape with its sides labeled',
      objects: 'rulers, a tape measure, string, and books, notebooks and tiles to measure',
      warm: 'Walk around the edge of the classroom or the basketball court together. That walk is its perimeter.',
      real: [
        'measure the four sides of a notebook with a ruler, write each one, and add them. Wrap a string around the edge and check it is the same length.',
        'pairs measure a book, a tile and a triangle cut from paper, and find each perimeter.',
        'pairs find something in the room with a perimeter close to 1 meter, then check by measuring.',
      ],
      realCheck: 'Watch for learners who measure only two sides of a rectangle and stop. Ask them to walk a finger all the way round.',
      draw: ['Draw a rectangle on squared paper and label every side. Then draw an L-shape and label all six sides.', 'draw shapes with only some sides labeled; learners work out the missing ones (opposite sides of a rectangle are equal).'],
      drawCheck: 'Exit drawing: a square with one side labeled 6 cm. Can the learner label the other three?',
      write: ['write 6 + 4 + 6 + 4 = 20 cm, then 2 × (6 + 4) = 20 cm. Always write the unit.', 'solve a fence story and a missing-side story together.'],
      writeCheck: 'A learner who gives 24 for a 6 cm by 4 cm rectangle is finding the area (counting squares inside). Walk the edge again.',
      home: 'At home: measure a table, a door or a window with a tape measure or string and find its perimeter.',
      stretch: 'draw three different rectangles that each have a perimeter of 20 cm.',
      integration: 'Makabansa: fences around gardens and lots in the barangay. Science: measuring carefully and writing units.',
    })
    case 'g3-graphs': return plan(skill, {
      competency: 'Reads and interprets bar graphs with scales of 1, 2, 5 and 10, and answers questions about how many, most, fewest, how many more and how many in all.',
      can: ['Make a bar graph from a tally of a class survey.', 'Read the value of a bar, including bars that stop halfway between two lines.', 'Answer comparison questions from a graph: most, fewest, how many more, how many in all.'],
      picture: 'bar graph',
      objects: 'sticky notes or paper squares, a large grid drawn on the board or on manila paper, and crayons',
      warm: 'Take a class survey with a show of hands: favorite fruit (mango, banana, pineapple, guava). Keep tally marks on the board.',
      real: [
        'each learner sticks a paper square in the column for their choice. The columns become bars. Count each bar.',
        'ask "Which has the most? How many more chose mango than guava?" Pairs answer from the paper graph.',
        'pairs run their own small survey of four classmates per choice and make a graph.',
      ],
      realCheck: 'Note who reads a bar by counting squares and who reads across to the numbers. Both work at scale 1.',
      draw: ['Draw the same graph with a scale of 2: each line is 2. A bar that stops between 6 and 8 is 7.', 'read three graphs with scales of 2, 5 and 10 together, pointing across from the top of each bar.'],
      drawCheck: 'Exit drawing: draw a bar for 15 on a graph where each line is 10. Does it stop halfway between 10 and 20?',
      write: ['write a table of the values read from a graph, then answer "how many more" with subtraction and "how many in all" with addition.', 'make up questions about a graph for another pair to answer.'],
      writeCheck: 'A learner who reads every line as 1 on a scale of 5 needs to count the scale aloud first: 0, 5, 10, 15.',
      home: 'At home: survey the family (favorite food, how many hours of sleep) and draw a bar graph to bring to class.',
      stretch: 'choose a good scale for a survey with big numbers (for example eggs sold in a week) and draw the graph.',
      integration: 'Makabansa: surveys about the barangay (ways to get to school, kinds of trees). Science: record weather each day and graph it at the end of the month.',
    })
  }
  return null
}
