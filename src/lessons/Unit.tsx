import { useCopy } from '../Language'
// The unit loop from the curriculum map (docs/CURRICULUM.md, "Mastery model"):
// quick check → learn → practice → unit test → passed, or reteach the missed items and try again.
// Every playable skill runs through it, so a new skill only needs an engine (see engines.ts).
import { useEffect, useState } from 'preact/hooks'
import { HelperFeedback, HelperResult } from '../Helpers'
import { useHelperAnswer } from '../HelperReactions'
import { level, masterOf, MASTERED, passOf, PASS, percent, REVIEW_DAYS, sizesFor, typedTests, weeklyTest } from '../lib/mastery'
import { lessonContent } from '../lib/packs'
import { dueReviews, everPassed, markPassed, reviewDone } from '../lib/review'
import { isYoung, SKILLS, skillById, type Skill } from '../lib/skills'
import { speak } from '../lib/speak'
import { recordAnswer, getLearner, learnerStage } from '../lib/store'
import { engineFor } from './engines'
import { AnswerTools } from './Answer'
import { Choices, LessonBar, shuffle, type Engine, type Item, type Mode } from './parts'

interface Result { item: Item; ok: boolean }
type Phase = 'check' | 'checked' | 'learn' | 'practice' | 'ready' | 'test' | 'result'

/** A negative answer is shown with a true minus sign (−6), as the lessons print it. */
const shown = (v: unknown) => (typeof v === 'number' && v < 0 ? `−${-v}` : String(v))

export function Unit({ skill, content, onExit }: { skill: Skill; content: any; onExit: () => void }) {
  const E = engineFor(skill)!
  // A unit already passed skips the quick check and goes straight to learning and practice.
  const [phase, setPhase] = useState<Phase>(() => (everPassed(skill.id) ? 'learn' : 'check'))
  const [n, setN] = useState(0)
  const [results, setResults] = useState<Result[]>([])
  const [focus, setFocus] = useState<Item>()
  const go = (p: Phase) => { setPhase(p); setN(n + 1) }
  const size = sizesFor(skill.stage)
  const right = results.filter(r => r.ok).length
  const pct = percent(right, results.length)

  if (phase === 'check' || phase === 'practice' || phase === 'test') {
    const count = phase === 'check' ? size.check : phase === 'practice' ? size.practice : size.test
    // Young learners and the grown-up beside them see friendlier names for the same steps.
    const young = isYoung(skill.stage)
    const label = phase === 'check' ? (young ? 'Warm-up' : 'Quick check') : phase === 'practice' ? (young ? 'Play' : 'Practice') : (young ? 'Show me' : 'Unit test')
    return (
      <Round key={n} engine={E} items={E.items(skill, content, count)} mode={phase} label={label} young={young} typed={phase === 'test' && typedTests(skill.stage)} onExit={onExit}
        onDone={rs => {
          setResults(rs)
          if (phase === 'test' && percent(rs.filter(r => r.ok).length, rs.length) >= PASS) markPassed(skill.id)
          go(phase === 'check' ? 'checked' : phase === 'practice' ? 'ready' : 'result')
        }} />
    )
  }

  let body
  if (phase === 'learn') {
    body = <E.Learn key={n} skill={skill} content={content} focus={focus} onDone={() => go('practice')} />
  } else if (phase === 'checked') {
    const skip = pct >= MASTERED
    body = (
      <div class="stage done">
        <HelperResult />
        <h3>{skip ? 'You already know this!' : 'Thanks! Now we know where to start.'}</h3>
        <p>{right} of {results.length} right on the quick check.</p>
        <p>{skip ? 'You can skip straight to the unit test.' : 'Let’s learn it together, then practice.'}</p>
        <div class="btns next">
          {skip && <button class="btn" onClick={() => go('test')}>Skip to the unit test</button>}
          <button class={'btn' + (skip ? ' alt' : '')} onClick={() => go('learn')}>{skip ? 'Learn it first' : 'Let’s learn'}</button>
        </div>
      </div>
    )
  } else if (phase === 'ready') {
    body = (
      <div class="stage done">
        <HelperResult />
        <h3>Ready for the unit test?</h3>
        <p>{right} of {results.length} right on the first try in practice.</p>
        <p>{size.test} new questions. Get {passOf(size.test)} right to pass and open the next skill.</p>
        {typedTests(skill.stage) && <p class="note">Questions with a number answer have no choices on the test: type or say your answer.</p>}
        <div class="btns next">
          <button class="btn" onClick={() => go('test')}>Start the test</button>
          <button class="btn alt" onClick={() => go('practice')}>Practice more</button>
        </div>
      </div>
    )
  } else {
    const lv = level(pct)
    const missed = results.filter(r => !r.ok)
    const list = SKILLS.filter(s => s.subject === skill.subject)
    const after = list[list.indexOf(skill) + 1]
    body = (
      <div class="stage done">
        <HelperResult />
        <h3>{lv === 'mastered' ? 'Mastered! Magaling!' : lv === 'passed' ? 'Passed! Kaya mo!' : 'Not yet. Kaya mo yan!'}</h3>
        <div class="eq">{right} / {results.length}</div>
        <p>
          {lv === 'mastered' ? `${skill.title} is mastered.${after ? ` Try the next level up: ${after.title}.` : ''}`
            : lv === 'passed' ? `${skill.title} is passed, so the next skill is open. Get ${masterOf(size.test)} right next time to master it.`
              : `You need ${passOf(size.test)} right to pass. Let’s look again at the ones you missed.`}
        </p>
        {lv !== 'learning' && <p class="note">It comes back for a short review in about {REVIEW_DAYS[0]} day, so it sticks.</p>}
        {missed.length > 0 && (
          <ul class="missed" aria-label="Questions to look at again">
            {missed.map((r, i) => <li key={i}><span>{E.text(r.item)}</span> <b>{shown(r.item.answer)}</b></li>)}
          </ul>
        )}
        <div class="btns next">
          {lv === 'learning'
            ? <button class="btn" onClick={() => { setFocus(missed[0]?.item); go('learn') }}>Learn it again</button>
            : <button class="btn" onClick={onExit}>Back to my road</button>}
          {lv === 'learning' ? <button class="btn alt" onClick={onExit}>Back to my road</button>
            : lv === 'passed' && <button class="btn alt" onClick={() => go('practice')}>Practice more</button>}
        </div>
      </div>
    )
  }
  const steps: Phase[] = ['check', 'learn', 'practice', 'test', 'result']
  const at = phase === 'checked' ? 1 : phase === 'ready' ? 3 : steps.indexOf(phase)
  return (
    <>
      <LessonBar step={at} of={steps.length - 1} onExit={onExit} label={phase === 'learn' ? (focus ? 'Learn again' : 'Learn') : undefined} />
      <div class="les">{body}</div>
    </>
  )
}

