import { usePlacement } from '../../views/Placement'
import { AppSignIn } from '../../views/ProgressSync'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Cat } from '../../Art'
import { AudioPrompt } from '../../AudioPrompt'
import { useCopy } from '../../Language'
import { Icon } from '../../Sketch'
import { openGrade } from '../../lib/classroom'
import { STAGES, type Stage } from '../../lib/skills'
import { getLearner, learnerStage, setStage } from '../../lib/store'
import { Learn } from '../../views/Learn'

type Grade = {
  id: Stage; weeks: number[]; count: number; bytes: number
  sha256: string; saved: boolean; update: boolean; needsApp?: boolean; checkFailed?: boolean
  added?: number; changed?: number; titles?: { en: string; fil: string }[]
}

async function grades(action: string, signal: AbortSignal): Promise<Grade[]> {
  const response = await fetch('/school/' + action, {
    method: action === 'catalog' ? 'GET' : 'POST', cache: 'no-store', signal,
  })
  if (!response.ok) throw Error('Grades unavailable')
  const data = await response.json()
  if (data.deferred) throw Error('wifi')
  return data.grades
}

const wifiKey = 'mm.lessons.wifi'
const sizeOf = (bytes: number) => bytes < 1000000 ? Math.ceil(bytes / 1000) + ' KB' : (bytes / 1000000).toFixed(1) + ' MB'

function Changes({ grade }: { grade: Grade }) {
  const { tr, lang } = useCopy()
  const { added = 0, changed = 0, titles = [] } = grade
  const summary = [
    added && tr(added + (added === 1 ? ' new lesson' : ' new lessons'), added + ' bagong aralin'),
    changed && tr(changed + (changed === 1 ? ' updated lesson' : ' updated lessons'), changed + ' na-update na aralin'),
  ].filter(Boolean).join(' · ')
  return <div class="school-changes">
    <strong>{summary || tr('Lesson update available', 'May update sa mga aralin')}</strong>
    {titles.length > 0 && <span>{titles.map(t => t[lang]).join(', ')}</span>}
  </div>
}

function OnlineTools() {
  const { tr } = useCopy()
  const links = [
    ['families', tr('For families', 'Para sa pamilya')],
    ['teacher', tr('Teachers', 'Mga guro')],
    ['signin', tr('Web sign-in', 'Mag-sign in sa web')],
    ['classroom', tr('Classroom sharing', 'Bahaginan sa klase')],
    ['grades', tr('By grade', 'Mga baitang')],
    ['curriculum', tr('Curriculum', 'Kurikulum')],
    ['worksheet', tr('Worksheets', 'Pagsasanay')],
    ['plan', tr('Lesson plans', 'Mga plano ng aralin')],
    ['resources', tr('Resource kit', 'Mga kagamitan')],
    ['privacy', tr('Privacy', 'Pagkapribado')],
  ]
  return <section class="school-tools">
    <h2>{tr('For grown-ups', 'Para sa matatanda')}</h2>
    <p>{tr('These links open in your browser. Use the same sign-in card here and on the website to sync lessons.', 'Sa browser bubukas ang mga link. Gamitin ang parehong kard dito at sa website para mag-sync.')}</p>
    <div>{links.map(([path, label]) => <a key={path} href={'https://mangomeowph.com/' + path}>{label}</a>)}</div>
  </section>
}

