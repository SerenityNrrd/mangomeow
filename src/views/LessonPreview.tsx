import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Drawing, type Sketch } from '../Art'
import { Link } from '../app'
import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import { engineFor } from '../lessons/engines'
import { Round } from '../lessons/Unit'
import type { Engine } from '../lessons/parts'
import { isYoung, skillById, type Skill } from '../lib/skills'
import { unitContent } from '../lib/packs'
import { stopSpeaking } from '../lib/speak'
import { lessons as clocks } from '../../packs/grade2-math-week4.json'
import { lessons as science } from '../../packs/grade3-sci-week1.json'
import { lessons as equations } from '../../packs/grade7-math-week2.json'

// Keep the three featured examples in the offline app. Other previews use the
// same saved or on-demand pack as the worksheet, without enrolling a learner.
const featured = new Map<string, unknown>([
  ['g2-time', clocks['g2-time']],
  ['g3-sci-living', science['g3-sci-living']],
  ['g7-linear-eq', equations['g7-linear-eq']],
])

export function LessonPreview({ id }: { id: string }) {
  const { tr, skillTitle } = useCopy()
  const skill = skillById(id)
  const engine = skill && engineFor(skill)
  const [content, load] = useState(() => featured.get(id))
  const [failed, fail] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    if (!engine || content) return
    let active = true
    unitContent(id).then(data => {
      if (active) data ? load(data) : fail(true)
    }).catch(() => { if (active) fail(true) })
    return () => { active = false }
  }, [id, engine, attempt, content])
  if (skill && engine && content) return <Example skill={skill} engine={engine} content={content} />
  return (
    <section class="page-row compact">
      <h1>{skill ? skillTitle(skill) : tr('Lesson unavailable', 'Walang ganitong aralin')}</h1>
      {engine && (failed ? <>
        <p role="alert">{tr('This lesson needs a connection the first time. You can still try the home page activities offline.',
          'Kailangan ng signal para sa unang pagbukas. Puwede pa ring subukan ang mga gawain sa unang pahina.')}</p>
        <button class="secondary" onClick={() => { fail(false); retry(attempt + 1) }}>{tr('Try again', 'Subukan muli')}</button>
      </> : <p role="status">{tr('Opening the lesson…', 'Binubuksan ang aralin…')}</p>)}
      <Link class="link" href="/#activities">{tr('All activities', 'Mga gawain')}</Link>
    </section>
  )
}

const guides: Record<Skill['subject'], Sketch> = { math: 'lab', read: 'typing', fil: 'tall', sci: 'bird' }

// Only the teaching step and ungraded practice are available here. Unit tests,
// saved results and unlocking the next skill stay in the learner's own road.
function Example({ skill, engine: E, content }: { skill: Skill; engine: Engine; content: unknown }) {
  const { tr, lang, skillTitle, gradeName } = useCopy()
  const [step, setStep] = useState<'learn' | 'practice' | 'done'>('learn')
  const heading = useRef<HTMLHeadingElement>(null)
  const grade = gradeName(skill.stage)
  const browse = '/grades?grade=' + skill.stage
  const language = skill.subject === 'fil' ? 'fil' : lang
  const practice = () => setStep('practice')
  const learn = () => setStep('learn')
  const example = tr('Show me how', 'Ipakita ang halimbawa')
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
    return stopSpeaking
  }, [step])
  if (step === 'done') return (
    <section class="page-row compact finish">
      <Drawing name="tiny" />
      <h1 ref={heading} tabIndex={-1} lang="fil">Magaling!</h1>
      <p>
        {tr('You finished the practice questions.', 'Natapos mo ang pagsasanay.')}<br />
        {tr('Try another lesson or play again.', 'Pumili ng ibang aralin o ulitin ito.')}
      </p>
      <div class="actions">
        <Link class="primary" href={browse}>{tr('More lessons', 'Iba pang aralin')} <Icon n="next" /></Link>
        <button class="secondary" onClick={practice}>{tr('Play again', 'Ulitin')}</button>
        <Link class="link" href="/#activities">{tr('All activities', 'Mga gawain')}</Link>
      </div>
    </section>
  )
  return (
    <section class="page-row session preview">
      <div class="lesson-head">
        <Link href="/#activities"><Icon n="back" />{tr('All activities', 'Mga gawain')}</Link>
        <Link href={browse}>{grade} <Icon n="next" /></Link>
      </div>
      <div class="lesson-grid">
        <div class="coach">
          <div class="tag">{grade} · {step === 'learn' ? tr('Learn', 'Alamin') : tr('Practice', 'Magsanay')}</div>
          <h1 ref={heading} tabIndex={-1} lang={language}>{skillTitle(skill)}</h1>
          <button class="secondary" onClick={step === 'learn' ? practice : learn}>
            {step === 'learn' ? tr('Try 3 questions', 'Subukan ang 3 tanong') : example} <Icon n="next" />
          </button>
          <Drawing name={skill.id === 'g2-time' ? 'tiny' : guides[skill.subject]} />
        </div>
        <div class="phone" lang={language}>
          {step === 'learn' ? (
            <div class="les">
              <h2 class="visually-hidden">{tr('Example', 'Halimbawa')}</h2>
              <E.Learn skill={skill} content={content} onDone={practice} />
            </div>
          ) : (
            <Round engine={E} items={E.items(skill, content, 3)} label={tr('Practice', 'Magsanay')} mode="practice"
              young={isYoung(skill.stage)} onExit={learn} exitLabel={example} onDone={() => setStep('done')} />
          )}
        </div>
      </div>
    </section>
  )
}
