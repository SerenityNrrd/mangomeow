import { passOf, sizesFor } from './mastery.js'
import { SKILL_IDS, skillById } from './skills.js'

export type PerfectTests = Record<string, string[]>

// A missed first quiz requires instruction. Finishing the guided round enables
// retries. Replaying a lesson or syncing an older device never revokes a pass.
const steps = ['learn', 'ready', 'passed'] as const
export type LessonStep = typeof steps[number]
export type LessonSteps = Partial<Record<string, LessonStep>>

export function mergeLessons(...sources: (LessonSteps | undefined)[]): LessonSteps {
  const out: LessonSteps = {}
  for (const source of sources) {
    for (const [id, step] of Object.entries(source ?? {})) {
      if (!SKILL_IDS.has(id) || !step || !steps.includes(step)) continue
      const previous = out[id]
      if (!previous || steps.indexOf(step) > steps.indexOf(previous)) out[id] = step
    }
  }
  return out
}

// A saved perfect form proves a full quiz was passed on an earlier version.
// Never infer a pass from a rolling average of answers or a partial round.
export function lessonProgress(tests: PerfectTests, lessons?: LessonSteps) {
  const legacy: LessonSteps = {}
  for (const [id, forms] of Object.entries(tests)) if (forms.length) legacy[id] = 'passed'
  return mergeLessons(legacy, lessons)
}

export function quizPassed(id: string, results: { item: { skill: string }; ok: boolean }[]) {
  const skill = skillById(id)
  return !!skill && results.length === sizesFor(skill.stage).test &&
    results.every(r => r.item.skill === id) && results.filter(r => r.ok).length >= passOf(results.length)
}

interface Question { skill: string; key: string }

/** A compact identifier for a test form. Ignore shuffled choices and question order.
 * Two finite Pre-K banks cover every symbol on every test, so there the sequence
 * of prompts distinguishes forms. No prompts or children's responses are saved. */
export function formId(id: string, items: Question[]) {
  const keys = items.map(i => i.key)
  if (id !== 'pk2-write09' && id !== 'pk2-letters') keys.sort()
  let h = 2166136261
  for (const ch of JSON.stringify(keys)) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619)
  return (h >>> 0).toString(16).padStart(8, '0')
}

export function perfectForm(id: string, mode: string, results: { item: Question; ok: boolean }[]) {
  const skill = skillById(id)
  if (mode !== 'test' || !skill || results.length !== sizesFor(skill.stage).test ||
      !results.every(r => r.ok && r.item.skill === id)) return null
  return formId(id, results.map(r => r.item))
}

/** Bound storage to two forms per known unit, even across offline retries and devices. */
export function mergeTests(...sources: unknown[]): PerfectTests {
  const out: PerfectTests = {}
  for (const source of sources) {
    if (!source || typeof source !== 'object' || Array.isArray(source)) continue
    for (const [id, forms] of Object.entries(source)) {
      if (!SKILL_IDS.has(id) || !Array.isArray(forms)) continue
      for (const form of forms) {
        if (out[id]?.length === 2) break
        if (typeof form !== 'string' || !/^[0-9a-f]{8}$/.test(form)) continue
        const saved = out[id] ??= []
        if (!saved.includes(form)) saved.push(form)
      }
    }
  }
  return out
}
