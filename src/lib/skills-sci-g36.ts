// Grade 3 to 6 Science (MATATAG: Science starts in Grade 3 and spirals through life, matter, force and energy, and earth and space each year).
// Data only. Order within a grade is the suggested order. Engines are in src/lessons/sci36; content in packs/grade{3-6}-sci-week*.json.
import type { Skill } from './skills.js'

export const G36_SCI: Skill[] = [
  // Grade 3: living things and their needs; solids, liquids and gases; pushes and pulls; weather and the water cycle.
  { id: 'g3-sci-living', subject: 'sci', stage: 'g3', title: 'Living things and their needs', sub: 'Living or not, parts of a plant', lesson: 's36-sort', pack: 'grade3-sci-week1' },
  { id: 'g3-sci-matter', subject: 'sci', stage: 'g3', title: 'Solids, liquids and gases', sub: 'States of matter and how they change', lesson: 's36-sort', pack: 'grade3-sci-week2' },
  { id: 'g3-sci-force', subject: 'sci', stage: 'g3', title: 'Pushes and pulls', sub: 'Force, motion, gravity, friction', lesson: 's36-why', pack: 'grade3-sci-week3' },
  { id: 'g3-sci-weather', subject: 'sci', stage: 'g3', title: 'Weather and the water cycle', sub: 'Kinds of weather, staying safe', lesson: 's36-label', pack: 'grade3-sci-week4' },
  // Grade 4: properties of matter; life cycles; force, motion and energy; soil and rocks.
  { id: 'g4-sci-matter', subject: 'sci', stage: 'g4', title: 'Properties of matter', sub: 'Float or sink, absorb, let light through', lesson: 's36-sort', pack: 'grade4-sci-week1' },
  { id: 'g4-sci-cycles', subject: 'sci', stage: 'g4', title: 'Life cycles', sub: 'Butterfly, frog, mosquito, chicken, monggo', lesson: 's36-label', pack: 'grade4-sci-week2' },
  { id: 'g4-sci-energy', subject: 'sci', stage: 'g4', title: 'Force, motion and energy', sub: 'Speed, friction, forms of energy', lesson: 's36-why', pack: 'grade4-sci-week3' },
  { id: 'g4-sci-earth', subject: 'sci', stage: 'g4', title: 'Soil and rocks', sub: 'Soil layers and kinds, rocks, erosion', lesson: 's36-label', pack: 'grade4-sci-week4' },
  // Grade 5: body systems; mixtures; heat, light and sound; weather and climate (typhoons, PAGASA signals).
  { id: 'g5-sci-body', subject: 'sci', stage: 'g5', title: 'Body systems', sub: 'Organs and what they do', lesson: 's36-label', pack: 'grade5-sci-week1' },
  { id: 'g5-sci-mixtures', subject: 'sci', stage: 'g5', title: 'Mixtures', sub: 'Solutions, and ways to separate', lesson: 's36-sort', pack: 'grade5-sci-week1' },
  { id: 'g5-sci-energy', subject: 'sci', stage: 'g5', title: 'Heat, light and sound', sub: 'Conductors, shadows, vibrations', lesson: 's36-why', pack: 'grade5-sci-week2' },
  { id: 'g5-sci-weather', subject: 'sci', stage: 'g5', title: 'Weather, climate and typhoons', sub: 'Monsoons, wind signals, staying safe', lesson: 's36-read', pack: 'grade5-sci-week2' },
  // Grade 6: ecosystems; electricity and magnetism; the solar system; earthquakes and volcanoes.
  { id: 'g6-sci-ecosystems', subject: 'sci', stage: 'g6', title: 'Ecosystems', sub: 'Food chains, reefs, mangroves, forests', lesson: 's36-label', pack: 'grade6-sci-week1' },
  { id: 'g6-sci-electricity', subject: 'sci', stage: 'g6', title: 'Electricity and magnets', sub: 'Simple circuits, conductors, poles', lesson: 's36-why', pack: 'grade6-sci-week1' },
  { id: 'g6-sci-solar', subject: 'sci', stage: 'g6', title: 'The solar system', sub: 'Sun, planets, Moon, day and year', lesson: 's36-label', pack: 'grade6-sci-week2' },
  { id: 'g6-sci-hazards', subject: 'sci', stage: 'g6', title: 'Earthquakes and volcanoes', sub: 'Taal, Mayon, Pinatubo; duck, cover, hold', lesson: 's36-read', pack: 'grade6-sci-week2' },
]
