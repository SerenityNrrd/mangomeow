import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Cat, Mango } from '../../Art'
import { Icon } from '../../Sketch'
import { useCopy } from '../../Language'
import { School } from './School'
import MangoLinks from './MangoLinks'
import '../games.css'
import './library.css'

type Game = {
  id: string; title: string; en: string; fil: string; added: number
  target: string; bytes: number; installed?: string
}
type Catalog = { revision: number; games: Game[] }
type Screen = () => preact.JSX.Element

async function request<T>(action: string): Promise<T> {
  const response = await fetch('/games/' + action, {
    method: action === 'catalog' ? 'GET' : 'POST', cache: 'no-store',
  })
  if (!response.ok) throw Error('Game unavailable')
  return response.json()
}

const size = (bytes: number) => bytes < 1000000 ? Math.ceil(bytes/1000) + ' KB' : (bytes/1000000).toFixed(1) + ' MB'
const current = () => location.hash.slice(1) || 'learn'
const seenKey = 'mm.games.seen.v1'
function seenGames(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(seenKey) || '[]')
    if (Array.isArray(list)) return list.filter(i => typeof i === 'string')
  } catch { /* The badges are optional. */ }
  return []
}

function Installed({ game, remove, busy }: { game: Game; remove: () => void; busy: boolean }) {
  const { tr } = useCopy()
  const [View, setView] = useState<Screen>()
  const [failed, setFailed] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    let alive = true
    const src = '/assets/' + game.installed + '.js'
    import(/* @vite-ignore */ src).then(module => {
      if (typeof module.default !== 'function') throw Error('Missing game component')
      if (alive) setView(() => module.default)
    }).catch(() => { if (alive) setFailed(true) })
    return () => { alive = false }
  }, [game.installed])
  return <>
    {View ? <View/> : <section class="game-install">
      <h1>{game.title}</h1>
      <p role="status">{failed ? tr('Remove this download and try again. Your scores are saved.', 'Alisin ang download at subukang muli. Naka-save ang puntos mo.') : tr('Opening…', 'Binubuksan…')}</p>
    </section>}
    <div class="game-manage">
      <button class="btn alt" type="button" disabled={busy} onClick={() => dialog.current?.showModal()}>
        {tr('Remove ' + game.title + ' download', 'Alisin ang download ng ' + game.title)}
      </button>
    </div>
    <dialog ref={dialog} class="ml-dialog game-remove" aria-labelledby="remove-title">
      <h2 id="remove-title">{tr('Remove ', 'Alisin ang ')}{game.title}?</h2>
      <p>{tr('Your scores will stay on this device. You can download the game again anytime.', 'Mananatili ang puntos mo sa device na ito. Maaari mong i-download muli ang laro.')}</p>
      <button class="btn" type="button" onClick={() => dialog.current?.close()}>{tr('Keep game', 'Panatilihin')}</button>
      <button class="btn alt" type="button" onClick={() => { dialog.current?.close(); remove() }}>{tr('Remove download', 'Alisin ang download')}</button>
    </dialog>
  </>
}

