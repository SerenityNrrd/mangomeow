// Weekly teacher lesson plans for the Grade 3 to 6 Science units, in the same ILAW layout as plans.ts.
// The five days follow the unit loop: observe real things (with one simple, safe activity), draw and label,
// explain and practice, the unit test, then reteach and stretch. Competencies are in plain words; the teacher
// writes the official code beside them. Every activity uses kitchen or classroom things, no fire, no wall
// electricity, and a grown-up present.
import { passOf, QUICK_CHECK, sizesFor } from './mastery'
import { lastDays, type Plan } from './plans'
import type { Skill } from './skills'

interface Parts {
  competency: string
  can: [string, string, string]
  warm: string
  /** Real things for Day 1 and the Day 5 reteach. */
  objects: string
  /** Day 1: I do, we do (the activity), you do. */
  explore: [string, string, string]
  exploreCheck: string
  /** The simple, safe activity, for the class and to repeat at home with a grown-up. */
  activity: string
  safety: string
  /** Day 2: the drawing this unit uses, how to draw it, what the class draws together. */
  picture: string
  draw: [string, string]
  drawCheck: string
  /** Day 3: explaining why, then practice. */
  explain: [string, string]
  explainCheck: string
  stretch: string
  integration: string
}

const up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function plan(skill: Skill, p: Parts): Plan {
  return {
    area: 'Science',
    competency: p.competency,
    objectives: [...p.can, `Score ${passOf(sizesFor(skill.stage).test)} of ${sizesFor(skill.stage).test} or better on the unit test.`],
    days: [
      {
        title: 'Observe and explore',
        pre: `${p.warm} Then the quick check: ${QUICK_CHECK} questions, on phones or asked aloud. A learner with all ${QUICK_CHECK} right already knows this unit and can go to the stretch work.`,
        flow: [`I do: ${p.explore[0]}`, `We do: ${p.explore[1]}`, `You do: ${p.explore[2]}`, 'Close: "What did you notice? What do you wonder about?" Write two or three questions on the board to answer this week.'],
        resources: [up(p.objects), `Safety: ${p.safety}`, `MangoMeow lesson "${skill.title}", first Learn step`, 'No devices: the real things alone are enough today'],
        check: p.exploreCheck,
      },
      {
        title: 'Draw and label',
        pre: 'Recall yesterday\'s activity. Ask: "How could we show what we saw on paper?"',
        flow: [
          `I do: draw the ${p.picture} on the board. ${p.draw[0]}`,
          `We do: ${p.draw[1]}`,
          `You do: learners draw and label the ${p.picture} in their notebooks, then check a partner's labels.`,
          'Close: point to one part of a drawing and ask, "What is this, and what does it do?"',
        ],
        resources: ['Board and chalk', 'Notebooks or paper, crayons', `MangoMeow lesson "${skill.title}": the Learn steps show the same ${p.picture}`],
        check: p.drawCheck,
      },
      {
        title: 'Explain and practice',
        pre: 'Ask one "What would happen if...?" question about this week\'s topic. Take three answers without saying which is right yet.',
        flow: [
          `I do: ${p.explain[0]}`,
          `We do: ${p.explain[1]}`,
          `You do: practice, ${sizesFor(skill.stage).practice} questions with hints on phones${skill.stage === 'g3' || skill.stage === 'g4' ? ' ("Hear it" reads each question aloud for slower readers)' : ''}, or the worksheet. Partners check each other and explain one answer with "because".`,
          'Close: go back to Monday\'s questions on the board. Which can we answer now?',
        ],
        resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet (new questions each time it is opened)', up(p.objects) + ', kept on the table'],
        check: p.explainCheck,
      },
      ...lastDays(skill, { warm: 'Three warm-up questions answered aloud as a class.', objects: p.objects, stretch: p.stretch }),
    ],
    integration: p.integration,
    extended: [
      `At home, with a grown-up: ${p.activity} Safety: ${p.safety}`,
      'Learners with a phone at home: the lesson, practice and review work with no mobile data once the weekly pack is saved.',
      'Send the worksheet home for learners who were absent.',
    ],
  }
}

