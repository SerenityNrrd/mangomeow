import { classroom } from './lib/classroom'
import { publicPage } from './lib/share'
import { syncHead } from './pageHead'
import { A11y } from './A11y'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Cat, Drawing } from './Art'
import { Helpers } from './Helpers'
import { getLearner } from './lib/store'
import { Icon } from './Sketch'
import { Language, useCopy } from './Language'
import { MiniLesson } from './views/MiniLesson'
import { MangoPreview } from './views/MangoPreview'
import { Directory } from './views/Directory'
import type { Lang } from './lib/voice'
import { onAudioHelp, retryAudio, type AudioHelp } from './lib/speak'
import { Home, Families } from './views/Home'
import { Learn } from './views/Learn'
import { Teacher } from './views/Teacher'
import { Privacy } from './views/Privacy'
import { ConsentForms, SchoolAgreement, ClassCards } from './views/Forms'
import { CardPage, Confirm, SignIn } from './views/SignIn'
import { AndroidDownload, GameMenu } from './games/GameMenu'
import MangoLinks from './games/mango-links/MangoLinks'
import { Worksheet } from './views/Worksheet'

/** A page that is downloaded only when someone opens it. */
function later(load: () => Promise<{ default: () => preact.JSX.Element }>) {
  return function Later() {
    const { tr } = useCopy()
    const [View, setView] = useState<(() => preact.JSX.Element) | null>(null)
    const [err, setErr] = useState(false)
    useEffect(() => { load().then(m => setView(() => m.default)).catch(() => setErr(true)) }, [])
    if (View) return <View />
    const game = !classroom && location.pathname.startsWith('/games/')
    return <section class="band"><div class="wrap">
      <p role={err ? 'alert' : 'status'}>{!err ? tr('Loading…', 'Binubuksan…') : game
        ? tr('This game couldn’t load. Check your connection and try again.', 'Hindi ma-load ang laro. Tingnan ang koneksyon at subukan muli.')
        : tr('This page needs a signal the first time. Try again when online.', 'Kailangan ng internet sa unang pagbukas ng pahinang ito. Subukan muli kapag may internet.')}</p>
      {err && game && <button type="button" class="btn" onClick={() => location.reload()}>{tr('Try again', 'Subukan muli')}</button>}
    </div></section>
  }
}
const MangoPop = later(() => import('./games/mango-pop/MangoPop'))
const MangoPairs = later(() => import('./games/mango-pairs/Web'))
const WordTrails = later(() => import('./games/word-trails/WordTrails'))
const Classroom = later(() => import('./views/Classroom'))
const MonthlyWorksheets = later(() => import('./views/MonthlyWorksheets'))
const Curriculum = later(() => import('./views/Curriculum'))
const Plan = later(() => import('./views/Plan'))
const Resources = later(() => import('./views/Resources'))

const ROUTES: Record<string, () => preact.JSX.Element> = { '/games/mango-links': MangoLinks, '/games/word-trails': WordTrails, '/games/mango-pairs': MangoPairs, '/games/mango-pop': MangoPop, '/classroom': Classroom, '/': Home, '/try': MiniLesson, '/grades': Directory, '/families': Families, '/learn': Learn, '/teacher': Teacher, '/privacy': Privacy, '/forms/consent': ConsentForms, '/forms/school': SchoolAgreement, '/forms/cards': ClassCards, '/signin': SignIn, '/confirm': Confirm, '/card': CardPage, '/curriculum': Curriculum, '/worksheet': Worksheet, '/worksheet/month': MonthlyWorksheets, '/plan': Plan, '/resources': Resources }

/** Opens a page of the app. `replace` changes the address without adding a step to Back (for settings on the same page). */
export function go(path: string, replace = false) {
  if (replace) history.replaceState(null, '', path); else history.pushState(null, '', path)
  dispatchEvent(new PopStateEvent('popstate'))
  if (!location.hash) scrollTo(0, 0)
}

/** Plain links that switch pages without a reload (and without extra downloads). */
export function Link({ href, class: cls, children, onFollow }: { href: string; class?: string; children: preact.ComponentChildren; onFollow?: () => void }) {
  return (
    <a href={href} class={cls} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); onFollow?.(); go(href) }}>
      {children}
    </a>
  )
}

const titles: Record<string, string> = {
  '/games/mango-links': 'Mango Links',
  '/games/word-trails': 'Word Trails with Mango',
  '/games/mango-pairs': 'Mango Pairs',
  '/games/mango-pop': 'Mango Pop',
  '/resources': 'Resource kit',
  '/classroom': 'Classroom sharing', '/': classroom ? 'Classroom sharing' : 'Home', '/learn': 'Learn', '/grades': 'Lessons by grade', '/curriculum': 'Curriculum map',
  '/try': 'Mini lesson', '/worksheet': 'Worksheets', '/worksheet/month': 'Monthly worksheets', '/teacher': classroom ? 'Share lessons' : 'Teachers', '/families': 'For grown-ups',
  '/signin': 'Sign in', '/card': 'Sign-in card', '/confirm': 'Confirm email', '/privacy': 'Privacy',
  '/plan': 'Lesson plans', '/forms/cards': 'Class cards', '/forms/consent': 'Consent forms', '/forms/school': 'School agreement',
}

