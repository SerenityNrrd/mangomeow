export function newId() {
  const b = new Uint8Array(12)
  crypto.getRandomValues(b)
  return Array.from(b, x => x.toString(16).padStart(2, '0')).join('')
}

interface Bridge { request(nonce: string, path: string, method: string, body: string): void }

export async function progressRequest(path: string, data?: unknown): Promise<Response> {
  const method = data === undefined ? 'DELETE' : 'POST'
  const body = JSON.stringify(data)
  if (import.meta.env.MODE === 'family') {
    const bridge = (window as Window & { MangoProgress?: Bridge }).MangoProgress
    if (!bridge) throw Error('Update the Android app to connect.')
    const nonce = newId()
    const name = 'progress-' + nonce
    return new Promise((resolve, reject) => {
      const timeout = window.setTimeout(() => { removeEventListener(name, receive); reject(Error('Offline')) }, 25000)
      function receive(event: Event) {
        clearTimeout(timeout)
        const [status, text] = (event as CustomEvent<[number, string]>).detail
        if (status < 200 || status > 599) return reject(Error('Offline'))
        resolve(new Response(text, { status }))
      }
      addEventListener(name, receive, { once: true })
      bridge.request(nonce, path, method, body ?? '')
    })
  }
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 20000)
  try {
    return await fetch(path, { method, body, signal: controller.signal, cache: 'no-store', redirect: 'error',
      headers: { 'content-type': 'application/json' } })
  } finally { clearTimeout(timeout) }
}
