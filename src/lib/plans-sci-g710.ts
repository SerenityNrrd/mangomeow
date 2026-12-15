// Weekly teacher lesson plans for the Grade 7 to 10 science units, in the same ILAW layout as plans.ts.
// The five days follow the unit loop: explore something real, explain it with drawings and key words, practice
// (with the lab-at-home or a class demonstration), the unit test, then reteach and stretch. Competencies are in
// plain words; the teacher writes the official MATATAG code beside them. Every lab uses kitchen materials only:
// no flames, no wall sockets, and a grown-up present.
import { passOf, QUICK_CHECK, sizesFor } from './mastery'
import { lastDays, type Plan } from './plans'
import type { Skill } from './skills'

/** A safe activity to do at home (or as a class demonstration). The lesson's Learn step shows the same one. */
export interface Lab { title: string; need: string[]; steps: string[]; safe: string; see: string }

export const S710_LABS: Record<string, Lab> = {
  'g7-sci-method': {
    title: 'Does salt make ice melt faster?',
    need: ['4 ice cubes of the same size', '4 small plates or saucers', 'salt', 'a teaspoon', 'a clock or phone timer', 'paper and pencil'],
    steps: ['Label the plates 0, 1, 2 and 3 (teaspoons of salt).', 'Put one ice cube on each plate at the same time, in the same room.', 'Sprinkle the labelled amount of salt on each cube.', 'Check every 5 minutes and write down when each cube has fully melted.', 'Make a table, then say which variable you changed, which you measured and which you kept the same.'],
    safe: 'Do not taste the salty water. Wipe up spills so no one slips.',
    see: 'The cubes with more salt should melt sooner. If one result does not fit the pattern, repeat that trial.',
  },
  'g7-sci-cells': {
    title: 'A cell in a bag',
    need: ['a clear plastic bag with a zipper', 'water', 'a small round fruit such as a calamansi (nucleus)', 'a few beans (mitochondria)', 'a few green peas or leaves cut small (chloroplasts)', 'a small box that the bag fits in (cell wall)'],
    steps: ['Half fill the bag with water: this is the cytoplasm, and the bag is the cell membrane.', 'Add the calamansi as the nucleus and the beans as mitochondria. Close the bag: this is an animal cell.', 'Add the green pieces as chloroplasts and put the bag in the box: now it is a plant cell.', 'Explain each part and its job to the grown-up.'],
    safe: 'Wash your hands before and after. Do not eat the food afterwards. Clean up spilled water.',
    see: 'Only the plant cell model has a cell wall (the box) and chloroplasts (the green pieces).',
  },
  'g7-sci-mixtures': {
    title: 'Strong and weak juice, warm and cold water',
    need: ['powdered juice or sugar', 'a measuring spoon', '3 clear glasses of the same size', 'water left in the sun for an hour', 'cold water from the refrigerator', 'a spoon for stirring'],
    steps: ['Put 1 cup of water in each glass. Add 1, 2 and 3 spoons of powder. Stir the same number of times.', 'Line up the glasses from palest to darkest. Which is most concentrated?', 'Now drop 1 spoon of sugar into a glass of sun-warmed water and 1 into cold water at the same time. Stir both the same way and time how long each takes to dissolve.'],
    safe: 'Use clean glasses and spoons. Taste only if a grown-up says it is clean and safe, and only a sip.',
    see: 'More powder in the same water makes a darker, more concentrated drink. Sugar dissolves faster in the warmer water.',
  },
  'g7-sci-motion': {
    title: 'How fast do you walk?',
    need: ['a tape measure or a meter stick', 'chalk or stones to mark the ground', 'a phone or watch that shows seconds', 'a partner'],
    steps: ['Mark a straight 10 m track in a safe, open space.', 'Walk the track while your partner times you. Then do it walking fast.', 'Work out each speed: 10 m ÷ your time.', 'Walk 6 m forward, then 2 m back. Work out the distance and the displacement.'],
    safe: 'Use a yard, court or field away from traffic. Walk, do not run, if the ground is slippery.',
    see: 'A shorter time means a higher speed. Walking forward and back gives a distance of 8 m but a displacement of only 4 m.',
  },
  'g7-sci-earth': {
    title: 'Rain on a hill: erosion in a tray',
    need: ['a baking tray or a box lid', 'soil or sand', 'a handful of grass, leaves or dry rice straw', 'a plastic cup with small holes poked in the bottom', 'a cup of water', 'a book to tilt the tray'],
    steps: ['Pile damp soil at one end of the tray to make a hill. Tilt the tray on a book.', 'Cover half the hill with grass or leaves. Leave the other half bare.', 'Hold the holey cup over the hill and pour water into it to make “rain”.', 'Watch where the soil goes and where it piles up at the bottom.'],
    safe: 'Do it outside or over newspaper. Wash your hands after handling soil.',
    see: 'More soil washes off the bare side (erosion) and settles at the bottom (deposition). Plants hold soil in place.',
  },
  'g8-sci-ecosystems': {
    title: 'What rots and what does not',
    need: ['a clear jar or a cut plastic bottle', 'garden soil', 'a piece of banana peel', 'a leaf', 'a small piece of plastic wrapper', 'water'],
    steps: ['Fill the jar halfway with damp soil.', 'Place the peel, the leaf and the plastic against the side of the jar where you can see them, and cover them with a little soil.', 'Cover the jar loosely and keep it in the shade.', 'Look once a day for two weeks and draw what you see.'],
    safe: 'Keep the jar covered. Do not open it close to your face or smell it. Wash your hands after touching it.',
    see: 'Decomposers break down the peel first, then the leaf. The plastic does not rot: it stays in the environment.',
  },
  'g8-sci-atoms': {
    title: 'Atoms from beans',
    need: ['three kinds of seeds or beans: red beans (protons), mongo (neutrons), rice grains (electrons)', 'paper plates or paper', 'a pen'],
    steps: ['Draw a small circle (the nucleus) and two or three bigger rings (shells) on each plate.', 'Build carbon: 6 red beans and 6 mongo in the nucleus, then 2 rice grains on the first ring and 4 on the second.', 'Build sodium (11 p, 12 n; electrons 2, 8, 1) and chlorine (17 p, 18 n; electrons 2, 8, 7).', 'Take one rice grain from sodium and give it to chlorine. Say the charge of each.'],
    safe: 'Do not put seeds in your mouth or nose. Keep them away from small children.',
    see: 'Sodium becomes 1+ (11 protons, 10 electrons) and chlorine becomes 1− (17 protons, 18 electrons).',
  },
  'g8-sci-forces': {
    title: 'The coin and the card',
    need: ['a drinking glass', 'a playing card or a small piece of stiff cardboard', 'a coin', 'a toy car', 'a few more coins to load the car'],
    steps: ['Put the card on top of the glass and the coin on the card.', 'Flick the card quickly sideways. Watch the coin.', 'Give the empty toy car a gentle push and see how far it goes. Tape some coins on it and push with the same strength.', 'Say which of Newton’s laws each part shows.'],
    safe: 'Coins are small: keep them away from young children. Flick the card away from people’s faces.',
    see: 'The coin drops into the glass because of inertia (first law). The loaded car speeds up less with the same push (second law).',
  },
  'g8-sci-quakes': {
    title: 'A shake table and a family plan',
    need: ['a tray or a flat box lid', '4 round pencils or marbles', 'paper cups, small boxes or blocks', 'tape', 'paper and pencil'],
    steps: ['Put the tray on the pencils so it can roll. Build two small towers on it, one taped together with cross braces and one not.', 'Shake the tray gently side to side, then harder. Which tower stands longer?', 'With the family, list what goes in a go-bag and agree where to meet after an earthquake.', 'Practice Duck, Cover and Hold under a sturdy table.'],
    safe: 'Build only small, light towers. Keep marbles away from small children.',
    see: 'The braced tower survives stronger shaking. A ready family knows what to do before, during and after.',
  },
  'g9-sci-body': {
    title: 'Pulse before and after exercise',
    need: ['a clock or phone that shows seconds', 'paper and pencil'],
    steps: ['Sit still for 2 minutes. Find your pulse on the inside of your wrist with two fingers.', 'Count the beats for 15 seconds and multiply by 4.', 'Do jumping jacks for 1 minute, then take your pulse again at once.', 'Take it every minute until it is back near your resting rate. Draw a line graph.'],
    safe: 'Ask a grown-up first if you have a heart or breathing condition. Stop if you feel dizzy or unwell.',
    see: 'The pulse rises with exercise and slowly comes back down. A fit heart recovers faster.',
  },
  'g9-sci-genetics': {
    title: 'Coin-toss crosses',
    need: ['2 coins', 'masking tape and a pen', 'paper and pencil'],
    steps: ['Stick tape on both sides of each coin. Write T on one side and t on the other: each coin is a Tt parent.', 'Toss both coins together. The two letters that land up are one offspring.', 'Do 40 tosses and tally TT, Tt and tt.', 'Compare with the Punnett square for Tt × Tt.'],
    safe: 'Coins are small: keep them away from young children.',
    see: 'Close to 1 TT : 2 Tt : 1 tt, so about 3 tall to 1 short. More tosses come closer to the square.',
  },
  'g9-sci-bonding': {
    title: 'Salt crystals and electron trades',
    need: ['table salt', 'water', 'a dark plate', 'a spoon', 'a magnifying glass if you have one', 'beans and paper circles'],
    steps: ['Stir salt into half a cup of water until no more dissolves. Pour a thin layer onto the dark plate.', 'Leave it in the sun for a day or two until the water dries.', 'Look closely at the crystals that form.', 'With beans as electrons, show sodium giving 1 to chlorine (ionic) and two hydrogens sharing with oxygen (covalent).'],
    safe: 'Do not taste the salt water. Keep the plate where it will not be knocked over.',
    see: 'Salt crystals are small cubes: the ions stack in a regular pattern held by ionic bonds.',
  },
  'g9-sci-energy': {
    title: 'Your power on the stairs',
    need: ['a flight of stairs with a handrail', 'a tape measure', 'a phone timer', 'a bathroom scale (or a known mass)'],
    steps: ['Measure one step and count the steps to find the height in meters.', 'Walk up at a steady pace while a partner times you. Then walk up faster (but safely).', 'Work out the work: mass × 10 × height (joules).', 'Work out the power each time: work ÷ time (watts).'],
    safe: 'Walk, do not run. Hold the handrail. Stop if you feel tired or dizzy.',
    see: 'The work is the same both times, but going up faster means more power.',
  },
  'g9-sci-volcano': {
    title: 'A sticky and a runny eruption',
    need: ['two small plastic bottles or cups', 'sand or soil to build two cones', 'baking soda', 'vinegar', 'dishwashing liquid', 'a tray'],
    steps: ['On the tray, build a sand cone around each bottle.', 'Put 1 spoon of baking soda in each bottle. Add a squirt of dishwashing liquid to one of them.', 'Pour a little vinegar into both at the same time.', 'Compare the two “eruptions”: which is foamier and slower, which is runnier?'],
    safe: 'Do it outside or on the tray. Keep vinegar away from eyes. Do not taste anything.',
    see: 'The soapy one is thick and foamy, like sticky magma; the other runs like runny lava. It is only a model: real eruptions are driven by gas in hot magma.',
  },
  'g10-sci-evolution': {
    title: 'Hungry birds: natural selection',
    need: ['a sheet of newspaper', '20 small squares cut from newspaper', '20 small squares cut from plain colored paper', 'a timer', 'a partner'],
    steps: ['Spread the newspaper sheet on a table and scatter all 40 squares on it.', 'The partner is a “bird” and picks up as many squares as possible in 15 seconds, one at a time.', 'Count the squares left of each kind (the survivors). Give each survivor one “offspring” of its own kind.', 'Repeat for 3 generations and record the numbers in a table.'],
    safe: 'Use blunt scissors. Pick up every paper square at the end.',
    see: 'The newspaper squares are harder to see, so more survive and they become most of the population.',
  },
  'g10-sci-reactions': {
    title: 'Does mass disappear when gas is made?',
    need: ['a small plastic bottle', 'a balloon', 'vinegar', 'baking soda', 'a funnel or rolled paper', 'a kitchen scale'],
    steps: ['Pour vinegar into the bottle to a depth of about 3 cm.', 'Use the funnel to put 1 teaspoon of baking soda into the balloon.', 'Stretch the balloon over the bottle’s mouth without letting the soda fall in. Weigh it all.', 'Lift the balloon so the soda drops in. When the fizzing stops, weigh it again.'],
    safe: 'Point the bottle away from faces. Use only a little baking soda. Do not drink anything.',
    see: 'The balloon fills with carbon dioxide, but the mass stays the same (a balloon this full may read a tiny bit less on the scale because air pushes up on it).',
  },
  'g10-sci-waves': {
    title: 'A nail electromagnet',
    need: ['a large iron nail', 'about 1 m of thin insulated wire', 'one 1.5 V dry cell (size D or AA)', 'tape', 'paper clips'],
    steps: ['Leaving loose ends, wrap the wire 10 times around the nail.', 'With a grown-up, tape the bare wire ends to the two ends of the battery for a few seconds. Count the paper clips the nail picks up.', 'Disconnect. Wrap 10 more turns and test again. Repeat up to 50 turns.', 'Make a table of turns and paper clips.'],
    safe: 'Use only a 1.5 V dry cell, never a wall socket or a car battery. Connect for a few seconds only: the wire and battery can get warm.',
    see: 'More turns of wire pick up more paper clips: a stronger electromagnet.',
  },
  'g10-sci-plates': {
    title: 'Cracker plates',
    need: ['4 plain crackers (biskwit)', 'a thick spread such as mashed banana or jam on a plate (the soft mantle)', 'a glass of water'],
    steps: ['Lay two crackers on the spread, touching. Push them slowly apart: what opens between them? (divergent)', 'Lay two crackers touching and slide them past each other: notice the rough, jerky motion. (transform)', 'Dip the edge of one cracker in water for a second. Push the two together: one edge crumples up. (convergent)'],
    safe: 'This is a model, not a snack. Check for food allergies. Wash hands before and after.',
    see: 'Moving apart opens a gap where the spread (magma) rises; pushing together crumples the softened edge like folded mountains.',
  },
}

