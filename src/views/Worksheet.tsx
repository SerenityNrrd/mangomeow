import { filDirections } from '../lib/sheet-copy'
import { useCopy } from '../Language'
// Printable papers for one unit, for learners and classes with no phone (the "paper and pencil" way to learn).
// Two papers: a practice sheet (about 12 questions, one skill) and the unit test (as long as the in-app test
// at that grade). Each has an answer key, shown and printed on its own so learners never get it by mistake.
// Every paper has a set number: the same set number always gives the same questions, so a key printed later
// still matches. "New questions" picks a new set. Print, or "Save as PDF" in the print dialog.
import { useContext, useEffect, useMemo, useState } from 'preact/hooks'
import { createContext } from 'preact'
import { paperChoices, tracingPages } from '../lib/sheet-format'
import { M, plain as mathText } from '../lessons/shs/kit'
import { withUnit } from '../lessons/sci710/Sci'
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
import type { Copy as View } from '../lib/month-packet'

type Kind = 'practice' | 'test'
/** 'sheet': questions first, then a separate answer sheet to write on. 'inline': a blank beside each question. */
type Layout = 'sheet' | 'inline'

/** Practice sheets stay short and on one skill: 8 big questions for the youngest, 12 from Grade 1. */
const practiceSize = (s: Skill) => (isYoung(s.stage) ? 8 : 12)
const sizeOf = (s: Skill, kind: Kind) => (kind === 'test' ? sizesFor(s.stage).test : practiceSize(s))
/** Keep calculation space with the response, including on separate answer sheets. */
function workSpace(s: Skill, it: Item): number {
  const g = Number(s.stage.slice(1))
  if (!g || g < 2) return 0
  if (s.subject === 'math') {
    if (s.lesson === 'm23-bar') return 90
    if (g <= 3) return typeof it.answer === 'number' || s.lesson === 'm23-divrem' ? 52 : 0
    return g <= 6 ? 80 : g <= 10 ? 110 : 130
  }
  return typeof it.answer === 'number' && (s.subject === 'sci' || g >= 11) ? 76 : 0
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
const newSet = (current = 0) => {
  const next = 1000 + Math.floor(Math.random() * 9000)
  return next === current ? (next === 9999 ? 1000 : next + 1) : next
}

function keyAnswer(lesson: string, it: Item, lang: Lang) {
  const { letters } = paperChoices(lesson, it)
  const label = letters[it.options.indexOf(it.answer)]
  let answer = shown(it.answer, it, lang)
  if (lesson === 's710-sci') answer = withUnit(it.answer, it.data.unit)
  if (lesson.startsWith('shs-')) answer = mathText(answer)
  if (lesson.startsWith('m46-') && typeof it.answer === 'number') {
    answer = it.data.money ? '₱' + it.answer.toFixed(2) : answer + (it.data.suf || (it.data.unit ? ' ' + it.data.unit : ''))
  }
  if (lesson === 'listen' || (lesson === 'em-number' && it.data.kind === 'which') ||
      (lesson === 'r23-sounds' && it.data.kind === 'find')) {
    return <>{lang === 'fil' ? 'Basahin' : 'Say'} “{answer}”</>
  }
  if (lesson === 'er-letter-sound') return <>{it.data.start?.w ?? it.data.w} → <b>{answer}</b></>
  if (lesson === 'er-rhyme') return <>{it.data.w} → <b>{answer}</b></>
  if (lesson === 'em-coins' && it.data.kind === 'more') return <>{it.data.piles[it.answer].join(' + ')} = ₱{answer}</>
  if (label && label !== answer) return <><b>{label})</b> {answer.length > 48 ? '' : answer}</>
  return <b>{answer}</b>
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
  if (s.lesson === 'er-letter-name' || s.lesson === 'er-letter-sound') return content.letters.flatMap((x: { l: string }) => [capital(x.l), x.l])
  if (s.lesson === 'em-count' && typeof content?.max === 'number') return content.max <= 10 ? range(1, content.max) : range(11, content.max)
  if (s.lesson === 'em-number') return range(0, 9)
  return null
}

export const PaperDate = createContext('')

