import { classroom, installed } from '../lib/classroom'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Drawing } from '../Art'
import { HelperButton, HelperChoices, HelperResult, Helpers } from '../Helpers'
import { helperFor, readHelper, saveHelper, type HelperId } from '../lib/helpers'
import { isYoung, SKILLS, skillById, STAGES, stageOf, type Stage, type Subject } from '../lib/skills'
import { level, masterOf, passOf, PASS, sizesFor, typedTests } from '../lib/mastery'
import { bytesThisVisit, deleteMyData, formatBytes, getAnswers, getLearner, getMastery, learnerStage, pendingCount, saveLearner, sendParentEmail, setStage, sync, type Learner } from '../lib/store'
import { SignInCard } from './SignIn'
import { Link } from '../app'
import { Review, Unit, weeklyDue, WeeklyTest } from '../lessons/Unit'
import { ReadAloud } from '../lessons/ReadAloud'
import { canHear, voiceOn } from '../lib/listen'
import { VoiceSetup } from './VoiceSetup'
import { stopSpeaking } from '../lib/speak'
import { dueReviews, everPassed } from '../lib/review'
import { connectionType, daysAgo, downloadPacks, downloadVoices, isSaved, lessonBytes, lessonContent, listPacks, missingVoices, savedPacks, setVoiceDownloads, voiceDownloads, voicesWithoutAsking, WEEK_MS, weekPacks, type PackInfo, type VoiceDownloads } from '../lib/packs'

// Eye rest: after 20 minutes of lessons, pause for 20 seconds and look far away (the 20-20-20 rule).
const REST_EVERY_MS = 20 * 60 * 1000
const REST_SECONDS = 20
let restedAt = Date.now()

export function Learn() {
  const [learner, setLearner] = useState<Learner | null>(getLearner())
  // A skill id, 'review' for the mixed spaced review, 'weekly:<subject>' for the weekly test, 'read:<skill id>' for read-aloud practice, 'voice' for the voice switch, or 'level' to change level.
  const [lesson, setLesson] = useState<string | null>(null)
  const [showData, setShowData] = useState(false)
  const [rest, setRest] = useState(false)
  const [, bump] = useState(0)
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
  // Only between lessons, never in the middle of a question.
  const closeLesson = () => { setLesson(null); if (Date.now() - restedAt > REST_EVERY_MS) setRest(true) }

  return (
    <section class="band learn"><div class="wrap">
      <div class={'phone' + (!learner ? ' onboarding' : !lesson && !rest && !showData ? ' dashboard' : '')}>
        {learner && (rest || lesson || showData) && <h1 class="visually-hidden">{rest ? 'Rest your eyes' : showData ? 'My data' : lesson === 'level' ? 'Choose a level' : lesson === 'review' ? 'Review' : lesson === 'voice' ? 'Voice answers' : skillById(lesson ?? '')?.title ?? 'Practice'}</h1>}
        {!learner ? <Setup onDone={l => { restedAt = Date.now(); setLearner(l) }} />
          : <Helpers key={learner.id} learnerId={learner.id}>
          {rest ? <RestEyes onDone={() => { restedAt = Date.now(); setRest(false) }} />
          : lesson === 'review' ? <div class="scr"><StatusBar /><Review onExit={closeLesson} /></div>
          : lesson?.startsWith('weekly:') ? <div class="scr"><StatusBar /><WeeklyTest stage={learnerStage(getLearner())} subject={lesson.slice(7) as Subject} onExit={closeLesson} /></div>
          : lesson === 'voice' ? <VoiceSetup onBack={() => setLesson(null)} />
          : lesson === 'level' ? <LevelPick current={learnerStage(getLearner())} onDone={() => setLesson(null)} />
          : lesson?.startsWith('read:') ? <LessonScreen id={lesson.slice(5)} read onExit={closeLesson} />
          : lesson ? <LessonScreen id={lesson} onExit={closeLesson} />
          : showData ? <MyData learner={getLearner() ?? learner} onBack={() => setShowData(false)} onDeleted={() => { setShowData(false); setLearner(null) }} />
          : <Road learner={getLearner() ?? learner} onOpen={setLesson} onData={() => setShowData(true)} />}
          </Helpers>}
      </div>
    </div></section>
  )
}

