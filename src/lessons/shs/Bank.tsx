// Questions from a bank in the pack, grouped by what they teach (thesis statements, nang or ng, analogies,
// plate tectonics...). Each question has its own explanation. The bank is large enough that a round has no
// repeats; science skills add questions made from numbers (Punnett squares, the 10% energy rule).
import type { Item } from '../parts'
import { shuffle } from '../parts'
import { build, num, opts, pick, Q } from './kit'

export interface BankItem { ctx?: string; q: string; a: string; o: string[]; why: string }
export interface Group { id: string; name: string; tip: string; items: BankItem[] }
export interface Trait { org: string; dom: string; rec: string; L: string }
export interface BankContent {
  lang?: 'en' | 'fil'
  notes?: { h: string; p: string; kinds?: string[] }[]
  groups: Group[]
  /** Questions made from numbers, by name: 'punnett', 'energy'. */
  gens?: string[]
  traits?: Trait[]
  chains?: string[][]
}
interface D { kind: string; tag: string; ctx?: string; q: string; steps: string[]; tip: string; lang: 'en' | 'fil'; unit?: string; sq?: string[] }

/** Underlined parts are written <<like this>> in the pack. */
export function Marked({ s }: { s: string }) {
  return <>{s.split(/<<(.+?)>>/).map((p, i) => (i % 2 ? <u key={i} class="shs-u">{p}</u> : p))}</>
}
const unmark = (s: string) => s.replace(/<<(.+?)>>/g, '[$1]')

function punnett(skillId: string, c: BankContent): Item {
  const t = pick(c.traits!)
  const L = t.L, l = L.toLowerCase()
  const crosses: [string, string][] = [[L + L, l + l], [L + l, L + l], [L + l, l + l], [L + L, L + l]]
  const [a, b] = pick(crosses)
  const kids = [a[0] + b[0], a[0] + b[1], a[1] + b[0], a[1] + b[1]].map(g => (g[0] === l && g[1] === L ? L + l : g))
  const ask = pick(['rec', 'dom', 'het'] as const)
  const count = kids.filter(k => (ask === 'rec' ? k === l + l : ask === 'dom' ? k !== l + l : k === L + l)).length
  const ans = `${count * 25}%`
  const what = ask === 'rec' ? `${t.rec} (${l}${l})` : ask === 'dom' ? `${t.dom}` : `heterozygous (${L}${l})`
  return {
    skill: skillId, key: `punnett:${t.org}|${a}x${b}|${ask}`, answer: ans, options: opts(ans, ['0%', '25%', '50%', '75%', '100%'].filter(x => x !== ans)),
    data: {
      kind: 'punnett', tag: 'Genetics: Punnett square', lang: 'en', sq: kids,
      ctx: `In a ${t.org}, ${t.dom} (${L}) is dominant over ${t.rec} (${l}). A ${a} parent is crossed with a ${b} parent.`,
      q: `What percent of the offspring are expected to be ${what}?`,
      steps: [`Gametes: the first parent gives ${a[0]} or ${a[1]}; the second gives ${b[0]} or ${b[1]}.`, `The four boxes of the Punnett square: ${kids.join(', ')}.`, `${count} of the 4 boxes ${count === 1 ? 'is' : 'are'} ${what}: ${count} × 25% = ${ans}.`],
      tip: 'Draw the 2 × 2 Punnett square. Each box is 25% of the offspring.',
    } satisfies D,
  }
}

