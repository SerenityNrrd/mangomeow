import { useEffect, useRef, useState } from 'preact/hooks'
import { Link, go } from '../app'
import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import { editionQuery, pdfName, readEdition, type Edition, type Settings } from '../lib/worksheet-id'
import type { Copy } from '../lib/month-packet'

export function Reprint() {
  const { tr } = useCopy()
  const [error, setError] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  return <form class="ws-reprint" onSubmit={e => {
    e.preventDefault()
    const edition = readEdition(input.current!.value)
    setError(!edition)
    if (!edition) { input.current?.focus(); return }
    input.current!.value = ''
    go('/worksheet?' + editionQuery([edition], 'paper'))
    document.getElementById('main')?.focus({ preventScroll: true })
  }}>
    <label>{tr('Reprint by worksheet ID', 'I-print muli gamit ang ID')}
      <input ref={input} name="worksheet" required autoComplete="off" spellcheck={false} maxLength={36}
        placeholder="W1-••••-••••-•••••-••••••" aria-invalid={error} aria-describedby={error ? 'reprint-error' : undefined}
        onInput={() => setError(false)} />
    </label>
    <button class="btn alt">{tr('Open worksheet', 'Buksan ang papel')}</button>
    {error && <p id="reprint-error" role="alert">{tr('Check the full ID printed on the page, including W1 and the hyphens.', 'Suriin ang buong ID sa papel, kasama ang W1 at mga gitling.')}</p>}
  </form>
}

function Downloads({ batch }: { batch: Edition[] }) {
  const { tr } = useCopy()
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const request = useRef<AbortController>()
  useEffect(() => () => request.current?.abort(), [])
  async function download(view: Copy) {
    if (request.current) return
    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    setStatus(tr('Preparing your PDF…', 'Inihahanda ang PDF…'))
    try {
      const res = await fetch('/api/worksheets/versions?' + editionQuery(batch, view), { signal: controller.signal })
      if (!res.ok || !res.headers.get('content-type')?.startsWith('application/pdf')) throw Error()
      const file = await res.blob()
      if (controller.signal.aborted) return
      const link = document.createElement('a')
      link.href = URL.createObjectURL(file)
      link.download = pdfName(batch, view)
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(link.href), 60000)
      setStatus(tr('Download started.', 'Nagsimula ang pag-download.'))
    } catch {
      if (!controller.signal.aborted) setStatus(tr('Could not download. Open the questions or key and choose Print to save as PDF.', 'Hindi ma-download. Buksan ang mga tanong o susi at i-print bilang PDF.'))
    } finally {
      request.current = undefined
      if (!controller.signal.aborted) setBusy(false)
    }
  }
  return <div class="ws-files row-actions">
    <button class="btn" disabled={busy} onClick={() => download('paper')}><Icon n="download" />{tr('Student PDF', 'PDF ng mag-aaral')}</button>
    <button class="btn alt" disabled={busy} onClick={() => download('key')}><Icon n="download" />{tr('Answer key PDF', 'PDF ng mga sagot')}</button>
    <span role="status">{status}</span>
  </div>
}

