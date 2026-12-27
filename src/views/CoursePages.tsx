import { GuideSettings } from '../lessons/Guide'
import { SyncStatus } from './ProgressSync'
import { TimeNote } from './LearningBreak'
import { useState } from 'preact/hooks'
import { useCopy } from '../Language'
import { Link } from '../Link'
import { Icon } from '../Sketch'
import { HelperButton } from '../Helpers'
import { courseProgress } from '../lib/course-progress'
import { getAnswers, getLessonSteps, learnerStage, type Learner } from '../lib/store'
import { skillById, STAGES, type Stage, type Subject } from '../lib/skills'
import { sizesFor } from '../lib/mastery'
import { canHear, voiceOn } from '../lib/listen'

export type CoursePage = 'lessons' | 'progress' | 'account' | 'activity' | 'level' | 'voice' | 'data' | 'downloads'
export const courseUrl = (page: CoursePage) => page === 'lessons' ? '/learn' : '/learn?view=' + page
export function currentPage(): CoursePage {
  switch (new URLSearchParams(location.search).get('view')) {
    case 'progress': return 'progress'
    case 'account': return 'account'
    case 'activity': return 'activity'
    case 'level': return 'level'
    case 'voice': return 'voice'
    case 'data': return 'data'
    case 'downloads': return 'downloads'
    default: return 'lessons'
  }
}

export function CourseNav({ page }: { page: CoursePage }) {
  const { tr } = useCopy()
  const tabs = [
    ['lessons', tr('Lessons', 'Mga aralin'), 'book'],
    ['progress', tr('My progress', 'Pag-unlad'), 'progress'],
    ['account', tr('Account', 'Account'), 'account'],
  ] as const
  return <nav class="course-nav" aria-label={tr('Main menu', 'Pangunahing menu')}>
    {tabs.map(([id, label, icon]) => <Link key={id} href={courseUrl(id)} current={page === id}>
      <Icon n={icon}/>{label}
    </Link>)}
  </nav>
}

export type FocusOptions = { focus: boolean; toggle: () => void }
export function FocusSwitch({ focus, toggle }: FocusOptions) {
  const { tr } = useCopy()
  return <button type="button" class="focus-switch" role="switch" aria-checked={focus} onClick={toggle}>
    {tr('Focus mode', 'Pokus')}<span aria-hidden="true" />
  </button>
}

export function DeviceNote() {
  const { tr } = useCopy()
  return <div class="device-note"><SyncStatus manual/>
    <p>{tr('Use the same sign-in card here and in the Android app. Offline work syncs when you reconnect.',
      'Gamitin ang parehong kard dito at sa Android app. Magsi-sync ang mga sagot kapag may internet na.')}</p>
  </div>
}

export function CourseAccount({ learner, focus, toggle }: FocusOptions & { learner: Learner }) {
  const { tr, gradeName } = useCopy()
  const stage = learnerStage(learner)
  const status = learner.classCode
    ? learner.waiting ? tr('Waiting for class consent', 'Naghihintay ng pahintulot') : learner.className || tr('Class account', 'Account sa klase')
    : learner.signInCode ? tr('Sign-in card ready', 'Handa na ang kard sa pag-sign in')
    : learner.emailSent ? tr('Waiting for parent confirmation', 'Naghihintay ng kumpirmasyon ng magulang')
    : tr('Saved in this browser', 'Naka-save sa browser na ito')
  return <div class="course-detail">
    <h1>{tr('My account', 'Aking account')}</h1>
    <GuideSettings key={learner.id} id={learner.id} />
    <div class="course-profile">
      <HelperButton dashboard />
      <div><b>{learner.nickname}</b><span>{gradeName(stage)}</span><span>{status}</span></div>
    </div>
    <DeviceNote />
    <h2>{tr('Lesson settings', 'Mga setting ng aralin')}</h2>
    <TimeNote stage={stage}/>
    <div class="course-setting">
      <FocusSwitch focus={focus} toggle={toggle} />
      <p>{tr('Hide the site menu, helper cat and extra sounds while answering. You can still hear the questions.', 'Itago ang menu ng site, kasamang pusa at dagdag na tunog habang sumasagot. Mapapakinggan pa rin ang mga tanong.')}</p>
    </div>
    <Link href={courseUrl('level')} class="course-action">{tr('Change grade', 'Palitan ang baitang')}<Icon n="next"/></Link>
    {canHear() && <Link href={courseUrl('voice')} class="course-action">
      {tr('Voice answers', 'Pasalitang sagot')} · {voiceOn() ? tr('On', 'Bukas') : tr('Off', 'Sarado')}<Icon n="next"/>
    </Link>}
    <Link href={courseUrl('downloads')} class="course-action">{tr('Offline lessons and audio', 'Mga aralin at audio offline')}<Icon n="next"/></Link>
    <h2>{tr('For grown-ups', 'Para sa nakatatanda')}</h2>
    <Link class="course-action" href={courseUrl('data')}>{tr('My data and sign-in card', 'Aking datos at kard sa pag-sign in')}<Icon n="next"/></Link>
    <Link class="course-action" href="/signin">{tr('Use a different sign-in card', 'Gumamit ng ibang kard sa pag-sign in')}<Icon n="next"/></Link>
    <Link class="course-action" href="/privacy">{tr('Privacy policy', 'Patakaran sa pagkapribado')}<Icon n="next"/></Link>
  </div>
}

