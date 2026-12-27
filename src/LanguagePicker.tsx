import { useEffect, useRef, useState } from 'preact/hooks'
import { useCopy, type SiteLanguage } from './Language'
import { Icon } from './Sketch'

const names = { en:'English', fil:'Filipino', ceb:'Bisaya' }
const prompts = { en:'Choose your language', fil:'Piliin ang iyong wika', ceb:'Pilia ang imong pinulongan' }
const seen = 'mm.languageTip.v1'
export function savedLanguage(): SiteLanguage {
  try {
    const lang = localStorage.getItem('mm.language')
    if (lang === 'ceb' || lang === 'fil') return lang
  } catch { /* Storage is optional. */ }
  return 'en'
}

export function LanguagePicker({change}: {change:(lang:SiteLanguage)=>void}) {
  const {siteLanguage: current, tr} = useCopy()
  const dialog = useRef<HTMLDialogElement>(null)
  const [tip, show] = useState(false)
  useEffect(() => {
    try {
      if (localStorage.getItem(seen) || localStorage.getItem('mm.language')) return
      localStorage.setItem(seen,'1')
    } catch { return }
    show(true)
    const hide = () => show(false)
    const timer = window.setTimeout(hide,6000)
    window.addEventListener('pointerdown',hide,{once:true})
    window.addEventListener('scroll',hide,{once:true})
    const dismiss = (e:KeyboardEvent) => { if(e.key==='Escape') show(false) }
    window.addEventListener('keydown',dismiss)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown',dismiss)
      window.removeEventListener('pointerdown',hide)
      window.removeEventListener('scroll',hide)
    }
  },[])
  return <div class="language-picker">
    <button class="lang" type="button" aria-haspopup="dialog" aria-label={names[current]+' · '+prompts[current]}
      onClick={()=>{show(false); dialog.current?.showModal()}}>
      <Icon n="globe"/><span>{names[current]}</span>
    </button>
    {tip && <div class="language-tip" aria-hidden="true">
      <strong lang="en">{prompts.en}</strong>
      <span lang="fil">{prompts.fil}</span>
      <span lang="ceb">{prompts.ceb}</span>
    </div>}
    <dialog ref={dialog} class="language-dialog" aria-labelledby="language-title" onClick={e=>{
      if (e.target===dialog.current) dialog.current?.close()
    }}>
      <div>
        <button type="button" class="language-close" aria-label={tr('Close','Isara')} onClick={()=>dialog.current?.close()}><Icon n="close"/></button>
        <h2 id="language-title">{prompts[current]}</h2>
        {(['en','fil','ceb'] as const).map(code=><button type="button" key={code} lang={code} aria-pressed={current===code}
          onClick={()=>{ dialog.current?.close(); change(code) }}>
          {code==='ceb'?'Bisaya (Cebuano)':names[code]}{current===code && <span aria-hidden="true">✓</span>}
        </button>)}
        <p lang="ceb">Gihubad pa ang ubang panid sa Bisaya. Makakita pa ka og English.</p>
      </div>
    </dialog>
  </div>
}