const filTitles: typeof titles = {
  '/games/mango-links': 'Mango Links',
  '/games/word-trails': 'Word Trails with Mango',
  '/games/mango-pairs': 'Mango Pairs',
  '/games/mango-pop': 'Mango Pop',
  '/resources': 'Mga kagamitan',
  '/classroom': 'Bahaginan sa klase', '/': classroom ? 'Bahaginan sa klase' : 'Simula', '/learn': 'Mag-aral', '/grades': 'Mga aralin sa bawat baitang', '/curriculum': 'Kurikulum',
  '/try': 'Maikling aralin', '/worksheet': 'Mga pagsasanay', '/worksheet/month': 'Buwanang pagsasanay', '/teacher': classroom ? 'Magbahagi ng mga aralin' : 'Mga guro', '/families': 'Para sa mga magulang at guro',
  '/signin': 'Mag-sign in', '/card': 'Kard sa pag-sign in', '/confirm': 'Kumpirmahin ang email', '/privacy': 'Pagkapribado',
  '/plan': 'Mga plano ng aralin', '/forms/cards': 'Mga kard ng klase', '/forms/consent': 'Mga pormularyo ng pahintulot', '/forms/school': 'Kasunduan sa paaralan',
}

function AudioPrompt() {
  const { lang, tr } = useCopy()
  const [help, setHelp] = useState<AudioHelp>(null)
  useLayoutEffect(() => onAudioHelp(setHelp), [])
  return (
    <div class="audio-prompt noprint" role="status" lang={lang}>
      {help && <button type="button" class="primary" onClick={retryAudio}>
        <Icon n="speaker" />
        {help === 'tap' ? tr('Tap to hear the lesson', 'Pindutin para marinig ang aralin')
          : tr('Audio didn’t load. Try again', 'Hindi nag-play ang audio. Subukan muli')}
      </button>}
    </div>
  )
}

function Brand() {
  return <Link href="/" class="wordmark"><Cat full size={60} /><span>MangoMeow</span></Link>
}

function Appearance() {
  const { tr } = useCopy()
  const dialog = useRef<HTMLDialogElement>(null)
  const options = [
    ['light', 'sun', tr('Light', 'Maliwanag')],
    ['dark', 'moon', tr('Dark', 'Madilim')],
    ['auto', 'auto', tr('Auto', 'Awtomatiko')],
  ] as const
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('mm.theme') } catch { return null }
  })
  const current = options.find(([id]) => id === theme) ?? options[2]
  const title = tr('Appearance', 'Hitsura')
  useLayoutEffect(() => {
    const device = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const mode = current[0] === 'auto' ? (device.matches ? 'dark' : 'light') : current[0]
      document.documentElement.dataset.theme = mode
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'dark' ? '#102323' : '#fffdf5')
    }
    apply()
    device.addEventListener('change', apply)
    return () => device.removeEventListener('change', apply)
  }, [theme])
  return <>
    <button class="appearance" type="button" aria-haspopup="dialog" title={title}
      aria-label={title + ', ' + current[2]} onClick={() => dialog.current?.showModal()}>
      <Icon n={current[1]} /><span>{title}</span>
    </button>
    <dialog class="theme-dialog" ref={dialog} aria-labelledby="theme-title" onClick={e => {
      if (e.target === dialog.current) dialog.current?.close()
    }}>
      <div>
        <div class="drawer-head">
          <h2 id="theme-title">{title}</h2>
          <button type="button" aria-label={tr('Close', 'Isara')} onClick={() => dialog.current?.close()}><Icon n="close" /></button>
        </div>
        {options.map(([id, icon, label]) =>
          <button key={id} type="button" aria-pressed={current[0] === id} onClick={() => {
            setTheme(id)
            try { localStorage.setItem('mm.theme', id) } catch { /* Keep this selection for the current visit. */ }
            dialog.current?.close()
          }}>
            <Icon n={icon} />{label}{current[0] === id && <Icon n="check" />}
          </button>
        )}
        <p>{tr('Auto follows your device settings.', 'Sa Awtomatiko, susundin ang setting ng device mo.')}</p>
      </div>
    </dialog>
  </>
}

