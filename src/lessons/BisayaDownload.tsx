import { useEffect, useRef, useState } from 'preact/hooks'
import { useCopy } from '../Language'
import { recordings, recordingMB } from '../lib/guide-recordings'

const urls = [...new Set(Object.values(recordings).filter(url => url.startsWith('/assets/ceb-')))]
const cacheName = 'mangomeow-bisaya-v1'

export function BisayaDownload() {
  const { siteLanguage, tr } = useCopy()
  const copy = (en:string,fil:string,ceb:string) => siteLanguage === 'ceb' ? ceb : tr(en,fil)
  const active = useRef<AbortController>()
  const [count, saved] = useState(0)
  const [state, set] = useState<'checking'|'ready'|'saving'|'error'>('checking')
  useEffect(() => {
    if (!urls.length) return
    let mounted = true
    void (async () => {
      try {
        const cache = await caches.open(cacheName)
        const paths = new Set((await cache.keys()).map(r=>new URL(r.url).pathname))
        if (mounted) { saved(urls.filter(url=>paths.has(url)).length); set('ready') }
      } catch { if (mounted) set('error') }
    })()
    return () => { mounted = false; active.current?.abort() }
  },[])
  if (!urls.length) return null
  async function download() {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    set('saving')
    try {
      if (!navigator.serviceWorker?.controller) throw Error('Offline worker unavailable')
      const cache = await caches.open(cacheName)
      const paths = new Set((await cache.keys()).map(r=>new URL(r.url).pathname))
      const queue = urls.filter(url=>!paths.has(url))
      let finished = urls.length - queue.length
      saved(finished)
      async function worker() {
        while (!controller.signal.aborted) {
          const url = queue.pop()
          if (!url) return
          const response = await fetch(url,{signal:controller.signal})
          if (response.status !== 200 || !response.headers.get('Content-Type')?.startsWith('audio/')) throw Error('Clip unavailable')
          // The worker commits the full MP3 before returning the response.
          await response.arrayBuffer()
          if (!await cache.match(url)) throw Error('Storage unavailable')
          if (!controller.signal.aborted) saved(++finished)
        }
      }
      await Promise.all(Array.from({length:5},worker))
      set('ready')
    } catch {
      set(controller.signal.aborted ? 'ready' : 'error')
      controller.abort()
    } finally { active.current = undefined }
  }
  const busy = state === 'saving'
  const complete = count === urls.length
  return <div style={{marginBlock:'1rem'}}>
    {!complete && <button type="button" class="btn" disabled={state==='checking'}
      onClick={()=>busy ? active.current?.abort() : void download()}>
      {busy ? copy('Pause download','Ihinto muna','Hunonga una') :
        copy('Save Bisaya audio offline','I-save ang audio sa Bisaya offline','Tipigi ang audio sa Bisaya para magamit bisan walay internet')}
    </button>}
    <p class="note">{count} / {urls.length} · {recordingMB} MB {copy('total','sa kabuuan','sa kinatibuk-an')}</p>
    <div role="status">{state==='error' ? copy('Check your connection and storage, then reload and retry. Saved clips are kept.','Suriin ang internet at espasyo. I-reload at subukan muli. Nananatili ang na-save na audio.','Susiha ang internet ug luna sa device. Ablihi pag-usab ug sulayi balik. Magpabilin ang natipig nga audio.') :
      complete ? copy('All available Bisaya recordings are saved.','Na-save na ang lahat ng kasalukuyang rekording sa Bisaya.','Natipig na ang tanang anaa nga rekording sa Bisaya.') :
      busy ? copy('Keep this page open while saving.','Panatilihing bukas ang pahina habang nagse-save.','Ayaw isira kini nga panid samtang nagtipig.') : null}</div>
  </div>
}
