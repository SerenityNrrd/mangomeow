import { filScience } from './fil'
// Lesson engines for Grade 3 to 6 science, by the name a skill's `lesson` uses. All four make questions the same way
// (core.tsx: a skill's pack content mixes sorting, labelled drawings, "why" questions, short texts and circuits);
// they differ in the hands-on step of Learn:
//   s36-sort   tap each thing into its group
//   s36-label  tap the parts of a drawing, or the stages of a cycle
//   s36-why    answer one "what would happen if..." question and see why
//   s36-read   read a short text and find the answer in it
import { h } from 'preact'
import type { Engine } from '../parts'
import { Ask, makeItems, Opt, Print, speakOpt, text, type SciContent } from './core'
import { SciLearn, type PlayKind } from './learn'
import './s36.css'

const engine = (play: PlayKind): Engine => ({
  items: (skill, c: SciContent, n) => makeItems(skill.id, c, n),
  Ask,
  hint: (it, _, ui) => ui === 'fil' ? filScience(it.data.why) : it.data.why,
  text,
  sheet: { how: 'Read each question. Circle the best answer. Basahin ang bawat tanong. Bilugan ang pinakamahusay na sagot.', blank: false },
  option: (v, it) => h(Opt, { v, item: it }),
  speakOption: speakOpt,
  print: it => h(Print, { item: it }),
  Learn: p => h(SciLearn, { ...p, play }),
})

export const G36_SCI_ENGINES: Record<string, Engine> = {
  's36-sort': engine('sort'),
  's36-label': engine('label'),
  's36-why': engine('why'),
  's36-read': engine('read'),
}
