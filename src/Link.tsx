/** Opens a page of the app. `replace` changes the address without adding a step to Back (for settings on the same page). */
export function go(path: string, replace = false) {
  if (replace) history.replaceState(null, '', path); else history.pushState(null, '', path)
  dispatchEvent(new PopStateEvent('popstate'))
  if (!location.hash) scrollTo(0, 0)
}

/** Plain links that switch pages without a reload (and without extra downloads). */
export function Link({ href, class: cls, children, onFollow, current }: { href: string; class?: string; children: preact.ComponentChildren; onFollow?: () => void; current?: boolean }) {
  return (
    <a href={href} class={cls} aria-current={current ? 'page' : undefined} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); onFollow?.(); go(href) }}>
      {children}
    </a>
  )
}