/** One round of questions. Practice lets the child try again with a hint; checks, tests and reviews take the first answer and record it. */
/** `typed`: a question with a number answer that can be typed shows no choices, so it has to be worked out, not picked. */
export function Round({ engine: E, items, mode, label, young, typed, onDone, onExit, exitLabel }: { engine: Engine; items: Item[]; mode: Mode; label: string; young?: boolean; typed?: boolean; onDone: (r: Result[]) => void; onExit: () => void; exitLabel?: string }) {
  const { tr } = useCopy()
  const [list] = useState(items)
  const [i, setI] = useState(0)
  const reactToAnswer = useHelperAnswer(i)
  const [picked, setPicked] = useState<(string | number)[]>([])
  const [results, setResults] = useState<Result[]>([])
  // The child chose to answer with the choices instead of the engine's own way (tracing).
  const [skipped, setSkipped] = useState(false)
  // Keyboard and screen reader users land on the first choice after skipping.
  useEffect(() => { if (skipped) document.querySelector<HTMLButtonElement>('.les .ans button')?.focus() }, [skipped])
  const it = list[i]
  const graded = mode !== 'practice'
  const over = graded ? picked.length > 0 : picked.includes(it.answer)
  function pick(v: string | number) {
    if (!picked.length) {
      const ok = v === it.answer
      if (graded) recordAnswer(it.skill, ok)
      setResults([...results, { item: it, ok }])
    }
    setPicked([...picked, v])
    const right = v === it.answer
    reactToAnswer(right)
    // Pre-readers hear how they did, since they can't read the words below. A wrong answer in a check or test gets no sound.
    if (young) { if (right) speak(picked.length ? 'Magaling!' : 'Tama!', 'fil'); else if (!graded) speak('Subukan ulit.', 'fil'); return }
    const said = E.speakOption ? E.speakOption(v, it) : it.options.includes(v) ? [String(v), it.data?.lang] as const : null
    // A typed answer may be any word or number: only say aloud the ones that have a recorded clip.
    if (said) speak(said[0], said[1])
  }
  const say = !picked.length ? ''
    : picked[0] === it.answer ? tr('That’s right!', 'Tama!')
      : picked.includes(it.answer) ? tr('Yes, that’s it.', 'Oo, iyan nga!')
        : graded ? tr(`Good try! The answer is ${shown(it.answer)}.`, `Salamat sa pagsubok! Ang sagot ay ${shown(it.answer)}.`)
          : tr('You can do it! ', 'Kaya mo ’yan! ') + E.hint(it, skipped)
  const last = i === list.length - 1
  const input = E.input?.(it) ?? {}
  const noChoices = (!!input.only && !!input.type) || (!!typed && graded && input.type === 'number' && typeof it.answer === 'number')
  const act = input.draw && E.Act && !skipped
  return (
    <>
      <LessonBar step={i + (over ? 1 : 0)} of={list.length} onExit={onExit} exitLabel={exitLabel} label={`${label} ${i + 1}/${list.length}`} />
      <div class="les">
        <div class="stage">
          {mode === 'check' && i === 0 && !picked.length && <p class="note">A quick check first. It’s OK not to know yet.</p>}
          <E.Ask key={i} item={it} mode={mode} picking={skipped} />
          {act && E.Act ? <E.Act key={i} item={it} mode={mode} done={over} onAnswer={pick} onSkip={() => setSkipped(true)} />
            : !noChoices && <Choices options={it.options} answer={it.answer} picked={picked} onPick={pick} reveal={graded} render={E.option ? (v => E.option!(v, it)) : undefined} />}
          {!over && <AnswerTools key={i} item={it} input={input} open={noChoices} onAnswer={pick} />}
          {noChoices && over && <p class="typed-ans">Your answer: <b>{shown(picked[0])}</b></p>}
          <HelperFeedback message={say} subject={skillById(it.skill)?.subject}/>
          {over && <button class="btn next" onClick={() => { if (last) onDone(results); else { setI(i + 1); setPicked([]); setSkipped(false) } }}>{last ? 'Finish' : 'Next'}</button>}
        </div>
      </div>
    </>
  )
}

