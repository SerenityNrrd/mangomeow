import { render } from 'preact'
import './styles.css'
import './sketchbook.css'
import { App } from './app'
import { sync } from './lib/store'

render(<App />, document.getElementById('app')!)

addEventListener('online', () => void sync())
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}
