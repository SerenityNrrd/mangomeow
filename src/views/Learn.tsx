import { useCopy } from '../Language'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { classroom, family, installed } from '../lib/classroom'
import { Drawing } from '../Art'
import { HelperButton, HelperChoices, HelperResult, Helpers } from '../Helpers'
import { helperFor, readHelper, saveHelper, type HelperId } from '../lib/helpers'
import { isYoung, SKILLS, skillById, STAGES, type Stage, type Subject } from '../lib/skills'
import { passOf, sizesFor, typedTests } from '../lib/mastery'
import { bytesThisVisit, deleteMyData, formatBytes, getAnswers, getLearner, getMastery, getTests, learnerStage, pendingCount, saveLearner, sendParentEmail, setStage, sync, type Learner } from '../lib/store'
import { SignInCard } from './SignIn'
import { Link } from '../Link'
import { Review, Unit, weeklyDue, WeeklyTest } from '../lessons/Unit'
import { ReadAloud } from '../lessons/ReadAloud'
import { canHear, voiceOn } from '../lib/listen'
import { VoiceSetup } from './VoiceSetup'
import { stopSpeaking } from '../lib/speak'
import { dayNumber } from '../lib/schedule'
import { complete } from '../lib/progression'
import { dueReviews } from '../lib/review'
import { connectionType, daysAgo, downloadPacks, downloadVoices, isSaved, lessonBytes, lessonContent, listPacks, missingVoices, savedPacks, setVoiceDownloads, voiceDownloads, voicesWithoutAsking, WEEK_MS, weekPacks, type PackInfo, type VoiceDownloads } from '../lib/packs'

// Eye rest: after 20 minutes of lessons, pause for 20 seconds and look far away (the 20-20-20 rule).
const REST_EVERY_MS = 20 * 60 * 1000
const REST_SECONDS = 20
let restedAt = Date.now()

type GradePicker = { grade?: Stage; onGrades?: () => void }
type LearnOptions = GradePicker & { updates?: preact.ComponentChildren; onDashboard?: (show: boolean) => void }

export function Learn({ grade, onGrades, updates, onDashboard }: LearnOptions = {}) {
  const { tr, skillTitle } = useCopy()
  const [learner, setLearner] = useState<Learner | null>(getLearner())
  // A skill id, 'review' for the mixed spaced review, 'weekly:<subject>' for the weekly test, 'read:<skill id>' for read-aloud practice, 'voice' for the voice switch, or 'level' to change level.
  const [picked, setTab] = useState<Subject>('math')
  const [lesson, setLesson] = useState<string | null>(null)
  const [showData, setShowData] = useState(false)
  const [rest, setRest] = useState(false)
  const [, bump] = useState(0)
  useLayoutEffect(() => {
    onDashboard?.(!!learner && !lesson && !showData && !rest)
    return () => onDashboard?.(false)
  }, [onDashboard, learner, lesson, showData, rest])
  // These screens share /learn. Don't carry the scroll position of a tapped lesson into its first question.
  const mounted = useRef(false)
  useLayoutEffect(() => {
    if (mounted.current) {
      document.getElementById('main')?.focus({ preventScroll: true })
      scrollTo(0, 0)
    }
    mounted.current = true
  }, [learner?.id, lesson, showData, rest])
  useEffect(() => { void sync().then(() => bump(n => n + 1)) }, [lesson])
  useEffect(() => stopSpeaking, [lesson])
  useEffect(() => { restedAt = Date.now() }, [])
  useEffect(() => {
    if (!onGrades) return
    function back(event: Event) {
      if (rest) setRest(false)
      else if (lesson) setLesson(null)
      else if (showData) setShowData(false)
      else if (!learner) onGrades?.()
      else return
      event.preventDefault()
    }
    window.addEventListener('mango-back', back)
    return () => window.removeEventListener('mango-back', back)
  }, [onGrades, rest, lesson, showData, learner])
  // Only between lessons, never in the middle of a question.
  const closeLesson = () => { setLesson(null); if (Date.now() - restedAt > REST_EVERY_MS) setRest(true) }

  return (
    <section class="band learn"><div class="wrap">
      {!family && <p class="learn-testing-note" role="note">
        <strong>{tr('Testing notice:', 'Paunawa sa pagsubok:')}</strong>{' '}
        {tr('This section is very much under construction and is here for testing only. Anything you start here will be erased.', 'Hindi pa tapos gawin ang bahaging ito at para lang ito sa pagsubok sa ngayon. Buburahin ang anumang sisimulan mo rito.')}
      </p>}
      <div class={'phone' + (!learner ? ' onboarding' : !lesson && !rest && !showData ? ' dashboard' : '')}>
        {learner && (rest || lesson || showData) && <h1 class="visually-hidden">{rest ? tr('Rest your eyes', 'Ipahinga ang mga mata') : showData ? tr('My data', 'Aking datos') : lesson === 'level' ? tr('Choose a level', 'Pumili ng antas') : lesson === 'review' ? tr('Review', 'Balik-aral') : lesson === 'voice' ? tr('Voice answers', 'Pasalitang sagot') : skillById(lesson ?? '') ? skillTitle(skillById(lesson!)!) : tr('Practice', 'Pagsasanay')}</h1>}
        {!learner ? <Setup grade={grade} onGrades={onGrades} onDone={l => { restedAt = Date.now(); setLearner(l) }} />
          : <Helpers key={learner.id} learnerId={learner.id}>
          {rest ? <RestEyes onDone={() => { restedAt = Date.now(); setRest(false) }} />
          : lesson === 'review' ? <div class="scr"><StatusBar /><Review onExit={closeLesson} /></div>
          : lesson?.startsWith('weekly:') ? <div class="scr"><StatusBar /><WeeklyTest stage={learnerStage(getLearner())} subject={lesson.slice(7) as Subject} onExit={closeLesson} /></div>
          : lesson === 'voice' ? <VoiceSetup onBack={() => setLesson(null)} />
          : lesson === 'level' ? <LevelPick current={learnerStage(getLearner())} onDone={() => setLesson(null)} />
          : lesson?.startsWith('read:') ? <LessonScreen id={lesson.slice(5)} read onExit={closeLesson} />
          : lesson?.startsWith('practice:') ? <LessonScreen id={lesson.slice(9)} practice onExit={closeLesson} />
          : lesson ? <LessonScreen id={lesson} onExit={closeLesson} />
          : showData ? <MyData learner={getLearner() ?? learner} onBack={() => setShowData(false)} onDeleted={() => { setShowData(false); setLearner(null) }} />
          : <Road updates={updates} moveUp={stage => { if (onGrades) return onGrades(); setStage(stage); setTab('math'); setLearner(getLearner()) }} picked={picked} setTab={setTab} learner={getLearner() ?? learner} onOpen={id => id === 'level' && onGrades ? onGrades() : setLesson(id)} onData={() => setShowData(true)} />}
          </Helpers>}
      </div>
    </div></section>
  )
}

