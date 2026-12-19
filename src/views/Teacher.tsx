import { useEffect, useState } from 'preact/hooks'
import { SKILLS, type Stage } from '../lib/skills'
import { level } from '../lib/mastery'
import { getTeacherClass, saveTeacherClass, type TeacherClass } from '../lib/store'
import { Drawing } from '../Art'
import { Link } from '../app'

interface Seat { seat: number; consentAt: number | null; nickname: string | null; signInCode?: string | null; mastery: Record<string, number> }

// Shown before a teacher has a class, so they can see what the page will look like.
const SAMPLE: Seat[] = [
  [1, 'Ana', [100, 90, 0, 0, 90, 40, 0]], [2, 'Biboy', [90, 80, 0, 0, 80, 0, 0]], [3, 'Carlo', [70, 0, 0, 0, 70, 0, 0]],
  [4, 'Dang', [100, 100, 0, 0, 100, 90, 0]], [5, null, [0, 0, 0, 0, 0, 0, 0]], [6, 'Fe', [90, 70, 0, 0, 90, 80, 0]],
].map(([seat, n, s]) => ({
  seat: seat as number, consentAt: seat === 5 ? null : 1, nickname: n as string | null,
  mastery: Object.fromEntries(SKILLS.map((k, i) => [k.id, (s as number[])[i]]).filter(([, p]) => p)),
}))

