import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { Link } from '../app'
import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import { engineFor } from '../lessons/engines'
import { packetDays, packetPapers, packetQuery, readPacket, type Copy, type Packet } from '../lib/month-packet'
import { savedPacks, type Pack } from '../lib/packs'
import { Paper, PaperDate } from './Worksheet'

// One fetch per pack, even if a unit appears on every day of several weeks.
// Prefer the current edition used by the PDF server. Saved packs work offline.
async function loadMonth(papers: ReturnType<typeof packetPapers>) {
  const ids = [...new Set(papers.map(p => p.unit.pack!))]
  const packs = await Promise.all(ids.map(async id => {
    try {
      const response = await fetch('/packs/' + id + '.json')
      if (!response.ok) throw Error()
      return await response.json() as Pack
    } catch {
      return savedPacks()[id]?.pack
    }
  }))
  const contents = Object.assign({}, ...packs.map(pack => pack?.lessons))
  if (papers.some(({ unit }) => !contents[unit.id] || !engineFor(unit))) throw Error('Incomplete month')
  return contents
}

export default function MonthlyWorksheets() {
  const { tr } = useCopy()
  const q = new URLSearchParams(location.search)
  const packet = useMemo(() => readPacket(q), [location.search])
  if (!packet) return <section class="band"><div class="wrap">
    <h1>{tr('Choose a grade and month', 'Pumili ng baitang at buwan')}</h1>
    <Link href="/curriculum#calendar">{tr('Monthly lesson plan', 'Buwanang plano ng aralin')}</Link>
  </div></section>
  return <Preview packet={packet} view={q.get('view') === 'key' ? 'key' : 'paper'} />
}

function Preview({ packet, view }: { packet: Packet; view: Copy }) {
  const { tr, gradeName } = useCopy()
  const papers = useMemo(() => packetPapers(packetDays(packet), packet), [packet])
  const [contents, setContents] = useState<Record<string, unknown> | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const preview = useRef<HTMLDivElement>(null)
  const locale = tr('en-PH', 'fil-PH')
  const month = new Date(packet.month + '-01T00:00:00Z').toLocaleDateString(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const title = view === 'key' ? tr('Teacher answer keys', 'Mga susi sa pagwawasto') : tr('Student worksheets', 'Mga pagsasanay ng mag-aaral')
  const heading = gradeName(packet.stage) + ' · ' + month
  const stamps = papers.map(({ date, extra }) => new Date(date * 86400000).toLocaleDateString(locale, {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }) + (extra ? tr(' · Extra', ' · Dagdag') : ''))

  useEffect(() => {
    let active = true
    loadMonth(papers).then(data => { if (active) setContents(data) })
      .catch(() => { if (active) setState('failed') })
    return () => { active = false }
  }, [papers])

  useEffect(() => {
    const root = preview.current
    if (!contents || !root) return
    let active = true
    // Never offer a partial printout while pictures, fonts or questions are missing.
    const ready = async () => {
      if (root.querySelectorAll('.packet-part > .sheet:first-child').length !== papers.length) throw Error()
      await Promise.all([...root.querySelectorAll('img')].map(img => img.decode()))
      await document.fonts.ready
      if (active) setState('ready')
    }
    ready().catch(() => { if (active) setState('failed') })
    return () => { active = false }
  }, [contents, papers, locale])

  useEffect(() => { document.title = heading + ' · ' + title + ' · MangoMeow' }, [heading, title])
  return <section class="band printable monthly-print" data-packet={state}>
    <div class="wrap">
      <div class="noprint">
        <h1 class="h2">{title}</h1>
        <p>{heading} · {papers.length} {tr('sets', 'serye')} · {packet.size}</p>
        <p>{view === 'key' ? tr('For teachers only. Match each date and set number with the student copy.', 'Para lang sa guro. Itugma ang petsa at numero ng serye sa kopya ng mag-aaral.')
          : tr('Print one copy per learner. The answer keys are in a separate file.', 'Mag-print ng isang kopya para sa bawat mag-aaral. Hiwalay ang mga susi sa pagwawasto.')}</p>
        <div class="row-actions">
          <button class="btn" disabled={state !== 'ready'} onClick={() => window.print()}><Icon n="print" />
            {view === 'key' ? tr('Print answer keys', 'I-print ang mga susi') : tr('Print worksheets', 'I-print ang mga pagsasanay')}
          </button>
          <Link class="btn alt" href={'/curriculum?' + packetQuery(packet) + '#calendar'}>{tr('Monthly lesson plan', 'Buwanang plano ng aralin')}</Link>
        </div>
        <p role="status">{state === 'loading' && tr('Preparing the whole month…', 'Inihahanda ang buong buwan…')}
          {state === 'ready' && tr('Ready to print or save as PDF.', 'Maaari nang i-print o i-save bilang PDF.')}</p>
        {state === 'failed' && <p role="alert">{tr('Some pages could not load. Reconnect and try again.', 'Hindi nakuha ang lahat ng pahina. Kumonekta at subukang muli.')} <button class="btn alt" onClick={() => location.reload()}>{tr('Retry', 'Ulitin')}</button></p>}
      </div>
      {contents && state !== 'failed' && <div ref={preview}>
        {/* Named pages keep the date and set visible on every continuation page. */}
        <style>{papers.map(({ set }, i) => `@page mm${set} {
          size:${packet.size}; margin:12mm 12mm 15mm;
          @bottom-left{content:"MangoMeow · ${stamps[i]} · ${tr('Set', 'Serye')} ${set}";font:9pt sans-serif;color:#314644}
          @bottom-right{content:counter(page) " / " counter(pages);font:9pt sans-serif;color:#314644}
        }`).join('\n')}</style>
        {papers.map(({ unit, set, test }, i) => (
          <div class="packet-part" key={set} style={{ page: 'mm' + set }}>
            <PaperDate.Provider value={stamps[i]}>
              <Paper skill={unit} E={engineFor(unit)!} content={contents[unit.id]} kind={test ? 'test' : 'practice'} view={view} set={set} />
            </PaperDate.Provider>
          </div>
        ))}
      </div>}
    </div>
  </section>
}