interface Parts {
  competency: string
  can: [string, string, string]
  /** Real things for Day 1 and the Day 5 reteach. */
  objects: string
  warm: string
  /** Day 1: explore something real. */
  explore: [string, string, string]
  exploreCheck: string
  /** Day 2: explain with a drawing on the board and the key words. */
  explain: [string, string]
  explainCheck: string
  /** Day 3: a worked example, then practice. */
  practice: [string, string]
  practiceCheck: string
  stretch: string
  integration: string
}

const labText = (l: Lab) => `“${l.title}”. You need: ${l.need.join(', ')}. ${l.steps.map((s, i) => `${i + 1}. ${s}`).join(' ')} Look for: ${l.see} Safety: ${l.safe}`

function plan(skill: Skill, p: Parts): Plan {
  const lab = S710_LABS[skill.id]
  return {
    area: 'Science',
    competency: p.competency,
    objectives: [...p.can, `Score ${passOf(sizesFor(skill.stage).test)} of ${sizesFor(skill.stage).test} or better on the unit test.`],
    days: [
      {
        title: 'Explore',
        pre: `${p.warm} Then the quick check: ${QUICK_CHECK} questions, on phones or read aloud. A learner with all ${QUICK_CHECK} right can go to the stretch work.`,
        flow: [`I do: ${p.explore[0]}`, `We do: ${p.explore[1]}`, `You do: ${p.explore[2]}`, 'Close: each pair writes one question they still have. Keep the questions for Day 3.'],
        resources: [p.objects.charAt(0).toUpperCase() + p.objects.slice(1), `MangoMeow lesson "${skill.title}": the Learn cards`, 'No devices: the real things and the board are enough today'],
        check: p.exploreCheck,
      },
      {
        title: 'Explain',
        pre: 'Two learners retell yesterday’s activity in their own words. Write the key words on the board as they come up.',
        flow: [
          `I do: ${p.explain[0]}`,
          `We do: ${p.explain[1]}`,
          'You do: partners quiz each other on the key words with books closed, then swap.',
          'Close: “Which word was hardest? Say it in your own words, in English or Filipino.”',
        ],
        resources: ['Board and chalk', 'Notebooks', `MangoMeow lesson "${skill.title}": the Learn cards show the same drawings`],
        check: p.explainCheck,
      },
      {
        title: 'Practice and lab',
        pre: 'Answer the questions from the Day 1 close that the class can now answer.',
        flow: [
          `I do: ${p.practice[0]}`,
          `We do: ${p.practice[1]}`,
          `You do: practice, ${sizesFor(skill.stage).practice} questions with hints on phones, or the printed worksheet. Partners check each other and explain one answer.`,
          `Lab at home, or a class demonstration: ${lab ? `“${lab.title}”. Go through the steps and the safety note together.` : 'a short demonstration of the idea.'}`,
        ],
        resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet (new questions each time it is opened)', lab ? `Lab materials: ${lab.need.join(', ')}` : 'Demonstration materials'],
        check: p.practiceCheck,
      },
      ...lastDays(skill, { warm: 'Three warm-up questions answered aloud as a class, with reasons.', objects: p.objects, stretch: p.stretch }),
    ],
    integration: p.integration,
    extended: [
      lab ? `Lab at home with a grown-up: ${labText(lab)}` : 'A short activity at home with a grown-up.',
      'Learners with a phone at home: the lesson, practice and review work with no mobile data once the weekly pack is saved.',
      'Send the worksheet home for learners who were absent.',
    ],
  }
}