/** Any engine can show any item: each question is drawn by the engine that made it. */
const mixed = (items: Item[]): Engine => ({
  items: () => items,
  Ask: p => { const E = engineFor(skillById(p.item.skill)!)!; return <E.Ask {...p} /> },
  hint: (it, picking) => engineFor(skillById(it.skill)!)!.hint(it, picking),
  text: it => engineFor(skillById(it.skill)!)!.text(it),
  sheet: { how: '', blank: false },
  option: (v, it) => { const E = engineFor(skillById(it.skill)!)!; return E.option ? E.option(v, it) : <>{v}</> },
  speakOption: (v, it) => { const E = engineFor(skillById(it.skill)!)!; return E.speakOption ? E.speakOption(v, it) : [String(v), it.data?.lang ?? 'en'] },
  input: it => engineFor(skillById(it.skill)!)!.input?.(it) ?? {},
  Act: p => { const E = engineFor(skillById(p.item.skill)!)!; return E.Act ? <E.Act {...p} /> : <></> },
  Learn: () => <></>,
})

/** Mixed review of the skills that are due: a few questions each. */
export function Review({ onExit }: { onExit: () => void }) {
  const [items] = useState(() => shuffle(dueReviews().filter(id => skillById(id)?.stage === learnerStage(getLearner())).slice(0, 3).flatMap(id => {
    const s = skillById(id); const content = lessonContent(id); const E = s && engineFor(s)
    return s && E && content ? E.items(s, content, sizesFor(s.stage).review) : []
  })))
  const [results, setResults] = useState<Result[] | null>(null)
  if (!items.length) {
    return <div class="les"><div class="stage"><h3>Nothing to review right now</h3><p>Reviews need this week’s lessons on the phone.</p><button class="btn next" onClick={onExit}>Back to my road</button></div></div>
  }
  if (!results) {
    return <Round engine={mixed(items)} items={items} mode="review" label="Review" young={items.some(it => isYoung(skillById(it.skill)!.stage))} onExit={onExit} onDone={rs => {
      for (const id of new Set(rs.map(r => r.item.skill))) reviewDone(id, rs.every(r => r.item.skill !== id || r.ok))
      setResults(rs)
    }} />
  }
  const right = results.filter(r => r.ok).length
  return (
    <>
      <LessonBar step={1} of={1} onExit={onExit} />
      <div class="les">
        <div class="stage done">
          <HelperResult />
          <h3>{right === results.length ? 'Still remembered! Magaling!' : 'Good review!'}</h3>
          <div class="eq">{right} / {results.length}</div>
          <p>{right === results.length ? 'These skills come back again later, with a longer wait.' : 'The ones you missed come back tomorrow for another look.'}</p>
          <button class="btn next" onClick={onExit}>Back to my road</button>
        </div>
      </div>
    </>
  )
}

