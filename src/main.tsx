import { classroom, loadLessons } from './lib/classroom'
import { render } from 'preact'
import './styles.css'
import './sketchbook.css'
import './views/worksheet.css'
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
    // A game-only visit doesn't need the lesson audio. Resume the normal preload
    // when the player navigates to a different page without reloading the app.
    const preload = () => {
      if (location.pathname === '/games/mango-links') {
        addEventListener('popstate', preload, { once: true })
      } else {
        void saveDemoVoices().catch(() => {})
      }
    }
    const build = document.querySelector<HTMLMetaElement>('meta[name="mm-build"]')?.content
    const url = build ? '/sw.js?v=' + build : '/sw.js'
    navigator.serviceWorker.register(url, { updateViaCache: 'none' }).then(() => navigator.serviceWorker.ready)
      .then(preload).catch(() => {})
  })
}
