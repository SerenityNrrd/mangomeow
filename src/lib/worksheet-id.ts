import { isYoung, SKILLS, type Skill } from './skills.js'
import type { Lang } from './voice.js'

export type Difficulty = 'easy' | 'standard' | 'challenge'
export type Settings = {
  skill: Skill
  kind: 'practice' | 'test'
  difficulty: Difficulty
  layout: 'inline' | 'sheet'
  lang: Lang
}
export type Edition = Settings & { code: string; seed: string }
export const defaultLayout = (skill: Skill) =>
  isYoung(skill.stage) || /^g[1-3]$/.test(skill.stage) ? 'inline' : 'sheet'

// These identifiers travel on paper. Never depend on catalogue order or session
// state. Retain the W1 decoder and its generator when adding a new edition.
const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
export function hashText(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}
function unitTag(skill: Skill) {
  const h = hashText(skill.id)
  return [15, 10, 5, 0].map(n => alphabet[(h >>> n) & 31]).join('')
}
const units = new Map(SKILLS.map(s => [unitTag(s), s]))
const check = (s: string) => alphabet[hashText(s) % 32]

export function createEdition(settings: Settings, suppliedSeed?: string): Edition {
  const { skill, kind, difficulty, layout, lang } = settings
  const flags = (kind === 'test' ? 'T' : 'P') + difficulty[0].toUpperCase() +
    (layout === 'sheet' ? 'S' : 'I') + (lang === 'fil' ? 'F' : 'E')
  const seed = suppliedSeed ?? Array.from(crypto.getRandomValues(new Uint8Array(10)), n => alphabet[n % 32]).join('')
  const raw = `W1-${unitTag(skill)}-${flags}-${seed.slice(0, 5)}-${seed.slice(5)}`
  return { skill, kind, difficulty, layout, lang, code: raw + check(raw), seed }
}

export function readEdition(id: string): Edition | null {
  const code = id.trim().toUpperCase()
  const match = /^W1-([0-9A-HJKMNP-TV-Z]{4})-([PT])([ESC])([IS])([EF])-([0-9A-HJKMNP-TV-Z]{5})-([0-9A-HJKMNP-TV-Z]{5})(.)$/.exec(code)
  if (!match || check(code.slice(0, -1)) !== match[8]) return null
  const skill = units.get(match[1])
  if (!skill?.lesson) return null
  return {
    skill,
    kind: match[2] === 'P' ? 'practice' : 'test',
    difficulty: match[3] === 'E' ? 'easy' : match[3] === 'S' ? 'standard' : 'challenge',
    layout: match[4] === 'I' ? 'inline' : 'sheet',
    lang: match[5] === 'E' ? 'en' : 'fil', code, seed: match[6] + match[7],
  }
}

export function readBatch(raw: string | null): Edition[] | null {
  if (!raw || raw.length > 800) return null
  const ids = raw.split(',')
  if (![1, 5, 30].includes(ids.length)) return null
  const batch: Edition[] = []
  const seeds = new Set<string>()
  for (const id of ids) {
    const edition = readEdition(id)
    if (!edition || seeds.has(edition.seed) || (batch.length && batch[0].code.slice(0, 13) !== edition.code.slice(0, 13))) return null
    seeds.add(edition.seed)
    batch.push(edition)
  }
  return batch
}
export const editionQuery = (batch: Edition[], view: 'key' | 'paper') =>
  `unit=${batch[0].skill.id}&ids=${batch.map(e => e.code).join(',')}&view=${view}`
export const pdfName = (batch: Edition[], view: 'key' | 'paper') =>
  `MangoMeow-${batch[0].skill.id}-${view === 'key' ? 'keys' : 'worksheets'}-${batch.length}-${batch[0].code}.pdf`
