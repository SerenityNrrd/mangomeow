import { classroom, loadLessons } from './lib/classroom'
import { render } from 'preact'
import './styles.css'
import './sketchbook.css'
import { App } from './app'
import { sync } from './lib/store'
import { saveDemoVoices } from './lib/packs'

const start = () => render(<App />, document.getElementById('app')!)
if (classroom) {
  // Launch from an explicit file for WKWebView, then use the regular in-app routes.
  if (location.pathname === '/index.html') history.replaceState(null, '', '/')
  document.documentElement.dataset.classroom = ''
  void loadLessons().then(start, start)
} else {
  start()
  addEventListener('online', () => void sync())
}
if (!classroom && 'serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready)
      .then(saveDemoVoices).catch(() => {})
  })
}