function PaperHeader({ skill, set, title, identify = true }: { skill: Skill; set: number; title: string; identify?: boolean }) {
  const { tr, gradeName, skillTitle } = useCopy()
  const date = useContext(PaperDate)
  return (
    <>
      <header class="sheet-head">
        <div><span>{gradeName(skill.stage)} · {title}</span><b>{skillTitle(skill)}</b></div>
        <div class="ws-set"><span>{date || 'MangoMeow'}</span><strong>{tr('Set', 'Serye')} {set}</strong></div>
      </header>
      {identify && <div class="ws-name"><span>{tr('Name', 'Pangalan')}</span><span>{tr('Date', 'Petsa')}</span></div>}
    </>
  )
}

function TracePage({ forms, skill, set }: { forms: string[]; skill: Skill; set: number }) {
  const { tr } = useCopy()
  const pages = tracingPages(forms)
  return <>{pages.map((rows, i) => (
    <article key={i} class="sheet ws tr-page">
      <PaperHeader skill={skill} set={set} title={tr('Tracing', 'Pagbakat') + (pages.length > 1 ? ' · ' + (i + 1) + '/' + pages.length : '')} />
      <h2>{tr('Trace, then write on your own. Bakasin, saka isulat nang mag-isa.', 'Bakasin, saka isulat nang mag-isa.')}</h2>
      <p class="note">{tr('Start at each dot. Follow the numbered arrows, trace the dotted shapes and fill the two empty boxes.', 'Magsimula sa bawat tuldok. Sundan ang mga palaso ayon sa bilang, bakasin at isulat sa dalawang kahon.')}</p>
      <div class="tr-rows">{rows.map(g => <TraceRow key={g} text={g} />)}</div>
      <p class="note">{tr('Grown-ups, say each letter or number together. Let the child circle their best try in each row.', 'Sabihin nang sabay ang titik o bilang. Ipabilog sa bata ang pinakamahusay niyang sulat sa bawat hanay.')}</p>
    </article>
  ))}</>
}

/** Writing lines for one answer on the spelling test: top, dashed middle, base. */
const SpellLine = () => (
  <svg viewBox="0 -14 600 128" preserveAspectRatio="none" aria-hidden="true">
    <g class="tr-lines"><line class="top" x1="0" x2="600" y1="0" y2="0" /><line class="mid" x1="0" x2="600" y1="50" y2="50" /><line class="base" x1="0" x2="600" y1="100" y2="100" /></g>
  </svg>
)

type ChangePaper = (p: Partial<{ kind: Kind; view: View; set: number; layout: Layout }>) => void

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
  const go: ChangePaper = p => {
    const lay = p.layout ?? layoutParam
    open(`/worksheet?unit=${id}&kind=${p.kind ?? kind}&set=${p.set ?? set}${(p.view ?? view) === 'key' ? '&view=key' : ''}${lay ? `&layout=${lay}` : ''}`, true)
  }
  // A paper with no set number yet gets one, kept in the address so the link reopens the same questions.
  useEffect(() => { if (skill && E && !set) go({ set: newSet() }) }, [id, set])
  useEffect(() => {
    if (!skill || !E) return
    unitContent(skill.id).then(c => setLoaded({ id: skill.id, c })).catch(() => setErr('Could not get this unit. Check your signal and try again.'))
  }, [id])

  if (!skill || !E) return <Directory paper />
  return (
    <section class="band printable"><div class="wrap">
      <Paper skill={skill} E={E} content={content} kind={kind} view={view} set={set} layoutParam={layoutParam} go={go} err={err} />
    </div></section>
  )
}