function Setup({ onDone, grade, onGrades }: GradePicker & { onDone: (l: Learner) => void }) {
  const { tr, message, gradeName, ages } = useCopy()
  const [helper, pickHelper] = useState<HelperId>(() => helperFor(readHelper()).id)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [seat, setSeat] = useState('')
  const [stage, setStageChoice] = useState<Stage | null>(() => {
    if (grade) return grade
    if (!classroom) return null
    const levels = new Set(Object.values(installed).flatMap(p => p.skills.map(id => skillById(id)?.stage)))
    return levels.size === 1 ? [...levels][0] ?? null : null
  })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e: Event) {
    e.preventDefault()
    const nickname = name.trim()
    if (!nickname) return setErr('Type a nickname first. Isulat muna ang palayaw.')
    if (!stage) return setErr('Choose a level. A grown-up can change it later.')
    let className: string | undefined
    const c = code.trim().toUpperCase()
    const n = Number(seat)
    let waiting = true
    if (c) {
      if (!Number.isInteger(n) || n < 1) return setErr('Type your seat number too. Your teacher gave it to you with the class code.')
      setBusy(true)
      try {
        const res = await fetch(`/api/classes/${encodeURIComponent(c)}/exists?seat=${n}`)
        const body = res.ok ? await res.json() : null
        if (!body) { setBusy(false); return setErr('That class code was not found. Check it with your teacher.') }
        if (!body.seat) { setBusy(false); return setErr(`Seat ${n} is not in this class. Check the number with your teacher.`) }
        className = body.name
        waiting = !body.seat.consent
      } catch { setBusy(false); return setErr('No signal right now. Leave the class code empty and add it later.') }
    }
    const learner = saveLearner(nickname, c || null, c ? n : undefined, className, c ? waiting : undefined, stage)
    saveHelper(helper, learner.id)
    saveHelper(null)
    onDone(learner)
  }
  return (
    <form class="setup" onSubmit={submit}>
      <div class="welcome">
        <Drawing name={helper} />
        <div><span lang="fil">Kumusta!</span>
          <h1>{tr('What should we call you?', 'Ano ang itatawag namin sa iyo?')}</h1>
          <p>{tr('Choose a nickname. Keep your full name private.', 'Pumili ng palayaw. Huwag ilagay ang buong pangalan mo.')}</p>
        </div>
      </div>
      {grade && onGrades ? <p class="have">{gradeName(grade)} · <button type="button" class="linkbtn" onClick={onGrades}>{tr('Change grade', 'Palitan ang baitang')}</button></p> :
      <p class="have"><Link href="/classroom?receive">{tr('Get lessons from a teacher', 'Kunin ang mga aralin mula sa guro')}</Link></p>}
      {!classroom && <p class="have"><Link href="/signin">{tr('Already have a sign-in card? Sign in', 'May kard ka na? Mag-sign in')}</Link></p>}
      <label for="nick">{tr('Nickname', 'Palayaw')}</label>
      <input id="nick" value={name} maxLength={30} autoComplete="nickname" onInput={e => setName(e.currentTarget.value)} />
      {!grade && <><label for="lvl">{tr('Grade level (a grown-up picks)', 'Baitang (pipiliin ng nakatatanda)')}</label>
      <select id="lvl" value={stage ?? ''} onChange={e => setStageChoice(e.currentTarget.value as Stage || null)}>
        <option value="">{tr('Choose a level', 'Pumili ng antas')}</option>
        {STAGES.map(s => <option key={s.id} value={s.id}>{gradeName(s.id)} · {ages(s.ages)}</option>)}
      </select></>}
      {!classroom && <>
      <label for="code">{tr('Class code from your teacher (optional)', 'Code ng klase mula sa guro (opsyonal)')}</label>
      <input id="code" value={code} maxLength={8} autoComplete="off" autoCapitalize="characters" onInput={e => setCode(e.currentTarget.value)} />
      {code.trim() ? (
        <>
          <label for="seat">{tr('Seat number', 'Numero ng upuan')}</label>
          <input id="seat" value={seat} inputMode="numeric" maxLength={2} autoComplete="off" onInput={e => setSeat(e.currentTarget.value.replace(/\D/g, ''))} />
          <p class="note">{tr('Nothing is shared until your teacher has the consent form signed by your parent or guardian. Until then, answers wait on this phone.', 'Mananatili sa teleponong ito ang mga sagot mo hanggang sa matanggap ng guro ang pahintulot na pinirmahan ng magulang o tagapag-alaga mo.')} <Link href="/privacy">{tr('Privacy policy', 'Patakaran sa pagkapribado')}</Link></p>
        </>
      ) : <p class="note">{tr('With no class code, nothing leaves this phone.', 'Kung walang code ng klase, mananatili sa teleponong ito ang lahat ng datos.')}</p>}</>}
      <HelperChoices value={helper} onPick={pickHelper}/>
      {err && <p class="err" role="alert">{message(err)}</p>}
      <button class="btn" disabled={busy}>{busy ? tr('Checking…', 'Sinusuri…') : tr('Let\'s start', 'Magsimula na tayo')}</button>
      {!classroom && <p class="try-first"><Link href="/#activities">{tr('Try a mini lesson first', 'Subukan muna ang isang maikling aralin')}</Link></p>}
    </form>
  )
}

