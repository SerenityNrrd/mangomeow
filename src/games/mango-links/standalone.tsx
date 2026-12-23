import { render } from 'preact'
import { useLayoutEffect, useState } from 'preact/hooks'
import '../../styles.css'
import '../../sketchbook.css'
import { A11y } from '../../A11y'
import { Language } from '../../Language'
import { Cat } from '../../Art'
import { Icon } from '../../Sketch'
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
  const [fil, setFil] = useState(() => {
    try { return localStorage.getItem('mm.language') === 'fil' } catch { return false }
  })
  const lang = fil ? 'fil' : 'en'
  useLayoutEffect(() => {
    document.documentElement.lang = lang
    try { localStorage.setItem('mm.language', lang) } catch { /* Keep playing without storage. */ }
  }, [lang])
  return <Language.Provider value={lang}>
    <a class="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }}>{fil ? 'Pumunta sa nilalaman' : 'Skip to content'}</a>
    <header class="ml-brand">
      <span class="wordmark"><Cat full/><span>MangoMeow</span></span>
      <button class="lang" lang={fil ? 'en' : 'fil'} type="button" onClick={() => setFil(!fil)}>
        <Icon n="globe"/>{fil ? 'English' : 'Filipino'}
      </button>
    </header>
    <Library/>
    <A11y/>
  </Language.Provider>
}

startSync()
render(<Standalone/>, document.getElementById('app')!)
