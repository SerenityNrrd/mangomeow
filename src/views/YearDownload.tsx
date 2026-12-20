import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import { packetLabels, packetQuery, schoolMonths, type Packet, type PacketFile } from '../lib/month-packet'
import type { YearArchive } from '../lib/year-archive'

export function YearDownload({ packet }: { packet: Packet }) {
  const { tr, lang, gradeName } = useCopy()
  const [first, setFirst] = useState(() => new Date(packet.start * 86400000).toISOString().slice(0, 7))
  const [length, setLength] = useState(12)
  const choices = schoolMonths(first)
  const months = Math.min(choices.length, length)
  const locale = tr('en-PH', 'fil-PH')
  const label = (month: string) => new Date(month + '-01T00:00:00Z').toLocaleDateString(locale,
    { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const year = { ...packet, month: first }
  const total = months * 3
  const [state, setState] = useState<'idle' | 'running' | 'failed' | 'ready' | 'cancelled'>('idle')
  const [progress, report] = useState<{ done: number; month: string; view: PacketFile; retrying: boolean }>()
  const archive = useRef<YearArchive>()
  const controller = useRef<AbortController>()
  const action = useRef<HTMLButtonElement>(null)
  const keepFocus = useRef(false)
  const download = useRef<HTMLAnchorElement>(null)
  const url = useRef('')
  const busy = state === 'running'
  const last = choices[months - 1]
  const filename = `MangoMeow-${year.stage.replace(/^g/, 'grade-')}-${first}-to-${last}-${lang}-${year.size}${year.weekends ? '-weekends' : ''}${year.extra ? '-extra' : ''}.zip`

  // Browsing the calendar doesn't change the year. A different grade, course,
  // language or print setting must never reuse files from the previous selection.
  useLayoutEffect(() => {
    setState('idle')
    report(undefined)
    return () => {
      controller.current?.abort()
      controller.current = undefined
      archive.current = undefined
      if (url.current) URL.revokeObjectURL(url.current)
      url.current = ''
    }
  }, [packetQuery(year), months, lang])

  // Only move focus if the teacher stayed on the button while the files loaded.
  useLayoutEffect(() => {
    if (state !== 'ready' || !download.current) return
    if (keepFocus.current) download.current.focus({ preventScroll: true })
    download.current.click()
  }, [state])

  const cancel = () => {
    controller.current?.abort()
    controller.current = undefined
    archive.current = undefined
    setState('cancelled')
    report(undefined)
  }

  const prepare = async () => {
    if (controller.current || !months) return
    const active = new AbortController()
    controller.current = active
    setState('running')
    try {
      const { YearArchive } = await import('../lib/year-archive')
      if (active.signal.aborted) return
      archive.current ??= new YearArchive(year, months, lang)
      const blob = await archive.current.build(active.signal, (done, month, view, retrying) => report({ done, month, view, retrying }))
      if (active.signal.aborted) return
      archive.current = undefined
      url.current = URL.createObjectURL(blob)
      keepFocus.current = document.activeElement === action.current
      setState('ready')
    } catch {
      if (!active.signal.aborted) setState('failed')
    } finally {
      if (controller.current === active) controller.current = undefined
    }
  }

  return <section class="year-downloads" aria-labelledby="year-title">
    <h3 id="year-title">{tr('Whole school year', 'Buong taon ng pag-aaral')}</h3>
    <p>{tr('Get one ZIP with a folder for each month. Each folder has separate PDFs for lesson plans, student worksheets and teacher answer keys.',
      'I-download ang isang ZIP na may folder para sa bawat buwan. Hiwalay ang mga PDF ng plano ng aralin, pagsasanay at susi sa pagwawasto.')}</p>
    <div class="filters">
      <label>{tr('First month', 'Unang buwan')}
        <input type="month" min="2000-01" max="2199-12" placeholder="YYYY-MM" disabled={busy} value={first}
          aria-invalid={!months} aria-describedby={!months ? 'year-error' : undefined}
          onChange={e => setFirst(e.currentTarget.value)} />
      </label>
      <label>{tr('Last month', 'Huling buwan')}
        <select disabled={busy || !months} value={months} onChange={e => setLength(Number(e.currentTarget.value))}>
          {choices.map((month, i) => <option value={i + 1} key={month}>{label(month)}</option>)}
        </select>
      </label>
    </div>
    {!months ? <p role="alert" id="year-error">{tr('Choose a first month between January 2000 and December 2199.', 'Pumili ng unang buwan mula Enero 2000 hanggang Disyembre 2199.')}</p> :
      <p class="year-summary" aria-live="polite"><strong>{gradeName(year.stage)} · {label(first)} – {label(last)}</strong> · {tr(
        `${months} ${months === 1 ? 'folder' : 'folders'} · ${total} PDFs`, `${months} folder · ${total} PDF`)} · {packet.size}</p>}
    <p class="note">{tr('Uses the first teaching week and print options above. Keep this page open while the files are prepared. This may take a few minutes.',
      'Susundin ang unang linggo at mga opsiyon sa pag-print sa itaas. Panatilihing bukas ang pahinang ito habang inihahanda ang mga file. Maaaring tumagal ito nang ilang minuto.')}</p>
    <div class="year-actions">
      {state === 'ready' ? <a ref={download} href={url.current} class="btn" download={filename}>
        <Icon n="download" />{tr('Save ZIP again', 'I-save muli ang ZIP')}
      </a> : <button ref={action} class={'btn' + (busy ? ' alt' : '')} disabled={!months} onClick={busy ? cancel : prepare}>
        {!busy && <Icon n="download" />}
        {busy ? tr('Cancel', 'Kanselahin') : state === 'failed' ? tr('Resume download', 'Ituloy ang pag-download') :
          tr('Download school year · ZIP', 'I-download ang buong taon · ZIP')}
      </button>}
      {state === 'failed' && <button class="btn alt" onClick={cancel}>{tr('Cancel', 'Kanselahin')}</button>}
      {busy && <progress value={progress?.done ?? 0} max={total} aria-label={tr('PDFs prepared', 'Mga PDF na handa na')} />}
    </div>
    <p role="status">
      {busy && progress?.retrying && tr('Retrying… ', 'Sinusubukang muli… ')}
      {busy && (progress ? `${progress.done + 1} / ${total} · ${label(progress.month)} · ${packetLabels[progress.view][lang]}` : tr('Preparing the school year…', 'Inihahanda ang buong taon…'))}
      {state === 'failed' && tr(`Download interrupted. ${progress?.done ?? 0} of ${total} PDFs are ready. Resume on this page to keep them.`,
        `Naputol ang pag-download. Handa na ang ${progress?.done ?? 0} sa ${total} PDF. Ituloy sa pahinang ito para magamit ang mga ito.`)}
      {state === 'cancelled' && tr('Download cancelled.', 'Kinansela ang pag-download.')}
      {state === 'ready' && tr('Your school-year ZIP is ready. If the download didn’t start, use Save ZIP again.', 'Handa na ang ZIP. Kung hindi nagsimula ang pag-download, i-save muli ang ZIP.')}
    </p>
  </section>
}
