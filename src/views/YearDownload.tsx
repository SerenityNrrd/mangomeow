import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import { packetLabels, packetQuery, schoolMonths, type Packet } from '../lib/month-packet'
import { STAGES, type Stage } from '../lib/skills'
import { preparedYear } from '../lib/prepared-year'
import { matchesEdition, readyDownload } from '../lib/ready-download'
import type { YearArchive, YearProgress } from '../lib/year-archive'

function ReadyLink({ scope }: { scope: Stage | 'all-grades' }) {
  const { tr, gradeName } = useCopy()
  const { href, bytes } = readyDownload(scope)
  const title = scope === 'all-grades' ? tr('all grades', 'lahat ng baitang') : gradeName(scope)
  return <a class="btn" href={href} rel="noreferrer" download>
    <Icon n="download" />
    <span>{tr('Download', 'I-download ang')} {title}
      <small>ZIP · {Number((bytes / 1e6).toFixed(1))} MB</small>
    </span>
  </a>
}

export function YearDownload({ packet, choose, lockOptions }: {
  packet: Packet; choose: (grade: Stage) => void; lockOptions: (locked: boolean) => void
}) {
  const { tr, gradeName } = useCopy()
  const date = (value: string, day = false) => new Date(value + (day ? '' : '-01') + 'T00:00:00Z')
    .toLocaleDateString(tr('en-PH', 'fil-PH'), { month: 'long', year: 'numeric', day: day ? 'numeric' : undefined, timeZone: 'UTC' })
  return <section class="year-downloads" id="school-year" aria-labelledby="year-title">
    <h3 id="year-title">{tr('Whole school year', 'Buong taon ng pag-aaral')}</h3>
    <p class="ready-dates"><strong>{date(preparedYear.first)} – {date(preparedYear.last)}</strong> · {tr('Weekdays · English · A4', 'Lunes hanggang Biyernes · Ingles · A4')}</p>
    <p>{tr('Ready to download. Each month has separate PDFs for lesson plans, student worksheets and teacher answer keys.',
      'Handa nang i-download. Bawat buwan ay may hiwalay na mga PDF para sa mga plano ng aralin, pagsasanay at susi sa pagwawasto.')}</p>
    <div class="ready-years">
      <div>
        <label>{tr('One grade', 'Isang baitang')}
          <select value={packet.stage} onChange={e => choose(e.currentTarget.value as Stage)}>
            {STAGES.map(({ id }) => <option key={id} value={id}>{gradeName(id)}</option>)}
          </select>
        </label>
        <span class="note">{tr('12 monthly folders · 36 PDFs', '12 folder para sa bawat buwan · 36 PDF')}</span>
        <ReadyLink scope={packet.stage} />
      </div>
      <div>
        <strong>{tr('Whole school', 'Buong paaralan')}</strong>
        <span>{tr('Pre-K1 through Grade 12', 'Pre-K1 hanggang Baitang 12')}</span>
        <span class="note">{tr('15 grade folders · 540 PDFs', '15 folder para sa bawat baitang · 540 PDF')}</span>
        <ReadyLink scope="all-grades" />
      </div>
    </div>
    <p class="note">{tr('These ZIPs are hosted on GitHub. The first teaching week begins', 'Nasa GitHub ang mga ZIP na ito. Magsisimula ang unang linggo ng aralin sa')} {date(preparedYear.start, true)}.</p>
    <details class="custom-year">
      <summary>{tr('Customize dates, language or print settings', 'Baguhin ang mga petsa, wika o opsiyon sa pag-print')}</summary>
      <CustomYear packet={packet} lockOptions={lockOptions} />
    </details>
  </section>
}

