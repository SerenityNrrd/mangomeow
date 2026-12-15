// Printable papers for one unit, for learners and classes with no phone (the "paper and pencil" way to learn).
// Two papers: a practice sheet (about 12 questions, one skill) and the unit test (as long as the in-app test
// at that grade). Each has an answer key, shown and printed on its own so learners never get it by mistake.
// Every paper has a set number: the same set number always gives the same questions, so a key printed later
// still matches. "New questions" picks a new set. Print, or "Save as PDF" in the print dialog.
import { useEffect, useMemo, useState } from 'preact/hooks'
import type { JSX } from 'preact'
import { Link, go as open } from '../app'
import { Bar } from '../lessons/BarLesson'
import { engineFor } from '../lessons/engines'
import { TraceRow } from '../lessons/Trace'
import type { Engine, Item } from '../lessons/parts'
import { unitContent } from '../lib/packs'
import { isYoung, SKILLS, skillById, stageOf, type Skill } from '../lib/skills'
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
/** A negative answer is shown with a true minus sign, as the questions print it. */
const shown = (v: unknown) => (typeof v === 'number' && v < 0 ? `−${-v}` : String(v))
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
function keyAnswer(s: Skill, E: Engine, it: Item): JSX.Element | string {
  const at = it.options.indexOf(it.answer)
  const letters = at >= 0 ? lettersOf(s, E, it) : null
  if (letters) return <><b>{letters[at]}{letters === letters.toLowerCase() ? ')' : '.'}</b> {typeof it.answer === 'string' && it.answer.length > 40 ? '' : shown(it.answer)}</>
  return <b>{shown(it.answer)}</b>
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
  return (
    <article class="sheet ws tr-page">
      <header class="sheet-head"><b>Tracing page</b><span>{stageOf(skill.stage).title} · {skill.title} · Set {set}</span></header>
      <div class="sigs">{['Name', 'Date'].map(l => <div class="sig" key={l}><span /><small>{l}</small></div>)}</div>
      <h3>Trace, then write it on your own. Bakasin, saka isulat nang mag-isa.</h3>
      <p class="tr-how">
        <span><i>1</i> Start at stroke 1, then 2. Unahin ang 1, saka 2.</span>
        <span><i class="dot" /> Put your pencil on the dot. Ilagay ang lapis sa tuldok.</span>
        <span>Follow the arrows, then write it alone in the empty boxes. Sundan ang palaso, saka isulat sa kahong walang laman.</span>
      </p>
      <div class="tr-rows">{forms.map(g => <TraceRow key={g} text={g} />)}</div>
      <p class="note">Grown-up: sit beside the child for the first row and watch where they start. Say the name as they write ("capital M, small m"). Short daily practice is better than a long page at once.</p>
      <p class="sheet-foot">MangoMeow · Tracing page · Set {set} · free learning for Filipino children · {location.host}/learn</p>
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

  if (!skill || !E) {
    return (
      <section class="band"><div class="wrap">
        <h1 class="h2">Worksheets and tests</h1>
        <p>Every unit has a practice sheet and a unit test to print, each with its own answer key. Each set number has its own questions.</p>
        <ul>{SKILLS.filter(s => s.lesson).map(s => <li key={s.id}><Link href={`/worksheet?unit=${s.id}`}>{s.title}</Link> <span class="note">{stageOf(s.stage).title} · {s.sub}</span></li>)}</ul>
        <p>Teaching a class? Each unit also has a <Link href="/plan">weekly lesson plan</Link> in the ILAW format.</p>
      </div></section>
    )
  }
  const n = sizeOf(skill, kind)
  const pass = passOf(n)
  const title = kind === 'test' ? 'Unit test' : 'Practice sheet'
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
  const head = <header class="sheet-head"><b>{view === 'key' ? 'Answer key' : title}</b><span>{stageOf(skill.stage).title} · {skill.title} · Set {set}</span></header>
  return (
    <section class="band printable"><div class="wrap">
      <div class="noprint">
        <h1 class="h2">{skill.title}</h1>
        <p class="note">{stageOf(skill.stage).title} · {skill.sub}</p>
        <div class="chips" role="tablist" aria-label="Which paper">
          {([['practice', `Practice sheet (${practiceSize(skill)})`], ['test', `Unit test (${sizesFor(skill.stage).test})`]] as [Kind, string][]).map(([k, label]) => (
            <button key={k} role="tab" aria-selected={kind === k} class={'chip' + (kind === k ? ' on' : '')} onClick={() => go({ kind: k, view: 'paper' })}>{label}</button>
          ))}
        </div>
        <div class="chips" role="tablist" aria-label="Questions or answers">
          {([['paper', 'Questions'], ['key', 'Answer key']] as [View, string][]).map(([k, label]) => (
            <button key={k} role="tab" aria-selected={view === k} class={'chip' + (view === k ? ' on' : '')} onClick={() => go({ view: k })}>{label}</button>
          ))}
        </div>
        {view === 'paper' && !E.sheet.form && (
          <div class="chips" role="tablist" aria-label="Where learners write answers">
            {([['sheet', 'Answers on a separate sheet'], ['inline', 'Answers beside each question']] as [Layout, string][]).map(([k, label]) => (
              <button key={k} role="tab" aria-selected={layout === k} class={'chip' + (layout === k ? ' on' : '')} onClick={() => go({ layout: k })}>{label}</button>
            ))}
          </div>
        )}
        <p>{view === 'key'
          ? `The answers to ${title.toLowerCase()} set ${set}. Print it for yourself, apart from the learners' copies.`
          : traceOnly ? `Set ${set}. A page of letters to trace on writing lines, with stroke numbers and arrows.`
            : spell ? `Set ${set}. The answer key lists the words for the grown-up to read aloud. Keep the set number to print a matching key later.`
              : `Set ${set}. The answer key is printed on its own: tap "Answer key" above. Keep the set number to print a matching key later.`}{view === 'paper' && trace && !traceOnly && ' A tracing page for the same letters or numbers comes after the questions.'}</p>
        <div class="row-actions">
          <button class="btn" disabled={!items.length} onClick={() => { try { print() } catch { /* printing blocked */ } }}>{view === 'key' ? 'Print answer key' : `Print ${title.toLowerCase()}${apart ? ' and answer sheet' : ''}`}</button>
          <button class="btn alt" onClick={() => go({ set: newSet(), view: 'paper' })}>New questions</button>
          <Link href={`/plan?unit=${skill.id}`} class="btn alt">Lesson plan</Link>
          <Link href="/worksheet" class="btn alt">All units</Link>
        </div>
        {err && <p class="err" role="alert">{err}</p>}
      </div>
      {items.length > 0 && (view === 'paper' ? (traceOnly ? <TracePage forms={trace!} skill={skill} set={set} /> : spell ? (
        <article class="sheet ws">
          {head}
          <div class="sigs">{['Name', 'Date'].map(l => <div class="sig" key={l}><span /><small>{l}</small></div>)}</div>
          {kind === 'test' && <p class="wsrules"><span>No hints. Work on your own.</span><span class="score">Score: ______ / {n}</span></p>}
          <h3>{E.sheet.how}</h3>
          <p class="note">The grown-up reads each word from the answer key: the word, a short sentence with it, then the word again.</p>
          <ol class="sp-test">{items.map((_, i) => <li key={i}><b>{i + 1}.</b><SpellLine /></li>)}</ol>
          <p class="sheet-foot">MangoMeow · {title} · Set {set} · free learning for Filipino children · {location.host}/learn</p>
        </article>
      ) : (
        <>
        <article class="sheet ws">
          {head}
          <div class="sigs">{['Name', 'Date'].map(l => <div class="sig" key={l}><span /><small>{l}</small></div>)}</div>
          {kind === 'test' && <p class="wsrules"><span>No hints. Work on your own.{work ? ' Show your working.' : ''}</span><span class="score">Score: ______ / {n}</span></p>}
          {story && (
            <>
              <h3>1. Draw it. Iguhit.</h3>
              <p>{story.en} {story.fil}</p>
              <p>Look at the bar model. Write the number sentence and the answer.</p>
              <div class="wsbar"><Bar a={story.a} b={story.b} add={skill.lesson === 'bar-add'} whole="?" /></div>
              <p class="wsline">_____ {skill.lesson === 'bar-add' ? '+' : '−'} _____ = _____</p>
            </>
          )}
          <h3>{story ? 2 : 1}. {E.sheet.how}</h3>
          {apart && <p class="wsrules apart">Write your answers on the answer sheet, the page after the questions. Isulat ang sagot sa answer sheet.</p>}
          <ol class={grid}>{items.map((it, i) => <li key={i}>{E.print ? E.print(it) : E.text(it)}{missingChoices(skill, E, it) && <span class="printopts">{it.options.map((o, j) => <span key={j}>{'abcdefgh'[j]}) {shown(o)}</span>)}</span>} {!apart && E.sheet.blank && <span class="blank" />}{!apart && workSpace(skill, it) > 0 && <span class="workspace" aria-hidden="true" style={{ height: workSpace(skill, it) + 'px' }}><small>Work it out here</small></span>}</li>)}</ol>
          {words && (
            <>
              <h3>{story ? 3 : 2}. Read these words to a grown-up. Basahin sa isang nakatatanda.</h3>
              <p class="wswords">{words.join('   ')}</p>
              <p class="note">Grown-up: tick each word read correctly. {Math.ceil((words.length * MASTERED) / 100)} of {words.length} is the goal for this step.</p>
            </>
          )}
          <p class="sheet-foot">MangoMeow · {title} · Set {set} · free learning for Filipino children · {location.host}/learn</p>
        </article>
        {apart && (
          <article class="sheet ws answers">
            <header class="sheet-head"><b>Answer sheet</b><span>{stageOf(skill.stage).title} · {skill.title} · {title} · Set {set}</span></header>
            <div class="sigs">{['Name', 'Date'].map(l => <div class="sig" key={l}><span /><small>{l}</small></div>)}</div>
            {kind === 'test' && <p class="wsrules"><span>Circle the letter, or write the answer in the box.</span><span class="score">Score: ______ / {n}</span></p>}
            <ol class="ansgrid">{items.map((it, i) => {
              const letters = lettersOf(skill, E, it), room = workSpace(skill, it)
              return (
                <li key={i} class={room ? 'big' : ''}>
                  <b class="num">{i + 1}</b>
                  {letters
                    ? <span class="bubbles">{[...letters].map(l => <span key={l} class="bubble">{l}</span>)}</span>
                    : <span class="ansline" />}
                  {room > 0 && <span class="workspace" aria-hidden="true" style={{ height: room + 'px' }}><small>Work it out here</small></span>}
                </li>
              )
            })}</ol>
            <p class="sheet-foot">MangoMeow · Answer sheet · {title} · Set {set}</p>
          </article>
        )}
        {trace && <TracePage forms={trace} skill={skill} set={set} />}
        </>
      )) : (
        <article class="sheet ws wskey">
          {head}
          {story && <p><b>1.</b> {skill.lesson === 'bar-add' ? `${story.a} + ${story.b} = ${story.a + story.b}` : `${story.a} − ${story.b} = ${story.a - story.b}`}</p>}
          {traceOnly ? (
            <p>No answers to mark on a tracing page. Look at each row with the child: did each stroke start at its dot, and go the way of its arrow? Does the letter sit on the base line? Circle the best one in each row together.</p>
          ) : spell ? (
            <>
              <p>Read each word aloud, say it in a short sentence of your own, then say it once more. Give time to write before the next word. A word is right only if every letter is right.</p>
              <ol class="sp-key">{items.map((it, i) => <li key={i}>{String(it.answer)}</li>)}</ol>
            </>
          ) : E.sheet.form === 'trace' ? (
            <ol class="keygrid">{items.map((it, i) => <li key={i}>Say: <b>{formName(String(it.answer), 'en')}</b></li>)}</ol>
          ) : (
            <ol class="keygrid">{items.map((it, i) => <li key={i}>{E.sheet.blank || E.print ? keyAnswer(skill, E, it) : <>Read aloud: {keyAnswer(skill, E, it)}</>}</li>)}</ol>
          )}
          {trace && !traceOnly && <p>The tracing page has no answers to mark: check that each stroke starts at its dot and follows its arrow.</p>}
          {!traceOnly && <><p><b>{pass} or more of {n} right:</b> {kind === 'test' ? 'passed, ready for the next unit.' : 'ready for the unit test.'} {kind === 'test' && <>{Math.ceil((n * MASTERED) / 100)} or more is mastered.</>}</p>
          <p>{spell ? `Fewer than ${pass}: go over the missed words with "look, say, cover, write, check", then ${kind === 'test' ? 'take a new set of the test' : 'try a new practice sheet'}.` : kind === 'test'
            ? `Fewer than ${pass}: go over the missed questions${isYoung(skill.stage) || /^g[1-3]$/.test(skill.stage) ? ' with real objects (bottle caps, sticks, mangoes) first' : ' with a worked example'}, practice, then take a new set of the test.`
            : `Fewer than ${pass}: go over the missed ones${isYoung(skill.stage) || /^g[1-3]$/.test(skill.stage) ? ' with real objects first' : ' together'}, then try a new practice sheet.`}</p></>}
          <p class="sheet-foot">MangoMeow · Answer key · {title} · Set {set} · for the teacher or grown-up</p>
        </article>
      ))}
    </div></section>
  )
}
