import { render } from 'preact'
import './styles.css'
import './sketchbook.css'
import { App } from './app'
import { sync } from './lib/store'
import { saveDemoVoices } from './lib/packs'

render(<App />, document.getElementById('app')!)

addEventListener('online', () => void sync())
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready)
      .then(saveDemoVoices).catch(() => {})
  })
}