// The standalone paper and the monthly packet share the whole renderer, including
// blank response pages, tracing rows, dictation and the matching teacher key.
export function Paper({ skill, E, content, kind, view, set, layoutParam, go, err }: {
  skill: Skill; E: Engine; content: any; kind: Kind; view: View; set: number
  layoutParam?: string | null; go?: ChangePaper; err?: string
}) {
  const { tr, lang, message, skillTitle, skillSub, gradeName } = useCopy()
  const items = useMemo(() => content && set ? itemsFor(E, skill, content, sizeOf(skill, kind), set) : [], [content, skill, kind, set])
  const lesson = skill.lesson!
  const n = items.length || sizeOf(skill, kind)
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
  const choices = items.map(it => paperChoices(lesson, it))
  const allChoices = choices.length > 0 && choices.every(c => c.letters)
  const someChoices = choices.some(c => c.letters)
  const young = isYoung(skill.stage)
  const isReading = skill.subject === 'read' || skill.subject === 'fil'
  const single = young && !['trace', 'phonics'].includes(lesson) || lesson === 'listen' ||
    isReading && /^(r23-(grammar|parts|passage)|r46-|r710-|shs-)/.test(lesson) ||
    skill.subject === 'sci' || ['m23-bar', 'shs-abstract', 'shs-logic', 'shs-bank', 'shs-stats'].includes(lesson)
  const grid = ['wsgrid', 'ws-' + lesson, single ? 'one' : '', young ? 'young' : older ? 'older' : '',
    skill.stage === 'g1' ? 'first' : '', apart ? 'apart' : ''].join(' ')
  // Group the final two rows to keep one question from spilling onto a page alone.
  const tail = single ? 2 : (n % 2 ? 3 : 4)
  const split = Math.max(0, n - tail)
  const directions = allChoices && (isReading || lesson === 'shs-logic' || lesson === 'shs-abstract' || lesson === 'shs-bank')
    ? tr(lesson.includes('passage') ? 'Read each passage and choose the best answer.' : 'Choose the best answer for each question.',
      lesson.includes('passage') ? 'Basahin ang bawat teksto at piliin ang pinakaangkop na sagot.' : 'Piliin ang pinakaangkop na sagot sa bawat tanong.')
    : tr(E.sheet.how, filDirections[lesson] ?? E.sheet.how)
  const answerHow = young || lesson === 'listen'
    ? tr('Grown-ups, record each response on the answer sheet.', 'Sa nakatatanda, itala ang bawat sagot sa sagutang papel.')
    : allChoices ? tr('Circle one letter per question on the answer sheet.', 'Bilugan ang isang titik bawat tanong sa sagutang papel.')
    : someChoices ? tr('On the answer sheet, circle a letter or write your answer on the line.', 'Sa sagutang papel, bilugan ang titik o isulat ang sagot sa guhit.')
    : tr('Write your answers on the separate answer sheet.', 'Isulat ang mga sagot sa hiwalay na sagutang papel.')
  // Split long sets into balanced, identified sheets rather than stranding a row on its own.
  const hasWork = items.some(it => workSpace(skill, it))
  const answerPages = Math.ceil(n / (hasWork ? 12 : 26))
  const perPage = 2 * Math.ceil(n / (2 * answerPages))
  const head = <PaperHeader skill={skill} set={set} title={view === 'key' ? tr('Answer key', 'Susi sa pagwawasto') + ' · ' + title : title} identify={view !== 'key'} />
  const rules = kind === 'test' && <p class="wsrules"><span>{tr('Work on your own.', 'Sagutan nang mag-isa.')}</span><span class="score">{tr('Score', 'Iskor')} ______ / {n}</span></p>
  return (
    <>
      {go && <div class="noprint">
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
          : traceOnly ? tr(`Set ${set}. Follow the numbered arrows to trace each row.`, `Serye ${set}. Sundan ang mga palaso upang bakasin ang bawat hanay.`)
            : spell ? tr(`Set ${set}. The answer key lists the words for the grown-up to read aloud. Keep the set number to print a matching key later.`, `Serye ${set}. Nasa susi sa pagwawasto ang mga salitang babasahin ng nakatatanda. Tandaan ang numero ng serye para ma-print ang katugmang susi.`)
              : tr(`Set ${set}. The answer key is printed on its own: tap "Answer key" above. Keep the set number to print a matching key later.`, `Serye ${set}. Pindutin ang “Susi sa pagwawasto” para i-print ito nang hiwalay. Tandaan ang numero ng serye para ma-print ang katugmang susi.`)}{view === 'paper' && trace && !traceOnly && tr(' Tracing practice follows the questions.', ' Kasunod ng mga tanong ang pagsasanay sa pagbakat.')}</p>
        <div class="row-actions">
          <button class="btn" disabled={!items.length} onClick={() => { try { print() } catch { /* printing blocked */ } }}>{view === 'key' ? tr('Print answer key', 'I-print ang susi sa pagwawasto') : tr(`Print ${title.toLowerCase()}${apart ? ' and answer sheet' : ''}`, `I-print ang ${title.toLowerCase()}${apart ? ' at sagutang papel' : ''}`)}</button>
          <button class="btn alt" onClick={() => go({ set: newSet(set), view: 'paper' })}>{tr('New questions', 'Mga bagong tanong')}</button>
          <Link href={`/plan?unit=${skill.id}`} class="btn alt">{tr('Lesson plan', 'Plano ng aralin')}</Link>
          <Link href="/worksheet" class="btn alt">{tr('All units', 'Lahat ng aralin')}</Link>
        </div>
        {err && <p class="err" role="alert">{message(err)}</p>}
      </div>}
      {items.length > 0 && (view === 'paper' ? (traceOnly ? <TracePage forms={trace!} skill={skill} set={set} /> : spell ? (
        <article class="sheet ws">
          {head}
          {rules}
          <h2>{directions}</h2>
          <p class="note">{tr('The grown-up reads each word from the answer key: the word, a short sentence with it, then the word again.', 'Babasahin ng nakatatanda ang bawat salita mula sa susi sa pagwawasto, isang maikling pangungusap na gamit ito, saka muli ang salita.')}</p>
          <ol class="sp-test">{items.map((_, i) => <li key={i}><b>{i + 1}.</b><SpellLine /></li>)}</ol>
        </article>
      ) : (
        <>
        <article class="sheet ws">
          {head}
          {!apart && rules}
          {story && (
            <>
              <h2>{tr('Use the bar model. Gamitin ang modelong bar.', 'Gamitin ang modelong bar.')}</h2>
              <p>{tr(`${story.en} ${story.fil}`, skill.lesson === 'bar-add'
                ? `May ${story.a} mangga si Ana. Binigyan siya ni Lola ng ${story.b} pa. Ilan lahat?`
                : `May ${story.a} mangga. Kumain si Kuya ng ${story.b}. Ilan ang natira?`)}</p>
              <p>{tr('Look at the bar model. Write the number sentence and the answer.', 'Tingnan ang modelong bar. Isulat ang pangungusap na pamilang at ang sagot.')}</p>
              <div class="wsbar"><Bar a={story.a} b={story.b} add={skill.lesson === 'bar-add'} whole={lesson === 'bar-add' ? '?' : String(story.a)} /></div>
              <p class="wsline">_____ {skill.lesson === 'bar-add' ? '+' : '−'} _____ = _____</p>
            </>
          )}
          <h2>{directions}</h2>
          {apart ? <p class="ws-instruction">{answerHow}</p> : someChoices &&
            <p class="ws-instruction">{tr('For questions with choices, circle the correct letter.', 'Kung may pagpipilian, bilugan ang tamang titik.')}</p>}
          {[0, split].map(start => (
            <ol key={start} start={start + 1} class={grid} role="list">{items.slice(start, start ? n : split).map((it, index) => {
              const i = start + index
              const { letters, append } = choices[i]
              const room = apart ? 0 : workSpace(skill, it)
              const blank = !apart && E.sheet.blank && !letters && !(lesson === 'em-coins' && it.data.kind !== 'total')
              const longest = Math.max(...it.options.map(o => shown(o, it, lang).length))
              const options = longest > (single ? 38 : 17) ? 'long' : longest <= (single ? 14 : 7) ? 'short' : ''
              const first = it.data.first && (lesson.includes('passage') || it.data.lines)
              const next = first ? items.findIndex((next, j) => j > i && next.data.first) : -1
              const last = next < 0 ? n : next
              return (
                <li key={i} class={options + (first ? ' passage' : '')}>
                  {first && <small class="ws-range">{last === i + 1 ? tr('Question', 'Tanong') : tr('Questions', 'Mga tanong')} {i + 1}{last > i + 1 && '–' + last}</small>}
                  <b class="ws-num">{i + 1}.</b>
                  <div class="ws-body">
                    <div class="ws-prompt">
                      {E.print ? E.print(it, lang) : E.text(it)}
                      {append && <span class="printopts">{it.options.map((o, j) => (
                        <span key={j}>{letters[j]}) {lesson.startsWith('shs-') ? <M s={shown(o, it, lang)} /> : shown(o, it, lang)}</span>
                      ))}</span>}
                    </div>
                    {blank && <span class="blank" />}
                    {room > 0 && <span class="workspace" aria-hidden="true" style={{ minHeight: room + 'px' }} />}
                  </div>
                </li>
              )
            })}</ol>
          ))}
          {words && (
            <div class="ws-reading">
              <h2>{tr('Read these words to a grown-up. Basahin sa isang nakatatanda.', 'Basahin ang mga salitang ito sa isang nakatatanda.')}</h2>
              <div class="wswords">{words.map((word, i) => <span key={i}>{word}</span>)}</div>
              <p class="note">{tr('Grown-ups, tick each word read correctly.', 'Sa nakatatanda, lagyan ng tsek ang bawat salitang nabasa nang tama.')} {tr('Goal', 'Layunin')} {Math.ceil((words.length * MASTERED) / 100)} / {words.length}</p>
            </div>
          )}
        </article>
        {apart && Array.from({ length: answerPages }, (_, page) => (
          <article class="sheet ws ws-answers" key={page}>
            <PaperHeader skill={skill} set={set} title={tr('Answer sheet', 'Sagutang papel') + ' · ' + title + (answerPages > 1 ? ' · ' + (page + 1) + '/' + answerPages : '')} />
            {page === 0 && rules}
            <p class="ws-instruction">{answerHow}</p>
            <ol class={'ansgrid' + (n > 20 && !hasWork ? ' compact' : '')} role="list" start={page * perPage + 1}>
              {items.slice(page * perPage, (page + 1) * perPage).map((it, offset) => {
                const i = page * perPage + offset
                const { letters } = choices[i]
                const room = Math.min(workSpace(skill, it), perPage > 10 ? 64 : perPage > 8 ? 92 : 120)
                return (
                  <li key={i}>
                    <b class="ws-num">{i + 1}.</b>
                    {letters
                      ? <span class="bubbles">{[...letters].map(l => <span key={l} class="bubble">{l}</span>)}</span>
                      : <span class="ansline" />}
                    {room > 0 && <span class="workspace" aria-hidden="true" style={{ minHeight: room + 'px' }} />}
                  </li>
                )
              })}
            </ol>
          </article>
        ))}
        {trace && <TracePage forms={trace} skill={skill} set={set} />}
        </>
      )) : (
        <article class="sheet ws wskey">
          {head}
          {story && <p><b>{tr('Bar model', 'Modelong bar')}</b> · {skill.lesson === 'bar-add' ? `${story.a} + ${story.b} = ${story.a + story.b}` : `${story.a} − ${story.b} = ${story.a - story.b}`}</p>}
          {traceOnly ? (
            <p>{tr('No answers to mark on a tracing page. Look at each row with the child: did each stroke start at its dot, and go the way of its arrow? Does the letter or number sit on the baseline? Circle the best one in each row together.', 'Walang sagot na mamarkahan sa pahina sa pagbakat. Tingnan ang bawat hanay kasama ng bata. Nagsimula ba sa tuldok at sumunod sa palaso ang bawat guhit? Nasa guhit sa ibaba ba ang titik o bilang? Bilugan ang pinakamahusay sa bawat hanay.')}</p>
          ) : spell ? (
            <>
              <p>{tr('Read each word aloud, say it in a short sentence of your own, then say it once more. Give time to write before the next word. A word is right only if every letter is right.', 'Basahin ang bawat salita nang malakas, gamitin ito sa maikling pangungusap, saka ulitin ang salita. Hintaying matapos ang pagsulat bago magpatuloy. Dapat tama ang lahat ng titik.')}</p>
              <ol class="sp-key">{items.map((it, i) => <li key={i}>{String(it.answer)}</li>)}</ol>
            </>
          ) : E.sheet.form === 'trace' ? (
            <ol class="keygrid">{items.map((it, i) => <li key={i}>{tr('Say:', 'Sabihin')} <b>{formName(String(it.answer), lang)}</b></li>)}</ol>
          ) : (
            <ol class="keygrid">{items.map((it, i) => <li key={i}>{keyAnswer(lesson, it, lang)}</li>)}</ol>
          )}
          {trace && !traceOnly && <p>{tr('The tracing page has no answers to mark: check that each stroke starts at its dot and follows its arrow.', 'Walang sagot na mamarkahan sa pahina sa pagbakat. Tingnan kung nagsisimula sa tuldok at sumusunod sa palaso ang bawat guhit.')}</p>}
          {!traceOnly && (kind === 'test' ? (
            <p><b>{tr('Moving on', 'Pag-usad')}</b> · {tr(`Record the set number. The learner needs ${n} out of ${n} on two different unit tests. Review missed questions and try a new set. Paper scores stay on paper.`, `Itala ang numero ng serye. Kailangang tama ang lahat ng ${n} sagot sa dalawang magkaibang pagsusulit. Balikan ang mga mali at subukan ang bagong serye. Sa papel lang itatala ang iskor.`)}</p>
          ) : (
            <p>{tr(`With ${pass} or more of ${n} correct, try the unit test. Otherwise, review missed ${spell ? 'words' : 'questions'} together and try a new set.`, `Kapag tama ang ${pass} o higit pa sa ${n}, subukan ang pagsusulit. Kung kulang, balikan ang mga mali at subukan ang bagong serye.`)}</p>
          ))}
        </article>
      ))}
    </>
  )
}
