import { A11y } from './A11y'
import { useEffect, useState } from 'preact/hooks'
import { Cat } from './Art'
import { Home } from './views/Home'
import { Learn } from './views/Learn'
import { Teacher } from './views/Teacher'
import { Privacy } from './views/Privacy'
import { ConsentForms, SchoolAgreement, ClassCards } from './views/Forms'
import { CardPage, Confirm, SignIn } from './views/SignIn'
import { Worksheet } from './views/Worksheet'

/** A page that is downloaded only when someone opens it. */
function later(load: () => Promise<{ default: () => preact.JSX.Element }>) {
  return function Later() {
    const [View, setView] = useState<(() => preact.JSX.Element) | null>(null)
    const [err, setErr] = useState(false)
    useEffect(() => { load().then(m => setView(() => m.default)).catch(() => setErr(true)) }, [])
    return View ? <View /> : <section class="band"><div class="wrap"><p>{err ? 'This page needs a signal the first time. Try again when online.' : 'Loading…'}</p></div></section>
  }
}
const Curriculum = later(() => import('./views/Curriculum'))
const Plan = later(() => import('./views/Plan'))

const ROUTES: Record<string, () => preact.JSX.Element> = { '/': Home, '/learn': Learn, '/teacher': Teacher, '/privacy': Privacy, '/forms/consent': ConsentForms, '/forms/school': SchoolAgreement, '/forms/cards': ClassCards, '/signin': SignIn, '/confirm': Confirm, '/card': CardPage, '/curriculum': Curriculum, '/worksheet': Worksheet, '/plan': Plan }

/** Opens a page of the app. `replace` changes the address without adding a step to Back (for settings on the same page). */
export function go(path: string, replace = false) {
  if (replace) history.replaceState(null, '', path); else history.pushState(null, '', path)
  dispatchEvent(new PopStateEvent('popstate'))
  scrollTo(0, 0)
}

/** Plain links that switch pages without a reload (and without extra downloads). */
export function Link({ href, class: cls, children }: { href: string; class?: string; children: preact.ComponentChildren }) {
  return (
    <a href={href} class={cls} onClick={e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(href) }}>
      {children}
    </a>
  )
}

export function App() {
  // The page is chosen by the path; the query (?unit=add10) picks what a page shows, so a new query redraws it too.
  const [url, setUrl] = useState(location.pathname + location.search)
  const path = url.split('?')[0]
  useEffect(() => {
    const on = () => setUrl(location.pathname + location.search)
    addEventListener('popstate', on)
    return () => removeEventListener('popstate', on)
  }, [])
  const View = ROUTES[path] ?? Home
  const nav: [string, string][] = [['/', 'Home'], ['/learn', 'Learn'], ['/curriculum', 'Curriculum'], ['/teacher', 'Teachers']]
  return (
    <>
      <header class={'top noprint' + (path === '/learn' ? ' kid' : '')}>
        <Link href="/" class="brand"><Cat size={36} />MangoMeow</Link>
        <nav class="tabs" aria-label="Main">
          {nav.map(([href, label]) => (
            <a key={href} href={href} aria-current={path === href || (href === '/teacher' && path.startsWith('/forms')) ? 'page' : undefined} onClick={e => { e.preventDefault(); go(href) }}>{label}</a>
          ))}
        </nav>
      </header>
      <main><View key={url} /></main>
      <A11y />
    </>
  )
}
