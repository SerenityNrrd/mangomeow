import { ReadingQuestion, BisayaReading, ReadingLine } from '../Guide'
// Reading comprehension for Grades 11 and 12: academic and functional texts, the six Filipino text types,
// and timed entrance-test style passages in English and Filipino. All passages are original and in the pack.
// A round takes 2 or 3 questions from a passage, then moves to another, so a test covers several passages.
// With `pace` in the pack, a quiet timer shows how long each question is taking, to build reading speed.
import type { Item } from '../parts'
import { rand, shuffle } from '../parts'
import { build, opts, Pace, pick, Q } from './kit'

export interface PQ { t: string; q: string; a: string; o: string[]; why: string; /** Paragraph (from 0) that holds the answer. */ at?: number }
export interface Passage { id: string; title: string; src?: string; paras: string[]; qs: PQ[] }
export interface PassageContent {
  lang: 'en' | 'fil'
  /** Seconds to aim for per question (timed style). Left out: no timer. */
  pace?: number
  notes?: { h: string; p: string; kinds?: string[] }[]
  /** How to answer each type of question, by type. */
  tips?: Record<string, string>
  passages: Passage[]
}
interface D { kind: string; lang: 'en' | 'fil'; title: string; src?: string; paras: string[]; q: string; why: string; at?: number; first: boolean; pace?: number; tip: string }

const TYPE_EN: Record<string, string> = { main: 'Main idea', infer: 'Inference', tone: 'Tone and attitude', purpose: 'Author’s purpose', claim: 'Claim and evidence', detail: 'Detail', vocab: 'Word in context', fact: 'Fact or opinion', type: 'Type of text', title: 'Best title', org: 'Text structure' }
const TYPE_FIL: Record<string, string> = { main: 'Pangunahing ideya', infer: 'Hinuha', tone: 'Tono at saloobin', purpose: 'Layunin ng may-akda', claim: 'Pahayag at patunay', detail: 'Detalye', vocab: 'Kahulugan ng salita', fact: 'Opinyon o katotohanan', type: 'Uri ng teksto', title: 'Angkop na pamagat', org: 'Estruktura ng teksto' }

function itemOf(skillId: string, c: PassageContent, p: Passage, qi: number, first: boolean): Item {
  const q = p.qs[qi]
  const lang = c.lang === 'fil' ? 'fil' : 'en'
  const tip = c.tips?.[q.t] ?? (lang === 'fil' ? 'Balikan ang teksto at hanapin ang patunay ng sagot.' : 'Go back to the passage and find the words that support the answer.')
  return {
    skill: skillId, key: `${p.id}:${qi}`, answer: q.a, options: opts(q.a, shuffle(q.o)),
    data: { kind: q.t, lang, title: p.title, src: p.src, paras: p.paras, q: q.q, why: q.why, at: q.at, first, pace: c.pace, tip } satisfies D,
  }
}

function items(skillId: string, c: PassageContent, n: number): Item[] {
  const out: Item[] = []
  const used = new Set<string>()
  const order = shuffle(c.passages ?? [])
  for (let i = 0; out.length < n && order.length && i < order.length * 6; i++) {
    const p = order[i % order.length]
    const left = p.qs.map((_, qi) => qi).filter(qi => !used.has(`${p.id}:${qi}`))
    if (!left.length) continue
    // Two or three questions from a passage, in the passage's own order.
    const take = shuffle(left).slice(0, Math.min(rand(2, 3), n - out.length)).sort((a, b) => a - b)
    take.forEach((qi, j) => { used.add(`${p.id}:${qi}`); out.push(itemOf(skillId, c, p, qi, j === 0)) })
  }
  while (out.length < n && c.passages?.length) { const p = pick(c.passages); out.push(itemOf(skillId, c, p, rand(0, p.qs.length - 1), true)) }
  return out
}

/** One question of type `kind` if there is one (Learn uses it), else any. */
function make(skillId: string, c: PassageContent, kind?: string): Item {
  const all = (c.passages ?? []).flatMap(p => p.qs.map((q, qi) => [p, qi, q.t] as const))
  const same = all.filter(x => x[2] === kind)
  const [p, qi] = pick(same.length ? same : all)
  return itemOf(skillId, c, p, qi, true)
}

function Text({ d }: { d: D }) {
  return (
    <article class="shs-text" tabIndex={0} aria-label={d.title} lang={d.lang}>
      <BisayaReading lines={d.paras} />
      {d.src && <small class="shs-src">{d.src}</small>}
      <h4><ReadingLine source={d.title} language={d.lang} /></h4>
      {d.paras.map((p, i) => <p key={i}><ReadingLine source={p} language={d.lang} /></p>)}
    </article>
  )
}

export const passageEngine = build({
  items: (skill, c, n) => items(skill.id, c, n),
  make: (skill, c, kind) => make(skill.id, c, kind),
  Body: ({ item }) => {
    const d = item.data as D
    return (
      <Q tag={(d.lang === 'fil' ? TYPE_FIL : TYPE_EN)[d.kind] ?? undefined} lang={d.lang}>
        <Text d={d} />
        {d.pace ? <Pace target={d.pace} lang={d.lang} /> : null}
        <p class="shs-stem"><ReadingQuestion source={d.q} language={d.lang} /></p>
      </Q>
    )
  },
  steps: it => {
    const d = it.data as D
    const look = d.at !== undefined ? [d.lang === 'fil' ? `Tingnan ang talata ${d.at + 1}.` : `Look at paragraph ${d.at + 1}.`] : []
    return [...look, d.why]
  },
  hint: it => {
    const d = it.data as D
    return d.at !== undefined ? `${d.tip} ${d.lang === 'fil' ? `Basahin muli ang talata ${d.at + 1}.` : `Read paragraph ${d.at + 1} again.`}` : d.tip
  },
  text: it => { const d = it.data as D; return `${d.title}: ${d.q}` },
  sheet: { how: 'Read each passage. Circle the letter of the best answer. Basahin ang bawat teksto. Bilugan ang titik ng pinakaangkop na sagot.', blank: false },
  lang: c => (c?.lang === 'fil' ? 'fil' : 'en'),
  print: it => {
    const d = it.data as D
    return (
      <span class="shs-print">
        {d.first && <span class="shs-pstory"><b>{d.title}</b>{d.paras.map((p, i) => <span key={i}>{p}</span>)}</span>}
        <span>{d.q}</span>
        <span class="shs-popts">{it.options.map((o, i) => <span key={i}>{'abcd'[i]}) {o}</span>)}</span>
      </span>
    )
  },
})