function Road({ updates, learner: first, onOpen, onData, picked, setTab, moveUp }: {
  updates?: preact.ComponentChildren
  learner: Learner
  onOpen: (id: string) => void
  onData: () => void
  picked: Subject
  setTab: (s: Subject) => void
  moveUp: (stage: Stage) => void
}) {
  const { tr, skillTitle, skillSub, gradeName } = useCopy()
  // Read fresh each render: a background sync may have changed it (e.g. the signed form arrived).
  const learner = getLearner() ?? first
  const stage = learnerStage(learner)
  // Only the subjects this level has lessons in.
  const subjects = ([['math', tr('Math', 'Matematika')], ['fil', 'Filipino'], ['read', tr('English', 'Ingles')], ['sci', tr('Science', 'Agham')]] as const).filter(([k]) => SKILLS.some(s => s.stage === stage && s.subject === k))
  const tab = subjects.some(([k]) => k === picked) ? picked : subjects[0]?.[0] ?? 'math'
  const mastery = getMastery()
  const tests = getTests()
  const list = SKILLS.filter(s => s.subject === tab && s.stage === stage)
  // A unit opens once the one before it is passed. Passed units stay open even if a later review slips.
  const current = list.findIndex(s => !complete(tests, s.id))
  const locked = (i: number) => current !== -1 && i > current
  const finished = current === -1 && list.length > 0
  const nextLevel = STAGES[STAGES.findIndex(s => s.id === stage) + 1]
  const gradeDone = finished && SKILLS.filter(s => s.stage === stage).every(s => complete(tests, s.id))
  // Only this level's skills come back for review, so a Pre-K child never meets Grade 1 work here.
  const due = dueReviews().filter(id => skillById(id)?.stage === stage && isSaved(skillById(id)?.pack ?? ''))
  const next = list[finished ? dayNumber(new Date()) % list.length : current]
  const pending = pendingCount()
  const size = sizesFor(stage)
  const weekly = weeklyDue(stage, tab)
  // Reading units have words to read aloud; math does not.
  const words = next?.lesson === 'phonics' || next?.lesson === 'listen' || next?.lesson === 'r23-sounds'
  return (
    <div class="scr">
      <StatusBar />
      <div class="ah">
        <HelperButton dashboard />
        <div><h1>{tr('Hi,', 'Kumusta,')} {learner.nickname}!</h1><p>Tara, mag-aral tayo.{learner.className ? tr(` ${learner.className}, seat ${learner.seat}`, ` ${learner.className}, upuan ${learner.seat}`) : ''}</p><p class="lvlline">{gradeName(stage)} · <button class="linkbtn" onClick={() => onOpen('level')}>{family ? tr('Change grade', 'Palitan ang baitang') : tr('Change level', 'Palitan ang antas')}</button></p></div>
      </div>
      {updates}
      <div class="chips" role="group" aria-label={tr('Subject', 'Asignatura')}>
        {subjects.map(([k, label]) => (
          <button key={k} aria-pressed={tab === k} class={'chip' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>
      {family ? null : classroom ? <div class="week ready">
        <b>{Object.values(installed).filter(p => p.skills.some(id => skillById(id)?.stage === stage)).length} {tr('packs saved for', 'pakete ng aralin ang naitabi para sa')} {gradeName(stage)}</b>
        <Link href="/classroom?receive">{tr('Get lessons from a teacher', 'Kunin ang mga aralin mula sa guro')}</Link>
      </div> : <><WeekCard stage={stage} /><p class="tiny"><Link href="/classroom?receive">{tr('Get lessons from a teacher', 'Kunin ang mga aralin mula sa guro')}</Link></p></>}
      {due.length > 0 && (
        <div class="cont review">
          <small>{tr('Review time', 'Oras na para magbalik-aral')}</small>
          <b>{due.slice(0, 3).map(id => skillTitle(skillById(id)!)).join(', ')}</b>
          <span>{tr('A few quick questions so what you learned sticks.', 'Sagutin ang ilang tanong para matandaan ang natutuhan mo.')}</span>
          <button class="btn" onClick={() => onOpen('review')}>{tr('Start review', 'Simulan ang balik-aral')}</button>
        </div>
      )}
      {weekly && (
        <div class="cont review">
          <small>{tr("Week " + weekly.week + " test", "Pagsusulit sa linggo " + weekly.week)}</small>
          <b>{size.test} {tr('mixed questions', 'iba’t ibang tanong')}</b>
          <span>{tr('This week\'s skills and earlier ones, all in one test', 'Isang pagsusulit sa mga kasanayan sa linggong ito at sa mga nakaraang linggo')}{typedTests(stage) ? tr(', with number answers typed', ', at ita-type ang mga sagot na numero') : ''}{tr('. Get', '. Kailangan ng')} {passOf(size.test)} {tr('right to pass.', 'tamang sagot para pumasa.')}</span>
          <button class="btn" onClick={() => onOpen('weekly:' + tab)}>{tr('Start the week test', 'Simulan ang lingguhang pagsusulit')}</button>
        </div>
      )}
      {!next ? (
        <div class="cont quiet"><small>{tr('Coming soon', 'Malapit na')}</small><b>{tr('Lessons for', 'Mga aralin para sa')} {gradeName(stage)}</b><span>{tr('They are being made. A grown-up can choose another level for now.', 'Inihahanda pa ang mga aralin. Puwedeng pumili muna ng ibang antas ang nakatatanda.')}</span></div>
      ) : <>
      <div class="cont">
        <small>{finished ? tr('Daily review', 'Araw-araw na balik-aral') : tr('Next up', 'Susunod')}</small>
        <b>{skillTitle(next)}</b>
        <span>{finished ? tr('You finished every unit in this subject. Come back each day for more practice.', 'Tapos na ang lahat ng aralin sa asignaturang ito. Bumalik araw-araw para magsanay pa.') : tr(`Perfect tests: ${tests[next.id]?.length ?? 0} of 2. Score 100% on two different ${size.test}-question unit tests to move on.`, `Perpektong pagsusulit: ${tests[next.id]?.length ?? 0} sa 2. Kumuha ng 100% sa dalawang magkaibang pagsusulit na may tig-${size.test} tanong para makapagpatuloy.`)}</span>
        {!finished && <button class="btn" onClick={() => onOpen(next.id)}>{tests[next.id]?.length ? tr('Continue unit', 'Ituloy ang aralin') : tr('Start lesson', 'Simulan ang aralin')}</button>}
        <button class={'btn' + (finished ? '' : ' alt')} onClick={() => onOpen('practice:' + next.id)}>{tr('Extra practice', 'Dagdag na pagsasanay')}</button>
        {gradeDone && nextLevel && <button class="btn alt" onClick={() => moveUp(nextLevel.id)}>{tr('Move to', 'Magpatuloy sa')} {gradeName(nextLevel.id)}</button>}
      </div>
      {canHear() && words && (
        <div class="cont quiet">
          <small>{tr('Read aloud', 'Magbasa nang malakas')}</small>
          <b>{skillTitle(next)}</b>
          <span>{voiceOn() ? tr('Read the words out loud. MangoMeow listens and helps.', 'Basahin nang malakas ang mga salita. Makikinig at tutulong ang MangoMeow.') : tr('MangoMeow can listen while your child reads. A grown-up turns this on first.', 'Puwedeng makinig ang MangoMeow habang nagbabasa ang bata. Kailangang paganahin muna ito ng nakatatanda.')}</span>
          <button class="btn" onClick={() => onOpen(voiceOn() ? 'read:' + next.id : 'voice')}>{voiceOn() ? tr('Start reading', 'Simulang magbasa') : tr('Set up voice', 'I-set up ang mikropono')}</button>
        </div>
      )}
      <ul class="path">
        {list.map((s, i) => {
          const L = locked(i)
          const pct = mastery[s.id] ?? 0
          const done = complete(tests, s.id)
          const soon = !s.lesson
          return (
            <li key={s.id}>
              <button class={`sk ${L || soon ? 'l' : done ? 'm' : pct ? 'p' : ''}`} disabled={L || soon} onClick={() => onOpen(s.id)}>
                <span class="dot">{done ? '✓' : i + 1}</span>
                <span><b>{skillTitle(s)}</b><small>{skillSub(s)}</small>{!L && !soon && <small>{tr('Perfect tests', 'Perpektong pagsusulit')} · {tests[s.id]?.length ?? 0}/2</small>}</span>
                <span class="pct">{!soon && !L && <span class="visually-hidden">{tr('Recent accuracy', 'Mga tamang sagot kamakailan')} </span>}{soon ? tr('Coming soon', 'Malapit na') : L ? tr('Locked', 'Naka-lock') : pct + '%'}</span>
              </button>
            </li>
          )
        })}
      </ul>
      </>}
      <p class="tiny">{!learner.classCode && !learner.signInCode ? (learner.emailSent ? tr('Waiting for the parent to click the email link.', 'Hinihintay na buksan ng magulang ang link sa email.') : tr('Progress stays on this phone.', 'Nasa teleponong ito lang ang tala ng pag-unlad mo.')) : learner.waiting ? tr(`Waiting for your signed consent form. ${pending} answers are saved on this phone.`, `Hinihintay pa ang pirmadong pahintulot. May ${pending} sagot na nakatabi sa teleponong ito.`) : !learner.classCode ? (pending ? tr(`${pending} answers will be saved when you're online.`, `Itatala ang ${pending} sagot kapag may internet ka na.`) : tr('Progress saved. You can sign in on any phone.', 'Naitala na ang pag-unlad mo. Puwede ka nang mag-sign in sa ibang telepono.')) : pending ? tr(`${pending} answers will go to your teacher when you're online.`, `Ipapadala sa guro mo ang ${pending} sagot kapag may internet ka na.`) : tr('All progress shared with your teacher.', 'Naibahagi na sa guro mo ang lahat ng tala ng pag-unlad mo.')} <button class="linkbtn" onClick={onData}>{tr('My data', 'Aking datos')}</button>{canHear() && <> · <button class="linkbtn" onClick={() => onOpen('voice')}>{tr('Voice answers', 'Pasalitang sagot')}</button></>}</p>
    </div>
  )
}

/** What is kept, where, and a delete button: for parents, in plain words. */
function MyData({ learner, onBack, onDeleted }: { learner: Learner; onBack: () => void; onDeleted: () => void }) {
  const { tr, message } = useCopy()
  const [sure, setSure] = useState(false)
  const [err, setErr] = useState('')
  const count = getAnswers().length
  return (
    <div class="scr"><div class="les mydata">
      <div class="lbar"><button aria-label={tr('Back', 'Bumalik')} onClick={onBack}>‹</button><h3>{tr(`${learner.nickname}'s data`, `Datos ni ${learner.nickname}`)}</h3></div>
      <h3>{tr('On this phone', 'Sa teleponong ito')}</h3>
      <p>{tr(`Nickname "${learner.nickname}", helper cat, ${count} recent answers, perfect unit tests and any downloaded lesson packs.`, `Palayaw na “${learner.nickname}”, kasamang pusa, ${count} pinakahuling sagot, perpektong pagsusulit at mga na-download na aralin.`)}</p>
      <h3>{tr('Shared', 'Naibahagi')}</h3>
      {learner.classCode
        ? learner.waiting
          ? <p>{tr('Nothing yet.', 'Wala pa.')} {learner.className ?? tr('The class', 'Ang klase')}{tr(', seat', ', upuan')} {learner.seat}{tr(': the teacher has not received the signed consent form, so answers stay on this phone.', '. Hindi pa natatanggap ng guro ang pirmadong pahintulot kaya nasa telepono pa rin ang mga sagot.')}</p>
          : <p>{tr('With the teacher of', 'Ibinahagi sa guro ng')} {learner.className ?? tr('class ', 'klase ') + learner.classCode}{tr(', seat', ', upuan')} {learner.seat}{tr(': the nickname, perfect test counts, and for each answer the skill, right or wrong, and the time. Deleted automatically after 13 months with no lessons. Only the teacher\'s own list says who sits in seat', '. Kasama rito ang palayaw, bilang ng perpektong pagsusulit, kasanayan sa bawat tanong, kung tama o mali ang sagot, at ang oras. Awtomatikong binubura ito kapag 13 buwan nang walang aralin. Sa listahan lang ng guro nakatala kung sino ang nasa upuang bilang')} {learner.seat}.</p>
        : <p>{tr('Nothing. No class was joined, so nothing has left this phone.', 'Wala. Walang sinalihang klase kaya walang naipadalang datos mula sa teleponong ito.')}</p>}
      <p>{tr('Never collected: real name, phone number, photos, location, contacts or ads tracking. A parent\'s email, if given, is kept only in scrambled form.', 'Hindi kinokolekta ang tunay na pangalan, numero ng telepono, larawan, lokasyon, mga kontak o datos para sa pagsubaybay ng mga ad. Kung ibinigay ang email ng magulang, nakaimbak lang ito bilang code na hindi mababasa.')}</p>
      {!classroom && <><h3>{tr('Sign in on another phone', 'Mag-sign in sa ibang telepono')}</h3>
      {learner.signInCode
        ? <><SignInCard nickname={learner.nickname} code={learner.signInCode} sub={learner.className ? tr(`${learner.className}, seat ${learner.seat}`, `${learner.className}, upuan ${learner.seat}`) : undefined} /><Link href="/card" class="btn alt">{tr('Print this card', 'I-print ang kard na ito')}</Link></>
        : learner.classCode
          ? <p>{tr('Your sign-in card appears here once your teacher has the signed form. Your teacher can also print it for you.', 'Lalabas dito ang kard mo sa pag-sign in kapag natanggap na ng guro ang pirmadong pahintulot. Puwede rin niya itong i-print para sa iyo.')}</p>
          : <ParentSave learner={learner} />}</>}
      <p>{family ? <a href="https://meow.nrrdy.net/privacy">{tr('Privacy policy (online)', 'Patakaran sa pagkapribado (online)')}</a> : <Link href="/privacy">{tr('Read the privacy policy', 'Basahin ang patakaran sa pagkapribado')}</Link>}</p>
      {err && <p class="err" role="alert">{message(err)}</p>}
      {sure
        ? <button class="btn danger next" onClick={async () => { if (await deleteMyData()) onDeleted(); else setErr('Could not reach the server to delete shared data. Try again when online.') }}>{tr('Yes, delete everything', 'Oo, burahin ang lahat')}</button>
        : <button class="btn alt next" onClick={() => setSure(true)}>{tr(`Delete all of ${learner.nickname}'s data`, `Burahin ang lahat ng datos ni ${learner.nickname}`)}</button>}
    </div></div>
  )
}

/** A 20-second pause for the eyes. The child can skip it, but the button is quiet until the count ends. */
function RestEyes({ onDone }: { onDone: () => void }) {
  const { tr } = useCopy()
  const [left, setLeft] = useState(REST_SECONDS)
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t) }, [left])
  return (
    <div class="scr"><div class="les"><div class="stage done rest">
      <HelperResult />
      <h3>{left > 0 ? tr('Time to rest your eyes', 'Oras na para ipahinga ang mga mata') : tr('All rested!', 'Nakapagpahinga na!')}</h3>
      <p>{tr('Look at something far away, like a tree or the sky. Tumingin sa malayo.', 'Tumingin sa malayo, sa puno o sa langit.')}</p>
      <div class="eq" aria-live="off">{left > 0 ? left : '✓'}</div>
      <p class="note">{tr('You have been learning for 20 minutes. Blink, stretch, drink some water.', 'Dalawampung minuto ka nang nag-aaral. Kumurap, mag-unat, at uminom ng tubig.')}</p>
      <button class={'btn next' + (left > 0 ? ' alt' : '')} onClick={onDone}>{left > 0 ? tr('Skip', 'Laktawan') : tr('Back to my road', 'Bumalik sa mga aralin ko')}</button>
    </div></div></div>
  )
}

/** A grown-up changes the child's level. Progress on every level is kept. */
function LevelPick({ current, onDone }: { current: Stage; onDone: () => void }) {
  const { tr, gradeName, ages } = useCopy()
  return (
    <div class="scr"><div class="les mydata">
      <div class="lbar"><button aria-label={tr('Back', 'Bumalik')} onClick={onDone}>‹</button><h3>{tr('Choose a level', 'Pumili ng antas')}</h3></div>
      <p><b>{tr('For a grown-up.', 'Para sa nakatatanda.')}</b> {tr('Pick the level that fits your child now. Progress on every level is kept, so you can switch back any time.', 'Piliin ang angkop na antas para sa bata. Nakatala ang pag-unlad sa bawat antas kaya puwede kayong bumalik kahit kailan.')}</p>
      <div class="levels col">
        {STAGES.map(s => (
          <button key={s.id} class={'lvl' + (current === s.id ? ' on' : '')} aria-pressed={current === s.id} onClick={() => { setStage(s.id); onDone() }}>
            <b>{gradeName(s.id)}</b><small>{ages(s.ages)}{SKILLS.some(k => k.stage === s.id && k.lesson) ? '' : tr(' · coming soon', ' · malapit na')}</small>
          </button>
        ))}
      </div>
      <p class="note">{tr('Pre-K1, Pre-K2 and Kindergarten read every instruction aloud, so a child who can\'t read yet can play. Sit with them: these are made for doing together.', 'Sa Pre-K1, Pre-K2 at Kinder, binabasa nang malakas ang mga panuto para makasali ang batang hindi pa marunong magbasa. Samahan siya sa mga gawain.')}</p>
    </div></div>
  )
}

function StatusBar() {
  const { tr } = useCopy()
  const [b, setB] = useState(0)
  useEffect(() => { if (classroom) return; const t = setInterval(() => setB(bytesThisVisit()), 2000); setB(bytesThisVisit()); return () => clearInterval(t) }, [])
  if (classroom) return <div class="sb">{tr('Offline lessons · Saved on this phone', 'Mga aralin kahit walang internet · Nasa teleponong ito')}</div>
  return <div class="sb"><span>{navigator.onLine ? tr('Online', 'May internet') : tr('Offline, still works', 'Gumagana kahit walang internet')}</span><span>{b ? tr(`${formatBytes(b)} used this visit`, `${formatBytes(b)} ang nagamit sa pagbisitang ito`) : ''}</span></div>
}

function LessonScreen({ id, read, practice, onExit }: { practice?: boolean; id: string; read?: boolean; onExit: () => void }) {
  const { tr, message } = useCopy()
  const s = skillById(id)
  const [content, setContent] = useState(() => lessonContent(id))
  const [err, setErr] = useState('')
  useEffect(() => {
    if (content || !s?.pack) return
    if (classroom) { setErr('Get this lesson from your teacher in Classroom sharing.'); return }
    // Not downloaded yet: fetch just this lesson's pack now (a few KB).
    listPacks()
      .then(all => { const p = all.find(x => x.id === s.pack); if (!p) throw new Error(); return downloadPacks([p], () => {}) })
      .then(() => setContent(lessonContent(id)))
      .catch(() => setErr("This lesson isn't on your phone yet. Next time you're on Wi-Fi, tap \"Get this week's lessons\"."))
  }, [id])
  if (!s || !s.lesson) return <div class="scr"><p>{tr('That lesson is not ready yet.', 'Hindi pa handa ang araling iyan.')}</p><button class="btn" onClick={onExit}>{tr('Back', 'Bumalik')}</button></div>
  return (
    <div class="scr">
      <StatusBar />
      {!content ? (
        <div class="les"><div class="stage">{err ? <><h3>{classroom ? tr('Lesson not saved yet', 'Hindi pa naitatabi ang aralin') : tr('No signal', 'Walang signal')}</h3><p>{family ? tr('Choose this grade again to restore its lessons.', 'Piliin muli ang baitang para maibalik ang mga aralin.') : message(err)}</p>{classroom && !family && <Link href="/classroom?receive">{tr('Get lessons', 'Kumuha ng mga aralin')}</Link>}<button class="btn next" onClick={onExit}>{tr('Back to my road', 'Bumalik sa mga aralin ko')}</button></> : <h3>{tr('Getting your lesson…', 'Kinukuha ang aralin mo…')}</h3>}</div></div>
      ) : read ? <ReadAloud skill={s} content={content} onExit={onExit} /> : <Unit practice={practice} skill={s} content={content} onExit={onExit} />}
    </div>
  )
}

/** The weekly Wi-Fi download: this week's pack and next week's, so the child never runs out mid-week. */
function WeekCard({ stage }: { stage: Stage }) {
  const { tr, message } = useCopy()
  const [packs, setPacks] = useState<PackInfo[]>([])
  const [progress, setProgress] = useState<number | null>(null)
  const [err, setErr] = useState('')
  // "Not now" holds until the app is next opened, so the question doesn't come back every time the road shows.
  const [later, setLaterState] = useState(() => sessionStorage.getItem('mm.voicelater') === '1')
  const setLater = (v: boolean) => { setLaterState(v); try { v ? sessionStorage.setItem('mm.voicelater', '1') : sessionStorage.removeItem('mm.voicelater') } catch { /* ignore */ } }
  const [pref, setPref] = useState<VoiceDownloads>(voiceDownloads())
  const [, bump] = useState(0)
  useEffect(() => { void listPacks().then(all => setPacks(weekPacks(all, stage))) }, [stage])
  if (!packs.length) return null
  const saved = savedPacks()
  const missing = packs.filter(p => !isSaved(p.id))
  const oldest = Math.min(...packs.filter(p => saved[p.id]).map(p => saved[p.id].savedAt))
  const stale = !missing.length && Date.now() - oldest > WEEK_MS
  const net = connectionType()
  // Voices come along without asking only on Wi-Fi, or when the family chose "always".
  const auto = voicesWithoutAsking()
  const todo = missing.length ? missing : packs
  const size = todo.reduce((n, p) => n + (auto && pref !== 'never' ? p.bytes : lessonBytes(p)), 0)
  const voices = missingVoices(packs)
  const run = async (job: (on: (d: number, t: number) => void) => Promise<void>) => {
    setErr(''); setProgress(0)
    try { await job((d, t) => setProgress(Math.round((d / t) * 100))); setProgress(null); bump(n => n + 1) }
    catch { setProgress(null); setErr('The download stopped. Try again when the signal is stronger.') }
  }
  const get = () => run(on => downloadPacks(todo, on, auto && pref !== 'never'))
  const getVoices = () => run(on => downloadVoices(packs, on))
  const choose = (v: VoiceDownloads) => { setVoiceDownloads(v); setPref(v) }
  const ready = !missing.length
  const weeks = [...new Set(packs.map(p => p.week))]
  // After the lessons are saved: offer the voices that are still missing, unless the family said never.
  const askVoices = ready && voices.urls.length > 0 && pref !== 'never' && progress === null
  return (
    <div class={'week' + (ready && !stale ? ' ready' : '')}>
      <div>
        <small>{ready ? (stale ? tr('Time for a new week', 'Oras na para sa bagong linggo') : tr('Ready offline', 'Handa kahit walang internet')) : tr('Download on Wi-Fi', 'I-download gamit ang Wi-Fi')}</small>
        <b>{weeks.length > 1 ? tr(`Weeks ${weeks[0]} and ${weeks[1]}`, `Linggo ${weeks[0]} at ${weeks[1]}`) : tr(`Week ${weeks[0]}`, `Linggo ${weeks[0]}`)}</b>
        <span>
          {ready
            ? stale ? tr(`Saved ${daysAgo(oldest)} days ago. Next time you're on Wi-Fi, tap Update.`, `Naitabi ${daysAgo(oldest)} araw na ang nakalipas. Kapag may Wi-Fi na, pindutin ang I-update.`) : tr('Saved on this phone. Learn all week with no mobile data.', 'Nasa teleponong ito na. Mag-aral buong linggo kahit walang mobile data.')
            : tr(`About ${formatBytes(size)}. Get it once, then learn all week with no mobile data.`, `Mga ${formatBytes(size)}. Isang download lang para makapag-aral buong linggo kahit walang mobile data.`)}
        </span>
        {!ready && net === 'cellular' && <span class="warn">{tr('You\'re on mobile data now. It\'s cheaper to wait for Wi-Fi.', 'Naka-mobile data ka ngayon. Mas matipid kung hihintayin ang Wi-Fi.')}</span>}
        {err && <span class="err">{message(err)}</span>}
      </div>
      {progress !== null ? <div class="prog big" role="progressbar" aria-label={tr('Lesson download', 'Pag-download ng aralin')} aria-valuenow={progress}><i style={{ width: progress + '%' }} /></div>
        : (!ready || stale) && <button class="btn" disabled={!navigator.onLine} onClick={get}>{!navigator.onLine ? tr('Needs a signal', 'Kailangan ng signal') : stale ? tr('Update', 'I-update') : tr('Get this week\'s lessons', 'Kunin ang mga aralin ngayong linggo')}</button>}
      {askVoices && !stale && (later ? (
        <button class="linkbtn" disabled={!navigator.onLine} onClick={() => setLater(false)}>{tr('Add voices (', 'Idagdag ang mga boses (')}{formatBytes(voices.bytes)})</button>
      ) : (
        <div class="voices" role="group" aria-labelledby="vq">
          <b id="vq">{tr('Save the voices for offline use?', 'Itabi ang mga boses para mapakinggan kahit walang internet?')}</b>
          <span>
            {tr('About', 'Mga')} {formatBytes(voices.bytes)} {tr('more. Online, each recording plays as needed and can use mobile data. Save the voices now to hear the same recordings offline.', 'pa. Kapag may internet, tumutugtog ang bawat rekording kung kailangan at maaaring gumamit ng mobile data. Itabi ngayon para mapakinggan kahit walang internet.')}
            {isYoung(stage) && tr(' Young children learn letter sounds by hearing them, so voices are recommended for this level.', ' Natututuhan ng maliliit na bata ang tunog ng mga titik sa pakikinig kaya inirerekomenda ang mga boses sa antas na ito.')}
          </span>
          <span class="warn">{net === 'cellular' ? tr('You\'re on mobile data now.', 'Naka-mobile data ka ngayon.') : net === 'wifi' ? '' : tr('This phone doesn\'t tell us whether it\'s on Wi-Fi or mobile data.', 'Hindi sinasabi ng teleponong ito kung Wi-Fi o mobile data ang gamit.')}</span>
          <div class="row">
            <button class="btn" disabled={!navigator.onLine} onClick={getVoices}>{tr('Download voices', 'I-download ang mga boses')}</button>
            <button class="btn alt" onClick={() => setLater(true)}>{tr('Not now', 'Sa ibang pagkakataon')}</button>
          </div>
        </div>
      ))}
      {(ready && (askVoices || pref === 'never') || pref !== 'ask') && (
        <details class="vpref">
          <summary>{tr('Voice downloads:', 'Pag-download ng mga boses')} {pref === 'always' ? tr('always', 'palagi') : pref === 'never' ? tr('off', 'naka-off') : tr('ask me when not on Wi-Fi', 'magtanong kung walang Wi-Fi')}</summary>
          <div role="radiogroup" aria-label={tr('When to download voices', 'Kailan ida-download ang mga boses')}>
            {([['ask', tr('Ask before saving a whole voice pack when not on Wi-Fi', 'Magtanong bago i-download ang lahat ng boses kung walang Wi-Fi')], ['always', tr('Always download voices, even on mobile data', 'Palaging i-download ang mga boses kahit naka-mobile data')], ['never', tr('Never download voices (use the phone\'s own voice)', 'Huwag mag-download ng mga boses (gamitin ang boses ng telepono)')]] as [VoiceDownloads, string][]).map(([k, label]) => (
              <label key={k}><input type="radio" name="vdl" checked={pref === k} onChange={() => choose(k)} /> {label}</label>
            ))}
          </div>
        </details>
      )}
    </div>
  )
}