export function School({ picking }: { picking: boolean }) {
  const { tr, gradeName, ages } = useCopy()
  const [list, setList] = useState<Grade[]>([])
  const [active, setActive] = useState<Stage>()
  const [sync, setSync] = useState<'checking'|'ready'|'offline'>('checking')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [remove, setRemove] = useState<Grade>()
  const dialog = useRef<HTMLDialogElement>(null)
  const [controller] = useState(() => new AbortController())
  const signal = controller.signal
  const operation = useRef(0)
  const refreshing = useRef(false)
  const [notice, setNotice] = useState<Stage>()
  const [updated, setUpdated] = useState<Stage>()
  const [pending, setPending] = useState<Stage>()
  const [dashboard, setDashboard] = useState(false)
  const [wifi, setWifi] = useState(() => {
    try { return localStorage.getItem(wifiKey) === '1' } catch { return false }
  })
  const tried = useRef(new Set<string>())
  const [waitingWifi, setWaitingWifi] = useState(false)
  const changing = useRef(false)
  const reading = !picking && active
  const learner = getLearner()
  const current = learner ? learnerStage(learner) : undefined
  const placement = usePlacement(current)

  async function refresh() {
    if (refreshing.current || changing.current || signal.aborted) return
    refreshing.current = true
    const n = operation.current
    setSync('checking')
    try {
      const items = await grades('refresh', signal)
      if (n === operation.current) {
        tried.current.clear()
        setWaitingWifi(false)
        setList(items)
      }
      setSync('ready')
    } catch { if (!signal.aborted) setSync('offline') }
    finally { refreshing.current = false }
  }
  async function choose(item: Grade, action: 'open'|'apply'|'install'|'remove'|'wifi') {
    if (changing.current) return
    changing.current = true
    const n = ++operation.current
    setNotice(undefined)
    setUpdated(undefined)
    setBusy(item.id)
    setError('')
    try {
      if (action !== 'open' && action !== 'apply') {
        const path = action === 'remove' ? 'remove' : action + '/' + item.sha256
        const items = await grades(item.id + '/' + path, signal)
        if (n !== operation.current) return
        setList(items)
        if (action === 'remove') {
          if (active === item.id) { setActive(undefined); setPending(undefined) }
          setNotice(item.id)
          return
        }
        setSync('ready')
        // Never switch the learner to another grade or restart a question in
        // progress. Adopt a replacement on the next safe dashboard render.
        if (action === 'wifi' || reading) {
          if (active === item.id) setPending(item.id)
          if (!reading) setUpdated(item.id)
          return
        }
      }
      // Downloading or refreshing a pack never overrides placement.
      if (!placement.allowed(item.id)) { setUpdated(item.id); return }
      setPending(undefined)
      await openGrade(item.id, signal)
      if (signal.aborted || n !== operation.current) return
      if (action === 'apply' || (action === 'install' && item.saved)) setUpdated(item.id)
      setStage(item.id)
      setActive(item.id)
      if (picking) location.replace('#learn')
    } catch (err) {
      if (signal.aborted) return
      if (err instanceof Error && err.message === 'wifi') setWaitingWifi(true)
      else setError(item.id)
    } finally { changing.current = false; setBusy('') }
  }

  useEffect(() => {
    if (pending && dashboard && reading === pending && !busy) {
      const item = list.find(g => g.id === pending)
      if (item) {
        setPending(undefined)
        void choose(item, 'apply')
      }
    }
  }, [pending, dashboard, reading, busy])
  useEffect(() => {
    if (!wifi || sync !== 'ready' || waitingWifi || busy || (pending && reading) || remove || error || document.hidden || (reading && !dashboard)) return
    const candidates = list.filter(g => g.saved && g.update && !g.needsApp && !tried.current.has(g.sha256))
    const item = candidates.find(g => g.id === active) || candidates[0]
    if (item) {
      tried.current.add(item.sha256)
      void choose(item, 'wifi')
    }
  }, [wifi, sync, waitingWifi, busy, pending, list, active, reading, dashboard, remove, error])

  useEffect(() => {
    // Restore from disk before checking the network. A saved learner can start
    // a lesson immediately on a plane or with a weak connection.
    grades('catalog', signal).then(items => {
      if (signal.aborted) return
      setList(items)
      const saved = items.find(g => g.id === current && g.saved)
      if (saved && !picking) return choose(saved, 'open')
    }).catch(() => setSync('offline')).finally(refresh)
    const resume = () => { if (!document.hidden) void refresh() }
    const timer = window.setInterval(resume, 5 * 60 * 1000)
    window.addEventListener('online', resume)
    document.addEventListener('visibilitychange', resume)
    return () => {
      clearInterval(timer)
      controller.abort()
      window.removeEventListener('online', resume)
      document.removeEventListener('visibilitychange', resume)
    }
  }, [])
  useLayoutEffect(() => {
    document.getElementById('main')?.focus({ preventScroll: true })
    scrollTo(0, 0)
  }, [reading])
  useLayoutEffect(() => { if (remove) dialog.current?.showModal() }, [remove])
  useLayoutEffect(() => {
    if (notice || error) document.getElementById('grade-' + (notice || error))?.focus()
  }, [notice, error])

  const activeItem = list.find(g => g.id === reading)
  const ready = tr('Lessons updated. Your progress is saved.', 'Na-update ang mga aralin. Naka-save ang progreso mo.')
  const failed = tr('Couldn’t finish. Check your connection and storage, then try again.', 'Hindi natapos. Suriin ang internet at espasyo, at subukang muli.')
  const appLink = <a href="https://mangomeowph.com/games/mango-links">{tr('Get the latest app for these lessons', 'Kunin ang bagong app para sa mga araling ito')}</a>
  const wifiWait = tr('Waiting for unmetered Wi-Fi.', 'Naghihintay ng Wi-Fi na walang limitasyon sa data.')
  const update = (item: Grade) => {
    const label = tr('Update', 'I-update')
    const size = item.bytes ? ' · ' + sizeOf(item.bytes) : ''
    return <button type="button" class="btn" disabled={!!busy} onClick={() => choose(item, 'install')}
      aria-label={label + ' ' + gradeName(item.id) + size}><Icon n="download"/>{label}{size}</button>
  }
  if (reading) {
    const updates = activeItem && <div class="lesson-updates">
      <div role="status">
        {activeItem.needsApp ? appLink : activeItem.update ? <Changes grade={activeItem}/> : updated === reading ? ready : null}
        {activeItem.update && waitingWifi && wifi && <span>{wifiWait}</span>}
        {busy === reading && <span>{tr('Updating lessons…', 'Ina-update ang mga aralin…')}</span>}
      </div>
      {error === reading && <p role="alert">{failed}</p>}
      {activeItem.update && update(activeItem)}
      {activeItem.checkFailed && <button class="linkbtn" onClick={refresh}>{tr('Check for updates again', 'Tingnan muli kung may update')}</button>}
    </div>
    return <div class="school">
      <AudioPrompt/>
      <Learn key={reading} grade={reading} onGrades={() => { location.hash = 'grades' }} updates={updates} onDashboard={setDashboard}/>
      <OnlineTools/>
    </div>
  }

  const ordered = STAGES.flatMap(s => {
    const item = list.find(g => g.id === s.id)
    return item ? [{ ...item, ages: s.ages }] : []
  }).sort((a, b) => Number(b.saved) - Number(a.saved))
  return <section class="library school" aria-labelledby="grades-title">
    <div class="library-heading">
      <Cat full size={70}/>
      <h1 id="grades-title">{tr('Choose a grade', 'Pumili ng baitang')}</h1>
      <button type="button" aria-label={tr('Check for new lessons', 'Maghanap ng bagong aralin')}
        disabled={!!busy || sync === 'checking'} onClick={refresh}><Icon n="replay"/></button>
    </div>
    <AppSignIn />
    <p>{tr('Download a grade once, then learn offline.', 'I-download ang baitang para makapag-aral offline.')}</p>
    {placement.control}
    <label class="school-wifi">
      <input type="checkbox" checked={wifi} onChange={e => {
        const on = e.currentTarget.checked
        setWifi(on)
        setWaitingWifi(false)
        tried.current.clear()
        try { localStorage.setItem(wifiKey, on ? '1' : '0') } catch { /* Session only. */ }
        if (on) void refresh()
      }}/>
      <span>{tr('Auto-update saved grades on unmetered Wi-Fi while Learn is open', 'Awtomatikong i-update ang mga naka-save na baitang sa Wi-Fi na walang limitasyon habang bukas ang Mag-aral')}</span>
    </label>
    <p class="school-preview" role="note">{tr('For testing only. Progress may be erased.', 'Para sa pagsubok lang. Maaaring mabura ang progreso.')}</p>
    <p role="status">{notice ? tr(gradeName(notice) + ' removed. Your progress is saved.', 'Inalis ang ' + gradeName(notice) + '. Naka-save ang progreso mo.') : waitingWifi && wifi ? wifiWait : sync === 'offline' ? tr('Can’t check for updates. Saved lessons still work.', 'Hindi masuri ang mga update. Magagamit pa rin ang mga naka-save na aralin.') :
      !list.length ? tr('Opening grades…', 'Binubuksan ang mga baitang…') : ''}</p>
    <ul>
      {ordered.map(item => {
        const { id, weeks, saved } = item
        const name = gradeName(id)
        const size = sizeOf(item.bytes)
        const waiting = busy === id
        const download = tr('Download', 'I-download')
        const start = current === id ? tr('Continue', 'Ituloy') : tr('Learn', 'Mag-aral')
        return <li key={id} id={'grade-' + id} tabIndex={-1}>
          <div class="library-title"><h2>{name}</h2><span>{ages(item.ages)}</span></div>
          <p>{tr('Weeks', 'Mga linggo')} {weeks[0]}–{weeks[weeks.length-1]} · {item.count} {tr('units', 'aralin')}</p>
          {item.update && <Changes grade={item}/>}
          {item.needsApp && <p>{appLink}</p>}
          {item.checkFailed && <p>{tr('Couldn’t check for updates.', 'Hindi nasuri ang mga update.')}</p>}
          <div class="library-actions">
            {waiting ? <span role="status">{tr('Preparing ' + name + '…', 'Inihahanda ang ' + name + '…')}</span> : <>
              {saved && <button class="btn" type="button" disabled={!!busy || !placement.allowed(id)} aria-label={start + ' · ' + name} onClick={() => choose(item, 'open')}>{start}<Icon n="next"/></button>}
              {saved && !item.needsApp && (item.update || error === id) && update(item)}
              {!saved && !item.needsApp && <button class="btn" type="button" disabled={!!busy}
                aria-label={download + ' ' + name + ' · ' + size} onClick={() => choose(item, 'install')}><Icon n="download"/>{download} · {size}</button>}
              {saved && <><span><Icon n="check"/>{tr('Saved offline', 'Naka-save offline')}</span>
                <button class="linkbtn" type="button" disabled={!!busy} aria-label={tr('Remove ', 'Alisin ang ') + name} onClick={() => setRemove(item)}>{tr('Remove', 'Alisin')}</button></>}
            </>}
          </div>
          {error === id && <p class="library-error" role="alert">{failed}</p>}
          {updated === id && <p role="status">{ready}</p>}
        </li>
      })}
    </ul>
    <dialog class="ml-dialog game-remove" ref={dialog} aria-labelledby="remove-grade" onClose={() => setRemove(undefined)}>
      <h2 id="remove-grade">{tr('Remove ', 'Alisin ang ')}{remove && gradeName(remove.id)}?</h2>
      <p>{tr('Your progress stays on this phone. You can download the lessons again.', 'Mananatili ang progreso mo sa telepono. Puwedeng i-download muli ang mga aralin.')}</p>
      <button class="btn" type="button" onClick={() => dialog.current?.close()}>{tr('Keep lessons', 'Panatilihin')}</button>
      <button class="btn alt" type="button" onClick={() => { dialog.current?.close(); if (remove) void choose(remove, 'remove') }}>{tr('Remove download', 'Alisin ang download')}</button>
    </dialog>
    <OnlineTools/>
  </section>
}
