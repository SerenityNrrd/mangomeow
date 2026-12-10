import { useEffect, useState } from 'preact/hooks'
import { SKILLS } from '../lib/skills'
import { level } from '../lib/mastery'
import { getTeacherClass, saveTeacherClass, type TeacherClass } from '../lib/store'

interface Row { nickname: string; mastery: Record<string, number> }

// Shown before a teacher has a class, so they can see what the grid will look like.
const SAMPLE: Row[] = [
  ['Ana', [100, 90, 0, 0, 90, 40, 0]], ['Biboy', [90, 80, 0, 0, 80, 0, 0]], ['Carlo', [70, 0, 0, 0, 70, 0, 0]],
  ['Dang', [100, 100, 0, 0, 100, 90, 0]], ['Elmer', [80, 30, 0, 0, 60, 0, 0]], ['Fe', [90, 70, 0, 0, 90, 80, 0]],
].map(([n, s]) => ({ nickname: n as string, mastery: Object.fromEntries(SKILLS.map((k, i) => [k.id, (s as number[])[i]])) }))

export function Teacher() {
  const [cls, setCls] = useState<TeacherClass | null>(getTeacherClass())
  const [rows, setRows] = useState<Row[] | null>(null)
  const [err, setErr] = useState('')
  const [sure, setSure] = useState(false)

  async function load(c: TeacherClass) {
    setErr('')
    try {
      const res = await fetch(`/api/classes/${c.code}`, { headers: { 'x-teacher-key': c.teacherKey } })
      if (!res.ok) throw new Error((await res.json()).error)
      setRows((await res.json()).learners)
    } catch (e) { setErr(e instanceof Error && e.message !== 'Failed to fetch' ? e.message : 'Could not reach the server. Check your signal and try again.') }
  }
  useEffect(() => { if (cls) void load(cls) }, [cls])

  return (
    <section class="band"><div class="wrap">
      {cls ? (
        <>
          <h1 class="h2">{cls.name}</h1>
          <div class="joinbox">
            <div><span>Class code for kids</span><b class="code">{cls.code}</b></div>
            <p>Kids type this code on the Learn page. Keep your teacher key private: it is what lets you open this page on another phone.</p>
            <details><summary>Show teacher key</summary><code>{cls.teacherKey}</code></details>
          </div>
          <div class="row-actions">
            <button class="btn" onClick={() => load(cls)}>Refresh</button>
            <button class="btn alt" onClick={() => { saveTeacherClass(null); setCls(null); setRows(null) }}>Switch class</button>
            {sure
              ? <button class="btn danger" onClick={async () => {
                  try { const r = await fetch(`/api/classes/${cls.code}`, { method: 'DELETE', headers: { 'x-teacher-key': cls.teacherKey } }); if (!r.ok) throw new Error() } catch { return setErr('Could not delete the class. Check your signal and try again.') }
                  saveTeacherClass(null); setCls(null); setRows(null); setSure(false)
                }}>Yes, delete the class and all its data</button>
              : <button class="btn alt" onClick={() => setSure(true)}>Delete class</button>}
          </div>
          {err && <p class="err" role="alert">{err}</p>}
          {rows && (rows.length ? <Grid rows={rows} /> : <p class="empty">No learners yet. Share the code {cls.code}, and their progress shows here after their next lesson.</p>)}
        </>
      ) : (
        <>
          <h1 class="h2">See who has mastered each skill, without grading anything</h1>
          <p>Make a class, share the 6-letter code, and the grid fills itself from the kids' practice. Kids only give a nickname, and a parent, guardian or you (with the school's permission) agrees before anything is shared. Data is deleted 13 months after a child's last lesson.</p>
          <div class="forms">
            <NewClass onMade={c => { saveTeacherClass(c); setCls(c) }} />
            <OpenClass onOpen={c => { saveTeacherClass(c); setCls(c) }} />
          </div>
          <h2>What your class page will look like</h2>
          <p class="note">Sample class, not real learners.</p>
          <Grid rows={SAMPLE} />
        </>
      )}
    </div></section>
  )
}

function NewClass({ onMade }: { onMade: (c: TeacherClass) => void }) {
  const [name, setName] = useState('')
  const [err, setErr] = useState('')
  return (
    <form class="card form" onSubmit={async e => {
      e.preventDefault(); setErr('')
      try {
        const res = await fetch('/api/classes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name }) })
        if (!res.ok) throw new Error()
        onMade(await res.json())
      } catch { setErr('Could not make the class. Check your signal and try again.') }
    }}>
      <h3>Make a new class</h3>
      <label for="cname">Class name</label>
      <input id="cname" value={name} maxLength={60} placeholder="Grade 1 Sampaguita" onInput={e => setName(e.currentTarget.value)} />
      {err && <p class="err">{err}</p>}
      <button class="btn">Make class</button>
    </form>
  )
}

function OpenClass({ onOpen }: { onOpen: (c: TeacherClass) => void }) {
  const [code, setCode] = useState('')
  const [key, setKey] = useState('')
  return (
    <form class="card form" onSubmit={e => { e.preventDefault(); if (code && key) onOpen({ code: code.trim().toUpperCase(), teacherKey: key.trim(), name: 'My class' }) }}>
      <h3>Open a class you already made</h3>
      <label for="ocode">Class code</label>
      <input id="ocode" value={code} maxLength={8} autoCapitalize="characters" onInput={e => setCode(e.currentTarget.value)} />
      <label for="okey">Teacher key</label>
      <input id="okey" value={key} autoComplete="off" onInput={e => setKey(e.currentTarget.value)} />
      <button class="btn alt">Open class</button>
    </form>
  )
}

function Grid({ rows }: { rows: Row[] }) {
  const needHelp = rows.map(r => ({ r, weak: SKILLS.filter(s => level(r.mastery[s.id]) === 'learning') })).filter(x => x.weak.length)
  return (
    <>
      <div class="key">
        <span><i class="m" />Mastered, 9 of last 10</span><span><i class="p" />Passed, 8 of last 10</span>
        <span><i class="w" />Still learning</span><span>Dash means not started</span>
      </div>
      <div class="scroll">
        <table>
          <thead><tr><th>Learner</th>{SKILLS.map(s => <th key={s.id}>{s.title}</th>)}</tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.nickname}>
                <td><b>{r.nickname}</b></td>
                {SKILLS.map(s => {
                  const p = r.mastery[s.id]; const lv = level(p)
                  return <td key={s.id} class={'c ' + (lv === 'mastered' ? 'm' : lv === 'passed' ? 'p' : lv === 'learning' ? 'w' : 'n')}>{p ? p + '%' : '–'}</td>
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
            {needHelp.map(({ r, weak }) => <div class="card" key={r.nickname}><h3>{r.nickname}</h3><p>{weak.map(s => `${s.title} at ${r.mastery[s.id]}%`).join(', ')}</p></div>)}
          </div>
        </>
      )}
    </>
  )
}
