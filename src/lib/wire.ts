// Tiny sync format, about 4 bytes per answer instead of ~45 as JSON objects.
// Answers are grouped by skill: "add10@1765400000:y0y12n9;cvc-a@1765401000:y0"
//   skill @ first answer time (unix seconds) : then per answer y/n (right/wrong) + seconds since the previous answer.
import type { Answer } from './mastery.js'

export function encodeAnswers(answers: Answer[]): string {
  const bySkill = new Map<string, Answer[]>()
  for (const a of [...answers].sort((x, y) => x.at - y.at)) {
    const list = bySkill.get(a.skill) ?? []
    list.push(a)
    bySkill.set(a.skill, list)
  }
  return [...bySkill].map(([skill, list]) => {
    let prev = Math.floor(list[0].at / 1000)
    const body = list.map(a => { const t = Math.floor(a.at / 1000); const s = (a.ok ? 'y' : 'n') + (t - prev); prev = t; return s }).join('')
    return `${skill}@${Math.floor(list[0].at / 1000)}:${body}`
  }).join(';')
}

/** Returns null if the text is not in the format. Unknown skills are dropped by the caller. */
export function decodeAnswers(text: string, max = 1000): Answer[] | null {
  if (typeof text !== 'string' || text.length > 20000) return null
  if (!text) return []
  const out: Answer[] = []
  for (const group of text.split(';')) {
    const m = /^([a-z0-9-]{1,20})@(\d{9,11}):((?:[yn]\d{1,8})+)$/.exec(group)
    if (!m) return null
    let t = Number(m[2])
    for (const [, yn, dt] of m[3].matchAll(/([yn])(\d+)/g)) {
      t += Number(dt)
      out.push({ skill: m[1], ok: yn === 'y', at: t * 1000 })
      if (out.length > max) return null
    }
  }
  return out
}