function CustomYear({ packet, lockOptions }: { packet: Packet; lockOptions: (locked: boolean) => void }) {
  const { tr, lang, gradeName } = useCopy()
  const [allGrades, setAllGrades] = useState(false)
  const startMonth = new Date(packet.start * 86400000).toISOString().slice(0, 7)
  const [first, setFirst] = useState(startMonth)
  useLayoutEffect(() => { setFirst(startMonth) }, [packet.start])
  const [length, setLength] = useState(12)
  const choices = schoolMonths(first)
  const months = Math.min(choices.length, length)
  const locale = tr('en-PH', 'fil-PH')
  const label = (month: string) => new Date(month + '-01T00:00:00Z').toLocaleDateString(locale,
    { month: 'long', year: 'numeric', timeZone: 'UTC' })
  // The calendar's current grade can change while the school ZIP is being prepared.
  const year = { ...packet, month: first, stage: allGrades ? STAGES[0].id : packet.stage }
  const folders = months * (allGrades ? STAGES.length : 1)
  const prepared = matchesEdition(year, months, lang)
  const total = folders * 3
  const [state, setState] = useState<'idle' | 'running' | 'paused' | 'failed' | 'ready' | 'cancelled'>('idle')
  const [progress, report] = useState<YearProgress>()
  const archive = useRef<YearArchive>()
  const controller = useRef<AbortController>()
  const action = useRef<HTMLButtonElement>(null)
  const keepFocus = useRef(false)
  const download = useRef<HTMLAnchorElement>(null)
  const url = useRef('')
  const busy = state === 'running'
  const resumable = state === 'paused' || state === 'failed'
  const locked = allGrades && (busy || resumable)
  const last = choices[months - 1]
  const scope = allGrades ? 'all-grades' : year.stage.replace(/^g/, 'grade-')
  const filename = `MangoMeow-${scope}-${first}-to-${last}-${lang}-${year.size}${year.weekends ? '-weekends' : ''}${year.extra ? '-extra' : ''}.zip`
  const allLabel = tr(`All ${STAGES.length} grades`, `Lahat ng ${STAGES.length} baitang`)

  useLayoutEffect(() => {
    if (!locked) return
    lockOptions(true)
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true }
    window.addEventListener('beforeunload', warn)
    return () => {
      lockOptions(false)
      window.removeEventListener('beforeunload', warn)
    }
  }, [locked, lockOptions])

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
  }, [packetQuery(year), months, lang, allGrades])

  // Only move focus if the teacher stayed on the button while the files loaded.
  useLayoutEffect(() => {
    if (state !== 'ready' || !download.current) return
    if (keepFocus.current) download.current.focus({ preventScroll: true })
    download.current.click()
  }, [state])

  const stop = (pause: boolean) => {
    controller.current?.abort()
    controller.current = undefined
    if (pause) { setState('paused'); return }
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
      archive.current ??= new YearArchive(year, months, lang, allGrades)
      const blob = await archive.current.build(active.signal, report)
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

  return <>
    <label class="year-school">
      <input type="checkbox" disabled={busy || locked} checked={allGrades} onChange={e => setAllGrades(e.currentTarget.checked)} />
      <span><strong>{tr('Include all grades', 'Isama ang lahat ng baitang')}</strong> · {tr('Pre-K1 through Grade 12', 'Pre-K1 hanggang Baitang 12')}
        <span class="note">{tr('One ZIP for the whole school, with a folder for each grade and monthly folders inside.',
          'Isang ZIP para sa buong paaralan. Bawat baitang ay may sariling folder na may mga folder para sa bawat buwan.')}</span>
      </span>
    </label>
    <div class="filters">
      <label>{tr('First month', 'Unang buwan')}
        <input type="month" min="2000-01" max="2199-12" placeholder="YYYY-MM" disabled={busy || locked} value={first}
          aria-invalid={!months} aria-describedby={!months ? 'year-error' : undefined}
          onChange={e => setFirst(e.currentTarget.value)} />
      </label>
      <label>{tr('Last month', 'Huling buwan')}
        <select disabled={busy || locked || !months} value={months} onChange={e => setLength(Number(e.currentTarget.value))}>
          {choices.map((month, i) => <option value={i + 1} key={month}>{label(month)}</option>)}
        </select>
      </label>
    </div>
    {!months ? <p role="alert" id="year-error">{tr('Choose a first month between January 2000 and December 2199.', 'Pumili ng unang buwan mula Enero 2000 hanggang Disyembre 2199.')}</p> :
      <p class="year-summary" aria-live="polite"><strong>{allGrades ? allLabel : gradeName(year.stage)} · {label(first)} – {label(last)}</strong> · {tr(
        `${folders} ${allGrades ? 'monthly folders' : folders === 1 ? 'folder' : 'folders'} · ${total} PDFs`,
        `${folders} folder · ${total} PDF`)} · {packet.size}</p>}
    <p class="note">{prepared ? tr('These settings match the ready-to-download ZIP.', 'Tugma ang mga opsiyon sa nakahandang ZIP.') :
      tr('Custom ZIPs use your site language, first teaching week and print options above. Keep this page open while the files are prepared.',
      'Susundin ang wika, unang linggo at mga opsiyon sa pag-print sa itaas. Panatilihing bukas ang pahinang ito habang inihahanda ang mga file.')}</p>
    {allGrades && !prepared && <p class="note">{tr('A custom year can take 20 minutes or more. Allow about 700 MB for weekdays, or more than 1 GB with extra practice. You can pause and resume on this page.',
      'Maaaring abutin ng 20 minuto o higit pa ang buong taon. Maglaan ng mga 700 MB para sa mga araw ng pasok o higit sa 1 GB kung may dagdag na pagsasanay. Puwedeng ihinto sandali at ituloy sa pahinang ito.')}</p>}
    <div class="year-actions">
      {prepared ? <ReadyLink scope={allGrades ? 'all-grades' : year.stage} /> : state === 'ready' ? <a ref={download} href={url.current} class="btn" download={filename}>
        <Icon n="download" />{tr('Save ZIP again', 'I-save muli ang ZIP')}
      </a> : <button ref={action} class={'btn' + (busy ? ' alt' : '')} disabled={!months} onClick={busy ? () => stop(allGrades) : prepare}>
        {!busy && <Icon n="download" />}
        {busy ? (allGrades ? tr('Pause download', 'Ihinto sandali') : tr('Cancel', 'Kanselahin')) :
          resumable ? tr('Resume download', 'Ituloy ang pag-download') :
          allGrades ? tr('Prepare custom ZIP for all grades', 'Ihanda ang ZIP para sa lahat ng baitang') :
          tr('Prepare custom ZIP', 'Ihanda ang ZIP')}
      </button>}
      {resumable && <button class="btn alt" onClick={() => stop(false)}>{tr('Cancel', 'Kanselahin')}</button>}
      {(busy || locked) && <progress value={progress?.done ?? 0} max={total} aria-label={tr('PDFs prepared', 'Mga PDF na handa na')} />}
    </div>
    <p role="status">
      {busy && progress?.retrying && tr('Retrying… ', 'Sinusubukang muli… ')}
      {busy && (progress ? `${progress.done + 1} / ${total} · ${progress.grade} · ${label(progress.month)} · ${packetLabels[progress.view][lang]}` : tr('Preparing the school year…', 'Inihahanda ang buong taon…'))}
      {state === 'paused' && tr(`Paused. ${progress?.done ?? 0} of ${total} PDFs are ready.`, `Nakahinto. Handa na ang ${progress?.done ?? 0} sa ${total} PDF.`)}
      {state === 'failed' && tr(`Download interrupted. ${progress?.done ?? 0} of ${total} PDFs are ready. Resume on this page to keep them.`,
        `Naputol ang pag-download. Handa na ang ${progress?.done ?? 0} sa ${total} PDF. Ituloy sa pahinang ito para magamit ang mga ito.`)}
      {state === 'cancelled' && tr('Download cancelled.', 'Kinansela ang pag-download.')}
      {state === 'ready' && tr('Your school-year ZIP is ready. If the download didn’t start, use Save ZIP again.', 'Handa na ang ZIP. Kung hindi nagsimula ang pag-download, i-save muli ang ZIP.')}
    </p>
  </>
}