export function Library() {
  const { lang, tr } = useCopy()
  const [selected, select] = useState(current)
  const [catalog, setCatalog] = useState<Catalog>({ revision: 0, games: [] })
  const [seen, setSeen] = useState(seenGames)
  const [sync, setSync] = useState<'checking'|'ready'|'offline'>('checking')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  const refreshing = useRef(false)
  const changing = useRef(false)
  const game = catalog.games.find(g => g.id === selected)
  const learning = selected === 'learn' || selected === 'grades'
  const learn = tr('Learn', 'Mag-aral')
  const fresh = (g: Game) => g.added > 1 && !g.installed && !seen.includes(g.id)
  const all = tr('All games', 'Lahat ng laro')

  async function refresh() {
    if (refreshing.current || changing.current) return
    refreshing.current = true
    setSync('checking')
    try {
      const next = await request<Catalog>('refresh')
      // A simultaneous removal or install takes priority over a stale snapshot.
      if (!changing.current) setCatalog(old => next.revision > old.revision ? next : old)
      setSync('ready')
    } catch { setSync('offline') }
    finally { refreshing.current = false }
  }
  useEffect(() => {
    // The first screen never waits on the network.
    request<Catalog>('catalog').then(local => setCatalog(old => old.revision > local.revision ? old : local))
      .catch(() => setSync('offline')).finally(refresh)
    const navigate = () => { select(current()); setError('') }
    const resume = () => { if (!document.hidden) void refresh() }
    window.addEventListener('hashchange', navigate)
    window.addEventListener('online', resume)
    document.addEventListener('visibilitychange', resume)
    const timer = window.setInterval(resume, 5 * 60 * 1000)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('online', resume)
      document.removeEventListener('visibilitychange', resume)
      clearInterval(timer)
    }
  }, [])
  useEffect(() => {
    if (!game || !fresh(game)) return
    const list = [...seen, game.id]
    setSeen(list)
    try { localStorage.setItem(seenKey, JSON.stringify(list)) } catch { /* Session only. */ }
  }, [game?.id])
  useLayoutEffect(() => {
    document.title = (learning ? learn : selected === 'links' ? 'Mango Links' : game?.title || all) + ' · MangoMeow'
  }, [selected, learn, game?.title])
  useLayoutEffect(() => {
    if (!first.current) {
      main.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
    first.current = false
  }, [selected, game?.installed])

  async function change(item: Game, action: 'install' | 'remove') {
    if (changing.current) return
    changing.current = true
    setBusy(item.id)
    setError('')
    const start = current()
    try {
      await request(item.id + '/' + (action === 'remove' ? action : 'install/' + item.target))
      setCatalog(await request<Catalog>('catalog'))
      if (action === 'install' && start === 'all' && current() === start) location.hash = item.id
    } catch { setError(action === 'remove' ? 'remove' : item.id) }
    finally { changing.current = false; setBusy('') }
  }
  const download = (item: Game) => <button type="button" class="btn" disabled={!!busy} onClick={() => change(item, 'install')}>
    <Icon n="download"/>{busy === item.id ? tr('Downloading…', 'Dina-download…') : error === item.id ? tr('Try again', 'Subukang muli') :
      item.installed ? tr('Update', 'I-update') : tr('Download & play', 'I-download at laruin')} · {size(item.bytes)}
  </button>
  const failure = error && <p class="library-error" role="alert">{error === 'remove' ?
    tr('Couldn’t remove this game. Try again.', 'Hindi maalis ang laro. Subukang muli.') :
    tr('Couldn’t download this game. Check your connection and storage, then try again.', 'Hindi na-download ang laro. Suriin ang internet at espasyo, at subukang muli.')}</p>
  const tab = (id: string, label: string, badge: boolean) =>
    <button type="button" aria-current={selected === id || (learning && id === 'learn') ? 'page' : undefined} onClick={() => { location.hash = id }}>
      {label}{badge && <span class="library-new">{tr('New','Bago')}</span>}
    </button>

  return <main tabIndex={-1} id="main" ref={main}>
    <nav class="game-menu library-nav" aria-label={tr('Learn and play', 'Mag-aral at maglaro')}>
      {tab('learn', learn, false)}
      {tab(game?.id || 'links', game?.title || 'Mango Links', false)}
      {tab('all', all, catalog.games.some(fresh))}
    </nav>
    {learning ? <School picking={selected === 'grades'}/> : selected === 'links' ? <MangoLinks/> : game ? <>
      {game.installed ? <Installed key={game.installed} game={game} remove={() => change(game, 'remove')} busy={!!busy}/> :
        <section class="game-install">
          <Cat full size={128}/>
          <h1>{game.title}</h1>
          <p>{game[lang]}</p>
          <p>{tr('Download once to play offline.', 'I-download nang isang beses para maglaro offline.')}</p>
          {download(game)}
        </section>}
      {failure}
    </> : <section class="library" aria-labelledby="library-title">
      <div class="library-heading">
        <Cat full size={70}/>
        <h1 id="library-title">{all}</h1>
        <button type="button" aria-label={tr('Check for new games', 'Maghanap ng mga bagong laro')}
          disabled={sync === 'checking'} onClick={refresh}><Icon n="replay"/></button>
      </div>
      <p role="status">{sync === 'checking' ? tr('Checking for new games…', 'Naghahanap ng bagong laro…') : sync === 'offline' ?
        tr('Can’t check for new games. Saved games still work.', 'Hindi masuri ang mga bagong laro. Puwede pa ring laruin ang mga naka-save.') :
        tr('New games appear here automatically. Pick which ones to download.', 'Dito lalabas ang mga bagong laro. Piliin kung alin ang ida-download.')}</p>
      {failure}
      <ul>
        {[...catalog.games].reverse().map(item => <li key={item.id}>
          <div class="library-title"><h2>{item.title}</h2>{fresh(item) && <span class="library-new">{tr('New','Bago')}</span>}</div>
          <p>{item[lang]}</p>
          <div class="library-actions">
            {item.installed && <button type="button" class="btn" onClick={() => { location.hash = item.id }}>{tr('Play','Maglaro')}<Icon n="next"/></button>}
            {item.installed !== item.target && download(item)}
            {item.installed && <span><Icon n="check"/>{tr('Saved offline', 'Naka-save offline')}</span>}
          </div>
        </li>)}
        <li>
          <div class="library-title"><h2>Mango Links</h2><Mango size={38}/></div>
          <p>{tr('Link numbers and collect mangoes with Zora.', 'Pagdugtungin ang mga bilang at mangolekta ng mangga kasama si Zora.')}</p>
          <div class="library-actions">
            <button type="button" class="btn" onClick={() => { location.hash = 'links' }}>{tr('Play','Maglaro')}<Icon n="next"/></button>
            <span><Icon n="check"/>{tr('Included', 'Kasama na')}</span>
          </div>
        </li>
      </ul>
    </section>}
  </main>
}
