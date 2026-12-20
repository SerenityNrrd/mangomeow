// Inlined in the web build before the module tag. If the module cannot load,
// main.tsx can't register the new worker or show an error of its own.
(function () {
  var recovering = false
  var key = 'mm.last-asset-retry'
  function retryOnce() {
    if (recovering || !navigator.onLine) return false
    try {
      if (Date.now() - Number(sessionStorage.getItem(key)) < 60000) return false
      sessionStorage.setItem(key, String(Date.now()))
    } catch { return false }
    recovering = true
    return true
  }

  function showRetry() {
    var app = document.getElementById('app')
    if (!app || app.querySelector('main')) return
    var fil = document.documentElement.lang === 'fil'
    try { fil = localStorage.getItem('mm.language') === 'fil' || fil } catch {}
    var main = document.createElement('main')
    main.lang = fil ? 'fil' : 'en'
    main.className = 'wrap band'
    var title = document.createElement('h1')
    title.textContent = 'MangoMeow'
    var message = document.createElement('p')
    message.setAttribute('role', 'alert')
    message.textContent = fil ? 'Hindi ma-load ang pahina. Tingnan ang koneksyon at subukan muli.' :
      'This page couldn’t load. Check your connection and try again.'
    var button = document.createElement('button')
    button.type = 'button'
    button.className = 'btn'
    button.textContent = fil ? 'Subukan muli' : 'Try again'
    button.onclick = function () { location.reload() }
    main.append(title, message, button)
    app.replaceChildren(main)
  }

  addEventListener('error', async function (event) {
    var script = event.target
    if (!(script instanceof HTMLScriptElement) || script.type !== 'module' || !script.src) return
    var url = new URL(script.src)
    if (url.origin !== location.origin || !url.pathname.startsWith('/assets/')) return
    if (retryOnce()) {
      // Older service workers can keep returning the same HTML after a reload.
      // Remove only that broken response, leaving valid offline files intact.
      try {
        for (var name of await caches.keys()) {
          if (!name.startsWith('mangomeow-shell-')) continue
          var cache = await caches.open(name)
          var hit = await cache.match(script.src)
          if (hit && !/javascript|ecmascript/i.test(hit.headers.get('Content-Type'))) await cache.delete(script.src)
        }
      } catch { /* Cache Storage may be unavailable. */ }
      location.reload()
    } else if (document.readyState === 'loading') {
      addEventListener('DOMContentLoaded', showRetry, { once: true })
    } else showRetry()
  }, true)

  // A game selected in a tab left open through a deployment may refer to a
  // chunk that has since been replaced. Leave unrelated forms untouched.
  addEventListener('vite:preloadError', function () {
    if (location.pathname.startsWith('/games/') && retryOnce()) location.reload()
  })
})()
