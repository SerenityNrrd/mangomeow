import { useEffect, useState } from 'preact/hooks'
import { useCopy } from '../Language'
import { family } from '../lib/classroom'
import { progressRequest } from '../lib/progress-api'
import { sendParentEmail, type Learner } from '../lib/store'

// Check at runtime so installed apps can use email as soon as the server is ready.
function EmailForm({ learner }: { learner?: Learner }) {
  const { lang, tr, message } = useCopy()
  const [availability, setAvailability] = useState<'loading'|'ready'|'offline'|'disabled'>('loading')
  const [attempt, retry] = useState(0)
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState(false)
  const [recovered, setRecovered] = useState(false)
  const [error, setError] = useState('')
  const id = learner ? 'pemail' : 'remail'
  useEffect(() => {
    let active = true
    const refresh = () => retry(n => n + 1)
    async function check() {
      try {
        if (!navigator.onLine) throw Error()
        const response = await progressRequest('/api/email/status', {})
        const data = await response.json()
        if (!response.ok || typeof data.enabled !== 'boolean') throw Error()
        if (active) setAvailability(data.enabled ? 'ready' : 'disabled')
      } catch { if (active) setAvailability('offline') }
    }
    void check()
    window.addEventListener('online', refresh)
    return () => { active = false; window.removeEventListener('online', refresh) }
  }, [attempt])

  if (recovered) return <p role="status">{tr('If this address matches a confirmed account, look for a sign-in link in your inbox or spam folder.', 'Kung tugma ang email sa nakumpirmang account, tingnan ang inbox o spam folder para sa link sa pag-sign in.')}</p>
  if (learner?.emailSent && !editing) return <>
    <p role="status">{tr('Check the inbox and spam folder. Open the newest email and choose “Confirm and sync” within 7 days. Come back here online to finish syncing.', 'Tingnan ang inbox at spam folder. Buksan ang pinakabagong email at piliin ang “Kumpirmahin at i-sync” sa loob ng 7 araw. Bumalik dito kapag may internet para matapos ang pag-sync.')}</p>
    <button type="button" class="linkbtn" onClick={() => setEditing(true)}>{tr('Resend or change email', 'Ipadala muli o palitan ang email')}</button>
  </>
  if (availability === 'loading') return <p role="status">{tr('Checking email availability…', 'Sinusuri kung puwede nang mag-email…')}</p>
  if (availability === 'disabled') return <p role="status">{learner
    ? tr('Parent email is coming soon. Keep learning on this device, or use an existing sign-in card to sync.', 'Malapit nang magamit ang email ng magulang. Magpatuloy sa device na ito o gamitin ang kard sa pag-sign in para mag-sync.')
    : tr('Email recovery is coming soon. If you have a school account, ask your teacher for another card.', 'Malapit nang maibalik ang kard gamit ang email. Kung may account sa paaralan, humingi ng bagong kard sa guro.')}</p>
  if (availability === 'offline') return <>
    <p role="status">{tr('We couldn’t reach the email service. Check your connection and try again.', 'Hindi makakonekta sa serbisyo ng email. Suriin ang koneksiyon at subukang muli.')}</p>
    <button type="button" class="linkbtn" onClick={() => { setAvailability('loading'); retry(n => n + 1) }}>{tr('Try again', 'Subukang muli')}</button>
  </>

  return <form onSubmit={async e => {
    e.preventDefault()
    if (busy) return
    const fields = new FormData(e.currentTarget)
    const email = String(fields.get('email')).trim()
    setBusy(true); setError('')
    try {
      if (learner) {
        await sendParentEmail(email, lang)
        setEditing(false)
      } else {
        const res = await progressRequest('/api/recover', { email, lang })
        const data = await res.json()
        if (!res.ok || !data.sent) throw Error(data.error || 'Could not send. Check your signal.')
        setRecovered(true)
      }
    } catch (x) {
      setError(x instanceof Error && !(x instanceof TypeError || x instanceof SyntaxError) && x.message !== 'Offline' && x.name !== 'AbortError'
        ? x.message : 'Could not send. Check your signal.')
    } finally { setBusy(false) }
  }}>
    <p>{learner
      ? tr('A parent or guardian can connect the app and website. We’ll send a private link to review the nickname and approve syncing. Only the newest link works.', 'Puwedeng iugnay ng magulang o tagapag-alaga ang app at website. Magpapadala kami ng pribadong link para suriin ang palayaw at payagan ang pag-sync. Ang pinakabagong link lang ang gagana.')
      : tr('Enter the email used to confirm home learning. For a school account, ask your teacher for a new card.', 'Ilagay ang email na ginamit sa pagkumpirma sa bahay. Para sa account sa paaralan, humingi ng bagong kard sa guro.')}</p>
    <label for={id}>{tr('Parent’s email', 'Email ng magulang')}</label>
    <input id={id} name="email" type="email" autoComplete="email" autoCapitalize="none" spellcheck={false} maxLength={254} required readOnly={busy}/>
    {learner && <label class="consent">
      <input type="checkbox" required disabled={busy}/>
      <span>{tr('I’m the parent or guardian. Send me a confirmation link and save the nickname and a one-way code for my email for up to 7 days while I decide.', 'Ako ang magulang o tagapag-alaga. Ipadala sa akin ang link. Itabi ang palayaw at code mula sa email ko nang hanggang 7 araw habang nagpapasya ako.')}</span>
    </label>}
    {error && <p class="err" role="alert">{message(error)}</p>}
    <button class="btn alt" disabled={busy}>{busy ? tr('Sending…','Ipinapadala…') : learner
      ? tr('Send confirmation link', 'Ipadala ang link sa pagkumpirma')
      : tr('Send sign-in links', 'Ipadala ang mga link sa pag-sign in')}</button>
  </form>
}

export function ParentSave({ learner }: { learner: Learner }) {
  const { tr } = useCopy()
  return <div class="parent-email">
    {family && <h3>{tr('For parents', 'Para sa magulang')}</h3>}
    <EmailForm learner={learner}/>
  </div>
}

export function Recover() {
  const { tr } = useCopy()
  const Title = family ? 'h3' : 'h2'
  return <div class={family ? 'parent-email' : 'card form parent-email'}>
    <Title>{tr('Lost the card?', 'Nawala ang kard?')}</Title>
    <EmailForm />
  </div>
}
