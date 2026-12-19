import { useCopy } from '../../../Language'
// Junior High language skills taught as rules with many short examples: grammar review (voice, modifiers, parallelism,
// common errors), weak arguments and fallacies, research basics, formal essay structure, Filipino gramatika (pokus at
// aspekto ng pandiwa) and panghihikayat. A unit's content is a set of topics; each topic has its rule, an example, and
// a pool of short items (a sentence or snippet, a question, the answer and wrong choices or a shared list of labels).
// Two topics are built from parts instead of a fixed list, so rounds keep changing:
//   gen 'en-voice'     active and passive voice from rows of doer, verb and receiver
//   gen 'fil-aspekto'  aspekto ng pandiwa from verbs, time words and names
// Nothing is said aloud.
import { useState } from 'preact/hooks'
import type { Lang } from '../../../lib/voice'
import { Choices, fresh, shuffle, type Engine, type Item } from '../../parts'
import { any, cap, choices, Guide, list, Opt, tr, weighted } from './common'

export interface CItem { s?: string; q?: string; a: string; o?: string[]; why?: string }
export interface CSet {
  id: string
  label: string
  /** The rule in a sentence or two: the hint after a wrong answer, and the Learn card. */
  rule: string
  ex?: string
  /** The question when an item has none. */
  q?: string
  /** Shared answer labels (fallacy names, pokus): wrong choices are drawn from these when an item has no `o`. */
  labels?: string[]
  items?: CItem[]
  gen?: 'en-voice' | 'fil-aspekto'
  /** How often this topic comes up; default is its number of items, up to 8. */
  w?: number
}
export interface VoiceRow { agent: string; obj: string; past: string; pp: string; pres: string; apl?: boolean; pl?: boolean; rest?: string }
export interface Aspekto { verbs: { pf: string; ip: string; kt: string; rest: string }[]; times: { pf: string[]; ip: string[]; kt: string[] }; names: string[] }
export interface ChooseContent { lang: Lang; guide: { title: string; points: string[] }; sets: CSet[]; voice?: VoiceRow[]; aspekto?: Aspekto }

const BLANK = '_____'
const ASP_LABEL = { pf: 'Perpektibo (naganap na)', ip: 'Imperpektibo (nagaganap o nakagawian)', kt: 'Kontemplatibo (magaganap pa lamang)' }
type Asp = keyof typeof ASP_LABEL

function base(skillId: string, c: ChooseContent, set: CSet, key: string, x: { s?: string; q: string; a: string; wrong: string[]; why?: string }): Item {
  return {
    skill: skillId, key, options: choices(x.a, x.wrong), answer: x.a,
    data: { lang: c.lang, set: set.id, label: set.label, rule: set.rule, s: x.s, q: x.q, why: x.why },
  }
}

function voiceItem(skillId: string, c: ChooseContent, set: CSet): Item | null {
  const rows = list<VoiceRow>(c.voice)
  if (!rows.length) return null
  const ri = Math.floor(Math.random() * rows.length)
  const r = rows[ri]
  const rest = r.rest ? ' ' + r.rest : ''
  const be = r.pl ? 'were' : 'was'
  const active = `${cap(r.agent)} ${r.past} ${r.obj}${rest}.`
  const passive = `${cap(r.obj)} ${be} ${r.pp} by ${r.agent}${rest}.`
  const kind = weighted<'toP' | 'toA' | 'doer'>([['toP', 3], ['toA', 2], ['doer', 1]])
  const irregular = r.past !== r.pp
  if (kind === 'toP') {
    const wrong = [
      `${cap(r.obj)} ${r.pl ? 'was' : 'were'} ${r.pp} by ${r.agent}${rest}.`,
      `${cap(r.obj)} ${r.pl ? 'are' : 'is'} ${r.pp} by ${r.agent}${rest}.`,
      ...(irregular ? [`${cap(r.obj)} ${be} ${r.past} by ${r.agent}${rest}.`] : []),
      `${cap(r.agent)} ${r.apl ? 'were' : 'was'} ${r.pp} by ${r.obj}${rest}.`,
    ]
    return base(skillId, c, set, `voice:p:${ri}`, { s: active, q: 'Which sentence says the same thing in the passive voice?', a: passive, wrong, why: `The receiver (${r.obj}) becomes the subject, then ${be} + the past participle "${r.pp}", then "by" + the doer. The tense stays in the past.` })
  }
  if (kind === 'toA') {
    const wrong = [
      `${cap(r.obj)} ${r.past} ${r.agent}${rest}.`,
      `${cap(r.agent)} ${r.pres} ${r.obj}${rest}.`,
      ...(irregular ? [`${cap(r.agent)} ${r.pp} ${r.obj}${rest}.`] : []),
      `${cap(r.agent)} ${r.apl ? 'were' : 'was'} ${r.pp} ${r.obj}${rest}.`,
    ]
    return base(skillId, c, set, `voice:a:${ri}`, { s: passive, q: 'Which sentence says the same thing in the active voice?', a: active, wrong, why: `The doer (${r.agent}) becomes the subject and does the action: "${r.past}". The tense stays in the past.` })
  }
  const others = rows.filter(x => x.agent !== r.agent && x.agent !== r.obj).map(x => cap(x.agent))
  return base(skillId, c, set, `voice:d:${ri}`, { s: passive, q: 'In this sentence, who or what does the action?', a: cap(r.agent), wrong: [cap(r.obj), ...shuffle(others).slice(0, 2)], why: `In a passive sentence the doer comes after "by": ${r.agent}. The subject (${r.obj}) receives the action.` })
}

