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
  sha256: string; saved: boolean; update: boolean
}

async function grades(action: string, signal: AbortSignal): Promise<Grade[]> {
  const response = await fetch('/school/' + action, {
    method: action === 'catalog' ? 'GET' : 'POST', cache: 'no-store', signal,
  })
  if (!response.ok) throw Error('Grades unavailable')
  const data = await response.json()
  return data.grades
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
    <p>{tr('These links open in your browser. App progress stays on this device, separate from the website.', 'Sa browser bubukas ang mga link. Nasa device na ito ang progreso sa app, hiwalay sa website.')}</p>
    <div>{links.map(([path, label]) => <a key={path} href={'https://meow.nrrdy.net/' + path}>{label}</a>)}</div>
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
  const reading = !picking && active
  const learner = getLearner()
  const current = learner && learnerStage(learner)

  async function refresh() {
    if (refreshing.current || signal.aborted) return
    refreshing.current = true
    const n = operation.current
    setSync('checking')
    try {
      const items = await grades('refresh', signal)
      if (n === operation.current) setList(items)
      setSync('ready')
    } catch { if (!signal.aborted) setSync('offline') }
    finally { refreshing.current = false }
  }
  async function choose(item: Grade, action: 'open'|'install'|'remove') {
    const n = ++operation.current
    setNotice(undefined)
    setBusy(item.id)
    setError('')
    try {
      if (action !== 'open') {
        const path = action === 'remove' ? 'remove' : 'install/' + item.sha256
        const items = await grades(item.id + '/' + path, signal)
        if (n !== operation.current) return
        setList(items)
        if (action === 'remove') {
          if (active === item.id) setActive(undefined)
          setNotice(item.id)
          return
        }
        setSync('ready')
      }
      await openGrade(item.id, signal)
      if (signal.aborted || n !== operation.current) return
      setStage(item.id)
      setActive(item.id)
      if (picking) location.replace('#learn')
    } catch {
      if (!signal.aborted) setError(item.id)
    } finally { setBusy('') }
  }

  useEffect(() => {
    // Restore from disk before checking the network. A saved learner can start
    // a lesson immediately on a plane or with a weak connection.
    grades('catalog', signal).then(items => {
      if (signal.aborted) return
      setList(items)
      const saved = items.find(g => g.id === current && g.saved)
      if (saved && !picking) void choose(saved, 'open')
    }).catch(() => setSync('offline')).finally(refresh)
    const resume = () => { if (!document.hidden) void refresh() }
    window.addEventListener('online', resume)
    document.addEventListener('visibilitychange', resume)
    return () => {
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

  if (reading) return <div class="school">
    <AudioPrompt/>
    <Learn key={reading} grade={reading} onGrades={() => { location.hash = 'grades' }}/>
    <OnlineTools/>
  </div>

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
    <p>{tr('Download a grade once, then learn offline. You can change grades anytime.', 'I-download ang baitang para makapag-aral offline. Puwede kang magpalit anumang oras.')}</p>
    <p class="school-preview" role="note">{tr('For testing only. Progress may be erased.', 'Para sa pagsubok lang. Maaaring mabura ang progreso.')}</p>
    <p role="status">{notice ? tr(gradeName(notice) + ' removed. Your progress is saved.', 'Inalis ang ' + gradeName(notice) + '. Naka-save ang progreso mo.') : sync === 'offline' ? tr('Can’t check for updates. Saved lessons still work.', 'Hindi masuri ang mga update. Magagamit pa rin ang mga naka-save na aralin.') :
      !list.length ? tr('Opening grades…', 'Binubuksan ang mga baitang…') : ''}</p>
    <ul>
      {ordered.map(item => {
        const { id, weeks, saved } = item
        const name = gradeName(id)
        const size = item.bytes < 1000000 ? Math.ceil(item.bytes / 1000) + ' KB' : (item.bytes / 1000000).toFixed(1) + ' MB'
        const waiting = busy === id
        const download = saved ? tr('Update', 'I-update') : tr('Download', 'I-download')
        const start = current === id ? tr('Continue', 'Ituloy') : tr('Learn', 'Mag-aral')
        return <li key={id} id={'grade-' + id} tabIndex={-1}>
          <div class="library-title"><h2>{name}</h2><span>{ages(item.ages)}</span></div>
          <p>{tr('Weeks', 'Mga linggo')} {weeks[0]}–{weeks[weeks.length-1]} · {item.count} {tr('units', 'aralin')}</p>
          <div class="library-actions">
            {waiting ? <span role="status">{tr('Preparing ' + name + '…', 'Inihahanda ang ' + name + '…')}</span> : <>
              {saved && <button class="btn" type="button" disabled={!!busy} aria-label={start + ' · ' + name} onClick={() => choose(item, 'open')}>{start}<Icon n="next"/></button>}
              {(!saved || item.update || error === id) && <button class={'btn' + (saved ? ' alt' : '')} type="button" disabled={!!busy}
                aria-label={download + ' ' + name + ' · ' + size} onClick={() => choose(item, 'install')}><Icon n="download"/>{download} · {size}</button>}
              {saved && <><span><Icon n="check"/>{tr('Saved offline', 'Naka-save offline')}</span>
                <button class="linkbtn" type="button" disabled={!!busy} aria-label={tr('Remove ', 'Alisin ang ') + name} onClick={() => setRemove(item)}>{tr('Remove', 'Alisin')}</button></>}
            </>}
          </div>
          {error === id && <p class="library-error" role="alert">{tr('Couldn’t finish. Check your connection and storage, then try again.', 'Hindi natapos. Suriin ang internet at espasyo, at subukang muli.')}</p>}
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
