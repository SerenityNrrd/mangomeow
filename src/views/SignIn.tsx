import { useCopy } from '../Language'
// Sign in on any phone: open the QR code on the sign-in card with the phone's camera, or type the code.
// Lost the card? The parent types their email and gets the links again.
import { useEffect, useState } from 'preact/hooks'
import { Cat } from '../Art'
import { Link, go } from '../Link'
import { QR } from '../QR'
import { formatCode, getLearner, pendingCount, signIn, signInUrl } from '../lib/store'

export function SignIn() {
  const { tr, message } = useCopy()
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
        <h1 class="h2">{tr('Sign in on this phone', 'Mag-sign in sa teleponong ito')}</h1>
        <p>{tr('Point the phone\'s camera at the QR code on your sign-in card, or type the code from the card.', 'Itutok ang kamera sa QR code ng kard mo, o i-type ang code na nasa kard.')}</p>
        <form onSubmit={submit}>
          <label for="scode">{tr('Sign-in code', 'Code sa pag-sign in')}</label>
          <input id="scode" value={code} autoCapitalize="characters" autoComplete="off" placeholder="7KQ3-PX9R-2M" onInput={e => setCode(e.currentTarget.value)} />
          {clash && <p class="warn">{tr('This phone has', 'Nasa teleponong ito ang tala ng pag-unlad ni')} {current!.nickname}{tr('\'s progress', '')}{current!.signInCode ? tr(' with answers not sent yet', ' at may mga sagot pang hindi naipapadala') : tr(', which is not saved anywhere else', ', at dito lang ito nakatabi')}{tr('. Signing in replaces it.', '. Mapapalitan ito kapag nag-sign in ka.')}</p>}
          {err && <p class="err" role="alert">{message(err)}</p>}
          <button class="btn" disabled={busy || code.replace(/[^A-Za-z0-9]/g, '').length < 10}>{busy ? tr('Signing in…', 'Nagsa-sign in…') : tr('Sign in', 'Mag-sign in')}</button>
        </form>
      </div>
      <Recover />
    </div></section>
  )
}

function Recover() {
  const { tr, message } = useCopy()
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
      <h2>{tr('Lost the card?', 'Nawala ang kard?')}</h2>
      <p>{tr('If a parent saved progress with their email, type it here and we\'ll send the sign-in links. If your class has a teacher, they can also print a new card.', 'Kung itinabi ng magulang ang tala ng pag-unlad gamit ang email, ilagay ito rito at ipapadala namin ang mga link sa pag-sign in. Puwede ring mag-print ng bagong kard ang guro.')}</p>
      <label for="remail">{tr('Parent\'s email', 'Email ng magulang')}</label>
      <input id="remail" type="email" value={email} autoComplete="email" onInput={e => setEmail(e.currentTarget.value)} />
      {msg && <p class="ok" role="status">{message(msg)}</p>}
      {err && <p class="err" role="alert">{message(err)}</p>}
      <button class="btn alt">{tr('Send sign-in links', 'Ipadala ang mga link sa pag-sign in')}</button>
    </form>
  )
}

/** The parent opens this from the confirmation email (often on their own phone). */
export function Confirm() {
  const { tr, message } = useCopy()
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
        <h1 class="h2">{tr('Thank you!', 'Salamat! Naitabi na ang tala ng pag-unlad ni')} {state.ok}{tr('\'s progress is saved.', '.')}</h1>
        <p>{tr('Next time', 'Sa susunod na may internet ang telepono ni')} {state.ok}{tr('\'s phone is online, their sign-in card appears under "My data". With it,', ', lalabas ang kard niya sa “Aking datos”. Magagamit ito ni')} {state.ok} {tr('can sign in on any phone. If the card is ever lost, type this email on the sign-in page to get the link again.', 'para mag-sign in sa ibang telepono. Kung mawala ang kard, ilagay ang email na ito sa pahina ng pag-sign in para makuha muli ang link.')}</p>
      </> : state.err ? <><h1 class="h2">{tr('That link didn\'t work', 'Hindi gumana ang link')}</h1><p>{message(state.err)}</p></> : <h1 class="h2">{tr('Confirming…', 'Kinukumpirma…')}</h1>}
      <Link href="/learn" class="btn">{tr('Go to MangoMeow', 'Pumunta sa MangoMeow')}</Link>
    </div></div></section>
  )
}

/** One printable sign-in card. */
export function SignInCard({ nickname, code, sub }: { nickname: string; code: string; sub?: string }) {
  const { tr } = useCopy()
  return (
    <div class="signcard">
      <div class="sc-top"><Cat size={44} /><div><b>{nickname}</b>{sub && <small>{sub}</small>}</div></div>
      <QR text={signInUrl(code)} size={150} label={tr('QR code to sign in', 'QR code para mag-sign in')} />
      <div class="sc-code">{formatCode(code)}</div>
      <p>{tr('New phone? Open the camera and point it at this code. Or go to', 'Bagong telepono? Buksan ang kamera at itutok sa code na ito. O pumunta sa')} <b>{location.host}/signin</b> {tr('and type the code. Keep this card safe: anyone with it can see this child\'s progress.', 'at i-type ang code. Ingatan ang kard na ito. Makikita ng sinumang may hawak nito ang pag-unlad ng bata.')}</p>
    </div>
  )
}

export function CardPage() {
  const { tr } = useCopy()
  const l = getLearner()
  if (!l?.signInCode) return <section class="band"><div class="wrap"><h1>{tr('Sign-in card', 'Kard sa pag-sign in')}</h1><p>{tr('No sign-in card on this phone yet.', 'Wala pang kard sa pag-sign in sa teleponong ito.')} <Link href="/learn">{tr('Back', 'Bumalik')}</Link></p></div></section>
  return (
    <section class="band"><div class="wrap">
      <h1 class="noprint">{tr('Sign-in card', 'Kard sa pag-sign in')}</h1>
      <div class="noprint row-actions"><button class="btn" onClick={() => { try { print() } catch { /* blocked */ } }}>{tr('Print card', 'I-print ang kard')}</button><Link href="/learn" class="btn alt">{tr('Back', 'Bumalik')}</Link></div>
      <div class="cards"><SignInCard nickname={l.nickname} code={l.signInCode} sub={l.className ? tr(`${l.className}, seat ${l.seat}`, `${l.className}, upuan ${l.seat}`) : undefined} /></div>
    </div></section>
  )
}
