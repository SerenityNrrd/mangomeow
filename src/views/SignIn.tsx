import { useCopy } from '../Language'
// Sign in on any phone: open the QR code on the sign-in card with the phone's camera, or type the code.
// Lost the card? The parent types their email and gets the links again.
import { useEffect, useState } from 'preact/hooks'
import { Cat } from '../Art'
import { Link, go } from '../Link'
import { Recover } from './ParentEmail'
import { progressRequest } from '../lib/progress-api'
import { CardForm } from './ProgressSync'
import { QR } from '../QR'
import { formatCode, getLearner, signInUrl, sync } from '../lib/store'

export function SignIn() {
  const { tr } = useCopy()
  const fromLink = location.hash.slice(1)
  return (
    <section class="band"><div class="wrap signin">
      <div class="card form">
        <Cat size={90} />
        <h1 class="h2">{tr('Sign in on this phone', 'Mag-sign in sa teleponong ito')}</h1>
        <p>{tr('Point the phone\'s camera at the QR code on your sign-in card, or type the code from the card.', 'Itutok ang kamera sa QR code ng kard mo, o i-type ang code na nasa kard.')}</p>
        <CardForm initial={fromLink} onDone={() => go('/learn')}/>
      </div>
      <Recover />
    </div></section>
  )
}

/** A mail preview must never grant consent. */
export function Confirm() {
  const { tr, message } = useCopy()
  const [token] = useState(() => location.hash.slice(1))
  const [state, setState] = useState<{ nickname?: string; code?: string; err?: string }>({})
  const [busy, setBusy] = useState(false)
  async function request(preview: boolean) {
    try {
      const res = await progressRequest('/api/confirm', preview ? { token, preview: true } : { token, consent: true })
      if (res.status === 404) return {err: 'This link has expired. Ask for a new one in the app.'}
      const body = await res.json()
      if (!res.ok || !body.nickname || (!preview && !body.code)) throw Error()
      return { nickname: body.nickname, code: body.code }
    } catch {
      return { err: 'No signal. Open the link again when you are online.' }
    }
  }
  useEffect(() => {
    let active = true
    void request(true).then(result => { if (active) setState(result) })
    return () => { active = false }
  }, [token])
  const approve = async () => {
    if (busy) return
    setBusy(true)
    const result = await request(false)
    setBusy(false)
    if (location.pathname !== '/confirm' || location.hash.slice(1) !== token) return
    setState(result)
    if (result.code) {
      history.replaceState(null, '', location.pathname)
      void sync()
    }
  }
  return (
    <section class="band"><div class="wrap signin confirm"><div class="card form">
      <Cat size={80} />
      <h1 class="h2">{state.code ? tr('Sync approved', 'Pinayagan ang pag-sync') : tr('Confirm home learning', 'Kumpirmahin ang pag-aaral sa bahay')}</h1>
      {state.code ? <div role="status">
        <p>{tr(`Keep ${state.nickname}’s sign-in code private. Anyone with it can see this learner’s progress.`, `Ingatan ang code ni ${state.nickname}. Makikita ng may hawak nito ang pag-unlad ng bata.`)}</p>
        <p class="sc-code">{formatCode(state.code)}</p>
        <p>{tr('Reopen the original lesson device online to upload its work. On another device, enter the code on the website’s sign-in page or in the Android app under “Sign in with a card”.', 'Buksan muli ang aralin sa unang device kapag may internet para ma-sync ang mga sagot. Sa ibang device, ilagay ang code sa pahina ng pag-sign in sa website o sa “Mag-sign in gamit ang kard” sa Android app.')}</p>
        <Link href="/signin" class="btn alt">{tr('Go to sign in', 'Pumunta sa pag-sign in')}</Link>
      </div> : state.err ? <p class="err" role="alert">{message(state.err)}</p>
        : state.nickname ? <>
          <p>{tr('Learner nickname', 'Palayaw ng bata')} <strong>{state.nickname}</strong></p>
          <p>{tr('If you’re this child’s parent or guardian, you can allow MangoMeow to save their nickname, grade, lesson results and review schedule online and sync them between devices. We keep a one-way code for your email for sign-in recovery.', 'Bilang magulang o tagapag-alaga, maaari mong payagang i-save online at i-sync ang palayaw, baitang, mga resulta at iskedyul ng pagbalik-aral ng bata sa mga device. Itinatabi namin ang code mula sa email mo para maibalik ang kard.')}</p>
          <p>{tr('To decline, close this page. The request expires in 7 days.', 'Kung ayaw mo, isara ang pahina. Mawawalan ng bisa ang kahilingan pagkalipas ng 7 araw.')} <Link href="/privacy">{tr('Privacy policy', 'Patakaran sa pagkapribado')}</Link></p>
          <button class="btn" disabled={busy} onClick={approve}>{busy ? tr('Confirming…', 'Kinukumpirma…') : tr('Confirm and sync', 'Kumpirmahin at i-sync')}</button>
        </> : <p role="status">{tr('Checking link…', 'Sinusuri ang link…')}</p>}
      <Link href="/learn" class="btn alt">{tr('Go to MangoMeow', 'Pumunta sa MangoMeow')}</Link>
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
