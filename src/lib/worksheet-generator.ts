import { rand, shuffle, type Engine, type Item } from '../lessons/parts'
import { isYoung, type Skill } from './skills'
import { sizesFor } from './mastery'
import { traceForms } from './writing'
import { paperChoices } from './sheet-format'
import { investigation, mathSituation, newPassage, printContent } from './worksheet-content'
import { createEdition, hashText, type Edition, type Settings } from './worksheet-id'

export const practiceSize = (s: Skill) => isYoung(s.stage) ? 8 : 12
export const sizeOf = (s: Skill, kind: Settings['kind']) => kind === 'test' ? sizesFor(s.stage).test : practiceSize(s)

export type WorksheetData = {
  edition: Edition
  items: Item[]
  story?: { en: string; fil: string; a: number; b: number }
  words?: string[]
  forms?: string[]
  counters?: number[]
  clues?: string[]
  focus: number[]
}

// Two words of state from the full ten-character seed. All worksheet randomness
// happens here, before rendering. Both copies use exactly the same recipe.
function randomFor(seed: string) {
  let a = hashText(seed), b = hashText([...seed].reverse().join(''))
  return () => {
    a = (a + 0x9e3779b9) >>> 0
    b = (b + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 16), b | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Rank within the same lesson only. Longer calculations, inference and
// multi-step questions carry more weight than retrieval and simple facts.
function complexity(it: Item, E: Engine) {
  const d = it.data
  if (E.sheet.form === 'spell') return String(it.answer).length
  if (d.add !== undefined && typeof d.a === 'number' && typeof d.b === 'number') return d.a + d.b
  const type = d.t || d.kind || ''
  const demand = /^(why|infer|theme|reason|claim|purpose|concl|evidence|compare|story|solve|multi|missing|apply|counter|symbol|structure)/i.test(type) ? 4 : 0
  const length = Math.min(120, E.text(it).length) / 40
  const magnitude = typeof it.answer === 'number' ? Math.log2(1 + Math.abs(it.answer)) : 0
  return demand + length + magnitude + (d.steps?.length || 0)
}

// Add scaffolding only to renderers that display independent choices in array
// order. Picture indices, paired tables and typed answers keep their full data.
function scaffold(it: Item, lesson: string) {
  const { letters, append } = paperChoices(lesson, it)
  if (it.options.length < 3 || !it.options.includes(it.answer)) return it
  if (!(append || (letters && /^(r|s36-|s710-|shs-bank)/.test(lesson)) ||
      lesson.startsWith('er-') || ['em-color', 'em-count', 'em-shape', 'em-pattern', 'listen'].includes(lesson))) return it
  const drop = shuffle(it.options.filter(o => o !== it.answer))[0]
  return { ...it, options: it.options.filter(o => o !== drop) }
}

function assemble(edition: Edition, E: Engine, original: any): WorksheetData {
  const { skill, difficulty, kind } = edition
  const c = printContent(edition, original)
  const lesson = skill.lesson!
  const n = sizeOf(skill, kind)
  const study = investigation(edition)
  const passage = newPassage(edition)
  const group = passage ? E.items(skill, { ...c, passages: [passage] }, 2) : []
  const need = n - group.length - (study ? 1 : 0)
  const round = () => {
    if (lesson !== 'trace') return E.items(skill, c, need)
    // Short numeral lists cycle evenly, without two identical prompts together.
    const pool = E.items(skill, c, Math.min(need, traceForms(c).length))
    const out = pool.slice()
    while (out.length < need) {
      const next = shuffle(pool)
      if (next[0].key === out[out.length - 1].key) next.reverse()
      out.push(...next)
    }
    return out.slice(0, need)
  }
  let items = round()
  // Keep complete rounds so a question never loses its source, a diagram or
  // the balance of question types chosen by the lesson.
  if (difficulty !== 'standard' && lesson !== 'trace') {
    const weight = (set: Item[]) => set.reduce((sum, item) => sum + complexity(item, E), 0)
    let score = weight(items)
    for (let i = 0; i < 3; i++) {
      const trial = round()
      const next = weight(trial)
      if (difficulty === 'easy' ? next < score : next > score) { items = trial; score = next }
    }
  }
  if (group.length) items = Math.random() < .5 ? [...group, ...items] : [...items, ...group]
  if (study) items = [study, ...items]
  if (difficulty === 'easy') items = items.map(it => scaffold(it, lesson))
  if (['bar-add', 'bar-sub', 'bond', 'make-ten'].includes(lesson)) {
    const stories = difficulty === 'easy' ? 0 : difficulty === 'standard' ? 2 : 4
    items = items.map((it, i) => i >= n - stories ? mathSituation(it, edition) : it)
  }
  const focus = shuffle(Array.from({ length: n }, (_, i) => i + 1)).slice(0, isYoung(skill.stage) ? 2 : 3).sort((a, b) => a - b)
  const result: WorksheetData = { edition, items, focus }
  if (lesson === 'spell' && (difficulty === 'easy' || (difficulty === 'standard' && kind === 'practice'))) {
    result.clues = items.map(it => {
      const word = String(it.answer)
      const pos = difficulty === 'easy' ? 0 : rand(0, word.length - 1)
      return [...word].map((ch, i) => i === pos || ch === '-' ? ch : '·').join('')
    })
  }
  if (kind === 'practice') {
    if (lesson === 'trace') {
      const glyphs = shuffle<string>(c.glyphs).slice(0, c.cases === 'both' ? 6 : 10)
      // Even the five-digit lesson has a changing final row to revisit.
      if (glyphs.length === 5) glyphs.push(glyphs[rand(0, 3)])
      result.forms = traceForms({ ...c, glyphs })
      if (glyphs.every(g => /^\d$/.test(g))) result.counters = glyphs.map(() => rand(0, 4))
    }
    if (lesson === 'bar-add' || lesson === 'bar-sub') result.story = c.story
    if (!E.sheet.form && Array.isArray(c.words) && c.words.every((w: unknown) => typeof w === 'string')) {
      result.words = shuffle<string>(c.words).slice(0, Math.min(c.words.length, 16))
    }
  }
  return result
}

export function generateWorksheet(edition: Edition, E: Engine, content: any) {
  // The existing engines draw synchronously from Math.random. Never let this
  // cross an await, escape on failure or affect a learner's next game.
  const original = Math.random
  Math.random = randomFor(edition.seed)
  try { return assemble(edition, E, content) } finally { Math.random = original }
}

type HistoryEntry = { signature: number; keys: number[] }
function remember(data: WorksheetData): HistoryEntry {
  const questions = data.forms || data.items.map(it => it.key)
  const keys = questions.map(k => hashText(String(k)))
  return { signature: hashText(JSON.stringify(questions)), keys }
}

export function freshBatch(settings: Settings, count: 1 | 5 | 30, E: Engine, content: any, previous: WorksheetData[] = []) {
  const storageKey = 'mm.paper.w1.' + settings.skill.id
  let recent: HistoryEntry[] = []
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '[]')
    if (Array.isArray(stored)) recent = stored.filter(e => Array.isArray(e?.keys)).slice(-6)
  } catch { /* optional history */ }
  const accepted = previous.map(remember)
  const used = new Set([...recent, ...accepted].map(s => s.signature))
  const editions: Edition[] = []
  const seen = new Set(previous.map(s => s.edition.seed))
  for (let i = 0; i < count; i++) {
    const history = [...recent, ...accepted].slice(-6)
    const weights = new Map<number, number>()
    history.forEach((sheet, index) => sheet.keys.forEach(k => weights.set(k, (weights.get(k) || 0) + 2 ** index)))
    let best: { edition: Edition; entry: HistoryEntry; score: number } | undefined
    // Select the least repetitive candidate. Only its ID is needed to reprint,
    // even on a different device with no browser history.
    for (let attempt = 0; attempt < 32 && (attempt < 8 || !best); attempt++) {
      const edition = createEdition(settings)
      if (seen.has(edition.seed)) continue
      const entry = remember(generateWorksheet(edition, E, content))
      if (used.has(entry.signature)) continue
      const score = entry.keys.reduce((sum, k) => sum + (weights.get(k) || 0), 0)
      if (!best || score < best.score) best = { edition, entry, score }
      if (!score) break
    }
    if (!best) throw Error('Could not find a fresh worksheet')
    editions.push(best.edition)
    seen.add(best.edition.seed)
    accepted.push(best.entry)
    used.add(best.entry.signature)
  }
  try { localStorage.setItem(storageKey, JSON.stringify([...recent, ...accepted].slice(-6))) } catch { /* offline or full */ }
  return editions
}