/** Home learners: a parent saves progress with their email. The click in the email is their consent. */
function ParentSave({ learner }: { learner: Learner }) {
  const { tr, message } = useCopy()
  const [email, setEmail] = useState('')
  const [agree, setAgree] = useState(false)
  const [sent, setSent] = useState(!!learner.emailSent)
  const [err, setErr] = useState('')
  if (sent) return <p>{tr('We emailed the parent a link. When they open it,', 'Nag-email kami ng link sa magulang. Kapag binuksan niya ito, lalabas ang kard sa pag-sign in ni')} {learner.nickname}{tr('\'s sign-in card appears here next time this phone is online.', ' dito sa susunod na may internet ang teleponong ito.')} <button class="linkbtn" onClick={() => setSent(false)}>{tr('Use a different email', 'Gumamit ng ibang email')}</button></p>
  return (
    <form onSubmit={async e => {
      e.preventDefault(); setErr('')
      if (!agree) return setErr('The parent or guardian needs to tick the box.')
      try { await sendParentEmail(email); setSent(true) } catch (x) { setErr(x instanceof Error ? x.message : 'Could not send.') }
    }}>
      <p>{tr('To keep', 'Para mapanatili ang tala ng pag-unlad ni')} {learner.nickname}{tr('\'s progress if this phone is lost, a parent or guardian can save it with their email. You then get a sign-in card to use on any phone.', ' kahit mawala ang telepono, puwede itong itabi ng magulang o tagapag-alaga gamit ang email. Makakakuha kayo ng kard para makapag-sign in sa ibang telepono.')}</p>
      <label for="pemail">{tr('Parent\'s email', 'Email ng magulang')}</label>
      <input id="pemail" type="email" value={email} autoComplete="email" onInput={e => setEmail(e.currentTarget.value)} />
      <label class="consent"><input type="checkbox" checked={agree} onChange={e => setAgree(e.currentTarget.checked)} /><span>{tr('I am', 'Ako ang magulang o tagapag-alaga ni')} {learner.nickname}{tr('\'s parent or guardian. Save their nickname and lesson results so they can sign in on other phones.', '. Itabi ang palayaw at mga resulta ng aralin para makapag-sign in ang bata sa ibang telepono.')} <Link href="/privacy">{tr('Privacy policy', 'Patakaran sa pagkapribado')}</Link></span></label>
      {err && <p class="err" role="alert">{message(err)}</p>}
      <button class="btn">{tr('Email me the link', 'Ipadala sa email ko ang link')}</button>
    </form>
  )
}
