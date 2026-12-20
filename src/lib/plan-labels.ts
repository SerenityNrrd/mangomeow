import { isYoung } from './skills'
import type { CalendarDay } from './schedule'

type Translate = <T>(en: T, fil: T) => T

export const planLabels: Record<string, string> = {
  Mathematics: 'Matematika', Science: 'Agham', English: 'Ingles',
  'Language and early literacy (English)': 'Wika at panimulang pagbasa at pagsulat (Ingles)',
  'Reading and Literacy (English)': 'Pagbasa at pagsulat (Ingles)',
  'Reading and Literacy (Filipino)': 'Pagbasa at pagsulat (Filipino)',
  'Literacy (Filipino)': 'Pagbasa at pagsulat (Filipino)', 'Literacy (English)': 'Pagbasa at pagsulat (Ingles)',
  'Real things': 'Mga tunay na bagay', 'Write it': 'Isulat ito', 'Draw it': 'Iguhit ito',
  'Show mastery': 'Ipakita ang natutuhan', 'Reteach and stretch': 'Balikan at palawakin',
  'Show me': 'Ipakita mo', Explore: 'Tuklasin', 'See, say, spell': 'Tingnan, bigkasin, baybayin',
  'Read in sentences': 'Basahin sa pangungusap', 'Write sentences': 'Sumulat ng mga pangungusap',
  'Write and practise': 'Sumulat at magsanay', 'Write about your week': 'Sumulat tungkol sa linggo mo',
}

export const phaseLabels = (tr: Translate) => tr(['Explore', 'Together', 'Practice', 'Test 1', 'Test 2', 'Optional', 'Optional'],
    ['Tuklas', 'Sabay', 'Sanay', 'Pagsubok 1', 'Pagsubok 2', 'Opsiyonal', 'Opsiyonal'])

export function dayChallenge(day: CalendarDay, tr: Translate) {
  const challenges = isYoung(day.unit.stage) ? [
    tr('Show one answer with toys. Ask a grown-up to copy what you did.', 'Ipakita ang isang sagot gamit ang laruan. Ipagaya ito sa nakatatanda.'),
    tr('Draw an example. Point to each part and name it.', 'Gumuhit ng halimbawa. Ituro at pangalanan ang bawat bahagi.'),
    tr('Let a puppet make one mistake. Show it how to fix it.', 'Hayaang magkamali ang papet. Ipakita kung paano ito itatama.'),
  ] : [
    tr('Choose one answer. Explain your reasoning and give a second example.', 'Pumili ng isang sagot. Ipaliwanag at magbigay ng isa pang halimbawa.'),
    tr('Write a similar question. Give it to a partner and check their answer together.', 'Gumawa ng kahawig na tanong. Ipasagot sa kapareha at sabay na suriin ang sagot.'),
    tr('Show a common mistake, then explain the clue or step that fixes it.', 'Magpakita ng karaniwang pagkakamali. Ipaliwanag kung paano ito itatama.'),
    tr('Find a real example at home or in class. Draw or describe how it connects to the lesson.', 'Humanap ng halimbawa sa bahay o klase. Iguhit o ilarawan ang kaugnayan nito sa aralin.'),
  ]
  return challenges[Math.abs(day.cycle + day.weekday) % challenges.length]
}
