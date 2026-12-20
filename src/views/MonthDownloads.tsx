import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Link } from '../app'
import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import { packetPapers, packetQuery, packetRoute, packetFilename, type Download, type Packet } from '../lib/month-packet'
import type { CalendarDay } from '../lib/schedule'

export type PrintOptions = Pick<Packet, 'size' | 'weekends' | 'extra'>

export function MonthDownloads({ packet, days, heading, change, locked }: {
  packet: Packet; days: CalendarDay[]; heading: string; change: (settings: PrintOptions) => void; locked: boolean
}) {
  const { lang, tr, gradeName } = useCopy()
  const { weekends, extra, size } = packet
  const papers = packetPapers(days, packet)
  const tests = papers.filter(p => p.test).length
  const query = packetQuery(packet)
  const lessons = days.filter(day => !day.optional).length
  const files = [
    ['paper', tr('Student worksheets', 'Pagsasanay ng mag-aaral'), tr('Preview and print worksheets', 'Tingnan at i-print ang mga pagsasanay')],
    ['key', tr('Teacher answer keys', 'Mga susi sa pagwawasto'), tr('Preview and print keys', 'Tingnan at i-print ang mga susi')],
    ['plans', tr('Lesson plans', 'Mga plano ng aralin'), tr('Preview and print plans', 'Tingnan at i-print ang mga plano')],
  ] as const
  const [busy, setBusy] = useState<Download | null>(null)
  const [status, setStatus] = useState('')
  const request = useRef<AbortController | null>(null)
  useLayoutEffect(() => {
    setBusy(null)
    setStatus('')
    return () => { request.current?.abort(); request.current = null }
  }, [query, lang])

  const download = async (copy: Download) => {
    if (request.current) return
    const controller = new AbortController()
    request.current = controller
    setBusy(copy)
    setStatus(tr('Preparing your files…', 'Inihahanda ang mga file…'))
    try {
      const res = await fetch('/api/worksheets/month?' + query + '&lang=' + lang + '&view=' + copy, { signal: controller.signal })
      const type = copy === 'both' || copy === 'all' ? 'application/zip' : 'application/pdf'
      if (!res.ok || !res.headers.get('content-type')?.startsWith(type)) throw Error()
      const blob = await res.blob()
      if (controller.signal.aborted) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = packetFilename(packet, lang, copy)
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(a.href), 60000)
      setStatus(tr('Download started.', 'Nagsimula ang pag-download.'))
    } catch {
      if (!controller.signal.aborted) setStatus(tr('Download unavailable. Try again or use a print preview to save as PDF.', 'Hindi ma-download. Subukang muli o gamitin ang preview para i-save bilang PDF.'))
    } finally {
      if (request.current === controller) { request.current = null; setBusy(null) }
    }
  }

  return <section class="month-downloads" aria-labelledby="packet-title">
    <h3 id="packet-title">{tr('Monthly worksheets and lesson plans', 'Buwanang pagsasanay at mga plano ng aralin')}</h3>
    <p><strong>{gradeName(packet.stage)} · {heading}</strong> · <span aria-live="polite">{tr(
      `${lessons} daily lessons, ${papers.length - tests} practice sheets and ${tests} unit tests`,
      `${lessons} aralin, ${papers.length - tests} pagsasanay at ${tests} pagsusulit`,
    )}</span></p>
    <div class="packet-options">
      <label><input type="checkbox" disabled={locked} checked={weekends} onChange={e => change({ weekends: e.currentTarget.checked, extra, size })} />
        {tr('Include weekends', 'Isama ang Sabado at Linggo')}</label>
      <label><input type="checkbox" disabled={locked} checked={extra} onChange={e => change({ weekends, extra: e.currentTarget.checked, size })} />
        {tr('Add daily extra practice', 'Idagdag ang araw-araw na pagsasanay')}</label>
      <label>{tr('Paper', 'Papel')} <select disabled={locked} value={size} onChange={e => change({ weekends, extra, size: e.currentTarget.value === 'Letter' ? 'Letter' : 'A4' })}>
        <option>A4</option><option>Letter</option>
      </select></label>
    </div>
    {locked && <p class="note">{tr('Finish or cancel the all-grades download below to change print settings.',
      'Tapusin o kanselahin ang pag-download para sa lahat ng baitang sa ibaba upang baguhin ang mga opsiyon.')}</p>}
    <div class="packet-files">
      {files.map(([copy, label, preview]) => <div key={copy}>
        <button class={'btn' + (copy === 'key' ? ' alt' : '')} aria-disabled={!!busy} onClick={() => download(copy)}>
          <Icon n="download" /><span><span class="visually-hidden">{tr('Download', 'I-download')} </span>{label} · PDF</span>
        </button>
        <Link class="link" href={packetRoute(copy) + '?' + query + '&view=' + copy}>
          <Icon n="print" />{preview}
        </Link>
      </div>)}
    </div>
    <div class="packet-bundles">
      <button class="link packet-all" aria-disabled={!!busy} onClick={() => download('all')}><Icon n="download" />
        {tr('Download all three PDFs in one ZIP', 'I-download ang tatlong PDF sa iisang ZIP')}
      </button>
      <button class="link packet-zip" aria-disabled={!!busy} onClick={() => download('both')}><Icon n="download" />
        {tr('Worksheets and keys only · ZIP', 'Mga pagsasanay at susi lang · ZIP')}
      </button>
    </div>
    <p class="packet-status" role="status">{status}</p>
  </section>
}
