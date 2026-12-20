import { filDirections } from '../lib/sheet-copy'
import { useCopy, Language } from '../Language'
import { WorksheetTools, Reprint, type Changes } from './WorksheetTools'
import { freshBatch, generateWorksheet, sizeOf, type WorksheetData } from '../lib/worksheet-generator'
import { createEdition, defaultLayout, editionQuery, readBatch, type Settings } from '../lib/worksheet-id'
import { useContext, useEffect, useMemo, useRef, useState } from 'preact/hooks'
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
import { loadMonth } from '../lib/packet-content'
import { isYoung, skillById, type Skill } from '../lib/skills'
import { MASTERED, passOf } from '../lib/mastery'
import { capital } from '../lib/strokes'
import { formName, traceForms, type TraceContent } from '../lib/writing'
import type { Copy as View } from '../lib/month-packet'

type Kind = 'practice' | 'test'
/** 'sheet': questions first, then a separate answer sheet to write on. 'inline': a blank beside each question. */
type Layout = 'sheet' | 'inline'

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
const Version = createContext<WorksheetData | undefined>(undefined)

function PaperHeader({ skill, set, title, identify = true }: { skill: Skill; set: number; title: string; identify?: boolean }) {
  const { tr, gradeName, skillTitle } = useCopy()
  const date = useContext(PaperDate)
  const version = useContext(Version)
  return (
    <>
      <header class="sheet-head">
        <div><span>{gradeName(skill.stage)} · {title}</span><b>{skillTitle(skill)}</b></div>
        <div class="ws-set">{version ? <><span>{version.edition.difficulty === 'easy' ? tr('Easier', 'Mas madali') : version.edition.difficulty === 'challenge' ? tr('Challenging', 'Mas mahirap') : tr('Standard', 'Karaniwan')}</span><strong>ID {version.edition.code}</strong></> : <><span>{date || 'MangoMeow'}</span><strong>{tr('Set', 'Serye')} {set}</strong></>}</div>
      </header>
      {identify && <div class="ws-name"><span>{tr('Name', 'Pangalan')}</span><span>{tr('Date', 'Petsa')}</span></div>}
    </>
  )
}

function Counters({ count, shape }: { count: number; shape: number }) {
  const { tr } = useCopy()
  const paths = ['M1 1h10v10H1z', 'M6 1L11 11H1Z', 'M6 1L11 6L6 11L1 6Z', 'M1 6a5 5 0 1 0 10 0a5 5 0 1 0 -10 0', 'M6 0L8 4L12 5L9 8L10 12L6 10L2 12L3 8L0 5L4 4Z']
  return <svg viewBox="0 0 46 46" role="img" aria-label={tr(`${count} shapes`, `${count} hugis`)}>
    {Array.from({ length: count }, (_, i) =>
      <path key={i} transform={`translate(${2 + i % 3 * 15} ${2 + Math.floor(i / 3) * 15})`} d={paths[shape]} fill="currentColor" />)}
  </svg>
}

