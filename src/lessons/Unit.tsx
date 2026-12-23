import { useLessonSession } from './session'
import { useCopy } from '../Language'
// The unit loop from the curriculum map (docs/CURRICULUM.md, "Mastery model"):
// quick check → learn → practice → unit test → passed, or reteach the missed items and try again.
// Every playable skill runs through it, so a new skill only needs an engine (see engines.ts).
import { useEffect, useState } from 'preact/hooks'
import { HelperFeedback, HelperResult, useHelperFeedback } from '../Helpers'
import { useHelperAnswer } from '../HelperReactions'
import { MASTERED, passOf, PASS, percent, sizesFor, typedTests, weeklyTest } from '../lib/mastery'
import { complete, formId, perfectForm } from '../lib/progression'
import { lessonContent } from '../lib/packs'
import { dueReviews, everPassed, markPassed, reviewDone } from '../lib/review'
import { isYoung, SKILLS, skillById, type Skill } from '../lib/skills'
import { speak, speakAll, stopSpeaking } from '../lib/speak'
import { getTests, savePerfect, scheduleSync, recordAnswer, getLearner, learnerStage } from '../lib/store'
import { engineFor } from './engines'
import { AnswerTools } from './Answer'
import { Choices, LessonBar, shown, shuffle, type Engine, type Item, type Mode } from './parts'

interface Result { item: Item; ok: boolean }
type Phase = 'check' | 'checked' | 'learn' | 'practice' | 'ready' | 'test' | 'result'