function energy(skillId: string, c: BankContent): Item {
  const ch = pick(c.chains!)
  const E = pick([10000, 20000, 50000, 100000])
  const k = 1 + Math.floor(Math.random() * (ch.length - 1))
  const ans = E / 10 ** k
  const wrong = [E / 10 ** (k - 1), E / 10 ** (k + 1), E - E * 0.1 * k, E / (10 * k), ans * 2].filter(v => v !== ans && v > 0)
  return {
    skill: skillId, key: `energy:${ch.join('>')}|${E}|${k}`, answer: ans, options: opts(ans, wrong),
    data: {
      kind: 'energy', tag: 'Ecosystems: energy flow', lang: 'en', unit: 'kJ',
      ctx: `Food chain: ${ch.join(' → ')}. The ${ch[0]} store ${num(E)} kJ of energy.`,
      q: `About how much of that energy reaches the ${ch[k]}? (Use the 10% rule.)`,
      steps: ['About 10% of the energy at one level passes to the next. The rest is used for life processes or lost as heat.', ...ch.slice(1, k + 1).map((x, i) => `${x}: ${num(E / 10 ** i)} × 0.1 = ${num(E / 10 ** (i + 1))} kJ`), `So about ${num(ans)} kJ reach the ${ch[k]}.`],
      tip: 'Take 10% (divide by 10) once for each step up the food chain.',
    } satisfies D,
  }
}

function make(skillId: string, c: BankContent, want?: string): Item {
  const lang = c.lang === 'fil' ? 'fil' : 'en'
  const gens = (c.gens ?? []).filter(g => (g === 'punnett' && c.traits?.length) || (g === 'energy' && c.chains?.length))
  if (want && gens.includes(want)) return want === 'punnett' ? punnett(skillId, c) : energy(skillId, c)
  const groups = (c.groups ?? []).filter(g => g.items?.length)
  const total = groups.reduce((s, g) => s + g.items.length, 0)
  // Made questions come up about as often as a group of 8 bank questions.
  if (!want && gens.length && Math.random() < (8 * gens.length) / (total + 8 * gens.length)) return pick(gens) === 'punnett' ? punnett(skillId, c) : energy(skillId, c)
  const g = groups.find(x => x.id === want) ?? (() => { let r = Math.random() * total; for (const x of groups) { if ((r -= x.items.length) < 0) return x } return groups[groups.length - 1] })()
  const i = Math.floor(Math.random() * g.items.length)
  const q = g.items[i]
  return {
    skill: skillId, key: `${g.id}:${i}`, answer: q.a, options: opts(q.a, shuffle(q.o)),
    data: { kind: g.id, tag: g.name, ctx: q.ctx, q: q.q, steps: [q.why], tip: g.tip, lang } satisfies D,
  }
}

function Punnett({ kids }: { kids: string[] }) {
  return (
    <table class="shs-punnett" aria-label={`Punnett square: ${kids.join(', ')}`}>
      <tbody>{[0, 1].map(r => <tr key={r}>{[0, 1].map(cc => <td key={cc}>{kids[r * 2 + cc]}</td>)}</tr>)}</tbody>
    </table>
  )
}

export const bankEngine = build({
  make: (skill, c, kind) => make(skill.id, c, kind),
  Body: ({ item, mode }) => {
    const d = item.data as D
    return (
      <Q tag={d.tag} lang={d.lang}>
        {d.ctx && <p class="shs-ctx"><Marked s={d.ctx} /></p>}
        <p class="shs-stem"><Marked s={d.q} /></p>
        {d.sq && mode === 'practice' && <details class="shs-more"><summary>Show the Punnett square</summary><Punnett kids={d.sq} /></details>}
      </Q>
    )
  },
  steps: it => (it.data as D).steps,
  hint: it => (it.data as D).tip,
  text: it => { const d = it.data as D; return unmark([d.ctx, d.q].filter(Boolean).join(' ')) },
  sheet: { how: 'Write the letter of the best answer. Isulat ang titik ng pinakaangkop na sagot.', blank: false },
  input: it => (typeof it.answer === 'number' ? { type: 'number' } : {}),
  show: (v, it) => (typeof v === 'number' ? `${num(v)}${(it.data as D).unit ? ' ' + (it.data as D).unit : ''}` : v),
  lang: c => (c?.lang === 'fil' ? 'fil' : 'en'),
  print: it => {
    const d = it.data as D
    return (
      <span class="shs-print">
        {d.ctx && <span class="shs-pl"><Marked s={d.ctx} /></span>}
        <span><Marked s={d.q} /></span>
        <span class="shs-popts">{it.options.map((o, i) => <span key={i}>{'abcd'[i]}) {typeof o === 'number' ? num(o) : o}</span>)}</span>
      </span>
    )
  },
})
