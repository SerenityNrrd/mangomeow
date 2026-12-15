// Weekly teacher lesson plans for the Grade 4 to 6 math units, in the same ILAW layout as plans.ts.
// The five days follow the unit loop: real things, a drawing (bar model, area model, strips, graph), the written method
// (with practice), the unit test, then reteach and stretch. Competencies are in plain words; the teacher adds the codes.
import { passOf, QUICK_CHECK, sizesFor } from './mastery'
import { lastDays, type Plan } from './plans'
import type { Skill } from './skills'

interface Parts {
  competency: string
  can: [string, string, string]
  /** The drawing this unit uses. */
  picture: string
  /** Real things for Day 1 and the Day 5 reteach. */
  objects: string
  warm: string
  real: [string, string, string]
  realCheck: string
  draw: [string, string]
  drawCheck: string
  write: [string, string]
  writeCheck: string
  home: string
  stretch: string
  integration: string
}

function plan(skill: Skill, p: Parts): Plan {
  const Obj = p.objects.charAt(0).toUpperCase() + p.objects.slice(1)
  return {
    area: 'Mathematics',
    competency: p.competency,
    objectives: [...p.can, `Score ${passOf(sizesFor(skill.stage).test)} of ${sizesFor(skill.stage).test} or better on the unit test.`],
    days: [
      {
        title: 'Real things',
        pre: `${p.warm} Then the quick check: ${QUICK_CHECK} questions, on phones or asked aloud. A learner with all ${QUICK_CHECK} right already knows this unit and can go to the stretch work.`,
        flow: [`I do: ${p.real[0]}`, `We do: ${p.real[1]}`, `You do: ${p.real[2]}`, 'Close: "Where do we see this at home, at the palengke or in the barangay?" Take two or three answers.'],
        resources: [Obj, `MangoMeow lesson "${skill.title}", the "Start here" step`, 'No devices: the real things alone are enough today'],
        check: p.realCheck,
      },
      {
        title: 'Draw it',
        pre: 'Do one of yesterday\'s examples again with real things. Ask: "How could we show this on paper, without the things?"',
        flow: [
          `I do: draw the ${p.picture} on the board. ${p.draw[0]}`,
          `We do: ${p.draw[1]}`,
          `You do: partners make up a problem for each other and draw the ${p.picture} for it.`,
          'Close: point to one part of a drawing and ask, "What does this part show?"',
        ],
        resources: ['Board and chalk', 'Paper or slates, crayons or colored pencils, a ruler', `MangoMeow lesson "${skill.title}": the "Watch" steps show the same ${p.picture}`],
        check: p.drawCheck,
      },
      {
        title: 'Write it',
        pre: `Show a ${p.picture} with no words. Learners say what problem it could show.`,
        flow: [
          `I do: ${p.write[0]}`,
          `We do: ${p.write[1]}`,
          `You do: practice, ${sizesFor(skill.stage).practice} questions with hints on phones (practice shows the drawing; the test does not), or the worksheet. Partners check each other and explain one answer.`,
          'Close: "When is the drawing still useful, even when you know the method?"',
        ],
        resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet (new questions each time it is opened)', `${Obj}, kept on a side table for anyone who wants them`],
        check: p.writeCheck,
      },
      ...lastDays(skill, { warm: 'Three warm-up questions answered on slates and held up together.', objects: p.objects, stretch: p.stretch }),
    ],
    integration: p.integration,
    extended: [p.home, 'Learners with a phone at home: the lesson, practice and review work with no mobile data once the weekly pack is saved.', 'Send the worksheet home for learners who were absent.'],
  }
}

const IDS = new Set(['g4-muldiv', 'g4-factors', 'g4-fracadd', 'g4-decimals', 'g4-area', 'g5-fracmul', 'g5-decops', 'g5-pctratio', 'g5-volume', 'g5-linegraph', 'g6-ratio', 'g6-percent', 'g6-circles', 'g6-integers', 'g6-algebra', 'g6-probability'])
const strips = 'paper strips of the same length (about 20 cm), folded into halves, thirds, fourths, sixths and eighths; crayons'
const caps = 'bottle caps or stones in two colours, about 30 per pair'