export function Unit({ skill, content, practice, onExit }: { practice?: boolean; skill: Skill; content: any; onExit: () => void }) {
  const { tr, lang } = useCopy()
  const E = engineFor(skill)!
  const [tests, setTests] = useState(getTests)
  const earned = tests[skill.id]?.length ?? 0
  const done = complete(tests, skill.id)
  const [phase, setPhase] = useState<Phase>(() => practice ? 'practice' : done ? 'learn' : earned ? 'ready' : 'check')
  const [n, setN] = useState(0)
  const [results, setResults] = useState<Result[]>([])
  const [focus, setFocus] = useState<Item>()
  const go = (p: Phase) => { setPhase(p); setN(n + 1) }
  const size = sizesFor(skill.stage)
  const right = results.filter(r => r.ok).length
  const pct = percent(right, results.length)

  if (phase === 'check' || phase === 'practice' || phase === 'test') {
    const count = phase === 'check' ? size.check : phase === 'practice' ? size.practice : size.test
    let items = E.items(skill, content, count)
    if (phase === 'test' && earned === 1) {
      for (let i = 0; i < 12 && tests[skill.id].includes(formId(skill.id, items)); i++) {
        items = E.items(skill, content, count)
      }
    }
    // Young learners and the grown-up beside them see friendlier names for the same steps.
    const young = isYoung(skill.stage)
    const label = phase === 'check' ? (young ? tr('Warm-up', 'Panimula') : tr('Quick check', 'Maikling pagsusulit')) : phase === 'practice' ? (young ? tr('Play', 'Maglaro') : tr('Practice', 'Pagsasanay')) : (young ? tr('Show me', 'Ipakita sa akin') : tr('Unit test', 'Pagsusulit sa aralin'))
    return (
      <Round key={n} engine={E} items={items} mode={phase} label={label} young={young} typed={phase === 'test' && typedTests(skill.stage)} onExit={onExit}
        onDone={rs => {
          setResults(rs)
          const form = perfectForm(skill.id, phase, rs)
          if (form && !done) {
            const updated = savePerfect(skill.id, form)
            setTests(updated)
            if (complete(updated, skill.id)) markPassed(skill.id)
          }
          go(phase === 'check' ? 'checked' : phase === 'practice' ? 'ready' : 'result')
        }} />
    )
  }

  const progress = <p>{tr(`Perfect tests: ${earned} of 2. Get ${size.test} of ${size.test} on two different unit tests to finish this unit.`, `Perpektong pagsusulit: ${earned} sa 2. Kumuha ng ${size.test} sa ${size.test} sa dalawang magkaibang pagsusulit para matapos ang aralin.`)}</p>
  let body
  if (phase === 'learn') {
    body = <E.Learn key={n} skill={skill} content={content} focus={focus} onDone={() => go('practice')} />
  } else if (phase === 'checked') {
    const skip = pct >= MASTERED
    body = (
      <div class="stage done">
        <HelperResult />
        <h3>{skip ? tr('You already know this!', 'Alam mo na ito!') : tr('Thanks! Now we know where to start.', 'Salamat! Alam na natin kung saan magsisimula.')}</h3>
        <p>{right} {tr('of', 'sa')} {results.length} {tr('right on the quick check.', 'ang tama sa maikling pagsusulit.')}</p>
        <p>{skip ? tr('You can skip straight to the unit test.', 'Puwede ka nang dumiretso sa pagsusulit sa aralin.') : tr('Let’s learn it together, then practice.', 'Pag-aralan natin ito at saka magsanay.')}</p>
        <div class="btns next">
          {skip && <button class="btn" onClick={() => go('test')}>{tr('Skip to the unit test', 'Dumiretso sa pagsusulit')}</button>}
          <button class={'btn' + (skip ? ' alt' : '')} onClick={() => go('learn')}>{skip ? tr('Learn it first', 'Mag-aral muna') : tr('Let’s learn', 'Mag-aral tayo')}</button>
        </div>
      </div>
    )
  } else if (phase === 'ready') {
    body = (
      <div class="stage done">
        <HelperResult />
        <h3>{tr('Ready for the unit test?', 'Handa ka na ba sa pagsusulit?')}</h3>
        {results.length > 0 && <p>{right} {tr('of', 'sa')} {results.length} {tr('right on the first try in practice.', 'ang tama sa unang subok sa pagsasanay.')}</p>}
        {done ? <p>{tr('This unit is complete. Practice or take another test anytime.', 'Tapos na ang aralin. Puwede ka pa ring magsanay o kumuha ng pagsusulit.')}</p> : progress}
        {typedTests(skill.stage) && <p class="note">{tr('Questions with a number answer have no choices on the test: type or say your answer.', 'Kung numero ang sagot, walang pagpipilian. I-type o sabihin ang sagot mo.')}</p>}
        <div class="btns next">
          <button class="btn" onClick={() => go('test')}>{tr('Start the test', 'Simulan ang pagsusulit')}</button>
          <button class="btn alt" onClick={() => go('practice')}>{tr('Practice more', 'Magsanay pa')}</button>
        </div>
      </div>
    )
  } else {
    const missed = results.filter(r => !r.ok)
    const perfect = !!perfectForm(skill.id, 'test', results)
    body = (
      <div class="stage done">
        <HelperResult />
        <h3>{perfect ? done ? tr('Unit complete! Magaling!', 'Tapos na ang aralin! Magaling!') : tr('Perfect score!', 'Perpektong marka!') : tr('Let’s try again!', 'Subukan natin muli!')}</h3>
        <div class="eq">{right} / {results.length}</div>
        {done ? <p>{tr('Two perfect tests! You can move on or keep practicing.', 'Dalawang perpektong pagsusulit! Puwede kang magpatuloy o magsanay pa.')}</p> : progress}
        {done && <p class="note">{tr('Watch for a short review on your road.', 'Abangan ang maikling balik-aral sa mga aralin mo.')}</p>}
        {missed.length > 0 && (
          <ul class="missed" aria-label={tr('Questions to look at again', 'Mga tanong na babalikan')}>
            {missed.map((r, i) => <li key={i}><span>{E.text(r.item)}</span> <b>{shown(r.item.answer, r.item, lang)}</b></li>)}
          </ul>
        )}
        <div class="btns next">
          {missed.length > 0 && <button class="btn" onClick={() => { setFocus(missed[0].item); go('learn') }}>{tr('Review mistakes', 'Balikan ang mga mali')}</button>}
          {!done && <button class={'btn' + (perfect ? '' : ' alt')} onClick={() => go('test')}>{tr('Take another test', 'Kumuha ng panibagong pagsusulit')}</button>}
          <button class={'btn' + (done ? '' : ' alt')} onClick={onExit}>{tr('Back to my road', 'Bumalik sa mga aralin ko')}</button>
          <button class="btn alt" onClick={() => go('practice')}>{tr('Practice more', 'Magsanay pa')}</button>
        </div>
      </div>
    )
  }
  const steps: Phase[] = ['check', 'learn', 'practice', 'test', 'result']
  const at = phase === 'checked' ? 1 : phase === 'ready' ? 3 : steps.indexOf(phase)
  return (
    <>
      <LessonBar step={at} of={steps.length - 1} onExit={onExit} label={phase === 'learn' ? (focus ? tr('Learn again', 'Mag-aral muli') : tr('Learn', 'Mag-aral')) : undefined} />
      <div class="les">{body}</div>
    </>
  )
}

