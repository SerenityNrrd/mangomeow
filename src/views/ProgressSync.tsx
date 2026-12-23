import { Recover } from './ParentEmail'
import { useEffect, useState } from 'preact/hooks'
import { useCopy } from '../Language'
import { getLearner, localOnly, signIn, storageProblem, sync, syncFailed, unsent, SYNC_EVENT, type Learner } from '../lib/store'

export function useProgressUpdates() {
  const [, refresh] = useState(0)
  useEffect(() => {
    const update = () => refresh(n => n+1)
    const events = [SYNC_EVENT,'online','offline']
    for (const event of events) window.addEventListener(event,update)
    return () => { for (const event of events) window.removeEventListener(event,update) }
  },[])
}

export function SyncStatus({ manual = false }: { manual?: boolean }) {
  const { tr } = useCopy()
  const learner = getLearner()
  const [busy, setBusy] = useState(false)
  if (!learner) return null
  const local = localOnly(learner)
  const status = storageProblem() ? tr('Storage is full or unavailable. Free space before continuing.', 'Puno o hindi magamit ang imbakan. Maglaan muna ng espasyo.')
    : local ? tr('Saved on this device only.', 'Sa device na ito lang naka-save.')
    : learner.conflict ? tr('Use the original sign-in card. Work is safe here.', 'Gamitin ang orihinal na kard. Nakatabi rito ang mga sagot.')
    : learner.waiting || (learner.emailSent && !learner.signInCode)
      ? tr('Waiting for consent. Work stays here.', 'Hinihintay ang pahintulot. Nakatabi rito ang mga sagot.')
    : !navigator.onLine || syncFailed() ? tr('Saved here. We’ll sync when you reconnect.', 'Naka-save rito. Magsi-sync kapag may internet na.')
    : unsent() || !learner.syncedAt ? tr('Saved here. Waiting to sync.', 'Naka-save rito. Naghihintay na mag-sync.')
    : tr('Synced at ', 'Na-sync nang ') + new Date(learner.syncedAt).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})
  return <div class="sync-status">
    <span role="status">{status}</span>
    {manual && !local && <button type="button" class="linkbtn" disabled={busy || !navigator.onLine}
      onClick={async () => { setBusy(true); await sync(); setBusy(false) }}>
      {busy ? tr('Syncing…','Nagsi-sync…') : tr('Sync now','I-sync ngayon')}
    </button>}
  </div>
}

export function CardForm({ initial = '', onDone }: { initial?: string; onDone: (l: Learner) => void }) {
  const { tr, message } = useCopy()
  const [code, setCode] = useState(initial)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [choice, choose] = useState('')
  const current = getLearner()
  const different = current && current.signInCode !== code.toUpperCase().replace(/[^A-Z0-9]/g,'')
  const guest = different && (localOnly(current) || (current.conflict && !current.signInCode))
  async function submit(e?: Event) {
    e?.preventDefault()
    if (busy || (different && !choice)) return
    setErr(''); setBusy(true)
    try { onDone(await signIn(code, !!guest && choice === 'merge')) }
    catch (x) { setErr(x instanceof Error && !(x instanceof TypeError) && x.message !== 'Offline' ? x.message : tr('Connect to the internet to sign in.', 'Kumonekta sa internet para mag-sign in.')) }
    finally { setBusy(false) }
  }
  useEffect(() => { if (initial && !different) void submit() },[])
  return <form class="connect-card" onSubmit={submit}>
    <label for="scode">{tr('Sign-in code', 'Code sa pag-sign in')}</label>
    <input id="scode" value={code} required autoCapitalize="characters" autoComplete="off" spellcheck={false}
      placeholder="7KQ3-PX9R-2M" onInput={e => { setCode(e.currentTarget.value); choose('') }} />
    {different && <fieldset>
      <legend>{tr(`What about ${current.nickname}’s work on this device?`, `Paano ang mga sagot ni ${current.nickname} sa device na ito?`)}</legend>
      {guest && <label><input name="link" type="radio" checked={choice === 'merge'} onChange={() => choose('merge')} />
        {tr('Same child. Add this work to the card.', 'Iisang bata. Idagdag ang mga sagot sa kard.')}</label>}
      <label><input name="link" type="radio" checked={choice === 'replace'} onChange={() => choose('replace')} />
        {guest ? tr('Replace this device’s work. Local answers will be lost.', 'Palitan ang tala rito. Mawawala ang mga sagot sa device.')
          : tr('Switch learners. Keep their records separate.', 'Magpalit ng mag-aaral. Panatilihing hiwalay ang mga tala.')}</label>
    </fieldset>}
    {err && <p class="err" role="alert">{message(err)}</p>}
    <button class="btn" disabled={busy || !!(different && !choice) || code.replace(/[^A-Za-z0-9]/g,'').length < 10}>
      {busy ? tr('Signing in…','Nagsa-sign in…') : tr('Sign in','Mag-sign in')}
    </button>
  </form>
}

export function AppSignIn() {
  const { tr } = useCopy()
  const [open, show] = useState(false)
  return <div class="app-connect">
    <button type="button" class="linkbtn" aria-expanded={open} onClick={() => show(!open)}>
      {tr('Sign in with a card', 'Mag-sign in gamit ang kard')}
    </button>
    {open && <>
      <p>{tr('Use the same card as the website. Your lessons will still work offline.', 'Gamitin ang kard sa website. Puwede pa ring mag-aral offline.')}</p>
      <p>{tr('Find your code on the website under My account → My data and sign-in card.', 'Makikita ang code sa website sa Aking account → Aking datos at kard sa pag-sign in.')}</p>
      <CardForm onDone={() => { location.hash = 'learn'; location.reload() }}/>
      <Recover />
    </>}
  </div>
}