function Setup({ onDone }: { onDone: (l: Learner) => void }) {
  const [helper, pickHelper] = useState<HelperId>(() => helperFor(readHelper()).id)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [seat, setSeat] = useState('')
  const [stage, setStageChoice] = useState<Stage | null>(() => {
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
          <h1>What should we call you?</h1>
          <p>Choose a nickname. Keep your full name private.</p>
        </div>
      </div>
      <p class="have"><Link href="/classroom?receive">Get lessons from a teacher</Link></p>
      {!classroom && <p class="have"><Link href="/signin">Already have a sign-in card? Sign in</Link></p>}
      <label for="nick">Nickname</label>
      <input id="nick" value={name} maxLength={30} autoComplete="nickname" onInput={e => setName(e.currentTarget.value)} />
      <label for="lvl">Grade level (a grown-up picks)</label>
      <select id="lvl" value={stage ?? ''} onChange={e => setStageChoice(e.currentTarget.value as Stage || null)}>
        <option value="">Choose a level</option>
        {STAGES.map(s => <option key={s.id} value={s.id}>{s.title} · {s.ages}</option>)}
      </select>
      {!classroom && <>
      <label for="code">Class code from your teacher (optional)</label>
      <input id="code" value={code} maxLength={8} autoComplete="off" autoCapitalize="characters" onInput={e => setCode(e.currentTarget.value)} />
      {code.trim() ? (
        <>
          <label for="seat">Seat number</label>
          <input id="seat" value={seat} inputMode="numeric" maxLength={2} autoComplete="off" onInput={e => setSeat(e.currentTarget.value.replace(/\D/g, ''))} />
          <p class="note">Nothing is shared until your teacher has the consent form signed by your parent or guardian. Until then, answers wait on this phone. <Link href="/privacy">Privacy policy</Link></p>
        </>
      ) : <p class="note">With no class code, nothing leaves this phone.</p>}
      </>}
      <HelperChoices value={helper} onPick={pickHelper}/>
      {err && <p class="err" role="alert">{err}</p>}
      <button class="btn" disabled={busy}>{busy ? 'Checking…' : "Let's start"}</button>
      {!classroom && <p class="try-first"><Link href="/#activities">Try a mini lesson first</Link></p>}
    </form>
  )
}

function Road({ learner: first, onOpen, onData }: { learner: Learner; onOpen: (id: string) => void; onData: () => void }) {
  // Read fresh each render: a background sync may have changed it (e.g. the signed form arrived).
  const learner = getLearner() ?? first
  const stage = learnerStage(learner)
  // Only the subjects this level has lessons in.
  const subjects = ([['math', 'Math'], ['fil', 'Filipino'], ['read', 'English'], ['sci', 'Science']] as const).filter(([k]) => SKILLS.some(s => s.stage === stage && s.subject === k))
  const [picked, setTab] = useState<Subject>('math')
  const tab = subjects.some(([k]) => k === picked) ? picked : subjects[0]?.[0] ?? 'math'
  const mastery = getMastery()
  const list = SKILLS.filter(s => s.subject === tab && s.stage === stage)
  // A unit opens once the one before it is passed. Passed units stay open even if a later review slips.
  const locked = (i: number) => i > 0 && (mastery[list[i - 1].id] ?? 0) < PASS && !everPassed(list[i - 1].id)
  // Only this level's skills come back for review, so a Pre-K child never meets Grade 1 work here.
  const due = dueReviews().filter(id => skillById(id)?.stage === stage && isSaved(skillById(id)?.pack ?? ''))
  const next: (typeof list)[number] | undefined = list.find((s, i) => !locked(i) && s.lesson && level(mastery[s.id]) !== 'mastered') ?? list[0]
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
        <div><h1>Hi, {learner.nickname}!</h1><p>Tara, mag-aral tayo.{learner.className ? ` ${learner.className}, seat ${learner.seat}` : ''}</p><p class="lvlline">{stageOf(stage).title} · <button class="linkbtn" onClick={() => onOpen('level')}>Change level</button></p></div>
      </div>
      <div class="chips" role="group" aria-label="Subject">
        {subjects.map(([k, label]) => (
          <button key={k} aria-pressed={tab === k} class={'chip' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>
      {classroom ? <div class="week ready">
        <b>{Object.values(installed).filter(p => p.skills.some(id => skillById(id)?.stage === stage)).length} packs saved for {stageOf(stage).title}</b>
        <Link href="/classroom?receive">Get lessons from a teacher</Link>
      </div> : <><WeekCard stage={stage} /><p class="tiny"><Link href="/classroom?receive">Get lessons from a teacher</Link></p></>}
      {due.length > 0 && (
        <div class="cont review">
          <small>Review time</small>
          <b>{due.slice(0, 3).map(id => skillById(id)?.title).join(', ')}</b>
          <span>A few quick questions so what you learned sticks.</span>
          <button class="btn" onClick={() => onOpen('review')}>Start review</button>
        </div>
      )}
      {weekly && (
        <div class="cont review">
          <small>Week {weekly.week} test</small>
          <b>{size.test} mixed questions</b>
          <span>This week's skills and earlier ones, all in one test{typedTests(stage) ? ', with number answers typed' : ''}. Get {passOf(size.test)} right to pass.</span>
          <button class="btn" onClick={() => onOpen('weekly:' + tab)}>Start the week test</button>
        </div>
      )}
      {!next ? (
        <div class="cont quiet"><small>Coming soon</small><b>Lessons for {stageOf(stage).title}</b><span>They are being made. A grown-up can choose another level for now.</span></div>
      ) : <>
      <div class="cont">
        <small>Next up</small>
        <b>{next.title}</b>
        <span>{everPassed(next.id) ? `Passed at ${mastery[next.id] ?? 0}%. Get ${masterOf(size.test)} of ${size.test} on the unit test to master it.` : `Quick check, learn, practice, then a ${size.test}-question unit test. Get ${passOf(size.test)} right to unlock the next skill.`}</span>
        <button class="btn" onClick={() => onOpen(next.id)}>Start lesson</button>
      </div>
      {canHear() && words && (
        <div class="cont quiet">
          <small>Read aloud</small>
          <b>{next.title}</b>
          <span>{voiceOn() ? 'Read the words out loud. MangoMeow listens and helps.' : 'MangoMeow can listen while your child reads. A grown-up turns this on first.'}</span>
          <button class="btn" onClick={() => onOpen(voiceOn() ? 'read:' + next.id : 'voice')}>{voiceOn() ? 'Start reading' : 'Set up voice'}</button>
        </div>
      )}
      <ul class="path">
        {list.map((s, i) => {
          const L = locked(i)
          const pct = mastery[s.id] ?? 0
          const lv = level(pct)
          const soon = !s.lesson
          return (
            <li key={s.id}>
              <button class={`sk ${L || soon ? 'l' : lv === 'mastered' ? 'm' : pct ? 'p' : ''}`} disabled={L || soon} onClick={() => onOpen(s.id)}>
                <span class="dot">{lv === 'mastered' ? '✓' : i + 1}</span>
                <span><b>{s.title}</b><small>{s.sub}</small></span>
                <span class="pct">{soon ? 'Coming soon' : L ? 'Locked' : pct + '%'}</span>
              </button>
            </li>
          )
        })}
      </ul>
      </>}
      <p class="tiny">{!learner.classCode && !learner.signInCode ? (learner.emailSent ? 'Waiting for the parent to click the email link.' : 'Progress stays on this phone.') : learner.waiting ? `Waiting for your signed consent form. ${pending} answers are saved on this phone.` : !learner.classCode ? (pending ? `${pending} answers will be saved when you're online.` : 'Progress saved. You can sign in on any phone.') : pending ? `${pending} answers will go to your teacher when you're online.` : 'All progress shared with your teacher.'} <button class="linkbtn" onClick={onData}>My data</button>{canHear() && <> · <button class="linkbtn" onClick={() => onOpen('voice')}>Voice answers</button></>}</p>
    </div>
  )
}

/** What is kept, where, and a delete button: for parents, in plain words. */
function MyData({ learner, onBack, onDeleted }: { learner: Learner; onBack: () => void; onDeleted: () => void }) {
  const [sure, setSure] = useState(false)
  const [err, setErr] = useState('')
  const count = getAnswers().length
  return (
    <div class="scr"><div class="les mydata">
      <div class="lbar"><button aria-label="Back" onClick={onBack}>‹</button><h3>{learner.nickname}'s data</h3></div>
      <h3>On this phone</h3>
      <p>Nickname "{learner.nickname}", helper cat, {count} recent answers, and any downloaded lesson packs.</p>
      <h3>Shared</h3>
      {learner.classCode
        ? learner.waiting
          ? <p>Nothing yet. {learner.className ?? 'The class'}, seat {learner.seat}: the teacher has not received the signed consent form, so answers stay on this phone.</p>
          : <p>With the teacher of {learner.className ?? 'class ' + learner.classCode}, seat {learner.seat}: the nickname, and for each answer the skill, right or wrong, and the time. Deleted automatically after 13 months with no lessons. Only the teacher's own list says who sits in seat {learner.seat}.</p>
        : <p>Nothing. No class was joined, so nothing has left this phone.</p>}
      <p>Never collected: real name, phone number, photos, location, contacts or ads tracking. A parent's email, if given, is kept only in scrambled form.</p>
      {!classroom && <><h3>Sign in on another phone</h3>
      {learner.signInCode
        ? <><SignInCard nickname={learner.nickname} code={learner.signInCode} sub={learner.className ? `${learner.className}, seat ${learner.seat}` : undefined} /><Link href="/card" class="btn alt">Print this card</Link></>
        : learner.classCode
          ? <p>Your sign-in card appears here once your teacher has the signed form. Your teacher can also print it for you.</p>
          : <ParentSave learner={learner} />}</>}
      <p><Link href="/privacy">Read the privacy policy</Link></p>
      {err && <p class="err" role="alert">{err}</p>}
      {sure
        ? <button class="btn danger next" onClick={async () => { if (await deleteMyData()) onDeleted(); else setErr('Could not reach the server to delete shared data. Try again when online.') }}>Yes, delete everything</button>
        : <button class="btn alt next" onClick={() => setSure(true)}>Delete all of {learner.nickname}'s data</button>}
    </div></div>
  )
}

/** A 20-second pause for the eyes. The child can skip it, but the button is quiet until the count ends. */
function RestEyes({ onDone }: { onDone: () => void }) {
  const [left, setLeft] = useState(REST_SECONDS)
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t) }, [left])
  return (
    <div class="scr"><div class="les"><div class="stage done rest">
      <HelperResult />
      <h3>{left > 0 ? 'Time to rest your eyes' : 'All rested!'}</h3>
      <p>Look at something far away, like a tree or the sky. Tumingin sa malayo.</p>
      <div class="eq" aria-live="off">{left > 0 ? left : '✓'}</div>
      <p class="note">You have been learning for 20 minutes. Blink, stretch, drink some water.</p>
      <button class={'btn next' + (left > 0 ? ' alt' : '')} onClick={onDone}>{left > 0 ? 'Skip' : 'Back to my road'}</button>
    </div></div></div>
  )
}

/** A grown-up changes the child's level. Progress on every level is kept. */
function LevelPick({ current, onDone }: { current: Stage; onDone: () => void }) {
  return (
    <div class="scr"><div class="les mydata">
      <div class="lbar"><button aria-label="Back" onClick={onDone}>‹</button><h3>Choose a level</h3></div>
      <p><b>For a grown-up.</b> Pick the level that fits your child now. Progress on every level is kept, so you can switch back any time.</p>
      <div class="levels col">
        {STAGES.map(s => (
          <button key={s.id} class={'lvl' + (current === s.id ? ' on' : '')} aria-pressed={current === s.id} onClick={() => { setStage(s.id); onDone() }}>
            <b>{s.title}</b><small>{s.ages}{SKILLS.some(k => k.stage === s.id && k.lesson) ? '' : ' · coming soon'}</small>
          </button>
        ))}
      </div>
      <p class="note">Pre-K1, Pre-K2 and Kindergarten read every instruction aloud, so a child who can't read yet can play. Sit with them: these are made for doing together.</p>
    </div></div>
  )
}

function StatusBar() {
  const [b, setB] = useState(0)
  useEffect(() => { if (classroom) return; const t = setInterval(() => setB(bytesThisVisit()), 2000); setB(bytesThisVisit()); return () => clearInterval(t) }, [])
  if (classroom) return <div class="sb">Offline lessons · Saved on this phone</div>
  return <div class="sb"><span>{navigator.onLine ? 'Online' : 'Offline, still works'}</span><span>{b ? `${formatBytes(b)} used this visit` : ''}</span></div>
}

function LessonScreen({ id, read, onExit }: { id: string; read?: boolean; onExit: () => void }) {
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
  if (!s || !s.lesson) return <div class="scr"><p>That lesson is not ready yet.</p><button class="btn" onClick={onExit}>Back</button></div>
  return (
    <div class="scr">
      <StatusBar />
      {!content ? (
        <div class="les"><div class="stage">{err ? <><h3>{classroom ? 'Lesson not saved yet' : 'No signal'}</h3><p>{err}</p>{classroom && <Link href="/classroom?receive">Get lessons</Link>}<button class="btn next" onClick={onExit}>Back to my road</button></> : <h3>Getting your lesson…</h3>}</div></div>
      ) : read ? <ReadAloud skill={s} content={content} onExit={onExit} /> : <Unit skill={s} content={content} onExit={onExit} />}
    </div>
  )
}

/** The weekly Wi-Fi download: this week's pack and next week's, so the child never runs out mid-week. */
function WeekCard({ stage }: { stage: Stage }) {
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
        <small>{ready ? (stale ? 'Time for a new week' : 'Ready offline') : 'Download on Wi-Fi'}</small>
        <b>{weeks.length > 1 ? `Weeks ${weeks[0]} and ${weeks[1]}` : `Week ${weeks[0]}`}</b>
        <span>
          {ready
            ? stale ? `Saved ${daysAgo(oldest)} days ago. Next time you're on Wi-Fi, tap Update.` : `Saved on this phone. Learn all week with no mobile data.`
            : `About ${formatBytes(size)}. Get it once, then learn all week with no mobile data.`}
        </span>
        {!ready && net === 'cellular' && <span class="warn">You're on mobile data now. It's cheaper to wait for Wi-Fi.</span>}
        {err && <span class="err">{err}</span>}
      </div>
      {progress !== null ? <div class="prog big" role="progressbar" aria-label="Lesson download" aria-valuenow={progress}><i style={{ width: progress + '%' }} /></div>
        : (!ready || stale) && <button class="btn" disabled={!navigator.onLine} onClick={get}>{!navigator.onLine ? 'Needs a signal' : stale ? 'Update' : "Get this week's lessons"}</button>}
      {askVoices && !stale && (later ? (
        <button class="linkbtn" disabled={!navigator.onLine} onClick={() => setLater(false)}>Add voices ({formatBytes(voices.bytes)})</button>
      ) : (
        <div class="voices" role="group" aria-labelledby="vq">
          <b id="vq">Save the voices for offline use?</b>
          <span>
            About {formatBytes(voices.bytes)} more. Online, each recording plays as needed and can use mobile data.
            Save the voices now to hear the same recordings offline.
            {isYoung(stage) && ' Young children learn letter sounds by hearing them, so voices are recommended for this level.'}
          </span>
          <span class="warn">{net === 'cellular' ? "You're on mobile data now." : net === 'wifi' ? '' : "This phone doesn't tell us whether it's on Wi-Fi or mobile data."}</span>
          <div class="row">
            <button class="btn" disabled={!navigator.onLine} onClick={getVoices}>Download voices</button>
            <button class="btn alt" onClick={() => setLater(true)}>Not now</button>
          </div>
        </div>
      ))}
      {(ready && (askVoices || pref === 'never') || pref !== 'ask') && (
        <details class="vpref">
          <summary>Voice downloads: {pref === 'always' ? 'always' : pref === 'never' ? 'off' : 'ask me when not on Wi-Fi'}</summary>
          <div role="radiogroup" aria-label="When to download voices">
            {([['ask', 'Ask before saving a whole voice pack when not on Wi-Fi'], ['always', 'Always download voices, even on mobile data'], ['never', "Never download voices (use the phone's own voice)"]] as [VoiceDownloads, string][]).map(([k, label]) => (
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
  const [email, setEmail] = useState('')
  const [agree, setAgree] = useState(false)
  const [sent, setSent] = useState(!!learner.emailSent)
  const [err, setErr] = useState('')
  if (sent) return <p>We emailed the parent a link. When they open it, {learner.nickname}'s sign-in card appears here next time this phone is online. <button class="linkbtn" onClick={() => setSent(false)}>Use a different email</button></p>
  return (
    <form onSubmit={async e => {
      e.preventDefault(); setErr('')
      if (!agree) return setErr('The parent or guardian needs to tick the box.')
      try { await sendParentEmail(email); setSent(true) } catch (x) { setErr(x instanceof Error ? x.message : 'Could not send.') }
    }}>
      <p>To keep {learner.nickname}'s progress if this phone is lost, a parent or guardian can save it with their email. You then get a sign-in card to use on any phone.</p>
      <label for="pemail">Parent's email</label>
      <input id="pemail" type="email" value={email} autoComplete="email" onInput={e => setEmail(e.currentTarget.value)} />
      <label class="consent"><input type="checkbox" checked={agree} onChange={e => setAgree(e.currentTarget.checked)} /><span>I am {learner.nickname}'s parent or guardian. Save their nickname and lesson results so they can sign in on other phones. <Link href="/privacy">Privacy policy</Link></span></label>
      {err && <p class="err" role="alert">{err}</p>}
      <button class="btn">Email me the link</button>
    </form>
  )
}