// The weekly test (Grade 4 and up): once every skill in a week's pack is passed, a mixed test of the
// test length for this level. Half the questions are on this week's skills, half on earlier ones,
// so older skills keep being checked. Answers count towards each skill's score like any test.
const WEEKLY_KEY = 'mm.weekly'
type WeeklyResult = { at: number; right: number; of: number }
const weeklyResults = (): Record<string, WeeklyResult> => { try { return JSON.parse(localStorage.getItem(WEEKLY_KEY) ?? '{}') } catch { return {} } }
const weekOf = (pack: string) => Number(/week(\d+)/.exec(pack)?.[1] ?? 0)

/** The pack whose weekly test is due for this subject and level, or null. Needs at least two passed skills. */
export function weeklyDue(stage: Skill['stage'], subject: Skill['subject']): { pack: string; week: number; skills: string[] } | null {
  if (!weeklyTest(stage)) return null
  const list = SKILLS.filter(s => s.stage === stage && s.subject === subject && s.lesson && s.pack)
  const passed = list.filter(s => everPassed(s.id))
  if (passed.length < 2) return null
  // The latest week in which every skill is passed.
  const packs = [...new Set(list.map(s => s.pack!))]
  const done = packs.filter(p => list.filter(s => s.pack === p).every(s => everPassed(s.id)))
  const pack = done.sort((a, b) => weekOf(a) - weekOf(b)).at(-1)
  if (!pack || !lessonContent(list.find(s => s.pack === pack)!.id)) return null
  const r = weeklyResults()[pack]
  if (r && percent(r.right, r.of) >= PASS) return null
  return { pack, week: weekOf(pack), skills: passed.map(s => s.id) }
}

export function WeeklyTest({ stage, subject, onExit }: { stage: Skill['stage']; subject: Skill['subject']; onExit: () => void }) {
  const [due] = useState(() => weeklyDue(stage, subject))
  const [items] = useState(() => {
    if (!due) return []
    const n = sizesFor(stage).test
    const now = due.skills.filter(id => skillById(id)!.pack === due.pack)
    // Earlier skills: the most recent four, so the test stays on this term's work.
    const before = due.skills.filter(id => skillById(id)!.pack !== due.pack).slice(-4)
    const share = (ids: string[], total: number) => ids.flatMap((id, i) => {
      const s = skillById(id)!; const E = engineFor(s); const c = lessonContent(id)
      const k = Math.floor(total / ids.length) + (i < total % ids.length ? 1 : 0)
      return E && c && k ? E.items(s, c, k) : []
    })
    const half = before.length ? Math.ceil(n / 2) : n
    return shuffle([...share(now, half), ...share(before, n - half)])
  })
  const [results, setResults] = useState<Result[] | null>(null)
  if (!due || !items.length) {
    return <div class="les"><div class="stage"><h3>No weekly test right now</h3><p>It opens when every skill of a week is passed, and needs that week's lessons on the phone.</p><button class="btn next" onClick={onExit}>Back to my road</button></div></div>
  }
  if (!results) {
    return <Round engine={mixed(items)} items={items} mode="test" label={`Week ${due.week} test`} typed={typedTests(stage)} onExit={onExit} onDone={rs => {
      const right = rs.filter(r => r.ok).length
      try { localStorage.setItem(WEEKLY_KEY, JSON.stringify({ ...weeklyResults(), [due.pack]: { at: Date.now(), right, of: rs.length } })) } catch { /* full */ }
      setResults(rs)
    }} />
  }
  const right = results.filter(r => r.ok).length
  const ok = percent(right, results.length) >= PASS
  // Each skill's share of this test, weakest first.
  const by = [...new Set(results.map(r => r.item.skill))].map(id => {
    const mine = results.filter(r => r.item.skill === id)
    return { id, right: mine.filter(r => r.ok).length, of: mine.length }
  }).sort((a, b) => a.right / a.of - b.right / b.of)
  return (
    <>
      <LessonBar step={1} of={1} onExit={onExit} />
      <div class="les">
        <div class="stage done">
          <HelperResult />
          <h3>{ok ? `Week ${due.week} test passed! Magaling!` : 'Not yet. Kaya mo yan!'}</h3>
          <div class="eq">{right} / {results.length}</div>
          <p>{ok ? 'You still know this week’s skills and the ones before.' : `You need ${passOf(results.length)} right. Practice the skills below, then take it again.`}</p>
          <ul class="missed" aria-label="Score by skill">
            {by.map(b => <li key={b.id}><span>{skillById(b.id)!.title}</span> <b>{b.right} / {b.of}</b></li>)}
          </ul>
          <button class="btn next" onClick={onExit}>Back to my road</button>
        </div>
      </div>
    </>
  )
}
