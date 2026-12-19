// Sign in on any phone: open the QR code on the sign-in card with the phone's camera, or type the code.
// Lost the card? The parent types their email and gets the links again.
import { useEffect, useState } from 'preact/hooks'
import { Cat } from '../Art'
import { Link, go } from '../app'
import { QR } from '../QR'
import { formatCode, getLearner, pendingCount, signIn, signInUrl } from '../lib/store'

export function SignIn() {
  const fromLink = location.hash.slice(1)
  const [code, setCode] = useState(fromLink)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const current = getLearner()
  // Signing in replaces whoever is on this phone; ask first if that would lose unsent answers.
  const clash = current && current.signInCode !== code.toUpperCase().replace(/[^A-Z0-9]/g, '') && (pendingCount() > 0 || !current.signInCode)
  async function submit(e?: Event) {
    e?.preventDefault()
    setErr(''); setBusy(true)
    try { await signIn(code); go('/learn') } catch (x) { setErr(x instanceof Error ? x.message : 'Could not sign in.') } finally { setBusy(false) }
  }
  useEffect(() => { if (fromLink && !clash) void submit() }, [])
  return (
    <section class="band"><div class="wrap signin">
      <div class="card form">
        <Cat size={90} />
        <h1 class="h2">Sign in on this phone</h1>
        <p>Point the phone's camera at the QR code on your sign-in card, or type the code from the card.</p>
        <form onSubmit={submit}>
          <label for="scode">Sign-in code</label>
          <input id="scode" value={code} autoCapitalize="characters" autoComplete="off" placeholder="7KQ3-PX9R-2M" onInput={e => setCode(e.currentTarget.value)} />
          {clash && <p class="warn">This phone has {current!.nickname}'s progress{current!.signInCode ? ' with answers not sent yet' : ', which is not saved anywhere else'}. Signing in replaces it.</p>}
          {err && <p class="err" role="alert">{err}</p>}
          <button class="btn" disabled={busy || code.replace(/[^A-Za-z0-9]/g, '').length < 10}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </div>
      <Recover />
    </div></section>
  )
}

function Recover() {
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  return (
    <form class="card form" onSubmit={async e => {
      e.preventDefault(); setErr(''); setMsg('')
      try {
        const res = await fetch('/api/recover', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) })
        const body = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(body.error)
        setMsg('If that email saved a child on MangoMeow, the sign-in links are on their way. Check the inbox and spam folder.')
      } catch (x) { setErr(x instanceof Error && x.message ? x.message : 'Could not send. Check your signal.') }
    }}>
      <h2>Lost the card?</h2>
      <p>If a parent saved progress with their email, type it here and we'll send the sign-in links. If your class has a teacher, they can also print a new card.</p>
      <label for="remail">Parent's email</label>
      <input id="remail" type="email" value={email} autoComplete="email" onInput={e => setEmail(e.currentTarget.value)} />
      {msg && <p class="ok" role="status">{msg}</p>}
      {err && <p class="err" role="alert">{err}</p>}
      <button class="btn alt">Send sign-in links</button>
    </form>
  )
}

/** The parent opens this from the confirmation email (often on their own phone). */
export function Confirm() {
  const [state, setState] = useState<{ ok?: string; err?: string }>({})
  useEffect(() => {
    fetch('/api/confirm', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: location.hash.slice(1) }) })
      .then(async r => { const b = await r.json(); r.ok ? setState({ ok: b.nickname }) : setState({ err: b.error }) })
      .catch(() => setState({ err: 'No signal. Open the link again when you are online.' }))
  }, [])
  return (
    <section class="band"><div class="wrap signin"><div class="card form">
      <Cat size={90} />
      {state.ok ? <>
        <h1 class="h2">Thank you! {state.ok}'s progress is saved.</h1>
        <p>Next time {state.ok}'s phone is online, their sign-in card appears under "My data". With it, {state.ok} can sign in on any phone. If the card is ever lost, type this email on the sign-in page to get the link again.</p>
      </> : state.err ? <><h1 class="h2">That link didn't work</h1><p>{state.err}</p></> : <h1 class="h2">Confirming…</h1>}
      <Link href="/learn" class="btn">Go to MangoMeow</Link>
    </div></div></section>
  )
}

/** One printable sign-in card. */
export function SignInCard({ nickname, code, sub }: { nickname: string; code: string; sub?: string }) {
  return (
    <div class="signcard">
      <div class="sc-top"><Cat size={44} /><div><b>{nickname}</b>{sub && <small>{sub}</small>}</div></div>
      <QR text={signInUrl(code)} size={150} />
      <div class="sc-code">{formatCode(code)}</div>
      <p>New phone? Open the camera and point it at this code. Or go to <b>{location.host}/signin</b> and type the code. Keep this card safe: anyone with it can see this child's progress.</p>
    </div>
  )
}

export function CardPage() {
  const l = getLearner()
  if (!l?.signInCode) return <section class="band"><div class="wrap"><h1>Sign-in card</h1><p>No sign-in card on this phone yet. <Link href="/learn">Back</Link></p></div></section>
  return (
    <section class="band"><div class="wrap">
      <h1 class="noprint">Sign-in card</h1>
      <div class="noprint row-actions"><button class="btn" onClick={() => { try { print() } catch { /* blocked */ } }}>Print card</button><Link href="/learn" class="btn alt">Back</Link></div>
      <div class="cards"><SignInCard nickname={l.nickname} code={l.signInCode} sub={l.className ? `${l.className}, seat ${l.seat}` : undefined} /></div>
    </div></section>
  )
}
