import { useEffect, useState } from 'preact/hooks'
import { Cat } from './Art'
import { Home } from './views/Home'
import { Learn } from './views/Learn'
import { Teacher } from './views/Teacher'
import { Privacy } from './views/Privacy'
import { ConsentForms, SchoolAgreement, ClassCards } from './views/Forms'
import { CardPage, Confirm, SignIn } from './views/SignIn'

const ROUTES: Record<string, () => preact.JSX.Element> = { '/': Home, '/learn': Learn, '/teacher': Teacher, '/privacy': Privacy, '/forms/consent': ConsentForms, '/forms/school': SchoolAgreement, '/forms/cards': ClassCards, '/signin': SignIn, '/confirm': Confirm, '/card': CardPage }

export function go(path: string) {
  history.pushState(null, '', path)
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
  const [path, setPath] = useState(location.pathname)
  useEffect(() => {
    const on = () => setPath(location.pathname)
    addEventListener('popstate', on)
    return () => removeEventListener('popstate', on)
  }, [])
  const View = ROUTES[path] ?? Home
  const nav: [string, string][] = [['/', 'Home'], ['/learn', 'Learn'], ['/teacher', 'Teachers']]
  return (
    <>
      <header class="top noprint">
        <Link href="/" class="brand"><Cat size={38} />MangoMeow</Link>
        <nav class="tabs" aria-label="Main">
          {nav.map(([href, label]) => (
            <a key={href} href={href} aria-current={path === href || (href === '/teacher' && path.startsWith('/forms')) ? 'page' : undefined} onClick={e => { e.preventDefault(); go(href) }}>{label}</a>
          ))}
        </nav>
      </header>
      <main><View /></main>
    </>
  )
}