const MAKE: Record<string, () => Parts> = {
  'g3-sci-living': () => ({
    competency: 'Tells living from non-living things by their signs of life, names the needs of plants and animals, and names the parts of a plant and what each does.',
    can: ['Sort things into living and non-living, and give a reason using the signs of life (grows, needs food and water, breathes, makes young).', 'Name what plants and what animals need to live.', 'Name the roots, stem, leaves, flower and fruit of a plant and say what each does.'],
    warm: 'Show a potted plant and a stone. Ask: "Which one is alive? How do you know?"',
    objects: 'a potted plant (malunggay, pechay or kangkong), a stone, a toy, two clear cups, monggo seeds, tissue, water',
    explore: [
      'walk around the school garden. Point to living and non-living things and say why for each: "The santan grows new leaves; the bench does not."',
      'plant the activity: put wet tissue and three monggo seeds in one cup, dry tissue and three seeds in another. Label them "water" and "no water". Learners predict what will happen.',
      'pairs list five living and five non-living things they can see from the classroom, with one reason each.',
    ],
    exploreCheck: 'Listen for "it moves" as the only reason. Moving is not enough (a jeepney moves). Ask: "Does it grow? Does it eat? Does it have young?"',
    activity: 'Grow monggo seeds in two cups, one with wet tissue and one with dry tissue. Look every day for a week and draw what you see. Which seeds sprout? Why?',
    safety: 'Seeds are for planting, not eating raw. Wash hands after handling soil.',
    picture: 'plant with its parts labelled',
    draw: ['Draw the roots under a ground line, then the stem, leaves, a flower and a fruit. Label each part and write its job beside it in a few words.', 'pull up a weed gently. Learners find each part on the real plant, then on the board drawing.'],
    drawCheck: 'Can the learner label all five parts and say what the roots and leaves do?',
    explain: ['look at the monggo cups. Explain why the seeds with water sprouted: seeds and plants need water. Then ask "What would happen if we put the plant in a dark cabinet?" and explain the need for sunlight.', 'ask three more "what would happen if" questions about animals: no water for the dog, no holes in a box for a puppy, a fish out of water. Pairs answer with "because".'],
    explainCheck: 'Does the learner give a reason with a need in it ("because plants need water") and not just "it will die"?',
    stretch: 'make a chart of three animals and three plants from home, with what each needs and where it finds it.',
    integration: 'Makabansa: plants and animals in our barangay. GMRC: caring for pets and plants. English and Filipino: words for living things (may buhay, walang buhay).',
  }),
  'g3-sci-matter': () => ({
    competency: 'Describes solids, liquids and gases by their shape and how they fill a container, and describes how water changes from one state to another with heating and cooling.',
    can: ['Sort materials into solids, liquids and gases and give a reason.', 'Describe what happens to the shape of a solid, a liquid and a gas in a new container.', 'Name melting, freezing and evaporation, and give an everyday example of each.'],
    warm: 'Hold up a stone, a glass of water and a blown-up balloon. Ask: "How are these different?"',
    objects: 'a stone, a spoon, water, cooking oil, clear containers of different shapes, a balloon, ice cubes in a covered cup, a plate',
    explore: [
      'pour the same water into a tall glass, a bowl and a bottle. It changes shape each time. Put the stone into each: it keeps its shape.',
      'the ice activity: put one ice cube on a plate in the sun and one in the shade. Learners predict which melts first, then check every ten minutes.',
      'pairs sort a pile of picture cards or real things into solid, liquid and gas, and explain one choice to another pair.',
    ],
    exploreCheck: 'Watch for learners who call sugar, salt or rice a liquid because they pour. Ask them to look at one grain: does it keep its shape?',
    activity: 'Make ice candy or ice in a small plastic bag in the freezer, then leave it on a plate and watch it melt. Name each change: freezing, then melting.',
    safety: 'Use only cold or room-temperature things. A grown-up handles any hot water; children do not boil water.',
    picture: 'three boxes of particles (solid, liquid, gas)',
    draw: ['Draw dots packed in rows for a solid, dots close together but loose at the bottom of a box for a liquid, and a few dots far apart for a gas.', 'draw arrows between the boxes and label them: melting (solid to liquid), freezing (liquid to solid), evaporation (liquid to gas).'],
    drawCheck: 'Can the learner draw the three boxes so a partner can tell which is which?',
    explain: ['explain the wet clothes on the sampayan: the water evaporates into the air. Then the cold glass: water vapor in the air turns back into drops on the outside.', 'show halo-halo or a glass of ice water. Pairs explain each change they see using the words melt, freeze and evaporate.'],
    explainCheck: 'Does the learner say the drops on a cold glass come from the air, not through the glass?',
    stretch: 'list five things at home that melt, freeze or evaporate, and name the change for each.',
    integration: 'Makabansa: drying fish and rice in the sun. Math: measure how many minutes the ice takes to melt in the sun and in the shade.',
  }),
  'g3-sci-force': () => ({
    competency: 'Describes a force as a push or a pull, and tells how a force can start, stop, speed up, slow down, turn or change the shape of a thing; names gravity and friction.',
    can: ['Tell whether an action is a push or a pull.', 'Say what a push or pull did: started, stopped, sped up, slowed down, turned or changed the shape of something.', 'Explain simple examples of gravity (things fall) and friction (things slow down).'],
    warm: 'Act out opening and closing a door, a drawer and a bag zipper. Ask: "Did I push or pull?"',
    objects: 'a toy car or a ball, a book, a box, a rope, clay or dough, a towel, a piece of cardboard for a ramp',
    explore: [
      'push a toy car softly, then harder. Learners say which went farther. Press a ball of clay flat: a push changed its shape.',
      'the ramp activity: roll the same ball down a cardboard ramp onto the bare floor, then onto a towel. Measure how far it goes each time with steps or a string.',
      'pairs act out five pushes and five pulls; the class calls out which is which.',
    ],
    exploreCheck: 'Some learners say "the ball stopped by itself". Ask: "What was the ball rubbing on?" Lead them to friction.',
    activity: 'Roll a ball or a toy car down a slanted board onto different floors: tiles, a mat, a towel. Which floor makes it stop soonest? That floor has the most friction.',
    safety: 'Roll things in a clear space away from stairs. Do not throw hard objects at people.',
    picture: 'push-and-pull arrows',
    draw: ['Draw a cart with a child behind it (push) and a child in front with a rope (pull). Draw an arrow for the direction the cart moves.', 'draw three actions on the board; learners draw the arrow and write "push" or "pull".'],
    drawCheck: 'Does the learner draw the arrow in the direction the object moves?',
    explain: ['explain why a dropped slipper falls down (gravity) and why a ball rolls farther on tiles than on grass (less friction).', 'ask: "What would happen if two children pushed a box from both sides just as hard?" Pairs answer, then test it with a box.'],
    explainCheck: 'Can the learner name gravity or friction as the cause, not "it got tired"?',
    stretch: 'find three pushes and three pulls at home and say what each one changed.',
    integration: 'MAPEH: pushes and pulls in games (sipa, tug of war, patintero). Makabansa: carts, kariton and jeepneys in the community.',
  }),
  'g3-sci-weather': () => ({
    competency: 'Describes the weather using simple words and tools, describes the water cycle, and tells how to stay safe in rainy days, storms and typhoons.',
    can: ['Describe the weather as sunny, rainy, cloudy, windy or stormy, from words or pictures.', 'Put the steps of the water cycle in order: evaporation, condensation, precipitation, collection.', 'Say what a family should do when PAGASA warns of a typhoon.'],
    warm: 'Look out the window together. Ask: "What is the weather like today? How do you know?"',
    objects: 'a weather chart for the week, a thermometer if the school has one, a clear plastic bottle cut to make a rain gauge, a ruler, a clear cup with a plastic cover, ice cubes',
    explore: [
      'record today\'s weather on a class chart with a drawing and a word. Show how to read the rain gauge with a ruler.',
      'the water cycle in a cup: put a little warm tap water in a clear cup, cover it with plastic, and put ice cubes on top. In a few minutes, drops form under the cover and fall back down.',
      'each pair records the weather every day this week at the same time.',
    ],
    exploreCheck: 'Listen for "cloudy" and "rainy" used as the same thing. Ask: "Is water falling?"',
    activity: 'Make a rain gauge from a clear plastic bottle with the top cut off (a grown-up cuts it). Put it in an open place and measure the rain each day with a ruler for a week.',
    safety: 'A grown-up cuts the bottle. Use only warm tap water, never boiling water. Stay indoors during thunder and lightning.',
    picture: 'water cycle',
    draw: ['Draw the sea, the Sun, a cloud and rain, with arrows going around: evaporation up, condensation into clouds, precipitation down, collection in the sea and rivers.', 'draw the five weather symbols. Learners copy them and write the weather word under each, in English and Filipino.'],
    drawCheck: 'Can the learner put the four water cycle steps in the right order around the circle?',
    explain: ['explain where puddles go on a sunny day (evaporation) and why the drops formed in the cup (condensation). Talk about the wet and dry seasons.', 'act out a typhoon warning: the radio says PAGASA raised a signal. Groups list what their family should do and what they should not do.'],
    explainCheck: 'Does the learner name at least two safe actions (listen to the news, stay indoors, go to the evacuation center when told)?',
    stretch: 'keep a weather diary for two weeks and tell the class which kind of weather happened most.',
    integration: 'Makabansa: the barangay disaster plan and evacuation center. Math: a bar graph of the week\'s weather. MAPEH (Health): staying safe and healthy in the rainy season.',
  }),
  'g4-sci-matter': () => ({
    competency: 'Describes properties of materials: whether they float or sink, absorb water, and let light through (transparent, translucent, opaque), and uses these properties to choose materials for a job; measures mass and volume.',
    can: ['Predict and test whether things float or sink, and whether they absorb water.', 'Sort materials into transparent, translucent and opaque.', 'Explain why a material is used for a job (plastic raincoat, metal pot, glass window), and use a scale and a measuring cup.'],
    warm: 'Hold up a raincoat and a towel. Ask: "Why is one made of plastic and the other of cotton?"',
    objects: 'a basin of water, a cork, a stone, a steel spoon, a leaf, a bottle cap, a coin, a sponge, a plastic bag, tissue, a flashlight, wax paper, clear plastic, cardboard, a kitchen scale, a measuring cup',
    explore: [
      'show the float-or-sink test: say your prediction, drop it in, then record what happened.',
      'the test table: groups test ten things for float or sink, then drip water on each with a spoon to see if it absorbs. Record each result in a table.',
      'shine a flashlight through clear plastic, wax paper and cardboard. Groups sort them into "lets light through", "some light" and "no light".',
    ],
    exploreCheck: 'Listen for "heavy things sink". Show a big piece of wood that floats and a small coin that sinks. It is not only about weight.',
    activity: 'Fill a basin with water and test ten things from the kitchen: does each float or sink? Predict first, then test, and write a table.',
    safety: 'Use a plastic basin on the floor, not near electrical outlets. Do not test sharp knives. Wipe up spills so no one slips.',
    picture: 'results table',
    draw: ['Draw a table with columns: thing, my prediction, floats or sinks, absorbs water or not. Fill in two rows from the test.', 'draw a flashlight shining at three sheets and show how much light passes through each.'],
    drawCheck: 'Does the table match what the group really saw, even when the prediction was wrong?',
    explain: ['explain why pots are metal but handles are wood or plastic, and why bamboo rafts float. Weigh a kilo of rice and the same mass of something fluffy: same mass, different space.', 'pairs choose the best material for a job (a raincoat, a window, a towel, a raft) and say "because...".'],
    explainCheck: 'Does the learner use the property in the reason ("because plastic does not absorb water")?',
    stretch: 'design a small boat from foil or a banana leaf that holds the most coins before sinking.',
    integration: 'EPP: choosing materials for sewing and cooking. Math: reading scales in grams and milliliters. Makabansa: capiz windows and bamboo houses.',
  }),
  'g4-sci-cycles': () => ({
    competency: 'Describes the stages in the life cycles of some animals (butterfly, frog, mosquito, chicken) and of a flowering plant, and relates the mosquito life cycle to preventing dengue.',
    can: ['Put the stages of an animal life cycle in order and describe each stage.', 'Describe the life cycle of a flowering plant from seed to seed.', 'Explain why removing standing water helps prevent dengue.'],
    warm: 'Show a picture of a caterpillar and a butterfly. Ask: "Are these the same animal?"',
    objects: 'monggo seeds, clear cups, tissue, water, pictures or drawings of each life cycle stage, a hand lens if available',
    explore: [
      'tell the story of a butterfly from egg to adult, holding up one picture per stage.',
      'the seed activity: each group puts monggo seeds on wet tissue in a clear cup and looks at them each day this week, drawing the root and first leaves as they appear.',
      'groups get shuffled stage cards for one animal and put them in a ring in order.',
    ],
    exploreCheck: 'Watch for learners who think a caterpillar is a worm or a different animal. Go back to the butterfly story.',
    activity: 'Sprout monggo seeds on wet tissue in a clear cup. Draw the seed every day for a week. Then plant the seedling in soil and keep watching.',
    safety: 'Look for caterpillars and tadpoles but do not take them home or hurt them; put them back where you found them. Wash hands after.',
    picture: 'life cycle ring',
    draw: ['Draw four boxes in a circle with arrows: egg, larva (caterpillar), pupa, adult butterfly. Show that the arrow from the adult goes back to the egg.', 'learners draw the frog ring and the mosquito ring. Compare: which stages live in water?'],
    drawCheck: 'Does the learner draw the arrow from the adult back to the start, showing a cycle?',
    explain: ['explain why mosquitoes need still water for their eggs, larvae and pupae, and how emptying cans, tires and vases every week breaks their cycle.', 'ask: "What would happen if all the frogs\' pond dried up before the tadpoles grew legs?" Pairs answer with "because".'],
    explainCheck: 'Can the learner say which mosquito stages live in water and what a family can do about it?',
    stretch: 'compare a grasshopper (egg, nymph, adult) with a butterfly: which stage is missing, and how is a nymph like the adult?',
    integration: 'MAPEH (Health): dengue prevention, "search and destroy" breeding places. Makabansa: farm animals in the barangay. Math: count days between stages.',
  }),
  'g4-sci-energy': () => ({
    competency: 'Describes how forces (gravity, friction, magnetism) affect motion, compares speeds using distance and time, and identifies forms of energy and how energy changes from one form to another.',
    can: ['Compare which moves faster using the same distance or the same time.', 'Explain the effect of friction and gravity in everyday examples.', 'Name forms of energy (light, sound, heat, motion, stored) and describe a change from one to another.'],
    warm: 'Two learners walk across the room, one slowly and one quickly. Ask: "Who was faster? How do you know?"',
    objects: 'a toy car, a cardboard ramp, a towel, a rubber band, a flashlight, a drum or a pot and spoon, a magnet and paper clips, a timer or a watch',
    explore: [
      'time two learners walking the same distance. The one with less time is faster. Rub your palms quickly: they get warm (motion to heat).',
      'energy stations: a flashlight (stored to light), a drum (motion to sound), a stretched rubber band let go (stored to motion), rubbing palms (motion to heat). Groups visit each and write the change.',
      'pairs find three examples of energy in the classroom and name the form.',
    ],
    exploreCheck: 'Watch for learners who say the faster one took more time. Ask them to race again and count.',
    activity: 'Stretch a rubber band over an empty open box or a plastic container and pluck it. Feel it vibrate and hear the sound. Then stretch it tighter: what changes?',
    safety: 'Point rubber bands away from faces and never shoot them at anyone. Flashlights only, no candles.',
    picture: 'energy change chain',
    draw: ['Draw a flashlight: battery (stored energy) → bulb → light. Then a jeepney: fuel (stored) → engine → motion, heat and sound.', 'learners draw a chain for a radio, a solar panel, and a person eating and then running.'],
    drawCheck: 'Does each chain start with where the energy comes from and end with what it becomes?',
    explain: ['explain why tires have grooves (more friction, less slipping) and why soapy floors are slippery (less friction).', 'compare speeds: same distance, less time is faster; same time, farther is faster. Pairs solve two jeepney and tricycle examples.'],
    explainCheck: 'Can the learner compare two speeds and give the reason in words?',
    stretch: 'measure how far a toy car rolls from three ramp heights and explain the pattern.',
    integration: 'MAPEH (PE): speed and running games. Math: comparing times and distances. EPP: saving energy at home.',
  }),
  'g4-sci-earth': () => ({
    competency: 'Describes the layers and kinds of soil, how rocks are formed and broken down (weathering), and how soil is washed away (erosion) and can be protected.',
    can: ['Name the layers of soil (humus, topsoil, subsoil, bedrock) and describe each.', 'Tell sandy, clay and loam soil apart by how they feel and hold water; tell igneous, sedimentary and metamorphic rocks apart by how they formed.', 'Explain weathering and erosion and name ways to protect soil.'],
    warm: 'Pass around a handful of soil. Ask: "What do you think is in it?"',
    objects: 'three soil samples (sandy, garden loam, clay), clear plastic bottles cut in half, cotton cloth or tissue, cups of water, a few rocks, a hand lens if available',
    explore: [
      'spread a soil sample on paper and find the bits in it: tiny rocks, roots, dead leaves, maybe an insect.',
      'the drainage activity: put each soil sample in a bottle funnel lined with cloth, pour in the same cup of water, and see which drains fastest and which holds the most water.',
      'groups rub each soil between their fingers and describe it: gritty, sticky or crumbly.',
    ],
    exploreCheck: 'Can the learner say which soil let water through fastest (sandy) and which held it (clay)?',
    activity: 'Put a little soil in a clear jar of water, shake it with the lid on, and let it settle overnight. The layers show sand at the bottom, then silt, then clay, with bits of humus floating.',
    safety: 'Use a plastic jar with a tight lid. Wash hands after handling soil. A grown-up cuts any bottles.',
    picture: 'cut-away of the soil layers',
    draw: ['Draw grass on top, then four layers: a thin dark humus layer, dark topsoil with roots, lighter subsoil with small stones, and solid bedrock. Label each.', 'draw a bare hill and a hill with trees in the rain. Learners draw arrows to show where the soil goes.'],
    drawCheck: 'Does the learner put the layers in the right order and show roots in the topsoil?',
    explain: ['explain weathering (rocks breaking slowly from water, heat and roots) and erosion (water and wind carrying soil away), with the rice terraces as a way people stopped erosion.', 'ask: "What would happen to a hillside after the trees are cut down and the rains come?" Pairs answer and name a way to protect it.'],
    explainCheck: 'Does the learner tell weathering (breaking) from erosion (carrying away)?',
    stretch: 'make a small compost pit or box with fruit peels and dry leaves and record how it changes for a month.',
    integration: 'Makabansa: the rice terraces, Romblon marble, local farming. EPP: gardening and composting. Math: comparing amounts of water.',
  }),
  'g5-sci-body': () => ({
    competency: 'Describes the main organs of the digestive, respiratory, circulatory and nervous systems, with the skeletal and muscular systems, how they work together, and habits that keep them healthy.',
    can: ['Name and locate the brain, lungs, heart, stomach, and small and large intestines, and give the job of each.', 'Trace the path of food and the path of air through the body.', 'Explain how two systems work together (breathing faster and the heart beating faster when running) and name healthy habits.'],
    warm: 'Everyone puts a hand on their chest and counts heartbeats for 15 seconds, then does 20 jumping jacks and counts again.',
    objects: 'a body outline drawn on manila paper, cut-out paper organs, a timer, a long string (about 7 meters, the length of the intestines)',
    explore: [
      'show where each organ is on the body outline, and say its job in one sentence.',
      'the heartbeat activity: count breaths and heartbeats for 15 seconds at rest, then after one minute of jogging in place. Record both and compare.',
      'groups place paper organs on a body outline and say which system each belongs to.',
    ],
    exploreCheck: 'Watch for learners who put the stomach low in the belly or the heart in the middle of the chest. Show the real positions.',
    activity: 'Count your breaths and your heartbeats (on your wrist or neck) for 15 seconds while sitting, then after jogging in place for one minute. Write both. Why did they go up?',
    safety: 'Jog in place only, in a clear space. Stop and rest if you feel dizzy or short of breath.',
    picture: 'body outline with organs',
    draw: ['Draw the body outline and the organs in place: brain, lungs, heart between them, stomach, the coiled small intestine and the large intestine around it.', 'learners draw arrows for the path of food from mouth to large intestine, then the path of air from nose to lungs.'],
    drawCheck: 'Can the learner draw the path of food in the right order?',
    explain: ['explain why you breathe and your heart beats faster when you run: muscles need more oxygen, the lungs take it in and the blood carries it.', 'groups each take one healthy habit (chewing well, eating vegetables, not smoking, washing hands, exercise) and explain which system it helps and how.'],
    explainCheck: 'Does the learner link two systems ("lungs take in oxygen, the heart pumps it")?',
    stretch: 'unroll a 7-meter string to show how long the small intestine is, and explain why such a long tube helps take in nutrients.',
    integration: 'MAPEH (Health): nutrition, exercise and the dangers of smoking. Math: comparing heart rates and finding the difference.',
  }),
  'g5-sci-mixtures': () => ({
    competency: 'Describes mixtures and solutions, and chooses a way to separate the parts of a mixture (picking, magnet, sieving, filtering, decanting, winnowing, evaporation).',
    can: ['Tell whether something dissolves in water, and name a solution.', 'Choose the best way to separate a given mixture and explain why.', 'Explain why filtering cannot take out dissolved salt and why filtered water still needs boiling to be safe.'],
    warm: 'Stir salt into one glass of water and sand into another. Ask: "Where did the salt go? Where is the sand?"',
    objects: 'clear cups, water, salt, sugar, sand, cooking oil, monggo seeds, uncooked rice, iron nails or paper clips, a magnet, a strainer or sieve, cloth or coffee filter, a funnel or cut bottle, a shallow dark plate',
    explore: [
      'make several mixtures: salt water, sand and water, oil and water, rice and monggo. Ask which ones you can still see the parts of.',
      'separation stations: a magnet (nails and sand), a sieve (rice and flour lumps), a cloth filter (sand and water), picking by hand (stones in rice). Groups try each and say why it works.',
      'pairs predict which of five powders from the kitchen will dissolve, then test with a spoon of each in water.',
    ],
    exploreCheck: 'Listen for "the salt disappeared". Taste a drop from a clean spoon (salt water only): it is still there, just dissolved.',
    activity: 'Dissolve a spoon of salt in a little water on a dark plate and leave it in the sun for a few days. When the water evaporates, the salt crystals are left behind, just like in the salt beds of Pangasinan.',
    safety: 'Only kitchen things. Do not taste anything except clean salt or sugar water, and only with a clean spoon. No heating with fire: use the sun.',
    picture: 'filter set-up',
    draw: ['Draw a funnel with cloth or paper over a glass, with sand left in the cloth and clear water below. Label: mixture, filter, what stays, what goes through.', 'learners draw a magnet over nails and sand, and a bilao with rice and blowing husks.'],
    drawCheck: 'Does the drawing show which part stays in the filter and which part passes through?',
    explain: ['explain why the filter caught the sand but not the salt: the salt was dissolved. Evaporation is the way to get the salt back.', 'give pairs four mixtures and ask them to choose the best method for each and say "because".'],
    explainCheck: 'Does the learner choose a method because of a property (size, magnetic, dissolves, light)?',
    stretch: 'design a way to separate a mixture of sand, salt and iron filings, in order, and explain each step.',
    integration: 'EPP: preparing food (washing rice, straining). Makabansa: salt making in Pangasinan, winnowing rice in farming towns. Health: safe drinking water.',
  }),
  'g5-sci-energy': () => ({
    competency: 'Describes how heat moves (conductors and insulators), how light travels (shadows, reflection, bending), and how sound is made and travels.',
    can: ['Sort materials into heat conductors and insulators and explain their uses in the kitchen.', 'Explain shadows, reflection in a mirror, and why a pencil in water looks bent.', 'Explain that sound comes from vibrations and travels through solids, liquids and air, but not empty space.'],
    warm: 'Ask: "Why does the handle of a kaldero have a wooden or plastic cover?"',
    objects: 'a metal spoon, a wooden spoon, a plastic spoon, a cup of warm tap water, a flashlight, a mirror, a clear glass of water, a pencil, a rubber band, string and two paper cups',
    explore: [
      'stand a metal, a wooden and a plastic spoon in a cup of warm water. After a minute, learners touch the tops: the metal one is warmest.',
      'the shadow activity: shine a flashlight at the wall and make hand shadows. Move the hand closer and farther: the shadow changes size.',
      'make a string telephone with two paper cups and listen. Then pluck a stretched rubber band and feel it vibrate.',
    ],
    exploreCheck: 'Can the learner say which spoon carried the heat and why we use wood for cooking spoons?',
    activity: 'Make a string telephone: poke a small hole in the bottom of two paper cups, thread a long string, knot it, and pull it tight. Talk softly into one cup while a partner listens at the other. Sound travels along the string.',
    safety: 'A grown-up pokes the holes. Use warm tap water only, no boiling water. Never look straight at the Sun or shine a flashlight into eyes.',
    picture: 'light ray diagram',
    draw: ['Draw a flashlight, straight lines for the light, a ball, and the dark shadow behind it on the wall. Then a light ray bouncing off a mirror.', 'learners draw how sound travels from a drum to an ear as waves, and from one cup to the other along the string.'],
    drawCheck: 'Does the learner draw light in straight lines and the shadow on the side away from the light?',
    explain: ['explain why we see lightning before thunder (light is much faster than sound) and why the Moon shines (it reflects sunlight).', 'ask: "What would happen if you used a metal spoon to stir hot soup for a long time?" and "Why can\'t astronauts hear each other in space?" Pairs answer with "because".'],
    explainCheck: 'Does the learner use the words conductor, insulator, reflect or vibrate correctly in an answer?',
    stretch: 'fill glass bottles with different amounts of water, tap them with a spoon, and explain which makes the highest sound.',
    integration: 'EPP: kitchen tools and safety. MAPEH (Music): pitch and vibration in instruments. Math: measuring shadow lengths at different times of day.',
  }),
  'g5-sci-weather': () => ({
    competency: 'Tells weather from climate, describes the climate and seasons of the Philippines, the monsoons, how typhoons form and the PAGASA wind signals and warnings, and how to prepare for them.',
    can: ['Tell weather from climate and describe the Philippine climate, seasons and the habagat and amihan.', 'Describe how a typhoon forms and what higher wind signal numbers mean, in general terms.', 'Read a short text about weather hazards and say what a family should do before, during and after a typhoon.'],
    warm: 'Ask: "What was the weather yesterday? What is our weather usually like in December? Which question is about climate?"',
    objects: 'a map of the Philippines, PAGASA weather bulletins or news clippings, a bag and items (or pictures) for a go-bag, the class weather chart from Grade 3 if kept',
    explore: [
      'show the Philippines on the map and the Pacific Ocean beside it. Explain that typhoons form over warm water and many come from the east.',
      'the go-bag activity: groups plan a family go-bag from a list of 20 items, choosing the 10 most important and saying why for each.',
      'pairs read one short text from the lesson and tell the class the most important idea.',
    ],
    exploreCheck: 'Listen for "signal number" confused with the number of days. The number tells how strong the expected winds are, higher is stronger.',
    activity: 'With your family, check your go-bag or make a list for one: water, food that needs no cooking, a flashlight, a radio, first-aid kit, medicines, a whistle, and papers in a plastic bag. Agree where the family will meet in an emergency.',
    safety: 'This is a planning activity. During a real typhoon, stay indoors and follow the barangay and official announcements.',
    picture: 'chart of the five wind signals',
    draw: ['Draw five bars from short to tall labelled Signal 1 to 5, with "stronger winds" along the side. Draw a typhoon from above with its eye in the center.', 'learners draw a calendar strip and color the months of the habagat and the amihan.'],
    drawCheck: 'Does the learner show that a higher signal means stronger winds?',
    explain: ['explain storm surge, using the story of Typhoon Yolanda in Tacloban, and why coastal families must evacuate early.', 'groups read a PAGASA-style warning and decide what their family should do now, using the lesson texts.'],
    explainCheck: 'Can the learner tell a storm surge (pushed by wind) from a tsunami (from an earthquake)?',
    stretch: 'collect the weather forecasts for one week and compare them with what really happened.',
    integration: 'Araling Panlipunan: climate and the location of the Philippines. MAPEH (Health): disaster preparedness. English and Filipino: reading news and warnings.',
  }),
  'g6-sci-ecosystems': () => ({
    competency: 'Describes the parts of an ecosystem, food chains and food webs, the roles of producers, consumers and decomposers, and Philippine ecosystems such as coral reefs, mangroves and rainforests, and how to protect them.',
    can: ['Build a food chain and name the producer, consumers and decomposers.', 'Predict what happens to a food chain when one living thing is removed.', 'Describe coral reefs, mangrove forests and rainforests in the Philippines, an animal in each, and how people harm or protect them.'],
    warm: 'Ask: "What did you eat for breakfast? Where did that food get its energy?" Trace it back to the Sun.',
    objects: 'name cards of plants and animals, string or yarn for a food web, pictures of a coral reef, a mangrove and a rainforest, a hand lens, a small plot of the school garden',
    explore: [
      'make a food chain with four learners holding cards: grass, grasshopper, frog, snake. The arrow (a string) goes from the eaten to the eater.',
      'the mini-ecosystem survey: groups mark one square meter of the school garden with string and list every living and non-living thing they find in 15 minutes.',
      'groups connect their food chains with yarn to make a food web.',
    ],
    exploreCheck: 'Watch for arrows drawn backward (from the eater to the food). The arrow shows where the energy goes.',
    activity: 'Make a compost corner or look under a log or a pile of dry leaves with a grown-up. Find decomposers (mushrooms, molds) and small animals. Draw them, then put everything back.',
    safety: 'Look but do not touch unknown mushrooms, insects or plants. Wear slippers, use a stick to lift leaves, and wash hands after.',
    picture: 'food chain and food web',
    draw: ['Draw a rice field food chain: rice plant → rat → snake → hawk. Label the producer and consumers, and add mushrooms as decomposers.', 'learners draw a mangrove or coral reef food chain and label each role.'],
    drawCheck: 'Does the learner draw the arrows from the food to the eater and label the producer?',
    explain: ['explain what happens to the rats if all the snakes are caught, and why mangroves protect coastal towns from storm surges.', 'groups each take one Philippine ecosystem, list two threats (cutting, dynamite fishing, plastic) and two ways to protect it.'],
    explainCheck: 'Can the learner predict a change in a food chain and give the reason?',
    stretch: 'make a poster on a protected area such as Tubbataha Reefs or the home of the Philippine eagle, explaining why it matters.',
    integration: 'Araling Panlipunan: protected areas and natural resources. EPP: gardening and composting. English and Filipino: writing a short report.',
  }),
  'g6-sci-electricity': () => ({
    competency: 'Builds and explains simple circuits with a battery, wires, bulb and switch; tells conductors from insulators; describes magnets and their poles; and practices electrical safety.',
    can: ['Name the parts of a simple circuit and predict whether the bulb will light.', 'Sort materials into conductors and insulators, and into magnetic and non-magnetic.', 'Explain the rules of electrical safety at home and after a typhoon.'],
    warm: 'Show a flashlight. Ask: "What is inside that makes it light up?"',
    objects: 'D or AA batteries (1.5 volts) with holders or tape, a small flashlight bulb (1.5 to 3 volts) with a holder, short insulated wires with bare ends, a paper clip and two thumbtacks on cardboard for a switch, materials to test, bar magnets, paper clips',
    explore: [
      'open a flashlight and show its parts. Build a circuit on the table: battery, wire, bulb, wire back to the battery. The bulb lights.',
      'the circuit tester activity: leave a gap in the circuit and bridge it with different materials (spoon, nail, foil, rubber band, ruler, paper). Groups record which make the bulb light: conductors.',
      'test the same materials with a magnet and record which ones it pulls.',
    ],
    exploreCheck: 'Watch for learners who expect all metals to be magnetic. Test an aluminum can and a copper wire.',
    activity: 'With a grown-up, use one flashlight battery, a small flashlight bulb and two pieces of foil or wire to make the bulb light. Then add a gap and test things from the house to find conductors and insulators.',
    safety: 'Only flashlight batteries (1.5 volts). Never use wall sockets, chargers or car batteries. Do not join the two ends of a battery with a wire alone: it gets hot. Never touch fallen power lines.',
    picture: 'circuit diagram',
    draw: ['Draw a battery, a bulb and a switch joined in a loop by wires. Show the switch closed (bulb on) and open (bulb off).', 'learners draw two bulbs in a single loop (series) and two bulbs on separate paths (parallel), and predict what happens if one bulb is removed.'],
    drawCheck: 'Does the learner draw a complete loop with no gaps for the bulb to light?',
    explain: ['explain why wires are coated with plastic (insulator) and why wet hands and floodwater are dangerous (water can conduct electricity).', 'give pairs four circuit drawings; they predict whether each bulb lights and say why, then test two of them.'],
    explainCheck: 'Can the learner find the reason a bulb does not light: an open switch, a cut wire, an insulator, or no battery?',
    stretch: 'wire a simple switch from a paper clip and two thumbtacks, and explain how it opens and closes the circuit.',
    integration: 'EPP: electrical safety and saving electricity at home. MAPEH (Health): first aid and safety after typhoons. Math: comparing results in a table.',
  }),
  'g6-sci-solar': () => ({
    competency: 'Describes the Sun and the planets of the solar system and their order, the motions of the Earth (day and night, the year), and the Moon and its phases.',
    can: ['Name the eight planets in order from the Sun and one fact about each.', 'Explain day and night (the Earth spinning) and the year (the Earth going around the Sun).', 'Explain why the Moon shines and why it seems to change shape.'],
    warm: 'Ask: "Why is it dark at night? Does the Sun go somewhere?" Take answers without correcting yet.',
    objects: 'a flashlight, a ball or a pomelo for the Earth, a small ball for the Moon, eight paper circles of different sizes for the planets, a long string or tape measure for the model, chalk',
    explore: [
      'darken the room. Shine a flashlight (the Sun) on a ball (the Earth) and turn it slowly: one side has day, the other night.',
      'the walking model: in the schoolyard, learners stand in order holding planet cards, with the four rocky planets close to the Sun and the giants far out.',
      'pairs make their own sentence to remember the order of the planets.',
    ],
    exploreCheck: 'Listen for "the Sun goes around the Earth". Go back to the flashlight and the turning ball.',
    activity: 'Look at the Moon each night for two weeks with a grown-up and draw its shape. Write the date under each drawing. What pattern do you see?',
    safety: 'Never look straight at the Sun, even during an eclipse; it can damage your eyes. Watch the night sky only with a grown-up, near home.',
    picture: 'solar system',
    draw: ['Draw the Sun at one side and the eight planets in a row, not to scale, with rings on Saturn. Label each.', 'learners draw the Earth, the Moon and the Sun, and shade the half of the Moon that faces away from the Sun.'],
    drawCheck: 'Does the learner put the planets in the right order and draw the giants bigger than the rocky planets?',
    explain: ['explain why Venus is hotter than Mercury (thick clouds trap heat) and why Pluto is now called a dwarf planet.', 'use the flashlight and a small ball to show the Moon\'s phases. Pairs explain why we see more or less of the lit side.'],
    explainCheck: 'Can the learner tell rotation (spinning: day and night) from revolution (going around: the year)?',
    stretch: 'make a scale model of planet distances on a long paper strip, and explain why a scale model of sizes would not fit on the same strip.',
    integration: 'Araling Panlipunan: time zones and the calendar. Math: comparing large numbers (distances, days in a year). English: writing a short report on one planet.',
  }),
  'g6-sci-hazards': () => ({
    competency: 'Describes earthquakes and volcanoes as natural hazards in the Philippines (the Ring of Fire, Taal, Mayon, Pinatubo), how PHIVOLCS warns people, and what to do before, during and after an earthquake or an eruption.',
    can: ['Explain why the Philippines has many earthquakes and volcanoes, and name the parts of a volcano.', 'Describe what happened at Taal, Mayon or Pinatubo, including lahar and ashfall.', 'Show Duck, Cover and Hold, and say what to do after an earthquake, during ashfall and near the coast after strong shaking.'],
    warm: 'Ask: "Have you felt an earthquake? What did you do?" Listen without correcting yet.',
    objects: 'a map of the Philippines with Taal, Mayon and Pinatubo marked, a sturdy table, a whistle, pictures of the three volcanoes, the school evacuation map',
    explore: [
      'show the Ring of Fire on a world map and the three volcanoes on the Philippine map. Tell what happened at each in a few sentences.',
      'the drill: practice Duck, Cover and Hold under desks. When the whistle stops, walk out in lines to the open area on the evacuation map, and the teacher counts everyone.',
      'groups read one short text from the lesson and list three facts for the class.',
    ],
    exploreCheck: 'Watch for learners who run outside during the shaking or stand by windows. Practice again until everyone ducks first.',
    activity: 'With your family, walk through your home and find the safest spot in each room (under a sturdy table, away from windows and tall shelves). Agree on a meeting place outside and check the go-bag.',
    safety: 'This is a planning activity: no climbing, no moving heavy furniture without a grown-up. Volcanoes are seen only in pictures and videos.',
    picture: 'cut-away of a volcano',
    draw: ['Draw a volcano cut open: the magma chamber deep underground, the vent going up, the crater at the top, lava down the side and an ash cloud above. Label each.', 'learners draw a map of their classroom with the safe spots and the way out.'],
    drawCheck: 'Can the learner label the magma chamber and explain that magma becomes lava once it comes out?',
    explain: ['explain lahar after Pinatubo (rain mixing with ash) and the warning signs of a tsunami (strong shaking near the coast, the sea pulling back).', 'groups get a situation card (in class, in the market, at the beach, during ashfall) and say what to do, then act it out.'],
    explainCheck: 'Does the learner know to go to high ground at once after strong shaking near the coast, without waiting for a warning?',
    stretch: 'interview a grown-up about an earthquake or eruption they remember, and write what they did and what they would do differently.',
    integration: 'Araling Panlipunan: the geography of the Philippines and the Ring of Fire. MAPEH (Health): disaster preparedness and first aid. English and Filipino: reading news and writing an interview.',
  }),
}

/** The plan for one Grade 3 to 6 Science unit, or null for any other skill. */
export function g36SciPlan(skill: Skill, content: any): Plan | null {
  void content
  const make = skill && Object.prototype.hasOwnProperty.call(MAKE, skill.id) ? MAKE[skill.id] : undefined
  if (!make) return null
  try { return plan(skill, make()) } catch { return null }
}
