// The unit loop from the curriculum map (docs/CURRICULUM.md, "Mastery model"):
// quick check → learn → practice → unit test → passed, or reteach the missed items and try again.
// Every playable skill runs through it, so a new skill only needs an engine (see engines.ts).
import { useState } from 'preact/hooks'
import { Cat } from '../Art'
import { level, MASTERED, PASS, percent, PRACTICE_ITEMS, QUICK_CHECK, REVIEW_DAYS, TEST_ITEMS } from '../lib/mastery'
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
  const right = results.filter(r => r.ok).length
  const pct = percent(right, results.length)

  if (phase === 'check' || phase === 'practice' || phase === 'test') {
    const size = phase === 'check' ? QUICK_CHECK : phase === 'practice' ? PRACTICE_ITEMS : TEST_ITEMS
    // Young learners and the grown-up beside them see friendlier names for the same steps.
    const young = isYoung(skill.stage)
    const label = phase === 'check' ? (young ? 'Warm-up' : 'Quick check') : phase === 'practice' ? (young ? 'Play' : 'Practice') : (young ? 'Show me' : 'Unit test')
    return (
      <Round key={n} engine={E} items={E.items(skill, content, size)} mode={phase} label={label} young={young} onExit={onExit}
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
        <Cat size={96} />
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
        <Cat size={96} />
        <h3>Ready for the unit test?</h3>
        <p>{right} of {results.length} right on the first try in practice.</p>
        <p>{TEST_ITEMS} new questions. Get {Math.ceil((TEST_ITEMS * PASS) / 100)} right to pass and open the next skill.</p>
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
        <Cat size={96} />
        <h3>{lv === 'mastered' ? 'Mastered! Magaling!' : lv === 'passed' ? 'Passed! Kaya mo!' : 'Not yet. Kaya mo yan!'}</h3>
        <div class="eq">{right} / {results.length}</div>
        <p>
          {lv === 'mastered' ? `${skill.title} is mastered.${after ? ` Try the next level up: ${after.title}.` : ''}`
            : lv === 'passed' ? `${skill.title} is passed, so the next skill is open. Get ${Math.ceil((TEST_ITEMS * MASTERED) / 100)} right next time to master it.`
              : `You need ${Math.ceil((TEST_ITEMS * PASS) / 100)} right to pass. Let’s look again at the ones you missed.`}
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
function Round({ engine: E, items, mode, label, young, onDone, onExit }: { engine: Engine; items: Item[]; mode: Mode; label: string; young?: boolean; onDone: (r: Result[]) => void; onExit: () => void }) {
  const [list] = useState(items)
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<(string | number)[]>([])
  const [results, setResults] = useState<Result[]>([])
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
    // Pre-readers hear how they did, since they can't read the words below. A wrong answer in a check or test gets no sound.
    if (young) { if (right) speak(picked.length ? 'Magaling!' : 'Tama!', 'fil'); else if (!graded) speak('Subukan ulit.', 'fil'); return }
    const said = E.speakOption ? E.speakOption(v, it) : it.options.includes(v) ? [String(v), it.data?.lang] as const : null
    // A typed answer may be any word or number: only say aloud the ones that have a recorded clip.
    if (said) speak(said[0], said[1])
  }
  const say = !picked.length ? ''
    : picked[0] === it.answer ? 'Tama!'
      : picked.includes(it.answer) ? 'Yes, that’s it.'
        : graded ? `Not this time. It is ${shown(it.answer)}.` : E.hint(it)
  const last = i === list.length - 1
  return (
    <>
      <LessonBar step={i + (over ? 1 : 0)} of={list.length} onExit={onExit} label={`${label} ${i + 1}/${list.length}`} />
      <div class="les">
        <div class="stage">
          {mode === 'check' && i === 0 && !picked.length && <p class="note">A quick check first. It’s OK not to know yet.</p>}
          <E.Ask key={i} item={it} mode={mode} />
          <Choices options={it.options} answer={it.answer} picked={picked} onPick={pick} reveal={graded} render={E.option ? (v => E.option!(v, it)) : undefined} />
          {!over && <AnswerTools key={i} item={it} input={E.input?.(it) ?? {}} onAnswer={pick} />}
          <p class="say" aria-live="polite">{say}</p>
          {over && <button class="btn next" onClick={() => { if (last) onDone(results); else { setI(i + 1); setPicked([]) } }}>{last ? 'Finish' : 'Next'}</button>}
        </div>
      </div>
    </>
  )
}

/** Mixed review of the skills that are due: a few questions each. */
export function Review({ onExit }: { onExit: () => void }) {
  const [items] = useState(() => shuffle(dueReviews().filter(id => skillById(id)?.stage === learnerStage(getLearner())).slice(0, 3).flatMap(id => {
    const s = skillById(id); const content = lessonContent(id); const E = s && engineFor(s)
    return s && E && content ? E.items(s, content, 3) : []
  })))
  const [results, setResults] = useState<Result[] | null>(null)
  if (!items.length) {
    return <div class="les"><div class="stage"><h3>Nothing to review right now</h3><p>Reviews need this week’s lessons on the phone.</p><button class="btn next" onClick={onExit}>Back to my road</button></div></div>
  }
  if (!results) {
    // Any engine can show any item: pick the one that made it.
    const Mixed: Engine = {
      items: () => items,
      Ask: p => { const E = engineFor(skillById(p.item.skill)!)!; return <E.Ask {...p} /> },
      hint: it => engineFor(skillById(it.skill)!)!.hint(it),
      text: it => engineFor(skillById(it.skill)!)!.text(it),
      sheet: { how: '', blank: false },
      option: (v, it) => { const E = engineFor(skillById(it.skill)!)!; return E.option ? E.option(v, it) : <>{v}</> },
      speakOption: (v, it) => { const E = engineFor(skillById(it.skill)!)!; return E.speakOption ? E.speakOption(v, it) : [String(v), it.data?.lang ?? 'en'] },
      input: it => engineFor(skillById(it.skill)!)!.input?.(it) ?? {},
      Learn: () => <></>,
    }
    return <Round engine={Mixed} items={items} mode="review" label="Review" young={items.some(it => isYoung(skillById(it.skill)!.stage))} onExit={onExit} onDone={rs => {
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
          <Cat size={96} />
          <h3>{right === results.length ? 'Still remembered! Magaling!' : 'Good review!'}</h3>
          <div class="eq">{right} / {results.length}</div>
          <p>{right === results.length ? 'These skills come back again later, with a longer wait.' : 'The ones you missed come back tomorrow for another look.'}</p>
          <button class="btn next" onClick={onExit}>Back to my road</button>
        </div>
      </div>
    </>
  )
}
