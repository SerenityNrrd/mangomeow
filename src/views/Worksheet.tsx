import { filDirections } from '../lib/sheet-copy'
import { useCopy } from '../Language'
// Printable papers for one unit, for learners and classes with no phone (the "paper and pencil" way to learn).
// Two papers: a practice sheet (about 12 questions, one skill) and the unit test (as long as the in-app test
// at that grade). Each has an answer key, shown and printed on its own so learners never get it by mistake.
// Every paper has a set number: the same set number always gives the same questions, so a key printed later
// still matches. "New questions" picks a new set. Print, or "Save as PDF" in the print dialog.
import { useEffect, useMemo, useState } from 'preact/hooks'
import type { JSX } from 'preact'
import { Link, go as open } from '../app'
import { Directory } from './Directory'
import { Bar } from '../lessons/BarLesson'
import { engineFor } from '../lessons/engines'
import { TraceRow } from '../lessons/Trace'
import { shown, type Engine, type Item } from '../lessons/parts'
import type { Lang } from '../lib/voice'
import { unitContent } from '../lib/packs'
import { isYoung, skillById, type Skill } from '../lib/skills'
import { MASTERED, passOf, sizesFor } from '../lib/mastery'
import { capital } from '../lib/strokes'
import { formName, traceForms, type TraceContent } from '../lib/writing'

type Kind = 'practice' | 'test'
type View = 'paper' | 'key'
/** 'sheet': questions first, then a separate answer sheet to write on. 'inline': a blank beside each question. */
type Layout = 'sheet' | 'inline'

/** Practice sheets stay short and on one skill: 8 big questions for the youngest, 12 from Grade 1. */
const practiceSize = (s: Skill) => (isYoung(s.stage) ? 8 : 12)
const sizeOf = (s: Skill, kind: Kind) => (kind === 'test' ? sizesFor(s.stage).test : practiceSize(s))
/**
 * Room under a question to work it out, in pixels (0 = none). Every math question from Grade 4, and every
 * question with a number answer (science and senior-high calculations too) from Grade 2. More room in higher
 * grades, where problems take more steps. Reading questions get none: the answer is a letter or a word.
 */
function workSpace(s: Skill, it: Item): number {
  const g = Number(/^g(\d+)$/.exec(s.stage)?.[1] ?? 0)
  if (g < 2) return 0
  const needs = typeof it.answer === 'number' ? s.subject === 'math' || s.subject === 'sci' || g >= 11 : s.subject === 'math' && g >= 4
  if (!needs) return 0
  return g <= 3 ? 56 : g <= 6 ? 96 : g <= 10 ? 140 : 160
}