export function ProgressPage({ stage, picked, onStart }: {
  stage: Stage; picked: Subject; onStart: (id: string, subject: Subject) => void
}) {
  const { tr, gradeName, lang, skillTitle } = useCopy()
  const [level, setLevel] = useState(stage)
  const [subject, setSubject] = useState(picked)
  const { subjects, total, finished, last } = courseProgress(level, getLessonSteps(), getAnswers())
  const active = subjects.find(s => s.subject === subject) ?? subjects[0]
  const titles = { math: tr('Math', 'Matematika'), fil: 'Filipino', read: tr('English', 'Ingles'), sci: tr('Science', 'Agham') }
  const recorded = last && skillById(last.skill)
  const date = (time: number) => new Date(time).toLocaleDateString(lang === 'fil' ? 'fil-PH' : 'en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
  const label = tr(`${finished} of ${total} lessons complete`, `${finished} sa ${total} aralin ang tapos na`)
  return <div class="course-detail tracker">
    <div class="tracker-head">
      <h1>{tr('My progress', 'Aking pag-unlad')}</h1>
      <label>{tr('View grade', 'Tingnan ang baitang')}
        <select value={level} onChange={e => setLevel(e.currentTarget.value as Stage)}>
          {STAGES.map(s => <option key={s.id} value={s.id}>{gradeName(s.id)}</option>)}
        </select>
      </label>
    </div>
    <div class="tracker-total" role="status">
      <b>{label}</b>
      <progress aria-label={gradeName(level) + ' · ' + label} max={total} value={finished} />
      {last && recorded ? <span>{tr('Last scored question', 'Huling tanong na may iskor')} · {skillTitle(recorded)} · {date(last.at)}</span>
        : <span>{tr('No scored answers for this grade yet.', 'Wala pang sagot na may iskor sa baitang na ito.')}</span>}
    </div>
    <h2>{tr('Progress by subject', 'Pag-unlad sa bawat asignatura')}</h2>
    <div class="tracker-subjects" role="group" aria-label={tr('Subject', 'Asignatura')}>
      {subjects.map(group => <button key={group.subject} aria-pressed={active === group} onClick={() => setSubject(group.subject)}>
        {titles[group.subject]} <span>{group.finished}/{group.rows.length}</span>
      </button>)}
    </div>
    <p class="note">{tr('Pass each lesson quiz once with at least 80%. Finish every subject to move up. Accuracy uses your last ' + sizesFor(level).test + ' scored answers per unit, or fewer if you just started.', 'Kumuha ng 80% o higit pa sa bawat pagsusulit. Tapusin ang lahat ng asignatura para umakyat ng baitang. Batay ang porsiyento sa hanggang ' + sizesFor(level).test + ' pinakahuling sagot na may iskor bawat aralin.')}</p>
    {active && <ol class="tracker-list" aria-label={titles[active.subject]}>
      {active.rows.map(({ skill, step, accuracy, done, missing }, i) => <li key={skill.id}>
        <span class={'unit-number' + (done ? ' complete' : '')} aria-hidden="true">{done ? <Icon n="check"/> : i + 1}</span>
        <div>
          <b>{skillTitle(skill)}</b>
          <span>{done ? tr('Complete', 'Tapos na') : missing.length ? tr('Finish first · ', 'Tapusin muna · ') + missing.map(skillTitle).join(' · ')
            : step === 'learn' ? tr('Take the lesson first', 'Mag-aral muna') : step === 'ready' ? tr('Ready for the quiz', 'Handa na sa pagsusulit') : tr('Open', 'Bukas')}</span>
          {accuracy !== undefined && <span>{tr(`${accuracy}% accuracy`, `${accuracy}% tama`)}</span>}
        </div>
        {!missing.length && stage === level && <button class="btn" onClick={() => onStart(skill.id, skill.subject)}>{done ? tr('Review lesson', 'Balikan ang aralin') : tr('Open lesson', 'Buksan ang aralin')}<span class="visually-hidden"> · {skillTitle(skill)}</span></button>}
      </li>)}
    </ol>}
    <DeviceNote />
  </div>
}