/** One round of questions. Practice lets the child try again with a hint; checks, tests and reviews take the first answer and record it. */
/** `typed`: a question with a number answer that can be typed shows no choices, so it has to be worked out, not picked. */
export function Round({ engine: E, items, mode, label, young, typed, onDone, onExit, exitLabel }: { engine: Engine; items: Item[]; mode: Mode; label: string; young?: boolean; typed?: boolean; onDone: (r: Result[]) => void; onExit: () => void; exitLabel?: string }) {
  const { tr, lang } = useCopy()
  const [list] = useState(items)
  const [i, setI] = useState(0)
  const focusMode = useLessonSession()?.focus
  const reactToAnswer = useHelperAnswer(i)
  const feedback = useHelperFeedback()
  useEffect(() => stopSpeaking, [i])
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
    if (focusMode) { stopSpeaking(); return }
    reactToAnswer(right)
    // A graded miss ends the question, so don't invite the child to try it again.
    const reply = right ? feedback?.cheer : !graded ? feedback?.encourage : null
    if (young) {
      if (reply) speakAll([reply])
      else if (right) speak(tr('Good job!', picked.length ? 'Magaling!' : 'Tama!'), lang)
      else if (!graded) speak(tr('Try again.', 'Subukan ulit.'), lang)
      return
    }
    const said = E.speakOption ? E.speakOption(v, it) : it.options.includes(v) ? [String(v), it.data?.lang] as const : null
    // A typed answer may be any word or number: only say aloud the ones that have a recorded clip.
    if (said || reply) speakAll([...(said ? [said] : []), ...(reply ? [reply] : [])])
  }
  const say = !picked.length ? ''
    : feedback && picked.includes(it.answer) ? feedback.cheer.text
    : picked[0] === it.answer ? tr('That’s right!', 'Tama!')
      : picked.includes(it.answer) ? tr('Yes, that’s it.', 'Oo, iyan nga!')
        : graded ? tr(`Good try! The answer is ${shown(it.answer)}.`, `Salamat sa pagsubok! Ang sagot ay ${shown(it.answer, it, lang)}.`)
          : (feedback?.encourage.text ?? tr('You can do it!', 'Kaya mo ’yan!')) + ' ' + E.hint(it, skipped, lang)
  const last = i === list.length - 1
  const input = E.input?.(it) ?? {}
  const noChoices = (!!input.only && !!input.type) || (!!typed && graded && input.type === 'number' && typeof it.answer === 'number')
  const act = input.draw && E.Act && !skipped
  return (
    <>
      <LessonBar step={i + (over ? 1 : 0)} of={list.length} onExit={onExit} exitLabel={exitLabel} label={`${label} ${i + 1}/${list.length}`} />
      <div class="les">
        <div class="stage">
          {mode === 'check' && i === 0 && !picked.length && <p class="note">{tr('A quick check first. It’s OK not to know yet.', 'Maikling pagsusulit muna. Ayos lang kung hindi mo pa alam.')}</p>}
          <E.Ask key={i} item={it} mode={mode} picking={skipped} />
          {act && E.Act ? <E.Act key={i} item={it} mode={mode} done={over} onAnswer={pick} onSkip={() => setSkipped(true)} />
            : !noChoices && <Choices options={it.options} answer={it.answer} picked={picked} onPick={pick} reveal={graded} render={E.option ? (v => E.option!(v, it)) : undefined} />}
          {!over && <AnswerTools key={i} item={it} input={input} open={noChoices} onAnswer={pick} />}
          {noChoices && over && <p class="typed-ans">{tr('Your answer:', 'Sagot mo')} <b>{shown(picked[0])}</b></p>}
          <HelperFeedback message={say} subject={skillById(it.skill)?.subject}/>
          {over && <button class="btn next" onClick={() => { if (last) onDone(results); else { setI(i + 1); setPicked([]); setSkipped(false) } }}>{last ? tr('Finish', 'Tapusin') : tr('Next', 'Susunod')}</button>}
        </div>
      </div>
    </>
  )
}

