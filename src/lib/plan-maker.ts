import { planFor } from './plans'
import type { Skill } from './skills'
export { filPlan } from './plans-fil'
import { earlyMathPlan } from './plans-math-early'
import { earlyReadPlan } from './plans-read-early'
import { g23MathPlan } from './plans-math-g23'
import { g23ReadPlan } from './plans-read-g23'
import { g46MathPlan } from './plans-math-g46'
import { g46ReadPlan } from './plans-read-g46'
import { g710MathPlan } from './plans-math-g710'
import { g710ReadPlan } from './plans-read-g710'
import { g36SciPlan } from './plans-sci-g36'
import { g710SciPlan } from './plans-sci-g710'
import { shsPlan } from './plans-shs'

/** The plan for a unit, from its level's plan maker: Pre-K and Kinder, Grades 2 and 3, or Grade 1 (plans.ts). */
// Each band's plan maker answers only for its own skills (null for the rest); the first answer wins.
const MAKERS = [earlyMathPlan, earlyReadPlan, g23MathPlan, g23ReadPlan, g46MathPlan, g46ReadPlan, g710MathPlan, g710ReadPlan, g36SciPlan, g710SciPlan, shsPlan]
export const planOf = (skill: Skill, content: any) => {
  // Grade 1's first units are in plans.ts; its spelling units share the Grade 2 and 3 spelling plan.
  if (skill.stage === 'g1') { const p = planFor(skill, content); if (p) return p }
  for (const make of MAKERS) { try { const p = make(skill, content); if (p) return p } catch { /* another band's maker */ } }
  return null
}