function aspektoItem(skillId: string, c: ChooseContent, set: CSet): Item | null {
  const a = c.aspekto
  const verbs = list<Aspekto['verbs'][number]>(a?.verbs)
  if (!a || !verbs.length) return null
  const vi = Math.floor(Math.random() * verbs.length)
  const v = verbs[vi]
  const asp = any<Asp>(['pf', 'ip', 'kt'])
  const name = any(list<string>(a.names).length ? a.names : ['Ana'])
  const time = any(list<string>(a.times?.[asp]).length ? a.times[asp] : [''])
  if (Math.random() < 0.55) {
    return base(skillId, c, set, `asp:f:${vi}:${asp}`, {
      s: `${time}, ${BLANK} si ${name} ${v.rest}.`, q: 'Aling anyo ng pandiwa ang angkop sa patlang?', a: v[asp], wrong: [v.pf, v.ip, v.kt],
      why: `Ang "${time}" ay nagsasabing ${asp === 'pf' ? 'tapos na ang kilos, kaya perpektibo' : asp === 'ip' ? 'nakagawian o paulit-ulit ang kilos, kaya imperpektibo' : 'hindi pa nagaganap ang kilos, kaya kontemplatibo'}: ${v[asp]}.`,
    })
  }
  const verb = v[asp]
  return base(skillId, c, set, `asp:n:${vi}:${asp}`, {
    s: `${cap(verb)} si ${name} ${v.rest}.`, q: `Anong aspekto ng pandiwa ang "${verb}"?`, a: ASP_LABEL[asp], wrong: Object.values(ASP_LABEL),
    why: `${v.pf} (perpektibo), ${v.ip} (imperpektibo), ${v.kt} (kontemplatibo). Pansinin: inuulit ang unang pantig ng salitang-ugat sa imperpektibo at kontemplatibo, pero hindi sa perpektibo.`,
  })
}

const weightOf = (s: CSet) => s.w ?? (s.gen ? 8 : Math.min(list(s.items).length, 8))

function make(skillId: string, c: ChooseContent, only?: string): Item {
  const sets = list<CSet>(c?.sets).filter(s => weightOf(s) > 0 && (!only || s.id === only))
  const set = weighted(sets.map(s => [s, weightOf(s)] as [CSet, number]))
  if (set.gen === 'en-voice') { const it = voiceItem(skillId, c, set); if (it) return it }
  if (set.gen === 'fil-aspekto') { const it = aspektoItem(skillId, c, set); if (it) return it }
  const items = list<CItem>(set.items)
  const i = Math.floor(Math.random() * items.length)
  const x = items[i]
  const wrong = x.o?.length ? x.o : list<string>(set.labels).filter(l => l !== x.a)
  return base(skillId, c, set, `${set.id}:${i}`, { s: x.s, q: x.q ?? set.q ?? '', a: x.a, wrong, why: x.why })
}

