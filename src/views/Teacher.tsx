import { useCopy } from '../Language'
import { useEffect, useState } from 'preact/hooks'
import { SKILLS, type Stage } from '../lib/skills'
import { PASS } from '../lib/mastery'
import { getTeacherClass, saveTeacherClass, type TeacherClass } from '../lib/store'
import { Drawing } from '../Art'
import { Link } from '../app'

interface Seat { seat: number; consentAt: number | null; nickname: string | null; signInCode?: string | null; mastery: Record<string, number>; perfect?: Record<string, number>; completed?: string[] }

// Shown before a teacher has a class, so they can see what the page will look like.
const SAMPLE: Seat[] = [
  [1, 'Ana', [100, 90, 0, 0, 90, 40, 0]], [2, 'Biboy', [90, 80, 0, 0, 80, 0, 0]], [3, 'Carlo', [70, 0, 0, 0, 70, 0, 0]],
  [4, 'Dang', [100, 100, 0, 0, 100, 90, 0]], [5, null, [0, 0, 0, 0, 0, 0, 0]], [6, 'Fe', [90, 70, 0, 0, 90, 80, 0]],
].map(([seat, n, s]) => ({
  seat: seat as number, consentAt: seat === 5 ? null : 1, nickname: n as string | null,
  perfect: (seat === 1 ? { add10: 2, sub10: 1 } : seat === 4 ? { add10: 2, sub10: 2 } : {}) as Record<string, number>,
  mastery: Object.fromEntries(SKILLS.map((k, i) => [k.id, (s as number[])[i]]).filter(([, p]) => p)),
}))

