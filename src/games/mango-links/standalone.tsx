import { render } from 'preact'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import '../../styles.css'
import '../../sketchbook.css'
import { A11y } from '../../A11y'
import { Language, useCopy } from '../../Language'
import { Cat } from '../../Art'
import { Icon } from '../../Sketch'
import { GameMenu, type Game } from '../GameMenu'
import MangoLinks from './MangoLinks'

const games = { trails: () => import('../word-trails/WordTrails') }
type Pack = { installed: boolean; bytes: number }

// Only the install action in the local Android handler contacts the website.
async function request(id: keyof typeof games, action: 'status' | 'install' | 'remove'): Promise<Pack> {
  const response = await fetch('/games/' + id + '/' + action, {
    method: action === 'status' ? 'GET' : 'POST', cache: 'no-store',
  })
  if (!response.ok) throw Error('Game unavailable')
  return response.json()
}

function Library() {
  const { tr } = useCopy()
  const current = () => location.hash === '#trails' ? 'trails' : 'links'
  const [game, setGame] = useState<Game>(current)
  const [pack, setPack] = useState<Pack>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const [View, setView] = useState<() => preact.JSX.Element>()
  const remove = useRef<HTMLDialogElement>(null)
  const first = useRef(true)
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    const onChange = () => setGame(current())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  useLayoutEffect(() => {
    document.title = (game === 'trails' ? 'Word Trails' : 'Mango Links') + ' · MangoMeow'
    if (!first.current) {
      main.current?.focus({ preventScroll: true })
      window.scrollTo(0,0)
    }
    first.current = false
  }, [game, View])

  async function change(action: 'status' | 'install' | 'remove') {
    if (busy) return
    setBusy(true)
    setError(false)
    try {
      const info = await request('trails', action)
      setPack(info)
      if (action === 'remove') {
        // Release the imported module from this WebView too. Scores stay in localStorage.
        location.reload()
      } else if (info.installed) {
        const module = await games.trails()
        setView(() => module.default)
      }
    } catch { setError(true) }
    finally { setBusy(false) }
  }
  useEffect(() => {
    if (game === 'trails' && !View && !busy) void change('status')
  }, [game])

  return <main tabIndex={-1} id="main" ref={main}>
    <GameMenu current={game} select={id => {
      if (game === id) return
      if (id === 'trails') location.hash = 'trails'
      else location.replace('#links')
    }} download={pack && !pack.installed}/>
    {game === 'links' ? <MangoLinks/> : View ? <>
      <View/>
      <div class="game-manage">
        <button class="btn alt" type="button" onClick={() => remove.current?.showModal()}>
          {tr('Remove Word Trails download', 'Alisin ang download ng Word Trails')}
        </button>
        {error && <p role="alert">{tr('Couldn’t remove the game. Try again.', 'Hindi maalis ang laro. Subukang muli.')}</p>}
      </div>
      <dialog ref={remove} class="ml-dialog game-remove" aria-labelledby="remove-title">
        <h2 id="remove-title">{tr('Remove Word Trails?', 'Alisin ang Word Trails?')}</h2>
        <p>{tr('Your scores will stay on this device. You can download the game again anytime.', 'Mananatili ang puntos mo sa device na ito. Maaari mong i-download muli ang laro.')}</p>
        <button class="btn" type="button" onClick={() => remove.current?.close()}>{tr('Keep game', 'Panatilihin')}</button>
        <button class="btn alt" type="button" onClick={() => { remove.current?.close(); void change('remove') }}>{tr('Remove download', 'Alisin ang download')}</button>
      </dialog>
    </> : <section class="game-install">
      <Cat full size={128}/>
      <h1>Word Trails</h1>
      <p>{tr('Help Mango spell 36 picture words in English and Filipino. Tap or swipe from letter to letter.', 'Tulungan si Mango na baybayin ang 36 na salita sa Ingles at Filipino. I-tap o i-swipe ang mga titik.')}</p>
      <p>{tr('Download once to play offline, with pictures and sound.', 'I-download nang isang beses para maglaro offline, kasama ang mga larawan at tunog.')}</p>
      <button type="button" class="btn" disabled={busy} onClick={() => pack?.installed ? location.reload() : void change('install')}>
        <Icon n="download"/>{error ? tr('Try again', 'Subukang muli') : tr('Download & play', 'I-download at laruin')}
        {pack && ' · ' + Math.ceil(pack.bytes/1000) + ' KB'}
      </button>
      <p role="status">{busy ? tr('Getting Word Trails…', 'Inihahanda ang Word Trails…') : error ?
        tr('Couldn’t open Word Trails. Check your connection and free space, then try again.', 'Hindi mabuksan ang Word Trails. Suriin ang internet at espasyo, at subukang muli.') : ''}</p>
    </section>}
  </main>
}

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
    <a class="skip" href="#main">{fil ? 'Pumunta sa nilalaman' : 'Skip to content'}</a>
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

render(<Standalone/>, document.getElementById('app')!)
