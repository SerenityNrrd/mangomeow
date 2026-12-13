// The grown-up's switch for voice: off until a parent or teacher turns it on, with a plain account of what
// happens to the sound, and a try-it button so they can see it work on this phone.
import { useEffect, useRef, useState } from 'preact/hooks'
import { canHear, listen, numberIn, problemText, setVoicePrefs, voicePrefs, warm } from '../lib/listen'
import { Link } from '../app'
import { Mic } from '../lessons/Answer'

export function VoiceSetup({ onBack }: { onBack: () => void }) {
  const [prefs, setPrefs] = useState(voicePrefs())
  const [listening, setListening] = useState(false)
  const [out, setOut] = useState('')
  const stop = useRef<() => void>()
  useEffect(() => { warm(prefs.lang); return () => stop.current?.() }, [prefs.lang])
  const change = (p: Partial<typeof prefs>) => { setVoicePrefs(p); setPrefs(voicePrefs()); setOut('') }
  function tryIt() {
    if (listening) { stop.current?.(); setListening(false); return }
    setOut(''); setListening(true)
    stop.current = listen(prefs.lang, h => {
      setListening(false)
      if (!h.said.length) return setOut(problemText(h.problem ?? 'silence', prefs.lang, 'Tapping and typing still work.'))
      const n = numberIn(h.said[0])
      setOut(`I heard "${h.said[0]}"${n !== null ? `, the number ${n}` : ''}. It works on this phone.`)
    })
  }
  return (
    <div class="scr"><div class="les mydata">
      <div class="lbar"><button aria-label="Back" onClick={onBack}>‹</button><h3>Voice answers</h3></div>
      <p><b>For a parent or teacher.</b> With voice on, your child can say a math answer or read words aloud, and MangoMeow listens. It is optional: tapping and typing always work.</p>
      {!canHear() ? (
        <p>This browser cannot listen. Chrome on an Android phone, or Safari on an iPhone or iPad, can. Everything else in MangoMeow works the same without it.</p>
      ) : (
        <>
          <h3>What happens to the sound</h3>
          <p>The microphone listens only after your child taps the microphone button, for a few seconds. This phone's own speech service (Google's on Android and Chrome, Apple's on iPhone and iPad) turns the sound into words, and the sound may be sent to them to do that. MangoMeow never receives, records or keeps your child's voice. It only gets the words back, checks the answer and forgets them.</p>
          <p>Listening usually needs a signal and uses a little mobile data.</p>
          <h3>Fair to every child</h3>
          <p>Phones often mishear young voices and accents. So a spoken answer is never marked wrong by the phone alone: your child is asked "Is that your answer?" first, and read-aloud practice does not change any score.</p>
          <h3>My child says numbers in</h3>
          <div class="chips" role="tablist">
            {([['en', 'English'], ['fil', 'Filipino']] as const).map(([k, label]) => (
              <button key={k} role="tab" aria-selected={prefs.lang === k} class={'chip' + (prefs.lang === k ? ' on' : '')} onClick={() => change({ lang: k })}>{label}</button>
            ))}
          </div>
          <p class="note">Either way, "walo", "otso" and "eight" are all understood as 8 when the phone hears them clearly.</p>
          {prefs.on && (
            <>
              <button class={'micbtn' + (listening ? ' live' : '')} aria-pressed={listening} onClick={tryIt}><Mic /><span>{listening ? 'Listening…' : 'Try it: tap, then say a number'}</span></button>
              <p class="say" aria-live="polite">{out}</p>
            </>
          )}
          <button class={'btn next' + (prefs.on ? ' alt' : '')} onClick={() => change({ on: !prefs.on })}>{prefs.on ? 'Turn voice off' : 'I am a grown-up: turn voice on'}</button>
        </>
      )}
      <p><Link href="/privacy">Read the privacy policy</Link></p>
    </div></div>
  )
}