/** 5-day plan for this band's skills; null for any other skill. */
export function g46MathPlan(skill: Skill, content: any): Plan | null {
  void content
  if (!skill || !IDS.has(skill.id)) return null
  switch (skill.id) {
    case 'g4-muldiv': return plan(skill, {
      competency: 'Multiplies 2-digit numbers by 1- and 2-digit numbers, divides 3-digit numbers by 1-digit numbers (with and without remainders, including zeros in the quotient), and solves word problems that need multiplication or division.',
      can: ['Multiply a 2-digit number by a 1- or 2-digit number with the area model, then in columns.', 'Divide a 3-digit number by a 1-digit number by long division, and check by multiplying.', 'Decide whether a word problem needs × or ÷, and what to do with a remainder.'],
      picture: 'area model',
      objects: 'bundles of 10 sticks and loose sticks, or base-ten blocks; squared paper',
      warm: 'Times tables race: partners quiz each other on the 6, 7, 8 and 9 tables for two minutes.',
      real: [
        'make 4 rows of 23 sticks with bundles: 4 rows of 2 tens and 3 ones. Count the tens (8 tens = 80) and the ones (12), then add: 92.',
        'share 156 sticks (1 bundle of 100, 5 tens, 6 ones) among 4 groups. The hundred cannot be shared, so untie it into 10 tens: 15 tens, 3 to each group, 3 tens left. Untie those into ones and keep sharing.',
        'pairs do 3 × 34 and 84 ÷ 3 with bundles and tell another pair each step.',
      ],
      realCheck: 'Watch who unties a bundle when a place cannot be shared. Those who stop at "1 hundred cannot go into 4 groups" need more turns.',
      draw: ['For 34 × 26, draw a rectangle split into 30 + 4 across and 20 + 6 down. Write each small product in its box (600, 80, 180, 24), then add.', 'draw the area model for three products together. Then do one long division, writing each step: divide, multiply, subtract, bring down.'],
      drawCheck: 'Exit drawing: the area model for 47 × 6. Are the boxes 40 × 6 and 7 × 6, and is the total 282?',
      write: ['write the column method next to the area model so learners see each partial product in it. For long division, write 824 ÷ 4 = 206, and show why the 0 must be written.', 'solve four word problems. For each, learners first say "times" or "divide", then solve; one has a remainder that needs one more van or box.'],
      writeCheck: 'A learner who writes 824 ÷ 4 = 26 has skipped the empty tens. Go back to sharing bundles: 2 tens cannot be shared among 4, so 0 tens each.',
      home: 'At home: find the cost of 12 of something the family buys often (eggs, pandesal), and share a bag of candies equally among the family.',
      stretch: 'make up a word problem where the remainder changes the answer (27 pupils, 4 per table: how many tables?), and solve 3-digit × 2-digit products with the area model.',
      integration: 'Makabansa: prices and quantities at the sari-sari store and the palengke. EPP: costing a small project.',
    })
    case 'g4-factors': return plan(skill, {
      competency: 'Finds the factors and multiples of whole numbers, tells prime from composite numbers, and finds the greatest common factor and least common multiple of two numbers, including in word problems.',
      can: ['List all the factors of a number up to 100 using factor pairs.', 'Tell whether a number is prime or composite, and list multiples by skip counting.', 'Find the GCF and LCM of two numbers and choose the right one in a word problem.'],
      picture: 'factor list',
      objects: 'bottle caps or small stones, 30 to 40 per pair, and squared paper',
      warm: 'Skip count aloud by 3s, 4s and 6s. Stop and ask: "Did we say 12 in all three?"',
      real: [
        'arrange 12 caps in equal rows: 1 × 12, 2 × 6, 3 × 4. Try 5 rows: it does not work. So the factors of 12 are 1, 2, 3, 4, 6, 12.',
        'pairs try 7 caps and 9 caps. 7 makes only one rectangle (1 × 7): prime. 9 makes 1 × 9 and 3 × 3: composite.',
        'pairs share 12 mangoes and 18 calamansi into equal gift bags with none left over, trying 2, 3 and 6 bags. Which is the most bags?',
      ],
      realCheck: 'Note learners who stop listing factor pairs too early (36: forgetting 4 × 9 or 6 × 6). Teach them to try every number in order up to the middle.',
      draw: ['Draw rectangles on squared paper for every factor pair of 24. Under them, write the factor list. Then write the lists for 24 and 36 one above the other and ring the common factors.', 'for the LCM, write the multiples of 4 and of 6 in two rows and ring the first number on both. Do two more pairs together.'],
      drawCheck: 'Exit drawing: the factor lists of 18 and 24 with the common ones ringed. Is 6 marked as the greatest?',
      write: ['write GCF(12, 18) = 6 and LCM(4, 6) = 12. Ask: "Which is never bigger than the smaller number? Which is never smaller than the bigger one?"', 'sort six word problems into "GCF: splitting into the most equal groups" and "LCM: when two things happen together again", then solve them.'],
      writeCheck: 'A learner who gives 4 × 6 = 24 as the LCM of 4 and 6 multiplies without checking. Ask them to list the multiples and find the first common one.',
      home: 'At home: find which household numbers are prime (house number, ages of family members) and explain why.',
      stretch: 'find two numbers whose GCF is 6 and LCM is 36, and explain why every even number bigger than 2 is composite.',
      integration: 'Makabansa: planning schedules (jeepney and bus departures, market days). Science: patterns in nature.',
    })
    case 'g4-fracadd': return plan(skill, {
      competency: 'Adds and subtracts similar and dissimilar fractions and mixed numbers, writes answers in simplest form, and solves word problems with fractions.',
      can: ['Add and subtract fractions with the same denominator, and simplify the answer.', 'Rename fractions to a common denominator to add and subtract dissimilar fractions.', 'Add and subtract mixed numbers, regrouping a whole when needed.'],
      picture: 'fraction strips',
      objects: strips,
      warm: 'Show folded strips and name the fractions together: 1/2, 2/4, 3/8. Which are equal?',
      real: [
        'shade 3/8 and 2/8 on two eighths strips and lay them end to end: 5/8. The parts are the same size, so only the top number changes.',
        'lay a half strip beside a fourths strip. To add 1/2 + 1/4, fold the half into fourths: 2/4 + 1/4 = 3/4.',
        'pairs model 2 1/4 − 3/4 with two whole strips and a fourths strip: cut one whole into fourths first.',
      ],
      realCheck: 'Watch for learners who add the bottoms (1/2 + 1/4 = 2/6). Ask them to compare 2/6 with the strips: it is less than the 1/2 they started with.',
      draw: ['Draw two strips, one cut into thirds and one into sixths. Re-cut the thirds into sixths, then add. Write the common denominator above.', 'draw strips for three more sums and differences, including one mixed number with regrouping.'],
      drawCheck: 'Exit drawing: 2/3 + 1/6 with strips cut into sixths. Is the answer 5/6?',
      write: ['write the steps: same denominator first, add or subtract the numerators, keep the denominator, then simplify. For mixed numbers, wholes and fractions separately, regrouping 1 whole when the fraction is too small.', 'solve palengke and recipe word problems with kilos, liters and cups. Learners write the unit with the answer.'],
      writeCheck: 'A learner who writes 3 1/4 − 1 3/4 = 2 2/4 subtracted the smaller fraction from the bigger. Go back to the strips and cut a whole.',
      home: 'At home: measure ingredients with cups or a measuring glass while cooking, and add the fractions used.',
      stretch: 'add three fractions with different denominators (1/2 + 1/3 + 1/6), and make up a problem whose answer is 1 3/4.',
      integration: 'EPP: measuring in cooking and sewing. Makabansa: buying meat and rice by fractions of a kilo.',
    })
    case 'g4-decimals': return plan(skill, {
      competency: 'Reads, writes and compares decimals to hundredths, tells the place value of each digit, writes tenths and hundredths as decimals and fractions, and connects decimals to money.',
      can: ['Show tenths and hundredths on a hundred grid, and write them as decimals and fractions.', 'Tell the place and value of each digit in a number like 52.86.', 'Compare and order decimals by lining up the points, and write pesos and centavos as decimals.'],
      picture: 'hundred grid and place-value chart',
      objects: 'play money or real coins and bills (₱1, ₱5, ₱10, 25 centavos, 5 centavos), and hundred grids on paper',
      warm: 'Count by 10 centavos to ₱1 and by 25 centavos to ₱2, aloud together.',
      real: [
        'show ₱1 as 100 centavos. 1 centavo is 1/100 of a peso = ₱0.01. 10 centavos is 1/10 = ₱0.10. Write ₱3.25 and say it as 3 pesos and 25 centavos.',
        'pairs make amounts with coins and write them as decimals: ₱4.05, ₱4.50. Which is more? Why does the 0 matter?',
        'pairs shade hundred grids to show 0.4, 0.04 and 0.45 and say which is largest.',
      ],
      realCheck: 'Note learners who think 0.45 is bigger than 0.5 "because 45 is bigger than 5". They need the grid: 0.5 is 50 squares.',
      draw: ['Draw a hundred grid. Shade 3 columns and 7 small squares: 3 tenths and 7 hundredths = 0.37 = 37/100. Draw a place-value chart with tens, ones, the point, tenths and hundredths.', 'write three decimals in the chart one under another, points lined up, and compare place by place from the left.'],
      drawCheck: 'Exit drawing: shade 0.6 and 0.06 on two grids. Is 0.6 six full columns?',
      write: ['write 7/10 = 0.7 and 7/100 = 0.07, and 0.35 = 35/100. Add a zero to compare: 0.5 = 0.50 > 0.45.', 'order five prices from the palengke list on the board from least to greatest.'],
      writeCheck: 'A learner who writes 7/100 as 0.7 does not yet see that hundredths need two places. Go back to coins: 7 centavos is ₱0.07.',
      home: 'At home: read prices on receipts or packs and write each as pesos and centavos.',
      stretch: 'find a decimal between 0.4 and 0.5, and between 0.45 and 0.46 (thousandths), and explain how.',
      integration: 'Makabansa: prices and change at the sari-sari store. Science: reading measurements to tenths (a thermometer, a ruler in cm).',
    })
    case 'g4-area': return plan(skill, {
      competency: 'Finds the area and perimeter of squares, rectangles and composite (L-shaped) figures in square units, cm² and m², finds a missing side, and solves word problems about area and perimeter.',
      can: ['Find the area of a rectangle by counting unit squares, then by length × width.', 'Find the perimeter of rectangles and composite figures, working out sides that are not labeled.', 'Split an L-shaped figure into rectangles to find its area, and solve fence, tile and garden problems.'],
      picture: 'figure on squared paper',
      objects: 'square paper tiles (1 dm or 10 cm on a side), a meter stick or tape measure, string, and squared paper',
      warm: 'Walk around the edge of a desk with a finger and tap the top of it. "Which is the perimeter? Which is the area?"',
      real: [
        'cover a notebook with 1-cm squares (or a desk with 10-cm squares) and count them. Then count rows and columns: rows × columns is the same.',
        'pairs measure the classroom floor or a garden plot with the tape and find its perimeter and area in meters and square meters.',
        'pairs make an L-shape with tiles, then find two ways to split it into two rectangles.',
      ],
      realCheck: 'Watch for learners who give the perimeter in cm² or the area in cm. Ask: "Are you counting squares or walking a line?"',
      draw: ['Draw a 6 cm by 4 cm rectangle on squared paper and shade the squares. Then draw an L-shape, label all six sides, and draw a dashed line to split it.', 'label the missing sides of three L-shapes together by comparing with the sides across from them.'],
      drawCheck: 'Exit drawing: an L-shape 8 by 6 with a 3 by 2 corner cut off. Can the learner label the two unlabeled sides?',
      write: ['write A = l × w and P = 2 × (l + w), always with units. For the L-shape, write the two areas and add them.', 'solve a fence cost problem (perimeter × price per meter) and a missing-side problem (area ÷ length).'],
      writeCheck: 'A learner who gives 24 as the perimeter of a 6 by 4 rectangle is finding the area. Go back to walking the edge with string.',
      home: 'At home: measure a room or table and find its area and perimeter. How many floor tiles cover it?',
      stretch: 'draw three rectangles with a perimeter of 24 cm and find the one with the biggest area.',
      integration: 'EPP: planning a vegetable plot and its fence. Makabansa: lots and fences in the barangay.',
    })
    case 'g5-fracmul': return plan(skill, {
      competency: 'Multiplies a fraction by a whole number and by another fraction, divides whole numbers and fractions by fractions and by whole numbers, writes answers in simplest form, and solves word problems with fractions.',
      can: ['Find a fraction of a whole number with a bar model (3/4 of 20).', 'Multiply fractions with the area model, and divide using "how many fit" and "keep, change, flip".', 'Solve word problems that need × or ÷ of fractions and give the answer in simplest form.'],
      picture: 'bar model and area model',
      objects: `${strips}; 20 to 30 counters per pair (calamansi, caps or stones)`,
      warm: 'Quick fractions of amounts aloud: half of 20, a quarter of 12, a third of 15.',
      real: [
        'share 20 counters into 4 equal plates. One plate is 1/4 of 20 = 5. Three plates are 3/4 of 20 = 15.',
        'fold a paper square in half one way and in thirds the other. Shade 1/2 and then 2/3 of it: the overlap is 2/6 = 1/3 of the paper.',
        'pairs use strips to find how many 1/4s fit in 3 wholes (12), and how many 3/4s fit in 3 (4).',
      ],
      realCheck: 'Note learners who think multiplying always makes things bigger. Ask: "Is half of 3/4 more or less than 3/4?"',
      draw: ['Draw a bar for 20 cut into 4 equal units and shade 3. Then draw a square for 2/3 × 1/2: columns for one fraction, rows for the other.', 'draw bars for three "fraction of a number" problems and one area model, then compare with the rule "top × top, bottom × bottom".'],
      drawCheck: 'Exit drawing: 2/5 of 15 as a bar model. Is the bar cut into 5 units of 3, with 2 shaded (6)?',
      write: ['write 3/4 × 20 = 60/4 = 15, 2/3 × 1/2 = 2/6 = 1/3, and 3 ÷ 1/4 = 3 × 4 = 12. Show "keep, change, flip" with a strip check.', 'solve allowance, rice and leche flan word problems together; learners say first whether it is "of", "how many fit" or "share".'],
      writeCheck: 'A learner who writes 1/2 ÷ 3 = 3/2 multiplied instead of shared. Ask them to cut half a strip into 3 equal parts.',
      home: 'At home: find 1/2, 1/4 and 3/4 of the family\'s rice for a day, and share a snack into equal fractions.',
      stretch: 'solve two-step problems (spent 1/3 of ₱600, then 1/4 of the rest) with a bar model.',
      integration: 'EPP: scaling recipes and measuring cloth. Makabansa: budgeting an allowance.',
    })
    case 'g5-decops': return plan(skill, {
      competency: 'Adds, subtracts, multiplies and divides decimals (to hundredths, and by whole numbers, decimals, and 10, 100 and 1,000), estimates to check the decimal point, and solves money and measurement word problems.',
      can: ['Add and subtract decimals with the points lined up, writing zeros in empty places.', 'Multiply decimals by counting decimal places, and multiply and divide by 10, 100 and 1,000 by moving the point.', 'Divide a decimal by a whole number, and solve palengke and change problems, checking with an estimate.'],
      picture: 'column with the points lined up',
      objects: 'play money (bills and coins with centavos), a price list from the palengke, and grid paper for columns',
      warm: 'Estimate aloud: ₱19.75 + ₱30.50 is about…? ₱49.50 × 3 is about…?',
      real: [
        'buy two items from the price list with play money and count the total, pesos under pesos and centavos under centavos.',
        'pairs pay for items with a ₱100 or ₱500 bill and count out the change, then check by adding back.',
        'pairs find the cost of 0.5 kg and 1.5 kg of a ₱120-per-kilo item with money, then share ₱75.50 among 5.',
      ],
      realCheck: 'Watch for learners who line up the last digits (12.5 + 3.75 as 1.25 + 3.75). Go back to pesos and centavos columns.',
      draw: ['Draw a column on grid paper: one square per digit, the points in one column. Fill empty places with 0. Draw an estimate box beside each problem.', 'do three column sums and differences together; for each multiplication, write the estimate first.'],
      drawCheck: 'Exit drawing: 45.6 − 3.75 in a column. Is 45.6 written 45.60 with the points lined up?',
      write: ['write 0.6 × 0.3: 6 × 3 = 18, two decimal places, 0.18. Write 3.45 × 100 = 345 and 72.5 ÷ 10 = 7.25 with arrows showing the point moving.', 'solve change, per-kilo and sharing problems from the price list, writing an estimate first each time.'],
      writeCheck: 'A learner who writes 0.6 × 0.3 = 1.8 forgot to count decimal places. Ask for an estimate: less than 1 × 1 = 1.',
      home: 'At home: check a receipt from the store by adding the prices, and work out the change from the money paid.',
      stretch: 'divide a decimal by a decimal (4.5 ÷ 0.5) by first multiplying both by 10, and explain why it works.',
      integration: 'Makabansa: budgets and change at the market. Science: measurements in meters and kilograms to hundredths.',
    })
    case 'g5-pctratio': return plan(skill, {
      competency: 'Writes and simplifies ratios, solves part-whole ratio problems with bar models, reads percent as "out of 100", changes between percents, fractions and decimals, and finds a percent of a number using benchmark percents.',
      can: ['Write the ratio of two quantities, and of a part to the whole, in simplest form.', 'Use a bar model of equal units to find a part when the ratio and the total are known.', 'Change between percent, fraction and decimal, and find 10%, 20%, 25%, 50% and 75% of a number with a bar.'],
      picture: 'bar model of equal units',
      objects: `${caps}; hundred grids on paper`,
      warm: 'Show a hundred grid with 25 squares shaded. "How many out of 100? What fraction is that?"',
      real: [
        'put out 2 red caps for every 3 yellow caps, three times over (6 red, 9 yellow). The ratio stays 2:3. Write 6:9 = 2:3.',
        'pairs share 40 caps in the ratio 2:3: make 2 piles and 3 piles of equal size, dealing out the caps until all are used (16 and 24).',
        'pairs shade 50, 25 and 10 squares on hundred grids and name each as a percent, a fraction and a decimal.',
      ],
      realCheck: 'Note learners who write 6:9 as 9:6, or who compare a part to the whole when asked part to part. Ask them to say the ratio in words first.',
      draw: ['Draw the 2:3 bar model: 2 units for red, 3 for yellow, 5 units = 40, so 1 unit = 8. Then draw a bar for ₱80 cut into 4 units of 25%.', 'draw bars for three ratio problems and three percent problems; learners say how many units and what each unit is worth.'],
      drawCheck: 'Exit drawing: 30% of 60 as a bar cut into 10 units. Is 1 unit 6, and 3 units 18?',
      write: ['write 25% = 25/100 = 1/4 = 0.25, and 25% of 80 = 80 ÷ 4 = 20. Write ratio steps: total units, one unit, then the part.', 'solve allowance, harvest and class ratio word problems together, each with a quick bar.'],
      writeCheck: 'A learner who gives 25% of 80 as 25 is reading the percent as a number of things. Go back to the bar: 100% is 80.',
      home: 'At home: look for percents on packs and signs (50% off, 20% more free) and explain what each means.',
      stretch: 'find 15% of a number as 10% + 5%, and share an amount in a ratio of three parts (2:3:5).',
      integration: 'Makabansa: savings and discounts. Science: mixtures in a ratio (water to juice).',
    })
    case 'g5-volume': return plan(skill, {
      competency: 'Finds the volume of cubes and rectangular prisms by counting unit cubes and by length × width × height, in cubic centimeters and cubic meters, finds a missing edge, and solves word problems including liters.',
      can: ['Find the volume of a box by counting cubes in one layer and the number of layers.', 'Use V = l × w × h for prisms and side × side × side for cubes, with cm³ or m³.', 'Find a missing edge from the volume, and change cm³ to liters (1,000 cm³ = 1 L).'],
      picture: 'box drawn with unit cubes',
      objects: 'small boxes (matchboxes, a shoebox), dice or sugar cubes, a ruler, and a 1-liter container',
      warm: 'Hold up two boxes. "Which holds more? How could we check?"',
      real: [
        'fill a small box with dice: count the bottom layer (rows × columns), then the number of layers. Multiply.',
        'pairs measure a box with a ruler in cm and find its volume with l × w × h, then check with cubes if they have them.',
        'pour 1 liter of water into a 10 cm × 10 cm × 10 cm box (or show one): 1,000 cm³ is 1 liter.',
      ],
      realCheck: 'Watch for learners who count only the cubes they can see on the outside. Take the top layer off so they see the cubes inside.',
      draw: ['Draw a box at an angle with its front, top and side faces cut into unit squares. Label the length, width and height.', 'draw three boxes with labels; learners find the bottom layer first, then the layers.'],
      drawCheck: 'Exit drawing: a box 4 by 3 by 2 with cubes. Can the learner say "12 in a layer, 2 layers, 24"?',
      write: ['write V = l × w × h = 4 × 3 × 2 = 24 cm³. For a cube with edge 5 cm, V = 5 × 5 × 5 = 125 cm³. Always write cm³ or m³.', 'solve a balikbayan box, a fish tank (in liters) and a missing-height problem together.'],
      writeCheck: 'A learner who adds the edges (4 + 3 + 2) or finds only the bottom layer needs to build the layers again with cubes.',
      home: 'At home: measure a box, a cabinet or a water container and find its volume.',
      stretch: 'find all the boxes with whole-number edges that have a volume of 24 cm³.',
      integration: 'Science: volume and capacity of containers. EPP: packing goods and storing water.',
    })
    case 'g5-linegraph': return plan(skill, {
      competency: 'Reads and interprets line graphs: reads values (including between grid lines), finds the highest and lowest, finds increases and decreases between points, and tells where the change is biggest.',
      can: ['Read the value of a point on a line graph using its scale.', 'Find the highest and lowest values and the difference between them.', 'Find the rise or fall between two points and where the line changes most.'],
      picture: 'line graph',
      objects: 'a thermometer (or weather reports), grid paper, a ruler, and a week of data from the class (temperature, rainfall or attendance)',
      warm: 'Show a table of temperatures at different hours. "When was it warmest? Coldest?"',
      real: [
        'record the temperature (or the number of learners present) at the same times for several days, in a table.',
        'pairs plot the class data on grid paper: time along the bottom, values up the side, a dot for each, then join the dots.',
        'pairs tell a partner the "story" of their graph: when it rose, fell or stayed the same.',
      ],
      realCheck: 'Note who reads the scale as 1 per line when it is 2 or 5. Count the scale aloud together first.',
      draw: ['Draw a line graph of rainfall from June to November with a scale of 50 mm. Show how to read a point halfway between two lines.', 'read three graphs together: find a value, the highest point, and the steepest part of the line.'],
      drawCheck: 'Exit drawing: plot 5 values and join them. Are the dots placed against the right scale lines?',
      write: ['write the values in a table under the graph, then write the changes between points: +20, −10, +40.', 'answer "how much did it go up from … to …" and "between which two points did it change most" together.'],
      writeCheck: 'A learner who finds the biggest value when asked for the biggest change needs to compare the steps between dots, not the dots.',
      home: 'At home: record something each day for a week (the time the family wakes up, the price of a kilo of rice) and draw a line graph.',
      stretch: 'choose a good scale for data with big values and draw the graph, then predict the next point and explain why.',
      integration: 'Science: weather and plant growth. Makabansa: prices over time.',
    })
    case 'g6-ratio': return plan(skill, {
      competency: 'Finds equivalent ratios and writes ratios in simplest form, solves proportion problems with ratio tables and bar models, shares quantities in a ratio, finds unit rates and better buys, and solves speed, distance and time problems.',
      can: ['Find equivalent ratios and write ratios in simplest form.', 'Solve proportion and sharing problems with a ratio table or a bar model.', 'Find unit rates (price of 1, km per hour) and use speed = distance ÷ time.'],
      picture: 'ratio table and bar model',
      objects: `${caps}; a price list, a map with a scale, and a recipe`,
      warm: 'Double and halve quickly: 3:5 doubled, 12:8 halved.',
      real: [
        'make a drink with 2 glasses of calamansi juice to 3 glasses of water. For a double batch, both double: 4:6. Fill a ratio table together.',
        'pairs share ₱600 (play money) in the ratio 2:3 by dealing it into 2 piles and 3 piles of equal size.',
        'compare two packs from the price list: 6 eggs for ₱54 or 10 eggs for ₱85. Find the price of 1 egg in each.',
      ],
      realCheck: 'Watch for learners who add instead of multiply (2:3 = 4:5). Go back to the drink: 4:5 tastes different.',
      draw: ['Draw a ratio table for rice: 3 kg → ₱150, 1 kg → ₱50, 5 kg → ₱250. Then a bar model for ₱600 in the ratio 2:3.', 'fill ratio tables for a recipe, a map scale and a jeepney trip (km in 1 hour, 2 hours, 3 hours).'],
      drawCheck: 'Exit drawing: share 45 in the ratio 4:5 with a bar. Are there 9 units of 5?',
      write: ['write speed = distance ÷ time, distance = speed × time, and time = distance ÷ speed, each with units (km/h, km, hours).', 'solve better-buy, map and travel problems together; each time write the "for 1" line first.'],
      writeCheck: 'A learner who picks the bigger pack as cheaper without dividing needs to find the price of 1 in each pack.',
      home: 'At home: compare the price of 1 of something in a small pack and a big pack at the store.',
      stretch: 'solve a three-part ratio (2:3:5) and a problem with two speeds (a trip there and back).',
      integration: 'Makabansa: smart buying and maps of the province. Science: speed of moving things. EPP: scaling recipes.',
    })
    case 'g6-percent': return plan(skill, {
      competency: 'Solves percent problems: finds the percent of a number, what percent one number is of another, and the whole from a part; finds discounts, sale prices, percent increase and decrease, the price with 12% VAT, and the VAT-free price.',
      can: ['Find a percent of a number, the percent one number is of another, and the whole from a part.', 'Find a discount and a sale price, and the percent increase or decrease (compared with the old amount).', 'Add 12% VAT to a price, and find the VAT-free price from a price that includes VAT (112%).'],
      picture: 'percent bar',
      objects: 'store flyers or price tags with discounts, receipts showing VAT, play money, and hundred grids',
      warm: 'Benchmark percents aloud: 10% of 250, 50% of 84, 25% of 120.',
      real: [
        'take a ₱400 price tag marked "25% off". Cut a paper strip for ₱400 into 4 equal parts; tear off 1 part (₱100). The rest is the sale price: ₱300.',
        'pairs read a receipt: find the VAT line and check that the total is 112% of the VAT-free amount.',
        'pairs compare a price before and after an increase (₱50 to ₱60): the change ₱10 compared with the OLD ₱50 is 20%.',
      ],
      realCheck: 'Watch for learners who take 12% of the price with VAT to get the VAT. Show with the bar that the price with VAT is 112%, not 100%.',
      draw: ['Draw a percent bar: 100% = the price, a piece cut off for the discount. For VAT, draw the 100% bar with a 12% piece added on the end, the whole labeled 112%.', 'draw bars for an increase, a decrease and a "find the whole" problem together.'],
      drawCheck: 'Exit drawing: a ₱560 price that includes VAT, as a bar. Is the whole bar 112% and the part before VAT ₱500?',
      write: ['write percent of: P% × whole; what percent: part ÷ whole × 100; whole: part ÷ P × 100. Write sale price = 100% − discount%, and VAT-free price = price with VAT ÷ 112 × 100.', 'solve flyer, receipt and price-change problems together; learners say first which amount is 100%.'],
      writeCheck: 'A learner who finds the percent change by dividing by the new amount needs to say which amount was first, and use that one.',
      home: 'At home: find a receipt and check the VAT, or find a "% off" sign and work out the sale price.',
      stretch: 'compare two discounts in a row (20% off, then 10% off) with one 30% discount, and explain the difference.',
      integration: 'Makabansa: taxes and smart buying. EPP: pricing products for a small business.',
    })
    case 'g6-circles': return plan(skill, {
      competency: 'Identifies the radius and diameter of a circle, and finds the circumference and area of a circle using π as 3.14 or 22/7, including in word problems.',
      can: ['Tell the radius from the diameter and back (d = 2r).', 'Find the circumference with C = π × d, and the area with A = π × r × r.', 'Choose 3.14 or 22/7 as given, and solve problems about wheels, tables and round gardens.'],
      picture: 'circle with its radius or diameter labeled',
      objects: 'round things (plates, a bilao, lids, a bicycle wheel), string, rulers or a tape measure, and squared paper',
      warm: 'Draw a circle around a lid. "Where is the center? How far across is it?"',
      real: [
        'wrap a string around a plate, then lay it straight next to the plate\'s diameter. It is a little more than 3 diameters long.',
        'pairs measure the circumference and diameter of three round things and divide C ÷ d. All answers are close to 3.14.',
        'pairs trace a circle on squared paper and count the squares inside to estimate its area, then compare with π × r × r.',
      ],
      realCheck: 'Note learners who mix up radius and diameter. Ask them to point to the center first, then measure from it.',
      draw: ['Draw a circle with its center, a radius and a diameter, all labeled. Cut a paper circle into 8 wedges and lay them in a near-rectangle: about πr long and r high, so the area is π × r × r.', 'label three circles together and decide which formula and which π each problem needs.'],
      drawCheck: 'Exit drawing: a circle with a diameter of 14 cm. Can the learner label the radius as 7 cm?',
      write: ['write C = 3.14 × 10 = 31.4 cm for d = 10 cm, and A = 22/7 × 7 × 7 = 154 cm² for r = 7 cm. Always write cm or cm².', 'solve bilao, table top and wheel problems together; for a wheel, one turn rolls one circumference.'],
      writeCheck: 'A learner who uses the radius in C = π × d, or the diameter in A = π × r × r, needs to label r and d on the drawing before every problem.',
      home: 'At home: measure round things (a plate, a pot lid, a bucket) and find their circumference and area.',
      stretch: 'find the area of a half circle and of a ring (a big circle minus a small one).',
      integration: 'Science: wheels and motion. Arts: designing with circles (parol, mandala).',
    })
    case 'g6-integers': return plan(skill, {
      competency: 'Reads and compares integers on the number line, and adds and subtracts integers, including subtracting a negative, in contexts such as temperature, floors below ground and money owed.',
      can: ['Place and read integers on a number line and compare them (−8 < −3).', 'Add integers by moving right for positive and left for negative.', 'Subtract integers by adding the opposite, and solve temperature, elevation and money problems.'],
      picture: 'number line',
      objects: 'a long number line on the floor (chalk or tape) from −10 to 10, and two colours of counters (one colour for +1, one for −1)',
      warm: 'Show a freezer thermometer or a building with basement floors. "What is below 0?"',
      real: [
        'a learner stands at 3 on the floor number line and walks 5 steps left: 3 + (−5) = −2.',
        'pairs use two-colour counters: a + and a − counter make zero. Show −4 + 6 by pairing them off.',
        'pairs act out subtracting a negative: owing ₱30 (−30), the debt of ₱10 is taken away, so −30 − (−10) = −20.',
      ],
      realCheck: 'Watch for learners who think −8 is greater than −3. Stand them on the floor line: further left is less.',
      draw: ['Draw a number line from −10 to 10. Show 4 + (−7) as an arrow from 4, 7 steps left, ending at −3.', 'draw arrows for three sums and three differences together; for each difference, rewrite it as adding the opposite first.'],
      drawCheck: 'Exit drawing: −2 − 5 on a number line. Does the arrow start at −2 and end at −7?',
      write: ['write the rules in the learners\' words: same signs, add and keep the sign; different signs, subtract and take the sign of the bigger; subtracting is adding the opposite.', 'solve freezer, diver and elevator problems together and check each on the number line.'],
      writeCheck: 'A learner who writes 5 − (−3) = 2 is not yet changing the subtraction to adding the opposite. Go back to the counters.',
      home: 'At home: find negative numbers around you (freezer temperature, basement floors, money owed) and explain each one.',
      stretch: 'find the difference between the highest and lowest temperatures in a list, and make up a story for −6 + 10.',
      integration: 'Science: temperature and sea level. Makabansa: elevations of places in the Philippines and money in a family budget.',
    })
    case 'g6-algebra': return plan(skill, {
      competency: 'Writes simple algebraic expressions from words, evaluates them for given values, combines like terms, solves one-step equations, and finds the rule of a pattern.',
      can: ['Write an expression for words like "5 more than n" and "3 times n, plus 2".', 'Find the value of an expression for a given value of the letter, and combine like terms.', 'Solve one-step equations with a bar model, and find the rule of a number pattern.'],
      picture: 'bar model with a bar labeled n',
      objects: 'small paper bags or envelopes (each hides an unknown number of beans or caps), loose caps, and index cards with words and expressions',
      warm: 'Guess my number: "I am thinking of a number. I add 5 and get 12. What is my number?"',
      real: [
        'put an unknown number of caps in a bag and 3 loose caps beside it: "n + 3". Open the bag (7 caps): the value is 10.',
        'pairs make 3 bags with the same unknown number in each: "3n". Then add 2 loose caps: "3n + 2".',
        'pairs balance: bag + 4 caps = 11 caps. Take 4 from both sides: the bag holds 7.',
      ],
      realCheck: 'Note learners who read 3n as 3 + n or as "thirty-something". Show three bags again.',
      draw: ['Draw a bar labeled n with a short bar of 5 next to it: n + 5. Draw three equal bars of n under a bracket of 24: 3n = 24.', 'match word cards to expression cards and draw the bar model for each.'],
      drawCheck: 'Exit drawing: the bar model for n − 4 = 9. Is the whole bar n, with 4 taken away and 9 left?',
      write: ['write 3n + 2 with n = 5: 3 × 5 + 2 = 17 (multiply first). Write 4x + 3x = 7x. Solve n + 7 = 15 by taking 7 from both sides.', 'solve jeepney fare and savings problems: write the expression, then find its value.'],
      writeCheck: 'A learner who writes 3n with n = 5 as 35 needs to rewrite 3n as 3 × n every time for now.',
      home: 'At home: write an expression for something that changes (the cost of n eggs, savings after n weeks) and find its value for a few weeks.',
      stretch: 'solve two-step equations (2n + 3 = 17) with a bar model, and write a rule for a matchstick pattern.',
      integration: 'Makabansa: fares and budgets. Science: rules from patterns in data.',
    })
    case 'g6-probability': return plan(skill, {
      competency: 'Describes the chance of an event with words (impossible to certain) and as a fraction, finds simple probabilities with bags, spinners and dice, and counts the outcomes of two events.',
      can: ['Describe an event as impossible, unlikely, equally likely, likely or certain.', 'Find the probability of an event as a fraction in simplest form: ways you want ÷ all the ways.', 'Count the outcomes of two events (a coin and a die, shirts and shorts) by listing or multiplying.'],
      picture: 'bag of counters and a list of outcomes',
      objects: 'a bag or can with caps in 3 colours, a paper spinner with equal parts, a die and a coin per pair',
      warm: 'Say a sentence and have learners show thumbs up (likely), sideways (equally likely) or down (unlikely): "It will rain in August."',
      real: [
        'put 3 red and 1 yellow cap in a can. Ask: "Which am I more likely to pick?" Pick 20 times and tally: red comes up about 3 times as often.',
        'pairs toss a coin 20 times and roll a die 30 times, tally, and compare with 1/2 and 1/6.',
        'pairs list every outfit from 2 shirts and 3 shorts using cut-out pictures, and count them.',
      ],
      realCheck: 'Watch for learners who say a colour is "lucky". Bring them back to counting how many of each are in the can.',
      draw: ['Draw the can with its caps and write P(red) = 3/4. Draw a spinner with 8 equal parts and find P for each colour.', 'draw a table of outcomes for a coin and a die (2 rows, 6 columns) and count the boxes.'],
      drawCheck: 'Exit drawing: a bag with 2 green and 6 white. Does the learner write P(green) = 2/8 = 1/4?',
      write: ['write P(event) = ways you want ÷ all the ways, as a fraction in simplest form. 0 is impossible, 1 is certain, 1/2 is equally likely.', 'find probabilities for a die (even, more than 4, a 7) and count outcomes by multiplying.'],
      writeCheck: 'A learner who writes 2/6 for 2 green and 6 white is comparing green with white, not with all 8. Count all the caps together.',
      home: 'At home: play a game with a die or coin and keep a tally of what comes up.',
      stretch: 'list all the outcomes for two dice and find the probability that the sum is 7.',
      integration: 'Science: chance in weather forecasts. Makabansa: fair games at the fiesta.',
    })
  }
  return null
}
