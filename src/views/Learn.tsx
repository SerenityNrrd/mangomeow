import { useEffect, useState } from 'preact/hooks'
import { Cat } from '../Art'
import { SKILLS, skillById, type Subject } from '../lib/skills'
import { level, PASS } from '../lib/mastery'
import { bytesThisVisit, forgetLearner, formatBytes, getLearner, getMastery, pendingCount, saveLearner, sync, type Learner } from '../lib/store'
import { BarLesson } from '../lessons/BarLesson'
import { Phonics } from '../lessons/Phonics'

export function Learn() {
  const [learner, setLearner] = useState<Learner | null>(getLearner())
  const [lesson, setLesson] = useState<string | null>(null)
  const [, bump] = useState(0)
  useEffect(() => { void sync().then(() => bump(n => n + 1)) }, [lesson])

  return (
    <section class="band learn"><div class="wrap">
      <div class="phone">
        {!learner ? <Setup onDone={setLearner} />
          : lesson ? <LessonScreen id={lesson} onExit={() => setLesson(null)} />
          : <Road learner={learner} onOpen={setLesson} onReset={() => { forgetLearner(); setLearner(null) }} />}
      </div>
    </div></section>
  )
}

function Setup({ onDone }: { onDone: (l: Learner) => void }) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e: Event) {
    e.preventDefault()
    const nickname = name.trim()
    if (!nickname) return setErr('Type a nickname first. Isulat muna ang palayaw.')
    let className: string | undefined
    const c = code.trim().toUpperCase()
    if (c) {
      setBusy(true)
      try {
        const res = await fetch(`/api/classes/${encodeURIComponent(c)}/exists`)
        if (!res.ok) { setBusy(false); return setErr('That class code was not found. Check it with your teacher.') }
        className = (await res.json()).name
      } catch { setBusy(false); return setErr('No signal right now. Leave the class code empty and add it later.') }
    }
    onDone(saveLearner(nickname, c || null, className))
  }
  return (
    <form class="setup" onSubmit={submit}>
      <Cat size={110} />
      <h2>Hi! What should we call you?</h2>
      <p>Ano ang palayaw mo? Use a nickname, not your full name.</p>
      <label for="nick">Nickname</label>
      <input id="nick" value={name} maxLength={30} autoComplete="off" onInput={e => setName(e.currentTarget.value)} />
      <label for="code">Class code from your teacher (optional)</label>
      <input id="code" value={code} maxLength={8} autoComplete="off" autoCapitalize="characters" onInput={e => setCode(e.currentTarget.value)} />
      {err && <p class="err" role="alert">{err}</p>}
      <button class="btn" disabled={busy}>{busy ? 'Checking…' : "Let's start"}</button>
      <p class="note">Your progress stays on this phone and is shared only with your class, if you join one.</p>
    </form>
  )
}

function Road({ learner, onOpen, onReset }: { learner: Learner; onOpen: (id: string) => void; onReset: () => void }) {
  const [tab, setTab] = useState<Subject>('math')
  const mastery = getMastery()
  const list = SKILLS.filter(s => s.subject === tab)
  const locked = (i: number) => i > 0 && (mastery[list[i - 1].id] ?? 0) < PASS
  const next = list.find((s, i) => !locked(i) && s.lesson && level(mastery[s.id]) !== 'mastered') ?? list[0]
  const pending = pendingCount()
  return (
    <div class="scr">
      <StatusBar />
      <div class="ah">
        <Cat />
        <div><h3>Hi, {learner.nickname}!</h3><p>Tara, mag-aral tayo.{learner.className ? ` Class: ${learner.className}` : ''}</p></div>
      </div>
      <div class="chips" role="tablist">
        {([['math', 'Math'], ['read', 'Reading']] as const).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} class={'chip' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>
      <div class="cont">
        <small>Next up</small>
        <b>{next.title}</b>
        <span>{mastery[next.id] ?? 0}% now. Get 8 of 10 right to unlock the next skill.</span>
        <button class="btn" onClick={() => onOpen(next.id)}>Start lesson</button>
      </div>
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
      <p class="tiny">{pending ? `${pending} answers will sync when you're online.` : 'All progress saved.'} <button class="linkbtn" onClick={() => { if (confirmReset()) onReset() }}>Not {learner.nickname}?</button></p>
    </div>
  )
}

// Built-in confirm() is fine on real phones; fall back to "yes" where a browser blocks it.
const confirmReset = () => { try { return confirm('Start over with a new nickname? Progress on this phone will be cleared.') } catch { return true } }

function StatusBar() {
  const [b, setB] = useState(0)
  useEffect(() => { const t = setInterval(() => setB(bytesThisVisit()), 2000); setB(bytesThisVisit()); return () => clearInterval(t) }, [])
  return <div class="sb"><span>{navigator.onLine ? 'Online' : 'Offline, still works'}</span><span>{b ? `${formatBytes(b)} used this visit` : ''}</span></div>
}

function LessonScreen({ id, onExit }: { id: string; onExit: () => void }) {
  const s = skillById(id)
  if (!s || !s.lesson) return <div class="scr"><p>That lesson is not ready yet.</p><button class="btn" onClick={onExit}>Back</button></div>
  return (
    <div class="scr">
      <StatusBar />
      {s.lesson === 'phonics' ? <Phonics skill={s} onExit={onExit} /> : <BarLesson skill={s} onExit={onExit} />}
    </div>
  )
}
