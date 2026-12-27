import { render } from 'preact'
import { useLayoutEffect, useState } from 'preact/hooks'
import '../../styles.css'
import '../../sketchbook.css'
import { A11y } from '../../A11y'
import { Language } from '../../Language'
import { Cat } from '../../Art'
import { LanguagePicker, savedLanguage } from '../../LanguagePicker'
import { startSync } from '../../lib/store'
import { Library } from './Library'

// Android Back closes the current overlay before navigating a screen.
window.addEventListener('mango-back', event => {
  const dialog = document.querySelector<HTMLDialogElement>('dialog[open]')
  const close = document.querySelector<HTMLButtonElement>('.a11y-x')
  if (!dialog && !close) return
  event.preventDefault()
  event.stopImmediatePropagation()
  if (dialog) dialog.close()
  else close?.click()
})

function Standalone() {
  const [lang, setLang] = useState(savedLanguage)
  useLayoutEffect(() => { document.documentElement.lang = lang }, [lang])
  return <Language.Provider value={lang}>
    <a class="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }}>{lang === 'ceb' ? 'Adto sa sulod' : lang === 'fil' ? 'Pumunta sa nilalaman' : 'Skip to content'}</a>
    <header class="ml-brand">
      <span class="wordmark"><Cat full/><span>MangoMeow</span></span>
      <LanguagePicker change={value=>{
        setLang(value)
        try { localStorage.setItem('mm.language', value) } catch { /* optional */ }
      }}/>
    </header>
    <Library/>
    <A11y/>
  </Language.Provider>
}

startSync()
render(<Standalone/>, document.getElementById('app')!)