function Navigation({ path, change }: { path: string; change: () => void }) {
  const { lang, tr } = useCopy()
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const links: [string, string][] = classroom ? [['/', tr('Classroom', 'Silid-aralan')], ['/learn', tr('Learn', 'Mag-aral')], ['/teacher', tr('Share lessons', 'Magbahagi ng mga aralin')]] : [
    ['/', tr('Home', 'Simula')], ['/learn', tr('Learn', 'Mag-aral')],
    ['/grades', tr('By grade', 'Mga baitang')], ['/worksheet', tr('Worksheets', 'Pagsasanay')],
    ['/families', tr('For grown-ups', 'Sa matatanda')],
  ]
  links.push(['/games/mango-links', tr('Games', 'Mga laro')])
  const nav = (mobile: boolean) => (
    <nav aria-label={tr('Main', 'Pangunahin')}>
      {links.map(([href, label]) => (
        <a key={href} href={href} aria-current={path === href ? 'page' : undefined} onClick={e => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
          e.preventDefault()
          if (mobile) dialog.current?.close()
          go(href)
        }}>{label}</a>
      ))}
    </nav>
  )
  useEffect(() => {
    const closeIfWide = () => { if (!trigger.current?.offsetWidth) dialog.current?.close() }
    addEventListener('resize', closeIfWide)
    return () => removeEventListener('resize', closeIfWide)
  }, [])
  return <>
    <a class="skip noprint" lang={lang} href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }}>{tr('Skip to content', 'Pumunta sa nilalaman')}</a>
    <header class="mast noprint" lang={lang}><div class="page-row">
      <Brand />{nav(false)}
      <div class="settings">
        <Appearance />
        <button type="button" class="lang" lang="en" onClick={change} aria-label={tr('View in Filipino', 'View in English')}>
          <Icon n="globe" /><span lang={tr('fil', 'en')}>{tr('Filipino', 'English')}</span>
        </button>
        <button ref={trigger} type="button" class="menu" aria-label={tr('Open menu', 'Buksan ang menu')} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}><Icon n="hamburger" /></button>
      </div>
    </div></header>
    <dialog ref={dialog} class="drawer noprint" lang={lang} aria-label="Menu">
      <div class="drawer-head"><strong>Menu</strong><button aria-label={tr('Close menu', 'Isara ang menu')} onClick={() => dialog.current?.close()}><Icon n="close" /></button></div>
      {nav(true)}
      <Drawing name="tiny" />
    </dialog>
  </>
}

function Footer() {
  const { lang, tr } = useCopy()
  return <footer class="site-foot noprint" lang={lang}><div class="page-row">
    <Brand />
    <nav aria-label={tr('More resources', 'Iba pang sanggunian')}>
      {classroom ? <Link href="/">{tr('Classroom sharing', 'Bahaginan sa klase')}</Link> : <>
      <Link href="/teacher">{tr('Teachers', 'Mga guro')}</Link>
      <Link href="/resources">{tr('Resource kit', 'Mga kagamitan')}</Link>
      <Link href="/plan">{tr('Lesson plans', 'Mga plano')}</Link>
      <Link href="/curriculum">{tr('Curriculum map', 'Kurikulum')}</Link>
      </>}
      <Link href="/privacy">{tr('Privacy', 'Pagkapribado')}</Link>
    </nav>
  </div></footer>
}

const address = () => location.pathname + location.search + location.hash

export function App() {
  const [url, setUrl] = useState(address)
  const [choice, setChoice] = useState<Lang>(() => {
    const url = new URL(location.href)
    const story = publicPage(url)?.story
    if (story && (url.searchParams.has('lang') || story.lang === 'fil')) return story.lang
    try { return localStorage.getItem('mm.language') === 'fil' ? 'fil' : 'en' } catch { return 'en' }
  })
  const path = url.split(/[?#]/)[0]
  const change = () => {
    const value = choice === 'fil' ? 'en' : 'fil'
    setChoice(value)
    try { localStorage.setItem('mm.language', value) } catch { /* optional preference */ }
  }
  // A keyboard activation can arrive on the first painted frame.
  useLayoutEffect(() => {
    const on = () => {
      const url = new URL(location.href)
      const story = publicPage(url)?.story
      if (story && (url.searchParams.has('lang') || story.lang === 'fil')) setChoice(story.lang)
      setUrl(address())
    }
    addEventListener('popstate', on)
    return () => removeEventListener('popstate', on)
  }, [])
  const previous = useRef('')
  useLayoutEffect(() => {
    const title = (choice === 'fil' ? filTitles[path] ?? filTitles['/'] : titles[path] ?? titles['/']) + ' · MangoMeow'
    if (classroom) document.title = title
    else syncHead(title, choice)
    document.documentElement.lang = choice
  }, [url, choice])
  useLayoutEffect(() => {
    if (location.hash === '#activities') {
      const node = document.getElementById('activities')
      node?.focus({ preventScroll: true })
      node?.scrollIntoView()
    } else if (previous.current && previous.current !== path) {
      document.getElementById('main')?.focus({ preventScroll: true })
    }
    previous.current = path
  }, [url])
  const game = !classroom && path.startsWith('/games/') && Object.hasOwn(ROUTES, path)
  const View = classroom && !['/learn', '/privacy', '/games/mango-links'].includes(path) ? Classroom
    : path === '/try' && new URLSearchParams(location.search).get('activity') === 'mango'
    ? MangoPreview : ROUTES[path] ?? Home
  return (
    <Language.Provider value={choice}>
      <Navigation path={path} change={change} />
      <main id="main" tabIndex={-1}>
        <AudioPrompt />
        {game && <GameMenu current={path}/>}
        {path === '/try' && !classroom
          ? <Helpers preview learnerId={getLearner()?.id}><View key={url} /></Helpers>
          : <View key={path === '/resources' ? path : url} />}
        {game && <AndroidDownload/>}
      </main>
      <Footer />
      <div class="noprint"><A11y /></div>
    </Language.Provider>
  )
}