export const chooseEngine: Engine = {
  items(skill, c: ChooseContent, n) {
    return fresh(n, () => make(skill.id, c))
  },
  Ask: ({ item }) => <ChooseAsk d={item.data} />,
  hint: it => it.data.rule,
  text: it => `${it.data.s ? it.data.s + '  ' : ''}${it.data.q}`,
  sheet: { how: 'Read each item. Circle the letter of the best answer. Basahin ang bawat aytem. Bilugan ang titik ng pinakaangkop na sagot.', blank: false },
  option: v => <Opt v={v} />,
  speakOption: () => null,
  print: it => (
    <span class="r710-print">
      {it.data.s && <span class="r710-psnip">{it.data.s}</span>}
      <span>{it.data.q}</span>
      <span class="r710-popts">{it.options.map((o, i) => <span key={i}>{'abcd'[i]}) {o}</span>)}</span>
    </span>
  ),
  Learn: ChooseLearn,
}

/** The snippet, with its blank drawn as a line. */
function Snip({ s }: { s: string }) {
  const parts = s.split(BLANK)
  return (
    <p class="r710-snip">
      {parts.map((p, i) => <span key={i}>{p}{i < parts.length - 1 && <span class="r710-blank" aria-label="blank" />}</span>)}
    </p>
  )
}

function ChooseAsk({ d }: { d: Item['data'] }) {
  return (
    <div class="r710-qhead">
      <p class="r710-tags"><span>{d.label}</span></p>
      {d.s && <Snip s={d.s} />}
      <h3 class="r710-q">{d.q}</h3>
    </div>
  )
}

/** The topics, one card at a time (or the missed one first), then one question answered together with the reason. */
function ChooseLearn({ skill, content: c, focus, onDone }: { skill: { id: string }; content: ChooseContent; focus?: Item; onDone: () => void }) {
  const { lessonLang } = useCopy()
  const lang: Lang = c?.lang === 'fil' ? 'fil' : 'en'
  const sets = list<CSet>(c?.sets)
  const [it] = useState<Item | null>(() => {
    if (focus) return { ...focus, options: shuffle(focus.options) }
    try { return sets.length ? make(skill.id, c) : null } catch { return null }
  })
  const focusSet = focus ? sets.find(s => s.id === focus.data?.set) : undefined
  const order = focusSet ? [focusSet] : sets
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<string[]>([])
  if (!it) return <div class="stage"><button class="btn next" onClick={onDone}>{tr(lessonLang(lang), 'Start', 'Simulan')}</button></div>
  const card = order[step - 1]
  if (step === 0) {
    return (
      <div class="stage r710-stage">
        <Guide title={c?.guide?.title ?? ''} points={list<string>(c?.guide?.points)} />
        <p class="note">{focusSet ? tr(lessonLang(lang), `Let us look again at: ${focusSet.label}.`, `Balikan natin: ${focusSet.label}.`) : tr(lessonLang(lang), `${sets.length} topics in this unit.`, `${sets.length} paksa sa yunit na ito.`)}</p>
        <button class="btn next" onClick={() => setStep(1)}>{tr(lessonLang(lang), 'Next', 'Susunod')}</button>
      </div>
    )
  }
  if (card) {
    return (
      <div class="stage r710-stage">
        <p class="r710-tags"><span>{step} / {order.length}</span></p>
        <div class="r710-card">
          <h3>{card.label}</h3>
          <p>{card.rule}</p>
          {card.ex && <p class="r710-ex">{card.ex}</p>}
        </div>
        <button class="btn next" onClick={() => setStep(step + 1)}>{step < order.length ? tr(lessonLang(lang), 'Next', 'Susunod') : tr(lessonLang(lang), 'Try one', 'Subukan ang isa')}</button>
      </div>
    )
  }
  const d = it.data
  const over = picked.includes(String(it.answer))
  return (
    <div class="stage r710-stage">
      <ChooseAsk d={d} />
      <Choices options={it.options as string[]} answer={String(it.answer)} picked={picked} onPick={v => setPicked([...picked, v])} render={v => <Opt v={v} />} />
      <p class="say r710-say" aria-live="polite">
        {!picked.length ? tr(lessonLang(lang), 'Try it. Then we look at why.', 'Subukan mo. Saka natin tingnan kung bakit.')
          : over ? `${picked[0] === it.answer ? tr(lessonLang(lang), 'Right. ', 'Tama. ') : ''}${d.why ?? d.rule}`
            : `${d.rule} ${tr(lessonLang(lang), 'Try again.', 'Subukan muli.')}`}
      </p>
      <button class="btn next" disabled={!over} onClick={onDone}>{tr(lessonLang(lang), 'Now you try', 'Ikaw naman')}</button>
    </div>
  )
}