const PARTS: Record<string, Parts> = {
  'g7-sci-method': {
    competency: 'Plans and carries out a fair test: identifies the independent, dependent and controlled variables, and reads results from a table to draw a conclusion.',
    can: ['Write a testable hypothesis in the form “If …, then …”.', 'Name the independent, dependent and controlled variables of an experiment.', 'Describe the pattern in a table of results, predict a value, and spot a result that does not fit.'],
    objects: 'ice cubes, salt, saucers, a timer, and a results table drawn on the board',
    warm: 'Ask: “Does a seed grow faster in the sun or the shade? How could we find out for sure?”',
    explore: ['set up the salt-and-ice test with the class watching: 4 saucers, 0 to 3 teaspoons of salt. Think aloud about what must stay the same.', 'while the ice melts, the class lists everything that could change the result. Sort the list into “we change it”, “we measure it” and “we keep it the same”.', 'pairs write a hypothesis for the test and a table to record the times.'],
    exploreCheck: 'Does every pair’s hypothesis name one thing that changes and one thing that is measured? Pairs who change two things at once need another example.',
    explain: ['draw a three-column chart: independent, dependent, controlled. Fill it in for the ice test, then for one experiment from the app.', 'read three short experiments aloud (the app’s Learn has more). The class says which variable goes in which column, and why.'],
    explainCheck: 'Exit slip: “Biboy drops a ball from 50, 100 and 150 cm and measures the bounce.” Name the independent and dependent variables.',
    practice: ['draw a results table on the board with one odd result. Show how to describe the trend, predict a value halfway between two rows, and spot the result to repeat.', 'the class graphs the ice-test results together and writes one conclusion sentence.'],
    practiceCheck: 'Can the learner explain why a result that breaks the pattern should be repeated rather than erased?',
    stretch: 'design your own fair test about a question from home (drying clothes, cooking rice, plant growth), with a table and a hypothesis.',
    integration: 'Mathematics: tables, line graphs, halfway values. English: writing “If …, then …” sentences and a short conclusion.',
  },
  'g7-sci-cells': {
    competency: 'Describes the parts and functions of plant and animal cells, tells them apart, and uses a microscope correctly, including total magnification.',
    can: ['Name the parts of plant and animal cells and say what each does.', 'Tell a plant cell from an animal cell by its cell wall and chloroplasts.', 'Use the parts of a microscope properly and work out total magnification (eyepiece × objective).'],
    objects: 'a cell-in-a-bag model (bag, water, calamansi, beans, green peas, a box), a microscope or magnifying glass, onion and leaves',
    warm: 'Show an onion and a leaf. Ask: “What are they made of, if we look very, very closely?”',
    explore: ['build the cell-in-a-bag model in front of the class, naming each part as you add it. Then put it in the box to make a plant cell.', 'if the school has a microscope, look at onion skin (stained with a drop of iodine antiseptic) together; otherwise use a magnifying glass on a leaf.', 'small groups draw what they saw and label any parts they can.'],
    exploreCheck: 'Which groups can say what the box and the green pieces stand for? They are ready to compare plant and animal cells.',
    explain: ['draw a plant cell and an animal cell side by side. Label the parts and write each one’s job.', 'the class makes a Venn diagram: parts only in plant cells, parts in both.'],
    explainCheck: 'Exit slip: draw an animal cell and label 4 parts. Is there no cell wall and no chloroplast?',
    practice: ['show the microscope parts and the rule “eyepiece × objective”: 10× × 40× = 400×.', 'the class works out the total magnification for each objective on a real or drawn microscope.'],
    practiceCheck: 'Watch for learners who add instead of multiply (10 + 40). Have them say “times bigger” aloud.',
    stretch: 'compare a cheek cell and an onion cell (photos or slides), and explain how a nerve cell’s shape fits its job.',
    integration: 'Mathematics: multiplying magnifications. Health: why washing hands matters for single-celled germs.',
  },
  'g7-sci-mixtures': {
    competency: 'Distinguishes pure substances, homogeneous and heterogeneous mixtures, solutions, suspensions and colloids; expresses concentration in percent; and reads solubility.',
    can: ['Sort materials into pure substances and homogeneous or heterogeneous mixtures, and pick a method to separate a mixture.', 'Work out percent by mass and by volume.', 'Read a solubility graph and say whether a solution is saturated or unsaturated.'],
    objects: 'clear glasses, water, sugar or powdered juice, salt, sand, milk, a flashlight, a strainer or cloth filter',
    warm: 'Hold up halo-halo (or a picture) and a glass of salt water. Ask: “Which one can you see the parts of?”',
    explore: ['make salt water, sand in water and milk in water in three glasses. Shine a flashlight through each and let them stand.', 'the class describes each glass: clear or cloudy, does it settle, does the beam show?', 'groups try to separate sand from water (filter) and say how they would get salt back from salt water (evaporation).'],
    exploreCheck: 'Can groups explain why the strainer cannot remove dissolved salt? That shows they understand “dissolved”.',
    explain: ['draw a chart: pure substance, homogeneous mixture, heterogeneous mixture; and solution, colloid, suspension. Put each glass in its box.', 'write solute, solvent, concentration and saturated with the juice example. The class makes up an example for each word.'],
    explainCheck: 'Exit slip: “10 g of sugar in 90 g of water.” What is the solute? What is the mass of the solution?',
    practice: ['work out percent by mass: 10 g ÷ (10 + 90) g × 100 = 10%. Then read a solubility graph: up from the temperature, across to the grams.', 'the class does two concentration problems and reads three points from a drawn graph.'],
    practiceCheck: 'The common mistake is dividing by the water only (10 ÷ 90). Ask “what is the whole solution?” until learners add first.',
    stretch: 'compare the concentration of two drinks from their labels, or explain from the graph how many grams crystallize when a saturated solution cools.',
    integration: 'Mathematics: percent. Home economics: making brine, syrup and juice. Health: oral rehydration solutions are mixed to a set concentration.',
  },
  'g7-sci-motion': {
    competency: 'Describes motion in terms of distance, displacement, speed and velocity, calculates average speed, and interprets distance-time graphs.',
    can: ['Tell distance from displacement and speed from velocity.', 'Calculate speed, distance or time with speed = distance ÷ time, and average speed for a trip in parts.', 'Read speed, rest and total distance from a distance-time graph.'],
    objects: 'a tape measure, chalk, a phone timer, a toy car and a ramp',
    warm: 'Ask: “A jeepney goes from the plaza to the market and back. How far did it travel? How far is it from where it started?”',
    explore: ['walk 5 steps forward and 2 back while the class counts. Ask for the distance and how far you are from the start.', 'time volunteers walking a marked 10 m. The class works out each speed.', 'pairs roll a toy car along the floor, mark where it is each second, and measure.'],
    exploreCheck: 'Can learners say why walking back makes the displacement smaller but the distance bigger?',
    explain: ['write speed = distance ÷ time and show the triangle for finding distance and time. Add a direction to make it velocity.', 'draw a distance-time graph of the toy car: a sloping part, a flat part and a steeper part. The class says what the car did in each.'],
    explainCheck: 'Exit slip: a flat line on a distance-time graph means what? A steeper line means what?',
    practice: ['work one speed problem, one average-speed problem (total distance ÷ total time) and one graph problem on the board.', 'the class solves a trip in two parts and explains why averaging the two speeds gives the wrong answer.'],
    practiceCheck: 'Watch for learners who multiply distance by time. Ask them to say the units aloud: meters per second means meters divided by seconds.',
    stretch: 'plan a jeepney trip with two legs and different speeds, draw its distance-time graph and work out the average speed.',
    integration: 'Mathematics: division, rates and graphs. Road safety: why vehicles need distance to stop.',
  },
  'g7-sci-earth': {
    competency: 'Describes the location of the Philippines using latitude and longitude, its main island groups and landforms, and the processes (weathering, erosion, deposition, the rock cycle) that shape the land.',
    can: ['Locate places using latitude and longitude, and describe where the Philippines is.', 'Explain why the Philippines has many volcanoes, earthquakes and typhoons.', 'Tell weathering, erosion and deposition apart, and sort rocks into igneous, sedimentary and metamorphic.'],
    objects: 'a map or globe of the Philippines, a grid drawn on the board, rock samples (or pictures), a tray of soil and a cup with holes',
    warm: 'Ask: “If a friend abroad asked where the Philippines is, how would you describe it?”',
    explore: ['show the Philippines on a map or globe. Trace the equator, the Tropic of Cancer and the Pacific Ring of Fire.', 'the class finds the three island groups, Mayon, Taal, Pinatubo and Mount Apo on the map.', 'groups do the erosion tray: rain on a bare hill and a covered hill.'],
    exploreCheck: 'Can groups describe where the soil went and where it piled up? That is erosion and deposition.',
    explain: ['draw a latitude and longitude grid. Mark points and read their coordinates: latitude first.', 'show three rocks (or pictures) and explain how each kind forms. Add the weathering, erosion and deposition chart.'],
    explainCheck: 'Exit slip: give the coordinates of two points on a grid, latitude first.',
    practice: ['read coordinates on a grid, then sort ten examples into weathering, erosion and deposition.', 'the class finds the coordinates of their own province on a map with a grid.'],
    practiceCheck: 'Watch for learners who read longitude first. Remind them: “Up the ladder (latitude) first, then along.”',
    stretch: 'find the latitude and longitude of three Philippine volcanoes and explain the rock that each kind of eruption makes.',
    integration: 'Araling Panlipunan: map skills and the regions of the Philippines. DRRM: typhoons, volcanoes and earthquakes in the learners’ own province.',
  },
  'g8-sci-ecosystems': {
    competency: 'Explains how energy flows through food chains and food webs (about 10% per level), how matter cycles, and how organisms interact in an ecosystem.',
    can: ['Identify producers, consumers and decomposers, and the trophic level of each organism in a food chain.', 'Calculate the energy passed along a food chain using the 10% rule.', 'Describe the water, carbon and nitrogen cycles and name relationships such as mutualism and parasitism.'],
    objects: 'name cards of local organisms, string or yarn for a food web, a decomposition jar',
    warm: 'Ask: “What did you eat for breakfast? Where did its energy come from before that?”',
    explore: ['trace one breakfast back to the sun on the board: egg ← chicken ← corn ← sun.', 'learners hold organism cards from a rice field; connect them with yarn from food to eater to build a web.', 'set up the decomposition jar with the class and predict what will rot first.'],
    exploreCheck: 'Ask what happens in the yarn web if the frogs are removed. Learners who say the grasshoppers increase understand the links.',
    explain: ['draw a food chain and an energy pyramid. Show 10,000 → 1,000 → 100 → 10 kJ.', 'draw the water, carbon and nitrogen cycles as simple loops. The class adds the arrows.'],
    explainCheck: 'Exit slip: in “rice plant → grasshopper → frog → snake”, which is the secondary consumer? About how much of 10,000 kJ reaches it?',
    practice: ['work two 10% problems, dividing by 10 at each step.', 'pairs sort ten pairs of organisms into mutualism, commensalism, parasitism, predation and competition.'],
    practiceCheck: 'Watch for learners who divide by 10 one time too many. Count the arrows together.',
    stretch: 'build a food web for a mangrove or coral reef and predict the effect of overfishing one species.',
    integration: 'Araling Panlipunan: farming and fishing communities. Values: caring for mangroves and reefs. Mathematics: dividing by powers of 10.',
  },
  'g8-sci-atoms': {
    competency: 'Describes the structure of the atom (protons, neutrons, electrons), uses atomic number and mass number, and relates the arrangement of the periodic table to valence electrons.',
    can: ['Find the number of protons, neutrons and electrons from the atomic number and mass number.', 'Work out the charge of an ion from its protons and electrons.', 'Use the periodic table to find an element’s group, period and valence electrons.'],
    objects: 'beans and seeds as particles, paper plates with shells drawn on them, a periodic table chart',
    warm: 'Ask: “If you cut a piece of aluminum foil in half again and again, what would you end up with?”',
    explore: ['build carbon from beans: protons and neutrons in the nucleus, electrons on two rings.', 'groups build lithium, oxygen and sodium, then trade one electron from sodium to chlorine.', 'each group reports its atom: protons, neutrons, electrons, and the charge after the trade.'],
    exploreCheck: 'Do groups keep the number of protons fixed for each element? A learner who changes protons to make an ion needs the Day 5 reteach.',
    explain: ['draw a Bohr model and the rule: atomic number = protons; mass number = protons + neutrons; shells fill 2, 8, 8.', 'show the periodic table: rows are periods (shells), columns are groups (valence electrons). Point out metals, nonmetals and noble gases.'],
    explainCheck: 'Exit slip: sodium-23 (atomic number 11). How many protons, neutrons and electrons?',
    practice: ['work out neutrons for three atoms, then the charge of Mg²⁺ and Cl⁻ from protons and electrons.', 'the class finds the group, period and valence electrons for five elements on the chart.'],
    practiceCheck: 'Watch for learners who subtract the wrong way (11 − 23). Ask which number is bigger and why.',
    stretch: 'explain why sodium and potassium react in similar ways, using their electron arrangements.',
    integration: 'Mathematics: subtraction and integers (charges). History of science: Dalton, Thomson, Rutherford, Bohr, Mendeleev.',
  },
  'g8-sci-forces': {
    competency: 'Explains motion using Newton’s three laws, finds net force, and uses F = ma and weight = mg in simple problems.',
    can: ['Find the net force when forces act in the same or opposite directions.', 'Use F = m × a to find force, mass or acceleration, and weight = m × g.', 'Explain everyday events with Newton’s first, second and third laws.'],
    objects: 'a glass, a card and a coin; a toy car and coins; a rope for tug-of-war; a balloon',
    warm: 'Ask: “Why do you lurch forward when a jeepney stops suddenly?”',
    explore: ['do the coin-and-card trick and release a blown-up balloon.', 'a gentle tug-of-war with a rope: equal pulls, then one side stronger. The class describes what happens.', 'pairs push an empty and a loaded toy car with the same push and compare.'],
    exploreCheck: 'Can learners say which side wins a tug-of-war and why? That is net force.',
    explain: ['draw force arrows on a box: add forces in the same direction, subtract opposite ones. Write the three laws with an everyday example each.', 'the class matches six everyday events to the first, second or third law.'],
    explainCheck: 'Exit slip: 30 N right and 10 N left on a box. What is the net force and its direction?',
    practice: ['work F = m × a three ways (find F, find a, find m) and a weight problem with g = 10 m/s².', 'the class solves a net-force-then-acceleration problem together.'],
    practiceCheck: 'Watch for learners who add opposite forces. Draw the arrows and ask which way the box will move.',
    stretch: 'explain with all three laws what happens when a basketball player jumps, or why a loaded jeepney needs more distance to stop.',
    integration: 'Mathematics: multiplication and division with units. Road safety: seatbelts and stopping distances. PE: pushes and pulls in sports.',
  },
  'g8-sci-quakes': {
    competency: 'Explains how earthquakes are produced by faults, tells magnitude from intensity (PHIVOLCS Earthquake Intensity Scale), and describes how to prepare for earthquakes, including along local active faults such as the West Valley Fault.',
    can: ['Describe how stress along a fault produces an earthquake and name normal, reverse and strike-slip faults.', 'Tell magnitude from intensity and read reported intensities to estimate where the epicenter was.', 'Explain what to do before, during and after an earthquake.'],
    objects: 'two blocks of wood or books to show faults, a tray on pencils as a shake table, paper cups for towers',
    warm: 'Ask: “Have you ever felt an earthquake? What did you do?” Take two or three stories.',
    explore: ['push two books together, pull them apart and slide them past each other to show the three kinds of faults. Bend a ruler until it snaps to show stored stress.', 'the class builds towers on the shake table and tests braced and unbraced towers.', 'groups list what they would put in a go-bag.'],
    exploreCheck: 'Can groups say why the braced tower stood longer? Link it to building rules.',
    explain: ['draw the focus, the epicenter and waves spreading out. Write magnitude (energy, one number) and intensity (shaking felt, one per place, PHIVOLCS I to X).', 'draw the three faults with arrows; the class names the stress for each (tension, compression, shear).'],
    explainCheck: 'Exit slip: why can one earthquake be Intensity VII in one town and Intensity III in another?',
    practice: ['read a table of intensities reported by four towns and decide which was nearest the epicenter.', 'the class makes a family earthquake plan and practices Duck, Cover and Hold.'],
    practiceCheck: 'Listen for learners who mix up magnitude and intensity. Ask: “Is this about the whole earthquake or one place?”',
    stretch: 'find out from the PHIVOLCS website or FaultFinder which active fault is nearest your school, and plan a safe route to an open area.',
    integration: 'DRRM: the school earthquake drill. Araling Panlipunan: local hazard maps. Mathematics: Roman numerals.',
  },
  'g9-sci-body': {
    competency: 'Explains how the circulatory and respiratory systems work together to deliver oxygen and remove carbon dioxide, and how lifestyle affects them.',
    can: ['Trace the path of blood through the heart, lungs and body, and the path of air into the alveoli.', 'Measure a pulse and convert a count to beats per minute.', 'Explain why heart and breathing rates rise with exercise, and name habits that protect the heart and lungs.'],
    objects: 'a clock with a second hand, a diagram of the heart drawn large on the floor or board, a balloon and a cut plastic bottle (lung model)',
    warm: 'Everyone finds their pulse and counts for 15 seconds.',
    explore: ['take your pulse, do jumping jacks for a minute, and take it again. Record class results on the board.', 'learners walk the path of blood on a heart diagram drawn on the floor, saying each part aloud.', 'pairs time their breathing before and after exercise.'],
    exploreCheck: 'Can learners explain why both the pulse and the breathing rate went up? Listen for “muscles need more oxygen”.',
    explain: ['draw the heart with four chambers and the two loops (to the lungs and to the body). Label arteries, veins and capillaries.', 'draw the airways down to the alveoli and show oxygen going in and carbon dioxide going out.'],
    explainCheck: 'Exit slip: blood leaves the right ventricle. Where does it go next, and why?',
    practice: ['convert pulse counts: 18 in 15 s, 12 in 10 s, 35 in 30 s. Then read a table of pulse against minutes of exercise.', 'the class puts the steps of the blood path in order from cards.'],
    practiceCheck: 'Watch for learners who report the 15-second count as the rate. Ask how many 15-second parts are in a minute.',
    stretch: 'explain why the left ventricle wall is thicker, or how smoking makes breathing harder.',
    integration: 'Health and PE: fitness, smoking and salt. Mathematics: rates and multiplying.',
  },
  'g9-sci-genetics': {
    competency: 'Explains how traits are inherited using Mendel’s principles and Punnett squares, and describes incomplete dominance, codominance and sex determination.',
    can: ['Use genes, alleles, dominant, recessive, genotype and phenotype correctly.', 'Complete a Punnett square and give the expected percent and ratio of offspring.', 'Describe incomplete dominance, codominance and how sex is determined.'],
    objects: 'two coins with T and t on tape, a large Punnett square drawn on the board, picture cards of pea plant traits',
    warm: 'Ask: “Which of your features are like your mother’s? Your father’s? Some like neither?”',
    explore: ['toss two Tt coins 20 times in front of the class and tally the results.', 'groups toss 40 times and pool the class results.', 'compare the class totals with a guess: about how many tt?'],
    exploreCheck: 'Are the pooled results close to 1 : 2 : 1? Use the difference to talk about chance and sample size.',
    explain: ['define the key words with T and t. Draw a Punnett square for Tt × Tt and fill it in.', 'the class fills in Tt × tt and TT × tt and says the ratio for each.'],
    explainCheck: 'Exit slip: fill in a square for Tt × tt. What percent are expected to be short?',
    practice: ['work a test cross and a word problem (“a heterozygous plant is crossed with …”) without a printed square.', 'show incomplete dominance with red, white and pink flowers, and blood type AB as codominance.'],
    practiceCheck: 'Watch for learners who write tT and Tt as different. Remind them the capital goes first and it is the same genotype.',
    stretch: 'work a pink × pink four o’clock cross, or explain why color blindness is more common in boys.',
    integration: 'Mathematics: probability, fractions and percent. Values: respecting differences between people.',
  },
  'g9-sci-bonding': {
    competency: 'Explains how ionic and covalent bonds form from valence electrons, draws electron-dot structures, and writes formulas of simple ionic compounds.',
    can: ['Draw electron-dot structures and say how many electrons an atom loses, gains or shares.', 'Tell ionic from covalent bonds and describe their typical properties.', 'Write the formula of an ionic compound from the charges of its ions.'],
    objects: 'beans as electrons, paper circles as atoms, salt crystals, sugar, and water',
    warm: 'Ask: “Why does salt dissolve into water and seem to disappear? Is it still there?”',
    explore: ['show the salt crystals grown at home (or salt under a magnifying glass) and a sugar crystal. Compare their shapes.', 'groups use beans to move one electron from sodium to chlorine, then share electrons between two hydrogens and an oxygen.', 'groups say which model was a transfer and which was sharing.'],
    exploreCheck: 'Can groups say why sodium gives an electron away rather than taking seven?',
    explain: ['draw dot structures for Na, Mg, O and Cl. Show Na giving 1 to Cl (ionic) and H₂O sharing (covalent).', 'make a table of ionic and covalent properties: melting point, conducting when dissolved.'],
    explainCheck: 'Exit slip: draw the dot structure of nitrogen. How many electrons will it gain or share to reach 8?',
    practice: ['write formulas from charges: Na⁺ + Cl⁻ → NaCl, Mg²⁺ + Cl⁻ → MgCl₂, Al³⁺ + O²⁻ → Al₂O₃.', 'the class writes five more formulas and checks that the charges add up to zero.'],
    practiceCheck: 'Watch for learners who just copy the charges as subscripts without checking. Ask them to add up the plus and minus charges.',
    stretch: 'explain why salt water conducts electricity but sugar water does not, using ions and molecules.',
    integration: 'Mathematics: least common multiples and integers. Health: why we need iodized salt.',
  },
  'g9-sci-energy': {
    competency: 'Relates work, power, kinetic energy and potential energy, applies W = Fd, P = W/t, KE = ½mv² and PE = mgh, and explains the conservation of energy.',
    can: ['Decide whether work is done and calculate work and power.', 'Calculate kinetic and potential energy, using g = 10 m/s².', 'Explain energy changes using the law of conservation of energy.'],
    objects: 'a ball, a meter stick, a bag of rice to lift, stairs and a timer',
    warm: 'Ask: “Which takes more energy: walking up the stairs or running up? Which needs more power?”',
    explore: ['lift a 2 kg bag of rice 1 m, then push against the wall. Ask in which case you did work.', 'drop a ball from 50, 100 and 150 cm and measure the bounce. Talk about the energy at the top and the bottom.', 'pairs time each other walking up the stairs.'],
    exploreCheck: 'Can learners say why pushing the wall is tiring but does no work on the wall?',
    explain: ['write W = F × d and P = W ÷ t, with units. Then KE = ½ m v² and PE = m g h.', 'draw a falling coconut with bars for PE and KE at the top, middle and bottom.'],
    explainCheck: 'Exit slip: a 5 kg box is lifted 2 m. How much potential energy does it gain? (g = 10 m/s²)',
    practice: ['work one problem for each formula, then the stairs power problem with a learner’s mass and time.', 'the class finds what happens to KE when the speed doubles.'],
    practiceCheck: 'Watch for learners who forget to square the speed, or to halve. Write ½ × m × v × v in full.',
    stretch: 'work out the speed of a coconut falling from 5 m, using PE at the top = KE at the bottom.',
    integration: 'Mathematics: squares and formulas. Araling Panlipunan: Philippine energy sources (geothermal, hydro, coal).',
  },
  'g9-sci-volcano': {
    competency: 'Describes volcanoes (types, eruptions, hazards, alert levels and benefits) and explains the factors that affect climate, including monsoons, El Niño and La Niña, and climate change.',
    can: ['Describe the types of volcanoes and the hazards of eruptions, and what higher alert levels mean.', 'Explain how latitude, altitude and nearness to the sea affect climate, and work out temperature change with altitude.', 'Describe the Philippine monsoons, El Niño and La Niña, and causes and effects of climate change.'],
    objects: 'sand cones with bottles, baking soda, vinegar, dishwashing liquid, a tray; a thermometer and a rainfall chart',
    warm: 'Ask: “Why do people in Baguio wear jackets in December while people in Manila do not?”',
    explore: ['do the sticky and runny eruption models on a tray outdoors.', 'the class compares the two eruptions and links them to sticky and runny magma.', 'groups read a rainfall bar graph for a Philippine town and name the wettest and driest months.'],
    exploreCheck: 'Can groups match the wettest months to Habagat? Correct the idea that the model is how real volcanoes work: real eruptions are driven by gas in hot magma.',
    explain: ['draw the three types of volcanoes and list hazards: ashfall, pyroclastic flow, lava, lahar. Explain alert levels in general terms.', 'list the factors that affect climate and draw the greenhouse effect.'],
    explainCheck: 'Exit slip: give one reason Baguio is cooler than Manila and one way Habagat affects your town.',
    practice: ['use “about 6 °C cooler for every 1,000 m” to find the temperature on a mountain.', 'the class sorts statements into weather and climate.'],
    practiceCheck: 'Watch for learners who add instead of subtract going up. Ask: “Is it warmer or cooler up the mountain?”',
    stretch: 'compare rainfall in your province during an El Niño year and a La Niña year, or plan a family evacuation for an eruption.',
    integration: 'DRRM: volcano alert levels and evacuation. Araling Panlipunan: farming seasons. Mathematics: reading bar graphs.',
  },
  'g10-sci-evolution': {
    competency: 'Explains evolution by natural selection using evidence (fossils, homologous structures, DNA, embryos), and explains the importance of biodiversity and its conservation in the Philippines.',
    can: ['Explain the steps of natural selection and read population data across generations.', 'Name and give examples of the evidence for evolution.', 'Explain biodiversity, endemic species and threats to them, and order the levels of classification.'],
    objects: 'newspaper and colored paper squares, a timer, pictures of Philippine endemic species',
    warm: 'Show pictures of a Philippine eagle, a tarsier and a tamaraw. Ask: “What do they have in common?” (found only in the Philippines).',
    explore: ['run the “hungry birds” game with paper squares on newspaper for one generation in front of the class.', 'groups play three generations and record the numbers.', 'groups graph their results and say which color “won” and why.'],
    exploreCheck: 'Listen for “the birds could not see them” rather than “the squares changed color”. That is the key idea.',
    explain: ['write the steps of natural selection: variation, overproduction, selection, inheritance. Contrast with Lamarck’s idea.', 'show the evidence: a fossil picture, the arm-wing-flipper bones, and a DNA comparison.'],
    explainCheck: 'Exit slip: explain in three sentences why dark beetles became common on dark soil.',
    practice: ['read a table of a population over generations and predict the next value.', 'the class orders the levels of classification and lists threats to Philippine biodiversity.'],
    practiceCheck: 'Watch for “the animal changed because it needed to”. Ask: “Which ones survived to have young?”',
    stretch: 'explain how antibiotic resistance is natural selection, or research one endangered Philippine species and how it is protected.',
    integration: 'Values: protecting endemic species. Araling Panlipunan: protected areas and laws. Mathematics: tables and graphs.',
  },
  'g10-sci-reactions': {
    competency: 'Describes evidence of chemical reactions, balances simple chemical equations, classifies reactions, applies the law of conservation of mass, and explains factors that affect reaction rate.',
    can: ['Tell chemical from physical changes by their evidence.', 'Balance simple equations using coefficients, and classify reactions as synthesis, decomposition, single or double displacement, or combustion.', 'Use the law of conservation of mass and explain how temperature, concentration, surface area and catalysts change the rate.'],
    objects: 'baking soda, vinegar, a bottle and balloon, a kitchen scale, fizzing tablets, warm and cold water',
    warm: 'Ask: “When you cook an egg, can you make it raw again? When ice melts, can you freeze it again?”',
    explore: ['do the bottle-and-balloon reaction on a kitchen scale and weigh before and after.', 'drop fizzing tablets into warm and cold water, and a crushed one into room-temperature water. The class times them.', 'groups list the signs of reaction they saw.'],
    exploreCheck: 'Did the mass stay the same? Learners who expected it to drop are ready for the conservation idea.',
    explain: ['write 2H₂ + O₂ → 2H₂O and count atoms on each side. Show why only coefficients change.', 'write the five reaction types with letters (A + B → AB) and one real example each.'],
    explainCheck: 'Exit slip: balance N₂ + H₂ → NH₃.',
    practice: ['balance three equations step by step, then do one conservation-of-mass problem.', 'the class sorts eight equations by type.'],
    practiceCheck: 'Watch for learners who change subscripts (H₂O to H₂O₂). Ask: “Is that still water?”',
    stretch: 'balance the combustion of propane (C₃H₈) and explain why cooking gas needs good air flow.',
    integration: 'Home economics: cooking and food spoiling. Mathematics: counting and multiplying. Safety: handling household chemicals.',
  },
  'g10-sci-waves': {
    competency: 'Describes the properties of waves and the electromagnetic spectrum, uses v = fλ, and explains how electricity and magnetism are related (electromagnets, induction, motors and generators).',
    can: ['Identify amplitude, wavelength and frequency and use v = f λ.', 'Order the electromagnetic spectrum by wavelength, frequency and energy, and give uses of each kind of wave.', 'Explain how electromagnets, motors and generators use the link between electricity and magnetism.'],
    objects: 'a long rope or slinky, a nail electromagnet with a 1.5 V dry cell, paper clips, a TV remote and a phone camera',
    warm: 'Ask: “How does a song from a radio station reach your radio with no wire?”',
    explore: ['make waves on a rope: shake slowly, then quickly. The class watches the wavelength change.', 'point a TV remote at a phone camera (the front camera often works best) and press a button: many cameras show the infrared light our eyes cannot see.', 'groups test the nail electromagnet with 10, 20 and 30 turns.'],
    exploreCheck: 'Can learners say what happened to the wavelength when you shook faster? Link it to v = f λ.',
    explain: ['draw a wave on squared paper and label crest, trough, amplitude and wavelength. Write v = f λ.', 'draw the EM spectrum as a strip from radio to gamma, with a use for each.'],
    explainCheck: 'Exit slip: a wave has f = 5 Hz and λ = 2 m. What is its speed?',
    practice: ['solve for v, f and λ, and read amplitude and wavelength from a drawn wave.', 'the class orders seven EM waves and matches each to a use.'],
    practiceCheck: 'Watch for learners who measure amplitude from crest to trough. Point to the middle line.',
    stretch: 'work out the wavelength of your favorite FM station, or explain how a bicycle dynamo makes electricity.',
    integration: 'ICT: how phones and radios use EM waves. Health: limiting UV and X-ray exposure. Mathematics: formulas and large numbers.',
  },
  'g10-sci-plates': {
    competency: 'Explains the movement of lithospheric plates, the types of plate boundaries and the features they form, and relates plate tectonics to the earthquakes and volcanoes of the Philippines.',
    can: ['Describe the evidence for continental drift and seafloor spreading.', 'Identify divergent, convergent and transform boundaries and the features each forms.', 'Explain why the Philippines has trenches, volcanoes and active faults, and calculate distances moved by plates.'],
    objects: 'crackers and a thick spread, a world map with plate boundaries, a printed map of the continents to cut out',
    warm: 'Ask: “Look at South America and Africa on the map. What do you notice about their coastlines?”',
    explore: ['cut out the continents from a printed map and fit them together like a puzzle.', 'groups model the three boundaries with crackers on a thick spread.', 'groups mark on a world map where most volcanoes and earthquakes are.'],
    exploreCheck: 'Can groups see that volcanoes and earthquakes line up along the edges of plates?',
    explain: ['draw cross-sections of divergent, convergent (three kinds) and transform boundaries, with arrows and the features formed.', 'show the plates around the Philippines: the Philippine Sea Plate, the Eurasian Plate, the Philippine Trench and the Manila Trench.'],
    explainCheck: 'Exit slip: name the boundary type and one feature for the Philippine Trench and the Mid-Atlantic Ridge.',
    practice: ['work out how far a plate moves in 1,000 years and in a million years, changing cm to m and km.', 'the class labels boundary types on a world plate map.'],
    practiceCheck: 'Watch for errors when changing units. Write 100 cm = 1 m and 100,000 cm = 1 km on the board.',
    stretch: 'explain why there is a line of volcanoes in Luzon parallel to the Manila Trench, or how magnetic stripes support seafloor spreading.',
    integration: 'Araling Panlipunan: geography of the Philippines. DRRM: earthquakes and volcanoes. Mathematics: large numbers and unit conversion.',
  },
}

/** The plan for one Grades 7 to 10 science unit, or null for any other skill. Never throws. */
export function g710SciPlan(skill: Skill, content: any): Plan | null {
  void content
  try {
    const p = skill && PARTS[skill.id]
    return p ? plan(skill, p) : null
  } catch {
    return null
  }
}