/** Any engine can show any item: each question is drawn by the engine that made it. */
const mixed = (items: Item[]): Engine => ({
  items: () => items,
  Ask: p => { const E = engineFor(skillById(p.item.skill)!)!; return <E.Ask {...p} /> },
  hint: (it, picking, ui) => engineFor(skillById(it.skill)!)!.hint(it, picking, ui),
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
  const { tr } = useCopy()
  const [items] = useState(() => shuffle(dueReviews().filter(id => skillById(id)?.stage === learnerStage(getLearner())).slice(0, 3).flatMap(id => {
    const s = skillById(id); const content = lessonContent(id); const E = s && engineFor(s)
    return s && E && content ? E.items(s, content, sizesFor(s.stage).review) : []
  })))
  const [results, setResults] = useState<Result[] | null>(null)
  if (!items.length) {
    return <div class="les"><div class="stage"><h3>{tr('Nothing to review right now', 'Wala pang babalikan ngayon')}</h3><p>{tr('Reviews need this week’s lessons on the phone.', 'Kailangan sa telepono ang mga aralin ngayong linggo para makapagbalik-aral.')}</p><button class="btn next" onClick={onExit}>{tr('Back to my road', 'Bumalik sa mga aralin ko')}</button></div></div>
  }
  if (!results) {
    return <Round engine={mixed(items)} items={items} mode="review" label={tr('Review', 'Balik-aral')} young={items.some(it => isYoung(skillById(it.skill)!.stage))} onExit={onExit} onDone={rs => {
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
          <h3>{right === results.length ? tr('Still remembered! Magaling!', 'Naalala mo pa! Magaling!') : tr('Good review!', 'Magaling ang pagbabalik-aral mo!')}</h3>
          <div class="eq">{right} / {results.length}</div>
          <p>{right === results.length ? tr('These skills come back again later, with a longer wait.', 'Babalikan natin ang mga kasanayang ito pagkaraan ng mas mahabang panahon.') : tr('The ones you missed come back tomorrow for another look.', 'Babalikan natin bukas ang mga tanong na mali ang sagot.')}</p>
          <button class="btn next" onClick={onExit}>{tr('Back to my road', 'Bumalik sa mga aralin ko')}</button>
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
  const { tr, skillTitle } = useCopy()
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
    return <div class="les"><div class="stage"><h3>{tr('No weekly test right now', 'Wala pang lingguhang pagsusulit')}</h3><p>{tr('It opens when every skill of a week is passed, and needs that week\'s lessons on the phone.', 'Magbubukas ito kapag naipasa na ang lahat ng aralin sa isang linggo at nasa telepono ang mga aralin.')}</p><button class="btn next" onClick={onExit}>{tr('Back to my road', 'Bumalik sa mga aralin ko')}</button></div></div>
  }
  if (!results) {
    return <Round engine={mixed(items)} items={items} mode="test" label={tr(`Week ${due.week} test`, `Pagsusulit sa linggo ${due.week}`)} typed={typedTests(stage)} onExit={onExit} onDone={rs => {
      const right = rs.filter(r => r.ok).length
      try { localStorage.setItem(WEEKLY_KEY, JSON.stringify({ ...weeklyResults(), [due.pack]: { at: Date.now(), right, of: rs.length } })); scheduleSync() } catch { /* full */ }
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
          <h3>{ok ? tr(`Week ${due.week} test passed! Magaling!`, `Pumasa ka sa pagsusulit sa linggo ${due.week}! Magaling!`) : tr('Not yet. Kaya mo yan!', 'Hindi pa. Kaya mo ’yan!')}</h3>
          <div class="eq">{right} / {results.length}</div>
          <p>{ok ? tr('You still know this week’s skills and the ones before.', 'Naalala mo pa ang mga aralin sa linggong ito at sa mga nakaraang linggo.') : tr(`You need ${passOf(results.length)} right. Practice the skills below, then take it again.`, `Kailangan ng ${passOf(results.length)} tamang sagot. Magsanay sa mga kasanayan sa ibaba at subukan muli.`)}</p>
          <ul class="missed" aria-label={tr('Score by skill', 'Iskor sa bawat kasanayan')}>
            {by.map(b => <li key={b.id}><span>{skillTitle(skillById(b.id)!)}</span> <b>{b.right} / {b.of}</b></li>)}
          </ul>
          <button class="btn next" onClick={onExit}>{tr('Back to my road', 'Bumalik sa mga aralin ko')}</button>
        </div>
      </div>
    </>
  )
}
