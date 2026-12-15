// Lesson engines for Senior High School (Grades 11 and 12), by the name a skill's `lesson` uses.
// Content (passages, question banks, key ideas) is in packs/grade11-*.json and packs/grade12-*.json;
// the maths engines make their questions from random numbers.
//   shs-func      General Mathematics: functions
//   shs-money     General Mathematics: simple and compound interest, loans, annuities
//   shs-logic     General Mathematics: propositions, conditionals, valid arguments
//   shs-stats     General Mathematics: statistics and data, graphs
//   shs-passage   reading: academic and functional texts, Filipino text types, entrance-test passages
//   shs-bank      a question bank with explanations: writing, wastong gamit, science, verbal reasoning
//   shs-num       numerical reasoning: number series, quick arithmetic, word problems
//   shs-abstract  abstract reasoning: figure series and matrices drawn as SVG
//   shs-precalc   pre-calculus basics
import type { Engine } from '../parts'
import { abstractEngine } from './Abstract'
import { bankEngine } from './Bank'
import { funcEngine } from './Func'
import { logicEngine } from './Logic'
import { moneyEngine } from './Money'
import { numEngine } from './Num'
import { passageEngine } from './Passage'
import { precalcEngine } from './Precalc'
import { statsEngine } from './Stats'
import './shs.css'

export const SHS_ENGINES: Record<string, Engine> = {
  'shs-func': funcEngine,
  'shs-money': moneyEngine,
  'shs-logic': logicEngine,
  'shs-stats': statsEngine,
  'shs-passage': passageEngine,
  'shs-bank': bankEngine,
  'shs-num': numEngine,
  'shs-abstract': abstractEngine,
  'shs-precalc': precalcEngine,
}