export type Changes = Partial<Omit<Settings, 'skill'>> & { view?: Copy; count?: 1 | 5 | 30 }
export function WorksheetTools({ settings, view, set, batch, ready, form, change }: {
  settings: Settings; view: Copy; set: number; batch: Edition[]; ready: boolean
  form?: string; change: (p: Changes) => void
}) {
  const { skill, layout, kind, difficulty, lang } = settings
  const { gradeName, skillTitle, skillSub, tr } = useCopy()
  const count = batch.length || 1
  return <div class="noprint ws-tools">
    <div class="ws-links">
      <Link href={'/worksheet?grade=' + skill.stage}>{tr('All units', 'Lahat ng aralin')}</Link>
      <Link href={'/plan?unit=' + skill.id}>{tr('Lesson plan', 'Plano ng aralin')}</Link>
    </div>
    <h1 class="h2">{skillTitle(skill)}</h1>
    <p class="note">{gradeName(skill.stage)} · {skillSub(skill)}</p>
    <div class="ws-maker">
      <div class="ws-settings">
        <label>{tr('Paper', 'Uri ng papel')}
          <select value={kind} onChange={e => change({ kind: e.currentTarget.value as Settings['kind'] })}>
            <option value="practice">{tr('Practice sheet', 'Pagsasanay')}</option>
            <option value="test">{tr('Unit test', 'Pagsusulit')}</option>
          </select>
        </label>
        <label>{tr('Difficulty', 'Antas ng hirap')}
          <select value={difficulty} onChange={e => change({ difficulty: e.currentTarget.value as Settings['difficulty'] })}>
            <option value="easy">{tr('Easier', 'Mas madali')}</option>
            <option value="standard">{tr('Standard', 'Karaniwan')}</option>
            <option value="challenge">{tr('Challenging', 'Mas mahirap')}</option>
          </select>
        </label>
        {!form && <label>{tr('Write answers', 'Mga sagot')}
          <select value={layout} onChange={e => change({ layout: e.currentTarget.value as Settings['layout'] })}>
            <option value="inline">{tr('Beside questions', 'Sa tabi ng tanong')}</option>
            <option value="sheet">{tr('On a separate sheet', 'Sa ibang papel')}</option>
          </select>
        </label>}
        {!!batch.length && <label>{tr('Instructions', 'Mga panuto')}
          <select value={lang} onChange={e => change({ lang: e.currentTarget.value as Settings['lang'] })}>
            <option value="en">English</option><option value="fil">Filipino</option>
          </select>
        </label>}
      </div>
      <div class="row-actions">
        <button class="btn" onClick={() => change({ count: 1 })}>{tr('Generate new worksheet', 'Gumawa ng bagong papel')}</button>
        <button class="btn alt" onClick={() => change({ count: 5 })}>{tr('5 versions for the week', '5 bersiyon sa isang linggo')}</button>
        <button class="btn alt" onClick={() => change({ count: 30 })}>{tr('30 versions for a class', '30 bersiyon para sa klase')}</button>
      </div>
    </div>
    <div class="ws-output">
      <p role="status">{!ready ? tr('Preparing pages…', 'Inihahanda ang mga pahina…') :
        batch.length ? tr(`${count} ${count > 1 ? 'versions' : 'version'} ready · ${batch[0].code}${count > 1 ? ' …' : ''}`, `Handa na ang ${count} bersiyon · ${batch[0].code}${count > 1 ? ' …' : ''}`)
        : tr(`Original set ${set}`, `Orihinal na serye ${set}`)}</p>
      {batch.length > 0 && <Downloads batch={batch} key={batch.map(b => b.code).join()} />}
      <p class="note">{tr('Match the ID on each student copy to its separate answer key.', 'Itugma ang ID sa papel ng mag-aaral sa hiwalay na susi.')}
        {form === 'spell' || (form === 'trace' && kind === 'test') ? tr(' Each version has its own dictation list. Use one version for group dictation.', 'Magkakaiba ang ididikta sa bawat bersiyon. Gumamit ng isang bersiyon para sa sabayang pagdidikta.') : ''}</p>
      <div class="row-actions">
        <div class="chips" role="group" aria-label={tr('Print preview', 'Tingnan bago i-print')}>
          {(['paper','key'] as const).map(v => <button key={v} aria-pressed={v === view} class={'chip' + (view === v ? ' on' : '')} onClick={() => change({ view: v })}>
            {v === 'paper' ? tr('Questions', 'Mga tanong') : tr('Answer key', 'Susi sa pagwawasto')}
          </button>)}
        </div>
        <button class="btn alt" disabled={!ready} onClick={() => window.print()}><Icon n="print" />
          {view === 'key' ? tr('Print answer keys', 'I-print ang mga susi') : tr('Print worksheets', 'I-print ang mga papel')} ({count})
        </button>
      </div>
    </div>
    <Reprint />
  </div>
}