const GRADES = ['Pre-K1', 'Pre-K2', 'Kinder', ...Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`)]
/** The app's level for a class's grade. Grades with no lessons of their own yet show Grade 1. */
const stageFor = (grade?: string | null): Stage => (grade === 'Pre-K1' ? 'prek1' : grade === 'Pre-K2' ? 'prek2' : grade === 'Kinder' ? 'k' : /^Grade (\d+)$/.test(grade ?? '') ? (`g${grade!.slice(6)}` as Stage) : 'g1')
const skillsFor = (grade?: string | null) => SKILLS.filter(s => s.stage === stageFor(grade))

export function Teacher() {
  const { tr, message } = useCopy()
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
      <h1 class="h2">{tr('Your classroom', 'Ang iyong klase')}</h1>
      <p><Link href="/deped" class="btn alt">{tr('DepEd books and guides', 'Mga aklat at gabay ng DepEd')}</Link></p>
      <p><Link href="/classroom" class="btn">{tr('Share offline lessons', 'Magbahagi ng mga aralin para sa offline na paggamit')}</Link></p>
      <p>{tr('Make a class and you get a class code and numbered seats. Write each student\'s real name next to their seat number on your own list: MangoMeow never stores names. Send home a consent form for each seat, and mark it received when it comes back signed. Nothing is shared for a child until then.', 'Gumawa ng klase para makakuha ng code at mga upuang may numero. Sa sarili mong listahan, itapat ang tunay na pangalan ng bawat mag-aaral sa numero ng upuan. Hindi nagtatago ng mga pangalan ang MangoMeow. Magpauwi ng pormularyo ng pahintulot para sa bawat upuan at markahan kapag naibalik na may pirma. Saka pa lang maibabahagi ang datos ng bata.')}</p>
      <p>{tr('Just want the materials? Every unit has a', 'Materyales lang ba ang kailangan mo? Bawat aralin ay may')} <Link href="/plan">{tr('weekly lesson plan in the ILAW format', 'lingguhang plano sa pormat na ILAW')}</Link> {tr('and a', 'at')} <Link href="/worksheet">{tr('printable worksheet', 'pagsasanay na puwedeng i-print')}</Link>{tr(', no class needed.', ', kahit walang klase.')}</p>
      <p><Link class="btn alt" href="/curriculum#calendar">{tr('Download by month or year for one or all grades', 'I-download bawat buwan o taon para sa isa o lahat ng baitang')}</Link></p>
      <div class="forms">
        <NewClass onMade={c => { saveTeacherClass(c); setCls(c) }} />
        <OpenClass onOpen={c => { saveTeacherClass(c); setCls(c) }} />
      </div>
      <h2>{tr('What your class page will look like', 'Ganito ang magiging pahina ng klase mo')}</h2>
      <p class="note">{tr('Sample class, not real learners.', 'Halimbawa lang ito. Kathang-isip ang mga mag-aaral.')}</p>
      <Grid seats={SAMPLE} />
    </div></section>
  )

  const signed = seats?.filter(s => s.consentAt).length ?? 0
  return (
    <section class="band"><div class="wrap">
      <h1 class="h2">{cls.name}{cls.grade ? `, ${tr(cls.grade, cls.grade.replace(/^Grade /, 'Baitang '))}` : ''}</h1>
      <div class="joinbox">
        <div><span>{tr('Class code for kids', 'Code ng klase para sa mga bata')}</span><b class="code">{cls.code}</b></div>
        <p>{tr('Each child types this code and their seat number. Keep your teacher key private: it lets you open this page on another phone.', 'Ilalagay ng bawat bata ang code na ito at ang numero ng upuan niya. Ingatan ang lihim na susi ng guro. Magagamit mo ito para buksan ang pahinang ito sa ibang telepono.')}</p>
        <details><summary>{tr('Show teacher key', 'Ipakita ang susi ng guro')}</summary><code>{cls.teacherKey}</code></details>
      </div>
      <div class="row-actions">
        <Link href="/classroom" class="btn">{tr('Share offline lessons', 'Magbahagi ng mga aralin para sa offline na paggamit')}</Link>
        <Link href="/deped" class="btn alt">{tr('DepEd books and guides', 'Mga aklat at gabay ng DepEd')}</Link>
        <Link href="/forms/consent" class="btn">{tr('Print consent forms', 'I-print ang mga pormularyo ng pahintulot')}</Link>
        <Link href="/forms/school" class="btn alt">{tr('Print school agreement', 'I-print ang kasunduan sa paaralan')}</Link>
        <Link href="/forms/cards" class="btn alt">{tr('Print sign-in cards', 'I-print ang mga kard sa pag-sign in')}</Link>
        <Link href="/plan" class="btn alt">{tr('Lesson plans', 'Mga plano ng aralin')}</Link>
        <Link href={'/curriculum?grade=' + stageFor(cls.grade) + '#calendar'} class="btn alt">{tr('Download by month or year for one or all grades', 'I-download bawat buwan o taon para sa isa o lahat ng baitang')}</Link>
        <Link href="/worksheet" class="btn alt">{tr('Print worksheets', 'I-print ang mga pagsasanay')}</Link>
        <Link href="/curriculum" class="btn alt">{tr('Curriculum map', 'Kurikulum')}</Link>
        <button class="btn alt" onClick={load}>{tr('Refresh', 'I-refresh')}</button>
      </div>
      {err && <p class="err" role="alert">{message(err)}</p>}
      {seats && (
        <>
          <div class="stats">
            <div class="stat"><small>{tr('Signed forms', 'Mga pirmadong pormularyo')}</small><b>{signed}</b> <span>{tr('of', 'sa')} {seats.length} {tr('received', 'ang natanggap')}</span></div>
            <div class="stat"><small>{tr('Learners joined', 'Mga mag-aaral na sumali')}</small><b>{seats.filter(s => s.nickname).length}</b> <span>{tr('of', 'sa')} {seats.length} {tr('seats', 'upuan')}</span></div>
            <div class="stat"><small>{tr('Need help this week', 'Kailangan ng tulong ngayong linggo')}</small><b>{seats.filter(s => skillsFor(cls.grade).some(k => s.mastery[k.id] < PASS)).length}</b> <span>{tr('below 80% on a skill', 'mas mababa sa 80% sa isang kasanayan')}</span></div>
          </div>
          <p>{tr('When a form comes back signed, tap "Mark received" for that seat. To withdraw consent, tap it again: that seat\'s data is deleted at once.', 'Kapag naibalik na ang pirmadong pormularyo, pindutin ang “Natanggap na” sa upuang iyon. Pindutin itong muli para bawiin ang pahintulot. Mabubura kaagad ang datos para sa upuang iyon.')}</p>
          <Grid seats={seats} onConsent={setConsent} grade={cls.grade} />
          <div class="row-actions">
            <button class="btn alt" onClick={async () => { await api('/seats', { method: 'POST', body: JSON.stringify({ count: 5 }) }); await load() }}>{tr('Add 5 seats', 'Magdagdag ng 5 upuan')}</button>
            <button class="btn alt" onClick={() => { saveTeacherClass(null); setCls(null); setSeats(null) }}>{tr('Switch class', 'Lumipat ng klase')}</button>
            {sure
              ? <button class="btn danger" onClick={async () => {
                  try { if (!(await api('', { method: 'DELETE' })).ok) throw new Error() } catch { return setErr('Could not delete the class. Check your signal and try again.') }
                  saveTeacherClass(null); setCls(null); setSeats(null); setSure(false)
                }}>{tr('Yes, delete the class and all its data', 'Oo, burahin ang klase at lahat ng datos nito')}</button>
              : <button class="btn alt" onClick={() => setSure(true)}>{tr('Delete class', 'Burahin ang klase')}</button>}
          </div>
        </>
      )}
    </div></section>
  )
}

function NewClass({ onMade }: { onMade: (c: TeacherClass) => void }) {
  const { tr, message } = useCopy()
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
      <h2>{tr('Make a new class', 'Gumawa ng bagong klase')}</h2>
      <label for="cname">{tr('Class name', 'Pangalan ng klase')}</label>
      <input id="cname" value={name} maxLength={60} placeholder="Sampaguita" onInput={e => setName(e.currentTarget.value)} />
      <label for="cgrade">{tr('Grade', 'Baitang')}</label>
      <select id="cgrade" value={grade} onChange={e => setGrade(e.currentTarget.value)}>{GRADES.map(g => <option key={g} value={g}>{tr(g, g.replace(/^Grade /, 'Baitang '))}</option>)}</select>
      <label for="ccount">{tr('Number of students', 'Bilang ng mga mag-aaral')}</label>
      <input id="ccount" value={count} inputMode="numeric" maxLength={2} onInput={e => setCount(e.currentTarget.value.replace(/\D/g, ''))} />
      {err && <p class="err" role="alert">{message(err)}</p>}
      <button class="btn">{tr('Make class', 'Gumawa ng klase')}</button>
    </form>
  )
}

function OpenClass({ onOpen }: { onOpen: (c: TeacherClass) => void }) {
  const { tr } = useCopy()
  const [code, setCode] = useState('')
  const [key, setKey] = useState('')
  return (
    <form class="card form" onSubmit={e => { e.preventDefault(); if (code && key) onOpen({ code: code.trim().toUpperCase(), teacherKey: key.trim(), name: tr('My class', 'Aking klase') }) }}>
      <h2>{tr('Open a class you already made', 'Magbukas ng dati mo nang ginawang klase')}</h2>
      <label for="ocode">{tr('Class code', 'Code ng klase')}</label>
      <input id="ocode" value={code} maxLength={8} autoCapitalize="characters" onInput={e => setCode(e.currentTarget.value)} />
      <label for="okey">{tr('Teacher key', 'Susi ng guro')}</label>
      <input id="okey" value={key} autoComplete="off" onInput={e => setKey(e.currentTarget.value)} />
      <button class="btn alt">{tr('Open class', 'Buksan ang klase')}</button>
    </form>
  )
}

function Grid({ seats, onConsent, grade }: { seats: Seat[]; onConsent?: (seat: number, on: boolean) => void; grade?: string | null }) {
  const { tr, skillTitle } = useCopy()
  const [confirm, setConfirm] = useState<number | null>(null)
  const SKILLS = skillsFor(grade)
  const needHelp = seats.map(s => ({ s, weak: SKILLS.filter(k => s.mastery[k.id] < PASS) })).filter(x => x.weak.length)
  return (
    <>
      <p>{tr('Each cell shows recent accuracy. A check means the learner passed a lesson quiz with at least 80%. Finish all lessons to move up.', 'Makikita ang porsiyento ng mga tamang sagot. May tsek kung pumasa sa pagsusulit na may 80% o higit pa. Tapusin ang lahat ng aralin para umakyat ng baitang.')}</p>
      <div class="key">
        <span><i class="m" />{tr('✓ Lesson complete', '✓ Tapos na ang aralin')}</span><span><i class="p" />{tr('Recent accuracy of 80% or higher', '80% o higit na tamang sagot kamakailan')}</span>
        <span><i class="w" />{tr('Still learning', 'Nag-aaral pa')}</span><span>{tr('Dash means not started', 'Ang gitling ay tanda na hindi pa nagsisimula')}</span>
      </div>
      <div class="scroll" tabIndex={0} role="region" aria-label={tr('Class progress by skill', 'Pag-unlad ng klase sa bawat kasanayan')}>
        <table>
          <thead><tr><th>{tr('Seat', 'Upuan')}</th><th>{tr('Signed form', 'Pirmadong pormularyo')}</th><th>{tr('Nickname', 'Palayaw')}</th>{SKILLS.map(s => <th key={s.id}>{skillTitle(s)}</th>)}</tr></thead>
          <tbody>
            {seats.map(r => (
              <tr key={r.seat}>
                <td><b>{r.seat}</b></td>
                <td>{!onConsent ? (r.consentAt ? tr('Received', 'Natanggap') : tr('Waiting', 'Hinihintay'))
                  : r.consentAt
                    ? confirm === r.seat
                      ? <button class="pill danger" onClick={() => { setConfirm(null); onConsent(r.seat, false) }}>{tr('Withdraw and delete?', 'Bawiin at burahin?')}</button>
                      : <button class="pill on" onClick={() => setConfirm(r.seat)}>{tr('Received', 'Natanggap')}</button>
                    : <button class="pill" onClick={() => onConsent(r.seat, true)}>{tr('Mark received', 'Natanggap na')}</button>}
                </td>
                <td>{r.nickname ?? <span class="c n">{tr('not joined', 'hindi pa sumasali')}</span>}</td>
                {SKILLS.map(s => {
                  const p = r.mastery[s.id]
                  const done = r.completed?.includes(s.id) || !!r.perfect?.[s.id]
                  return <td key={s.id} class={'c ' + (done ? 'm' : p >= PASS ? 'p' : p != null ? 'w' : 'n')}><span>{p != null ? p + '%' : '–'}</span>{done && <div role="img" aria-label={tr('Complete', 'Tapos na')}>✓</div>}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {needHelp.length > 0 && (
        <>
          <h2>{tr('Who to sit with this week', 'Mga tututukan ngayong linggo')}</h2>
          <div class="help">
            {needHelp.map(({ s, weak }) => <div class="card" key={s.seat}><h3>{tr('Seat', 'Upuan')} {s.seat}{s.nickname ? `, ${s.nickname}` : ''}</h3><p>{weak.map(k => tr(`${k.title} at ${s.mastery[k.id]}%`, `${skillTitle(k)} (${s.mastery[k.id]}%)`)).join(', ')}</p></div>)}
          </div>
        </>
      )}
    </>
  )
}