function TracePage({ forms, skill, set }: { forms: string[]; skill: Skill; set: number }) {
  const { tr } = useCopy()
  const pages = tracingPages(forms)
  const version = useContext(Version)
  const level = version?.edition.difficulty
  const boxes = level === 'easy' ? 1 : level === 'challenge' ? 3 : 2
  return <>{pages.map((rows, i) => (
    <article key={i} class="sheet ws tr-page">
      <PaperHeader skill={skill} set={set} title={tr('Tracing', 'Pagbakat') + (pages.length > 1 ? ' · ' + (i + 1) + '/' + pages.length : '')} />
      <h2>{tr('Trace, then write on your own. Bakasin, saka isulat nang mag-isa.', 'Bakasin, saka isulat nang mag-isa.')}</h2>
      <p class="note">{version?.counters && tr('Count the shapes in each row. ', 'Bilangin ang mga hugis sa bawat hanay. ')}
        {version ? tr('Start at each dot. Follow the numbered arrows, trace and fill in the boxes.', 'Magsimula sa bawat tuldok. Sundan ang mga palaso ayon sa bilang, bakasin at isulat sa kahon.')
          : tr('Start at each dot. Follow the numbered arrows, trace the dotted shapes and fill the two empty boxes.', 'Magsimula sa bawat tuldok. Sundan ang mga palaso ayon sa bilang, bakasin at isulat sa dalawang kahon.')}</p>
      <div class="tr-rows">{rows.map((g,j) => version?.counters
        ? <div class="ws-number-row" key={j}>
            <Counters count={Number(g)} shape={version.counters[forms.length === 10 ? i * 5 + j : j]} />
            <TraceRow text={g} boxes={boxes} />
          </div>
        : <TraceRow key={j} text={g} boxes={boxes} />)}</div>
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

export function Worksheet() {
  const { lang, tr, message } = useCopy()
  const q = new URLSearchParams(location.search)
  const ids = q.get('ids')
  const batch = useMemo(() => readBatch(ids) ?? [], [ids])
  const first = batch[0]
  const skill = first?.skill ?? skillById(q.get('unit') ?? '')
  const E = skill && engineFor(skill)
  const view: View = q.get('view') === 'key' ? 'key' : 'paper'
  const set = first ? 0 : Number(q.get('set')) || 0
  const kind = q.get('kind') === 'test' ? 'test' : 'practice'
  const layout = q.get('layout')
  const [loaded, setLoaded] = useState<{ id: string; c: any } | null>(null)
  const content = loaded && loaded.id === skill?.id ? loaded.c : null
  const [err, setErr] = useState('')
  const [retry, setRetry] = useState(false)
  const [status, setStatus] = useState({ key: '', ready: false })
  const root = useRef<HTMLDivElement>(null)
  const renderKey = location.search + lang
  const rendered = status.key === renderKey
  const ready = rendered && status.ready
  const invalid = ids !== null && !first
  const data = useMemo(() => content && E ? batch.map(b => generateWorksheet(b, E, content)) : [], [content, batch, E])
  const settings: Settings | undefined = first ?? (skill && {
    skill, kind, lang, difficulty: 'standard',
    layout: E?.sheet.form ? 'inline' : layout === 'inline' || layout === 'sheet' ? layout : defaultLayout(skill),
  })
  function change(p: Changes) {
    if (!settings || !content || !E) return
    const next = { ...settings, ...p }
    if (set && !p.count && !p.difficulty) {
      open(`/worksheet?unit=${settings.skill.id}&kind=${next.kind}&set=${set}&layout=${next.layout}&view=${p.view ?? (p.kind ? 'paper' : view)}`, true)
      return
    }
    const refresh = p.count || p.difficulty || p.kind || !first
    let versions
    try {
      versions = refresh ? freshBatch(next, p.count ?? (batch.length === 30 ? 30 : batch.length === 5 ? 5 : 1), E, content, data)
        : batch.map(b => createEdition(next, b.seed))
      setRetry(false)
    } catch {
      setRetry(true)
      return
    }
    // Keep keyboard focus at the control when changing the preview.
    history.replaceState(null, '', '/worksheet?' + editionQuery(versions, p.view ?? (refresh ? 'paper' : view)))
    dispatchEvent(new PopStateEvent('popstate'))
  }
  useEffect(() => {
    if (!skill || !E || invalid) return
    let active = true
    setErr('')
    loadMonth([{ unit: skill }]).then(all => { if (active) setLoaded({ id: skill.id, c: all[skill.id] }) })
      .catch(() => { if (active) setErr('Could not get this unit. Check your signal and try again.') })
    return () => { active = false }
  }, [skill, invalid])
  useEffect(() => {
    if (content && !invalid && !first && !set) change({ count: 1, view })
  }, [content, set, ids])
  useEffect(() => {
    const node = root.current
    if (!node || !content || (!set && !first)) return
    let active = true
    const check = async () => {
      if (node.querySelectorAll('.packet-part > .sheet:first-child').length !== (batch.length || 1)) throw Error()
      await Promise.all([...node.querySelectorAll('img')].map(img => img.decode()))
      await document.fonts.ready
    }
    const done = (ready: boolean) => { if (active) setStatus({ key: renderKey, ready }) }
    check().then(() => done(true), () => done(false))
    return () => { active = false }
  }, [content, renderKey])

  if (invalid) return <section class="band" data-packet="failed"><div class="wrap">
    <h1>{tr('Check the worksheet ID', 'Suriin ang ID ng papel')}</h1>
    <Reprint /><Link href="/worksheet">{tr('All units', 'Lahat ng aralin')}</Link>
  </div></section>
  if (!skill || !E || !settings) return <Directory paper />
  return <section class="band printable ws-standalone" data-packet={err || (rendered && !ready) ? 'failed' : ready ? 'ready' : 'loading'}>
    <div class="wrap">
      {content && (first || !!set) ? <WorksheetTools settings={settings} batch={batch} view={view} form={E.sheet.form} set={set} ready={ready} change={change} />
        : <h1 class="h2 noprint">{tr('Preparing worksheet…', 'Inihahanda ang papel…')}</h1>}
      {retry && <p role="alert" class="noprint">{tr('Could not prepare a new version. Please try again.', 'Hindi nakagawa ng bagong bersiyon. Subukang muli.')} <button class="btn alt" onClick={() => change({ count: 1 })}>{tr('Retry', 'Ulitin')}</button></p>}
      {(err || (rendered && !ready)) && <p role="alert">{err ? message(err) : tr('Some pictures did not load. Reconnect and try again.', 'Hindi nakuha ang ilang larawan. Kumonekta at subukang muli.')} <button class="btn alt" onClick={() => location.reload()}>{tr('Retry', 'Ulitin')}</button></p>}
      <div ref={root} lang={settings.lang}>
        <Language.Provider value={settings.lang}>
          {first && <style>{batch.map(({ code }, i) => `@page version${i} {
            margin:12mm 12mm 15mm;
            @bottom-left{content:"MangoMeow · ID ${code}";font:9pt sans-serif;color:#314644}
            @bottom-right{content:counter(page) " / " counter(pages);font:9pt sans-serif;color:#314644}
          }`).join('\n')}</style>}
          {content && (first ? data : set ? [undefined] : []).map((version, i) =>
            <div class="packet-part" key={version?.edition.code ?? set} style={{ page: version ? 'version' + i : 'worksheet' }}>
              <Paper skill={skill} E={E} content={content} kind={settings.kind} view={view} set={set} layoutParam={settings.layout} version={version} />
            </div>)}
        </Language.Provider>
      </div>
    </div>
  </section>
}

function Observation({ study, options }: { study: { name: string; values: number[]; topic: string; question: string; label: string }; options: Item['options'] }) {
  const { tr } = useCopy()
  return <span class="s36-print">
    <b>{tr(`${study.name}’s sample data`, `Halimbawang datos ni ${study.name}`)} · {study.topic}</b>
    <span class="ws-study">{study.values.map((v, index) =>
      <span key={index}>{study.label} {'ABC'[index]} <i aria-hidden="true" style={{ width: (v / Math.max(...study.values) * 100) + '%' }} /><strong>{v}</strong></span>)}</span>
    <span>{study.question}</span>
    <span class="s36-popts">{options.map((o, i) => <span key={i}>{'abc'[i]}) {o}</span>)}</span>
  </span>
}

// The standalone paper and the monthly packet share the whole renderer, including
// blank response pages, tracing rows, dictation and the matching teacher key.
export function Paper({ skill, E, content, kind, view, set, layoutParam, version }: {
  skill: Skill; E: Engine; content: any; kind: Kind; view: View; set: number
  layoutParam?: string | null; version?: WorksheetData
}) {
  const { tr, lang } = useCopy()
  const items = useMemo(() => version?.items ?? (content && set ? itemsFor(E, skill, content, sizeOf(skill, kind), set) : []), [content, skill, kind, set, version])
  const lesson = skill.lesson!
  const n = items.length || sizeOf(skill, kind)
  const pass = passOf(n)
  const title = kind === 'test' ? tr('Unit test', 'Pagsusulit sa aralin') : tr('Practice sheet', 'Pagsasanay')
  // Only the bar model lessons have a word problem to draw; it goes on the practice sheet.
  const story = kind === 'practice' && (skill.lesson === 'bar-add' || skill.lesson === 'bar-sub') ? version?.story ?? content?.story : null
  // A word list to read aloud, for lessons whose words are plain text (phonics, syllables). Pre-K children don't read yet.
  const words: string[] | undefined = kind === 'practice' && !E.sheet.form && skill.stage !== 'prek1' && skill.stage !== 'prek2' && Array.isArray(content?.words) && content.words.every((w: unknown) => typeof w === 'string') ? version?.words ?? content.words : undefined
  const older = !isYoung(skill.stage) && !/^g[1-3]$/.test(skill.stage)
  // From Grade 4, answers go on their own sheet by default, so the questions stay clean to look back at.
  const layout: Layout = E.sheet.form ? 'inline' : layoutParam === 'inline' || layoutParam === 'sheet' ? layoutParam : older ? 'sheet' : 'inline'
  // A tracing page: on its own for a tracing unit's practice sheet, after the questions for a unit that teaches letters or numerals.
  const trace = kind === 'practice' && content ? version?.forms ?? traceFor(skill, E, content, items) : null
  const traceOnly = !!trace && E.sheet.form === 'trace'
  const difficulty = version?.edition.difficulty
  const focus = version?.focus.join(', ')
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
    <Version.Provider value={version}>
      {items.length > 0 && (view === 'paper' ? (traceOnly ? <TracePage forms={trace!} skill={skill} set={set} /> : spell ? (
        <article class="sheet ws">
          {head}
          {rules}
          <h2>{version ? tr('Listen to each word, then write it on its line.', 'Pakinggan ang bawat salita, saka isulat sa linya.') : directions}</h2>
          <p class="note">{tr('The grown-up reads each word from the answer key: the word, a short sentence with it, then the word again.', 'Babasahin ng nakatatanda ang bawat salita mula sa susi sa pagwawasto, isang maikling pangungusap na gamit ito, saka muli ang salita.')}</p>
          {version?.clues && <p class="note">{tr('Use the letter clue. Each dot stands for a missing letter.', 'Gamitin ang titik bilang gabay. Bawat tuldok ay isang nawawalang titik.')}</p>}
          {difficulty === 'challenge' && <p class="note">{tr(`Use words ${focus} in sentences aloud.`, `Gamitin sa pangungusap nang pasalita ang mga salita bilang ${focus}.`)}</p>}
          <ol class={'sp-test' + (version?.clues ? ' ws-clues' : '')}>{items.map((_, i) => <li key={i}><b>{i + 1}.</b>{version?.clues && <span>{version.clues[i]}</span>}<SpellLine /></li>)}</ol>
        </article>
      ) : (
        <>
        <article class="sheet ws">
          {head}
          {!apart && rules}
          {story && (
            <>
              <h2>{tr('Use the bar model. Gamitin ang modelong bar.', 'Gamitin ang modelong bar.')}</h2>
              <p>{version ? tr(story.en, story.fil) : tr(`${story.en} ${story.fil}`, skill.lesson === 'bar-add'
                ? `May ${story.a} mangga si Ana. Binigyan siya ni Lola ng ${story.b} pa. Ilan lahat?`
                : `May ${story.a} mangga. Kumain si Kuya ng ${story.b}. Ilan ang natira?`)}</p>
              <p>{tr('Look at the bar model. Write the number sentence and the answer.', 'Tingnan ang modelong bar. Isulat ang pangungusap na pamilang at ang sagot.')}</p>
              <div class="wsbar"><Bar a={story.a} b={story.b} add={skill.lesson === 'bar-add'} whole={lesson === 'bar-add' ? '?' : String(story.a)} /></div>
              <p class="wsline">_____ {skill.lesson === 'bar-add' ? '+' : '−'} _____ = _____</p>
            </>
          )}
          <h2>{directions}</h2>
          {difficulty === 'challenge' && <p class="note">{young || lesson === 'trace'
            ? tr(`Do numbers ${focus} again from memory after you finish.`, `Ulitin nang walang kopya ang bilang ${focus} pagkatapos.`)
            : tr(`Explain how you got answers ${focus} to a partner or teacher.`, `Ipaliwanag sa kaklase o guro kung paano mo sinagot ang bilang ${focus}.`)}</p>}
          {difficulty === 'easy' && !allChoices && <p class="note">{tr('Work through one example with a grown-up before starting. Cover the other rows and try one question at a time.', 'Magsanay muna ng isang halimbawa kasama ng nakatatanda. Takpan ang ibang hanay at sagutin nang paisa-isa.')}</p>}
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
                      {it.data.study ? <Observation study={it.data.study} options={it.options} /> :
                        it.data.promptOnPaper ? <span class="ws-situation">{it.data.promptOnPaper}</span> :
                        E.print ? E.print(it, lang) : E.text(it)}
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
          {version?.forms && <p><b>{tr('Tracing rows', 'Mga hanay')}</b> · {version.forms.join(' → ')}</p>}
          {difficulty === 'challenge' && !traceOnly && <p>{tr(`After marking, check the extra oral or memory task for numbers ${focus} separately.`, `Pagkatapos magwasto, suriin nang hiwalay ang dagdag na gawain para sa bilang ${focus}.`)}</p>}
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
    </Version.Provider>
  )
}