/** A small seeded random generator, so a set number always makes the same questions. */
function seeded(seed: number) {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
/** Runs the lesson engine with Math.random swapped for the seeded generator (engines draw questions synchronously). */
function itemsFor(E: Engine, skill: Skill, content: any, n: number, set: number): Item[] {
  const real = Math.random
  Math.random = seeded(set * 7919 + n)
  try { return E.items(skill, content, n) } finally { Math.random = real }
}
const newSet = () => 1000 + Math.floor(Math.random() * 9000)

/** The printed form of a question as plain text, to tell whether its choices carry letters (a, b, c). */
const plain = (v: any): string => v == null || typeof v === 'boolean' ? '' : typeof v !== 'object' ? String(v) : Array.isArray(v) ? v.map(plain).join(' ') : typeof v.type === 'function' ? plain(v.type(v.props)) : plain(v.props?.children)
/** The question as printed, in plain text. */
const printed = (E: Engine, it: Item) => { try { return E.print ? plain(E.print(it)) : E.text(it) } catch { return E.text(it) } }
const norm = (t: string) => t.replace(/\s+/g, '').toLowerCase()
/**
 * A multiple-choice question whose printed form leaves its word choices out (the app shows them as buttons).
 * The worksheet adds them as lettered lines, so a paper question can always be answered. Not for Pre-K and
 * Kindergarten, whose choices are pictures a grown-up talks through.
 */
function missingChoices(s: Skill, E: Engine, it: Item): boolean {
  if (isYoung(s.stage) || typeof it.answer === 'number' || it.options.length < 2) return false
  const t = norm(printed(E, it))
  return !it.options.every(o => t.includes(norm(String(o)).slice(0, 14)))
}
/** The letters a printed question gives its choices ('abcd' or 'ABCD'), or null when it has none to circle. */
function lettersOf(s: Skill, E: Engine, it: Item): string | null {
  if (it.options.length < 2) return null
  if (missingChoices(s, E, it)) return 'abcdefgh'.slice(0, it.options.length)
  if (!E.print) return null
  try {
    const t = plain(E.print(it))
    if (/\ba\s*\)\s/.test(t)) return 'abcdefgh'.slice(0, it.options.length)
    if (/\bA\s*\.\s/.test(t)) return 'ABCDEFGH'.slice(0, it.options.length)
  } catch { /* drawn choices */ }
  return null
}
function keyAnswer(s: Skill, E: Engine, it: Item, lang: Lang): JSX.Element | string {
  const at = it.options.indexOf(it.answer)
  const letters = at >= 0 ? lettersOf(s, E, it) : null
  if (letters) return <><b>{letters[at]}{letters === letters.toLowerCase() ? ')' : '.'}</b> {typeof it.answer === 'string' && it.answer.length > 40 ? '' : shown(it.answer, it, lang)}</>
  return <b>{shown(it.answer, it, lang)}</b>
}

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i))
/**
 * The letters or numerals a unit's tracing page shows, or null when the unit teaches neither. Tracing units use their own
 * (or, when there are many, the ones in this set's questions); letter units both cases of each letter; counting units
 * their numerals; Numbers to 100 the ten digits every bigger number is written with.
 */
function traceFor(s: Skill, E: Engine, content: any, items: Item[]): string[] | null {
  if (E.sheet.form === 'trace') {
    const c = content as TraceContent
    const all = traceForms(c)
    if (all.length <= 10) return all
    // Many letters: the ones in this set's questions (up to 6), capital and small together, in teaching order.
    const picked = new Set([...new Set(items.map(it => String(it.answer).toLowerCase()))].slice(0, 6))
    return traceForms({ ...c, glyphs: c.glyphs.filter(g => picked.has(g)) })
  }
  if (Array.isArray(content?.letters)) return content.letters.flatMap((x: { l: string }) => [capital(x.l), x.l])
  if (s.lesson === 'em-count' && typeof content?.max === 'number') return content.max <= 10 ? range(1, content.max) : range(11, content.max)
  if (s.lesson === 'em-number') return range(0, 9)
  return null
}

/** The tracing page: how to read it, then one row on the writing lines for each letter or numeral. */
function TracePage({ forms, skill, set }: { forms: string[]; skill: Skill; set: number }) {
  const { tr, skillTitle, gradeName } = useCopy()
  return (
    <article class="sheet ws tr-page">
      <header class="sheet-head"><b>{tr('Tracing page', 'Pahina sa pagbakat')}</b><span>{gradeName(skill.stage)} · {skillTitle(skill)} {tr('· Set', '· Serye')} {set}</span></header>
      <div class="sigs">{[tr('Name', 'Pangalan'), tr('Date', 'Petsa')].map(l => <div class="sig" key={l}><span /><small>{l}</small></div>)}</div>
      <h2>{tr('Trace, then write it on your own. Bakasin, saka isulat nang mag-isa.', 'Bakasin, saka isulat nang mag-isa.')}</h2>
      <p class="tr-how">
        <span><i>1</i> {tr('Start at stroke 1, then 2. Unahin ang 1, saka 2.', 'Unahin ang guhit 1, saka ang 2.')}</span>
        <span><i class="dot" /> {tr('Put your pencil on the dot. Ilagay ang lapis sa tuldok.', 'Ilagay ang lapis sa tuldok.')}</span>
        <span>{tr('Follow the arrows, then write it alone in the empty boxes. Sundan ang palaso, saka isulat sa kahong walang laman.', 'Sundan ang mga palaso, saka isulat nang mag-isa sa mga kahong walang laman.')}</span>
      </p>
      <div class="tr-rows">{forms.map(g => <TraceRow key={g} text={g} />)}</div>
      <p class="note">{tr('Grown-up: sit beside the child for the first row and watch where they start. Say the name as they write ("capital M, small m"). Short daily practice is better than a long page at once.', 'Sa nakatatanda, samahan ang bata sa unang hanay at tingnan kung saan siya nagsisimula. Sabihin ang pangalan habang nagsusulat siya (“malaking M, maliit na m”). Mas mabuti ang maikling pagsasanay araw-araw kaysa isang mahabang gawain.')}</p>
      <p class="sheet-foot">{tr('MangoMeow · Tracing page · Set', 'MangoMeow · Pahina sa pagbakat · Serye')} {set} {tr('· free learning for Filipino children ·', '· libreng pag-aaral para sa mga batang Pilipino ·')} {location.host}/learn</p>
    </article>
  )
}

