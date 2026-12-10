import { render } from 'preact'
import '@fontsource/baloo-2/latin-800.css'
import './styles.css'
import { App } from './app'
import { sync } from './lib/store'

render(<App />, document.getElementById('app')!)

addEventListener('online', () => void sync())
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}