const GRADES = ['Pre-K1', 'Pre-K2', 'Kinder', ...Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`)]
/** The app's level for a class's grade. Grades with no lessons of their own yet show Grade 1. */
const stageFor = (grade?: string | null): Stage => (grade === 'Pre-K1' ? 'prek1' : grade === 'Pre-K2' ? 'prek2' : grade === 'Kinder' ? 'k' : /^Grade (\d+)$/.test(grade ?? '') ? (`g${grade!.slice(6)}` as Stage) : 'g1')
const skillsFor = (grade?: string | null) => SKILLS.filter(s => s.stage === stageFor(grade))

export function Teacher() {
  const [cls, setCls] = useState<TeacherClass | null>(getTeacherClass())
  const [seats, setSeats] = useState<Seat[] | null>(null)
  const [err, setErr] = useState('')
  const [sure, setSure] = useState(false)

  const api = (path: string, init: RequestInit = {}) =>
    fetch(`/api/classes/${cls!.code}${path}`, { ...init, headers: { 'content-type': 'application/json', 'x-teacher-key': cls!.teacherKey } })

  async function load() {
    if (!cls) return
    setErr('')
    try {
      const res = await api('')
      if (!res.ok) throw new Error((await res.json()).error)
      const body = await res.json()
      setSeats(body.seats)
      if (body.name !== cls.name || body.grade !== cls.grade) { const c = { ...cls, name: body.name, grade: body.grade }; saveTeacherClass(c); setCls(c) }
    } catch (e) { setErr(e instanceof Error && e.message !== 'Failed to fetch' ? e.message : 'Could not reach the server. Check your signal and try again.') }
  }
  useEffect(() => { void load() }, [cls?.code])

  async function setConsent(seat: number, on: boolean) {
    try { if (!(await api(`/seats/${seat}`, { method: 'PATCH', body: JSON.stringify({ consent: on }) })).ok) throw new Error(); await load() }
    catch { setErr('Could not save. Check your signal and try again.') }
  }

  if (!cls) return (
    <section class="band"><div class="wrap">
      <div class="illustrated-heading"><Drawing name="typing" /></div>
      <h1 class="h2">Your classroom</h1>
      <p><Link href="/classroom" class="btn">Share offline lessons</Link></p>
      <p>Make a class and you get a class code and numbered seats. Write each student's real name next to their seat number on your own list: MangoMeow never stores names. Send home a consent form for each seat, and mark it received when it comes back signed. Nothing is shared for a child until then.</p>
      <p>Just want the materials? Every unit has a <Link href="/plan">weekly lesson plan in the ILAW format</Link> and a <Link href="/worksheet">printable worksheet</Link>, no class needed.</p>
      <div class="forms">
        <NewClass onMade={c => { saveTeacherClass(c); setCls(c) }} />
        <OpenClass onOpen={c => { saveTeacherClass(c); setCls(c) }} />
      </div>
      <h2>What your class page will look like</h2>
      <p class="note">Sample class, not real learners.</p>
      <Grid seats={SAMPLE} />
    </div></section>
  )

  const signed = seats?.filter(s => s.consentAt).length ?? 0
  return (
    <section class="band"><div class="wrap">
      <h1 class="h2">{cls.name}{cls.grade ? `, ${cls.grade}` : ''}</h1>
      <div class="joinbox">
        <div><span>Class code for kids</span><b class="code">{cls.code}</b></div>
        <p>Each child types this code and their seat number. Keep your teacher key private: it lets you open this page on another phone.</p>
        <details><summary>Show teacher key</summary><code>{cls.teacherKey}</code></details>
      </div>
      <div class="row-actions">
        <Link href="/classroom" class="btn">Share offline lessons</Link>
        <Link href="/forms/consent" class="btn">Print consent forms</Link>
        <Link href="/forms/school" class="btn alt">Print school agreement</Link>
        <Link href="/forms/cards" class="btn alt">Print sign-in cards</Link>
        <Link href="/plan" class="btn alt">Lesson plans</Link>
        <Link href="/worksheet" class="btn alt">Print worksheets</Link>
        <Link href="/curriculum" class="btn alt">Curriculum map</Link>
        <button class="btn alt" onClick={load}>Refresh</button>
      </div>
      {err && <p class="err" role="alert">{err}</p>}
      {seats && (
        <>
          <div class="stats">
            <div class="stat"><small>Signed forms</small><b>{signed}</b> <span>of {seats.length} received</span></div>
            <div class="stat"><small>Learners joined</small><b>{seats.filter(s => s.nickname).length}</b> <span>of {seats.length} seats</span></div>
            <div class="stat"><small>Need help this week</small><b>{seats.filter(s => skillsFor(cls.grade).some(k => level(s.mastery[k.id]) === 'learning')).length}</b> <span>below 80% on a skill</span></div>
          </div>
          <p>When a form comes back signed, tap "Mark received" for that seat. To withdraw consent, tap it again: that seat's data is deleted at once.</p>
          <Grid seats={seats} onConsent={setConsent} grade={cls.grade} />
          <div class="row-actions">
            <button class="btn alt" onClick={async () => { await api('/seats', { method: 'POST', body: JSON.stringify({ count: 5 }) }); await load() }}>Add 5 seats</button>
            <button class="btn alt" onClick={() => { saveTeacherClass(null); setCls(null); setSeats(null) }}>Switch class</button>
            {sure
              ? <button class="btn danger" onClick={async () => {
                  try { if (!(await api('', { method: 'DELETE' })).ok) throw new Error() } catch { return setErr('Could not delete the class. Check your signal and try again.') }
                  saveTeacherClass(null); setCls(null); setSeats(null); setSure(false)
                }}>Yes, delete the class and all its data</button>
              : <button class="btn alt" onClick={() => setSure(true)}>Delete class</button>}
          </div>
        </>
      )}
    </div></section>
  )
}

function NewClass({ onMade }: { onMade: (c: TeacherClass) => void }) {
  const [name, setName] = useState('')
  const [grade, setGrade] = useState('Grade 1')
  const [count, setCount] = useState('30')
  const [err, setErr] = useState('')
  return (
    <form class="card form" onSubmit={async e => {
      e.preventDefault(); setErr('')
      try {
        const res = await fetch('/api/classes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, grade, seats: Number(count) || 30 }) })
        if (!res.ok) throw new Error()
        onMade(await res.json())
      } catch { setErr('Could not make the class. Check your signal and try again.') }
    }}>
      <h2>Make a new class</h2>
      <label for="cname">Class name</label>
      <input id="cname" value={name} maxLength={60} placeholder="Sampaguita" onInput={e => setName(e.currentTarget.value)} />
      <label for="cgrade">Grade</label>
      <select id="cgrade" value={grade} onChange={e => setGrade(e.currentTarget.value)}>{GRADES.map(g => <option key={g}>{g}</option>)}</select>
      <label for="ccount">Number of students</label>
      <input id="ccount" value={count} inputMode="numeric" maxLength={2} onInput={e => setCount(e.currentTarget.value.replace(/\D/g, ''))} />
      {err && <p class="err" role="alert">{err}</p>}
      <button class="btn">Make class</button>
    </form>
  )
}

function OpenClass({ onOpen }: { onOpen: (c: TeacherClass) => void }) {
  const [code, setCode] = useState('')
  const [key, setKey] = useState('')
  return (
    <form class="card form" onSubmit={e => { e.preventDefault(); if (code && key) onOpen({ code: code.trim().toUpperCase(), teacherKey: key.trim(), name: 'My class' }) }}>
      <h2>Open a class you already made</h2>
      <label for="ocode">Class code</label>
      <input id="ocode" value={code} maxLength={8} autoCapitalize="characters" onInput={e => setCode(e.currentTarget.value)} />
      <label for="okey">Teacher key</label>
      <input id="okey" value={key} autoComplete="off" onInput={e => setKey(e.currentTarget.value)} />
      <button class="btn alt">Open class</button>
    </form>
  )
}

function Grid({ seats, onConsent, grade }: { seats: Seat[]; onConsent?: (seat: number, on: boolean) => void; grade?: string | null }) {
  const [confirm, setConfirm] = useState<number | null>(null)
  const SKILLS = skillsFor(grade)
  const needHelp = seats.map(s => ({ s, weak: SKILLS.filter(k => level(s.mastery[k.id]) === 'learning') })).filter(x => x.weak.length)
  return (
    <>
      <div class="key">
        <span><i class="m" />Mastered, 9 of last 10</span><span><i class="p" />Passed, 8 of last 10</span>
        <span><i class="w" />Still learning</span><span>Dash means not started</span>
      </div>
      <div class="scroll" tabIndex={0} role="region" aria-label="Class progress by skill">
        <table>
          <thead><tr><th>Seat</th><th>Signed form</th><th>Nickname</th>{SKILLS.map(s => <th key={s.id}>{s.title}</th>)}</tr></thead>
          <tbody>
            {seats.map(r => (
              <tr key={r.seat}>
                <td><b>{r.seat}</b></td>
                <td>{!onConsent ? (r.consentAt ? 'Received' : 'Waiting')
                  : r.consentAt
                    ? confirm === r.seat
                      ? <button class="pill danger" onClick={() => { setConfirm(null); onConsent(r.seat, false) }}>Withdraw and delete?</button>
                      : <button class="pill on" onClick={() => setConfirm(r.seat)}>Received</button>
                    : <button class="pill" onClick={() => onConsent(r.seat, true)}>Mark received</button>}
                </td>
                <td>{r.nickname ?? <span class="c n">not joined</span>}</td>
                {SKILLS.map(s => {
                  const p = r.mastery[s.id]; const lv = level(p)
                  return <td key={s.id} class={'c ' + (lv === 'mastered' ? 'm' : lv === 'passed' ? 'p' : lv === 'learning' ? 'w' : 'n')}><span>{p ? p + '%' : '–'}</span></td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {needHelp.length > 0 && (
        <>
          <h2>Who to sit with this week</h2>
          <div class="help">
            {needHelp.map(({ s, weak }) => <div class="card" key={s.seat}><h3>Seat {s.seat}{s.nickname ? `, ${s.nickname}` : ''}</h3><p>{weak.map(k => `${k.title} at ${s.mastery[k.id]}%`).join(', ')}</p></div>)}
          </div>
        </>
      )}
    </>
  )
}