/** Writing lines for one answer on the spelling test: top, dashed middle, base. */
const SpellLine = () => (
  <svg viewBox="0 -14 600 128" preserveAspectRatio="none" aria-hidden="true">
    <g class="tr-lines"><line class="top" x1="0" x2="600" y1="0" y2="0" /><line class="mid" x1="0" x2="600" y1="50" y2="50" /><line class="base" x1="0" x2="600" y1="100" y2="100" /></g>
  </svg>
)

export function Worksheet() {
  const { tr, lang, message, skillTitle, skillSub, gradeName } = useCopy()
  const q = new URLSearchParams(location.search)
  const id = q.get('unit') ?? ''
  const kind: Kind = q.get('kind') === 'test' ? 'test' : 'practice'
  const view: View = q.get('view') === 'key' ? 'key' : 'paper'
  const set = Number(q.get('set')) || 0
  const layoutParam = q.get('layout')
  const skill = skillById(id)
  const E = skill && engineFor(skill)
  // The unit's content, kept with its id so a page switching units never mixes one unit's content with another's engine.
  const [loaded, setLoaded] = useState<{ id: string; c: any } | null>(null)
  const content = loaded?.id === id ? loaded.c : null
  const [err, setErr] = useState('')
  const go = (p: Partial<{ kind: Kind; view: View; set: number; layout: Layout }>) => {
    const lay = p.layout ?? layoutParam
    open(`/worksheet?unit=${id}&kind=${p.kind ?? kind}&set=${p.set ?? set}${(p.view ?? view) === 'key' ? '&view=key' : ''}${lay ? `&layout=${lay}` : ''}`, true)
  }
  // A paper with no set number yet gets one, kept in the address so the link reopens the same questions.
  useEffect(() => { if (skill && E && !set) go({ set: newSet() }) }, [id, set])
  useEffect(() => {
    if (!skill || !E) return
    unitContent(skill.id).then(c => setLoaded({ id: skill.id, c })).catch(() => setErr('Could not get this unit. Check your signal and try again.'))
  }, [id])

  const items = useMemo(() => (skill && E && content && set ? itemsFor(E, skill, content, sizeOf(skill, kind), set) : []), [content, id, kind, set])

  if (!skill || !E) return <Directory paper />
  const directions = tr(E.sheet.how, filDirections[skill.lesson!] ?? E.sheet.how)
  const n = sizeOf(skill, kind)
  const pass = passOf(n)
  const title = kind === 'test' ? tr('Unit test', 'Pagsusulit sa aralin') : tr('Practice sheet', 'Pagsasanay')
  // Only the bar model lessons have a word problem to draw; it goes on the practice sheet.
  const story = kind === 'practice' && (skill.lesson === 'bar-add' || skill.lesson === 'bar-sub') ? content?.story : null
  // A word list to read aloud, for lessons whose words are plain text (phonics, syllables). Pre-K children don't read yet.
  const words: string[] | undefined = kind === 'practice' && !E.sheet.form && skill.stage !== 'prek1' && skill.stage !== 'prek2' && Array.isArray(content?.words) && content.words.every((w: unknown) => typeof w === 'string') ? content.words : undefined
  const older = !isYoung(skill.stage) && !/^g[1-3]$/.test(skill.stage)
  // From Grade 4, answers go on their own sheet by default, so the questions stay clean to look back at.
  const layout: Layout = E.sheet.form ? 'inline' : layoutParam === 'inline' || layoutParam === 'sheet' ? layoutParam : older ? 'sheet' : 'inline'
  // A tracing page: on its own for a tracing unit's practice sheet, after the questions for a unit that teaches letters or numerals.
  const trace = kind === 'practice' && content ? traceFor(skill, E, content, items) : null
  const traceOnly = !!trace && E.sheet.form === 'trace'
  const spell = E.sheet.form === 'spell'
  const apart = layout === 'sheet'
  const work = !apart && items.some(it => workSpace(skill, it) > 0)
  const grid = 'wsgrid' + ((E.sheet.blank || apart) && !work ? '' : ' one') + (older ? ' older' : '') + (work ? ' work' : '')
  const head = <header class="sheet-head"><b>{view === 'key' ? tr('Answer key', 'Susi sa pagwawasto') : title}</b><span>{gradeName(skill.stage)} · {skillTitle(skill)} {tr('· Set', '· Serye')} {set}</span></header>
  return (
    <section class="band printable"><div class="wrap">
      <div class="noprint">
        <h1 class="h2">{skillTitle(skill)}</h1>
        <p class="note">{gradeName(skill.stage)} · {skillSub(skill)}</p>
        <div class="chips" role="group" aria-label={tr('Which paper', 'Uri ng papel')}>
          {([['practice', tr(`Practice sheet (${practiceSize(skill)})`, `Pagsasanay (${practiceSize(skill)})`)], ['test', tr(`Unit test (${sizesFor(skill.stage).test})`, `Pagsusulit sa aralin (${sizesFor(skill.stage).test})`)]] as [Kind, string][]).map(([k, label]) => (
            <button key={k} aria-pressed={kind === k} class={'chip' + (kind === k ? ' on' : '')} onClick={() => go({ kind: k, view: 'paper' })}>{label}</button>
          ))}
        </div>
        <div class="chips" role="group" aria-label={tr('Questions or answers', 'Mga tanong o sagot')}>
          {([['paper', tr('Questions', 'Mga tanong')], ['key', tr('Answer key', 'Susi sa pagwawasto')]] as [View, string][]).map(([k, label]) => (
            <button key={k} aria-pressed={view === k} class={'chip' + (view === k ? ' on' : '')} onClick={() => go({ view: k })}>{label}</button>
          ))}
        </div>
        {view === 'paper' && !E.sheet.form && (
          <div class="chips" role="group" aria-label={tr('Where learners write answers', 'Saan isusulat ang mga sagot')}>
            {([['sheet', tr('Answers on a separate sheet', 'Sa hiwalay na sagutang papel')], ['inline', tr('Answers beside each question', 'Sa tabi ng bawat tanong')]] as [Layout, string][]).map(([k, label]) => (
              <button key={k} aria-pressed={layout === k} class={'chip' + (layout === k ? ' on' : '')} onClick={() => go({ layout: k })}>{label}</button>
            ))}
          </div>
        )}
        <p>{view === 'key'
          ? tr(`The answers to ${title.toLowerCase()} set ${set}. Print it for yourself, apart from the learners' copies.`, `Mga sagot sa ${title.toLowerCase()}, serye ${set}. I-print nang hiwalay sa mga kopya ng mga mag-aaral.`)
          : traceOnly ? tr(`Set ${set}. A page of letters to trace on writing lines, with stroke numbers and arrows.`, `Serye ${set}. Mga titik na babakasin sa mga guhit, na may bilang at palaso.`)
            : spell ? tr(`Set ${set}. The answer key lists the words for the grown-up to read aloud. Keep the set number to print a matching key later.`, `Serye ${set}. Nasa susi sa pagwawasto ang mga salitang babasahin ng nakatatanda. Tandaan ang numero ng serye para ma-print ang katugmang susi.`)
              : tr(`Set ${set}. The answer key is printed on its own: tap "Answer key" above. Keep the set number to print a matching key later.`, `Serye ${set}. Pindutin ang “Susi sa pagwawasto” para i-print ito nang hiwalay. Tandaan ang numero ng serye para ma-print ang katugmang susi.`)}{view === 'paper' && trace && !traceOnly && tr(' A tracing page for the same letters or numbers comes after the questions.', ' Kasunod ng mga tanong ang pahina sa pagbakat ng parehong titik o numero.')}</p>
        <div class="row-actions">
          <button class="btn" disabled={!items.length} onClick={() => { try { print() } catch { /* printing blocked */ } }}>{view === 'key' ? tr('Print answer key', 'I-print ang susi sa pagwawasto') : tr(`Print ${title.toLowerCase()}${apart ? ' and answer sheet' : ''}`, `I-print ang ${title.toLowerCase()}${apart ? ' at sagutang papel' : ''}`)}</button>
          <button class="btn alt" onClick={() => go({ set: newSet(), view: 'paper' })}>{tr('New questions', 'Mga bagong tanong')}</button>
          <Link href={`/plan?unit=${skill.id}`} class="btn alt">{tr('Lesson plan', 'Plano ng aralin')}</Link>
          <Link href="/worksheet" class="btn alt">{tr('All units', 'Lahat ng aralin')}</Link>
        </div>
        {err && <p class="err" role="alert">{message(err)}</p>}
      </div>
      {items.length > 0 && (view === 'paper' ? (traceOnly ? <TracePage forms={trace!} skill={skill} set={set} /> : spell ? (
        <article class="sheet ws">
          {head}
          <div class="sigs">{[tr('Name', 'Pangalan'), tr('Date', 'Petsa')].map(l => <div class="sig" key={l}><span /><small>{l}</small></div>)}</div>
          {kind === 'test' && <p class="wsrules"><span>{tr('No hints. Work on your own.', 'Walang pahiwatig. Sagutan nang mag-isa.')}</span><span class="score">{tr('Score: ______ /', 'Iskor ______ /')} {n}</span></p>}
          <h2>{directions}</h2>
          <p class="note">{tr('The grown-up reads each word from the answer key: the word, a short sentence with it, then the word again.', 'Babasahin ng nakatatanda ang bawat salita mula sa susi sa pagwawasto, isang maikling pangungusap na gamit ito, saka muli ang salita.')}</p>
          <ol class="sp-test">{items.map((_, i) => <li key={i}><b>{i + 1}.</b><SpellLine /></li>)}</ol>
          <p class="sheet-foot">MangoMeow · {title} {tr('· Set', '· Serye')} {set} {tr('· free learning for Filipino children ·', '· libreng pag-aaral para sa mga batang Pilipino ·')} {location.host}/learn</p>
        </article>
      ) : (
        <>
        <article class="sheet ws">
          {head}
          <div class="sigs">{[tr('Name', 'Pangalan'), tr('Date', 'Petsa')].map(l => <div class="sig" key={l}><span /><small>{l}</small></div>)}</div>
          {kind === 'test' && <p class="wsrules"><span>{tr('No hints. Work on your own.', 'Walang pahiwatig. Sagutan nang mag-isa.')}{work ? tr(' Show your working.', ' Ipakita ang solusyon.') : ''}</span><span class="score">{tr('Score: ______ /', 'Iskor ______ /')} {n}</span></p>}
          {story && (
            <>
              <h2>{tr('1. Draw it. Iguhit.', '1. Iguhit.')}</h2>
              <p>{tr(`${story.en} ${story.fil}`, skill.lesson === 'bar-add'
                ? `May ${story.a} mangga si Ana. Binigyan siya ni Lola ng ${story.b} pa. Ilan lahat?`
                : `May ${story.a} mangga. Kumain si Kuya ng ${story.b}. Ilan ang natira?`)}</p>
              <p>{tr('Look at the bar model. Write the number sentence and the answer.', 'Tingnan ang modelong bar. Isulat ang pangungusap na pamilang at ang sagot.')}</p>
              <div class="wsbar"><Bar a={story.a} b={story.b} add={skill.lesson === 'bar-add'} whole="?" /></div>
              <p class="wsline">_____ {skill.lesson === 'bar-add' ? '+' : '−'} _____ = _____</p>
            </>
          )}
          <h2>{story ? 2 : 1}. {directions}</h2>
          {apart && <p class="wsrules apart">{tr('Write your answers on the answer sheet, the page after the questions. Isulat ang sagot sa answer sheet.', 'Isulat ang mga sagot sa sagutang papel na kasunod ng mga tanong.')}</p>}
          <ol class={grid}>{items.map((it, i) => <li key={i}>{E.print ? E.print(it, lang) : E.text(it)}{missingChoices(skill, E, it) && <span class="printopts">{it.options.map((o, j) => <span key={j}>{'abcdefgh'[j]}) {shown(o, it, lang)}</span>)}</span>} {!apart && E.sheet.blank && <span class="blank" />}{!apart && workSpace(skill, it) > 0 && <span class="workspace" aria-hidden="true" style={{ height: workSpace(skill, it) + 'px' }}><small>{tr('Work it out here', 'Dito gawin ang solusyon')}</small></span>}</li>)}</ol>
          {words && (
            <>
              <h2>{story ? 3 : 2}{tr('. Read these words to a grown-up. Basahin sa isang nakatatanda.', '. Basahin ang mga salitang ito sa isang nakatatanda.')}</h2>
              <p class="wswords">{words.join('   ')}</p>
              <p class="note">{tr('Grown-up: tick each word read correctly.', 'Sa nakatatanda, lagyan ng tsek ang bawat salitang nabasa nang tama.')} {Math.ceil((words.length * MASTERED) / 100)} {tr('of', 'sa')} {words.length} {tr('is the goal for this step.', 'ang layunin sa hakbang na ito.')}</p>
            </>
          )}
          <p class="sheet-foot">MangoMeow · {title} {tr('· Set', '· Serye')} {set} {tr('· free learning for Filipino children ·', '· libreng pag-aaral para sa mga batang Pilipino ·')} {location.host}/learn</p>
        </article>
        {apart && (
          <article class="sheet ws answers">
            <header class="sheet-head"><b>{tr('Answer sheet', 'Sagutang papel')}</b><span>{gradeName(skill.stage)} · {skillTitle(skill)} · {title} {tr('· Set', '· Serye')} {set}</span></header>
            <div class="sigs">{[tr('Name', 'Pangalan'), tr('Date', 'Petsa')].map(l => <div class="sig" key={l}><span /><small>{l}</small></div>)}</div>
            {kind === 'test' && <p class="wsrules"><span>{tr('Circle the letter, or write the answer in the box.', 'Bilugan ang titik o isulat ang sagot sa kahon.')}</span><span class="score">{tr('Score: ______ /', 'Iskor ______ /')} {n}</span></p>}
            <ol class="ansgrid">{items.map((it, i) => {
              const letters = lettersOf(skill, E, it), room = workSpace(skill, it)
              return (
                <li key={i} class={room ? 'big' : ''}>
                  <b class="num">{i + 1}</b>
                  {letters
                    ? <span class="bubbles">{[...letters].map(l => <span key={l} class="bubble">{l}</span>)}</span>
                    : <span class="ansline" />}
                  {room > 0 && <span class="workspace" aria-hidden="true" style={{ height: room + 'px' }}><small>{tr('Work it out here', 'Dito gawin ang solusyon')}</small></span>}
                </li>
              )
            })}</ol>
            <p class="sheet-foot">{tr('MangoMeow · Answer sheet ·', 'MangoMeow · Sagutang papel ·')} {title} {tr('· Set', '· Serye')} {set}</p>
          </article>
        )}
        {trace && <TracePage forms={trace} skill={skill} set={set} />}
        </>
      )) : (
        <article class="sheet ws wskey">
          {head}
          {story && <p><b>1.</b> {skill.lesson === 'bar-add' ? `${story.a} + ${story.b} = ${story.a + story.b}` : `${story.a} − ${story.b} = ${story.a - story.b}`}</p>}
          {traceOnly ? (
            <p>{tr('No answers to mark on a tracing page. Look at each row with the child: did each stroke start at its dot, and go the way of its arrow? Does the letter sit on the base line? Circle the best one in each row together.', 'Walang sagot na mamarkahan sa pahina sa pagbakat. Tingnan ang bawat hanay kasama ng bata. Nagsimula ba sa tuldok at sumunod sa palaso ang bawat guhit? Nasa guhit sa ibaba ba ang titik? Bilugan ang pinakamahusay sa bawat hanay.')}</p>
          ) : spell ? (
            <>
              <p>{tr('Read each word aloud, say it in a short sentence of your own, then say it once more. Give time to write before the next word. A word is right only if every letter is right.', 'Basahin ang bawat salita nang malakas, gamitin ito sa maikling pangungusap, saka ulitin ang salita. Hintaying matapos ang pagsulat bago magpatuloy. Dapat tama ang lahat ng titik.')}</p>
              <ol class="sp-key">{items.map((it, i) => <li key={i}>{String(it.answer)}</li>)}</ol>
            </>
          ) : E.sheet.form === 'trace' ? (
            <ol class="keygrid">{items.map((it, i) => <li key={i}>{tr('Say:', 'Sabihin')} <b>{formName(String(it.answer), lang)}</b></li>)}</ol>
          ) : (
            <ol class="keygrid">{items.map((it, i) => <li key={i}>{E.sheet.blank || E.print ? keyAnswer(skill, E, it, lang) : <>{tr('Read aloud:', 'Basahin nang malakas')} {keyAnswer(skill, E, it, lang)}</>}</li>)}</ol>
          )}
          {trace && !traceOnly && <p>{tr('The tracing page has no answers to mark: check that each stroke starts at its dot and follows its arrow.', 'Walang sagot na mamarkahan sa pahina sa pagbakat. Tingnan kung nagsisimula sa tuldok at sumusunod sa palaso ang bawat guhit.')}</p>}
          {!traceOnly && <><p><b>{pass} {tr('or more of', 'o higit pa sa')} {n} {tr('right:', 'ang tama,')}</b> {kind === 'test' ? tr('passed, ready for the next unit.', 'pumasa na at handa sa susunod na aralin.') : tr('ready for the unit test.', 'handa sa pagsusulit sa aralin.')} {kind === 'test' && <>{Math.ceil((n * MASTERED) / 100)} {tr('or more is mastered.', 'o higit pa, bihasa na.')}</>}</p>
          <p>{spell ? tr(`Fewer than ${pass}: go over the missed words with "look, say, cover, write, check", then ${kind === 'test' ? 'take a new set of the test' : 'try a new practice sheet'}.`, `Kung kulang sa ${pass}, balikan ang mga salitang mali ang baybay. Tingnan, bigkasin, takpan, isulat at suriin. Pagkatapos, ${kind === 'test' ? 'kumuha ng bagong pagsusulit' : 'sumubok ng bagong pagsasanay'}.`) : kind === 'test'
            ? tr(`Fewer than ${pass}: go over the missed questions${isYoung(skill.stage) || /^g[1-3]$/.test(skill.stage) ? ' with real objects (bottle caps, sticks, mangoes) first' : ' with a worked example'}, practice, then take a new set of the test.`, `Kung kulang sa ${pass}, balikan ang mga maling sagot ${isYoung(skill.stage) || /^g[1-3]$/.test(skill.stage) ? 'gamit muna ang mga bagay (takip ng bote, patpat, mangga)' : 'gamit ang halimbawang may solusyon'}. Magsanay at kumuha ng bagong pagsusulit.`)
            : tr(`Fewer than ${pass}: go over the missed ones${isYoung(skill.stage) || /^g[1-3]$/.test(skill.stage) ? ' with real objects first' : ' together'}, then try a new practice sheet.`, `Kung kulang sa ${pass}, balikan ang mga maling sagot ${isYoung(skill.stage) || /^g[1-3]$/.test(skill.stage) ? 'gamit muna ang mga bagay' : 'nang magkasama'} at kumuha ng bagong pagsasanay.`)}</p></>}
          <p class="sheet-foot">{tr('MangoMeow · Answer key ·', 'MangoMeow · Susi sa pagwawasto ·')} {title} {tr('· Set', '· Serye')} {set} {tr('· for the teacher or grown-up', '· para sa guro o nakatatanda')}</p>
        </article>
      ))}
    </div></section>
  )
}
