import { SKILLS, SKILL_IDS, type Skill, type Stage } from './skills.js'
import { filSkills } from './skill-copy.js'

export type DownloadedUnit = Skill & { fil?: [string, string] }
type Pack = { id: string; lessons: Record<string, unknown>; skills: string[] }
const builtIn = SKILLS.slice()
const knownKey = 'mm.lessonIds.v2'

// The dashboard, practice, review and tests use the same catalog. Replace only
// this grade and keep credit for units from other or previously removed grades.
export function activateGrade(stage: Stage, packs: Pack[], units?: DownloadedUnit[]) {
  const lessons = new Map(packs.map(pack => [pack.id, pack]))
  const available = (u: DownloadedUnit) => u.stage === stage && !!u.pack && !!lessons.get(u.pack)?.lessons[u.id]
  // A 1.3 grade does not include labels or engine names.
  const next: DownloadedUnit[] = units ?? builtIn.filter(available)
  const ids = new Set(next.map(s => s.id))
  const others = SKILLS.filter(s => s.stage !== stage)
  if (!next.length || ids.size !== next.length || !next.every(available) || others.some(s => ids.has(s.id)))
    throw Error('Inconsistent lessons')
  SKILLS.splice(0, SKILLS.length, ...others, ...next)
  for (const skill of next) {
    SKILL_IDS.add(skill.id)
    if (skill.fil) filSkills[skill.id] = skill.fil
  }
  // mergeTests validates IDs even for grades that have not been opened since
  // restarting. Remember IDs alone so a different grade cannot lose test credit.
  try {
    const seen = new Set<string>(JSON.parse(localStorage.getItem(knownKey) || '[]'))
    for (const key of seen) SKILL_IDS.add(key)
    for (const key of ids) if (!builtIn.some(s => s.id === key)) seen.add(key)
    localStorage.setItem(knownKey, JSON.stringify([...seen]))
  } catch { /* The current catalog remains usable without storage. */ }
}
