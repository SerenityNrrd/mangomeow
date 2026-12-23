import { useCopy } from '../Language'
// The grown-up's switch for voice: off until a parent or teacher turns it on, with a plain account of what
// happens to the sound, and a try-it button so they can see it work on this phone.
import { useEffect, useRef, useState } from 'preact/hooks'
import { canHear, listen, numberIn, problemText, setVoicePrefs, voicePrefs, warm } from '../lib/listen'
import { Link } from '../Link'
import { classroom } from '../lib/classroom'
import { Mic } from '../lessons/Answer'

export function VoiceSetup({ onBack }: { onBack: () => void }) {
  const { tr } = useCopy()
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
      if (!h.said.length) return setOut(problemText(h.problem ?? 'silence', prefs.lang, tr('Tapping and typing still work.', 'Puwede pa ring pumindot at mag-type.')))
      const n = numberIn(h.said[0])
      setOut(tr(`I heard "${h.said[0]}"${n !== null ? `, the number ${n}` : ''}. It works on this phone.`, `Narinig ko ang “${h.said[0]}”${n !== null ? `, bilang ${n}` : ''}. Gumagana ito sa teleponong ito.`))
    })
  }
  const Title = classroom ? 'h3' : 'h1'
  const Sub = classroom ? 'h3' : 'h2'
  return (
    <div class="scr"><div class="les mydata">
      <div class="lbar"><button aria-label={tr('Back', 'Bumalik')} onClick={onBack}>‹</button><Title>{tr('Voice answers', 'Pasalitang sagot')}</Title></div>
      <p><b>{tr('For a parent or teacher.', 'Para sa magulang o guro.')}</b> {tr('With voice on, your child can say a math answer or read words aloud, and MangoMeow listens. It is optional: tapping and typing always work.', 'Kapag pinagana ito, puwedeng sabihin ng bata ang sagot sa matematika o magbasa nang malakas habang nakikinig ang MangoMeow. Opsyonal ito. Puwede pa ring pumindot at mag-type.')}</p>
      {!canHear() ? (
        <p>{tr('This browser cannot listen. Chrome on an Android phone, or Safari on an iPhone or iPad, can. Everything else in MangoMeow works the same without it.', 'Hindi kayang makinig ng browser na ito. Puwede ang Chrome sa Android, o Safari sa iPhone o iPad. Gagana pa rin ang ibang bahagi ng MangoMeow kahit wala ito.')}</p>
      ) : (
        <>
          <Sub>{tr('What happens to the sound', 'Ano ang nangyayari sa tunog')}</Sub>
          <p>{tr('The microphone listens only after your child taps the microphone button, for a few seconds. This phone\'s own speech service (Google\'s on Android and Chrome, Apple\'s on iPhone and iPad) turns the sound into words, and the sound may be sent to them to do that. MangoMeow never receives, records or keeps your child\'s voice. It only gets the words back, checks the answer and forgets them.', 'Ilang segundo lang nakikinig ang mikropono matapos pindutin ng bata ang pindutan nito. Ang serbisyo sa pagkilala ng salita ng telepono (Google sa Android at Chrome, Apple sa iPhone at iPad) ang nagsasalin ng tunog sa mga salita. Maaaring ipadala sa kanila ang tunog para dito. Hindi natatanggap, inirerekord o iniimbak ng MangoMeow ang boses ng bata. Ang mga salita lang ang natatanggap nito at inaalis agad matapos suriin ang sagot.')}</p>
          <p>{tr('Listening usually needs a signal and uses a little mobile data.', 'Kadalasang kailangan ng signal at kaunting mobile data para makinig.')}</p>
          <Sub>{tr('Fair to every child', 'Patas sa bawat bata')}</Sub>
          <p>{tr('Phones often mishear young voices and accents. So a spoken answer is never marked wrong by the phone alone: your child is asked "Is that your answer?" first, and read-aloud practice does not change any score.', 'Madalas magkamali ang telepono sa pakikinig sa boses at punto ng bata. Kaya bago markahang mali ang sagot, tinatanong muna ang bata, “Iyan ba ang sagot mo?” Hindi nakaaapekto sa marka ang pagsasanay sa pagbasa nang malakas.')}</p>
          <Sub id="voice-language">{tr('My child says numbers in', 'Wikang gamit ng bata sa pagbilang')}</Sub>
          <div class="chips" role="group" aria-labelledby="voice-language">
            {([['en', tr('English', 'Ingles')], ['fil', 'Filipino']] as const).map(([k, label]) => (
              <button key={k} aria-pressed={prefs.lang === k} class={'chip' + (prefs.lang === k ? ' on' : '')} onClick={() => change({ lang: k })}>{label}</button>
            ))}
          </div>
          <p class="note">{tr('Either way, "walo", "otso" and "eight" are all understood as 8 when the phone hears them clearly.', 'Anuman ang piliin, mauunawaan ang “walo”, “otso” at “eight” bilang 8 kung malinaw itong maririnig.')}</p>
          {prefs.on && (
            <>
              <button class={'micbtn' + (listening ? ' live' : '')} aria-pressed={listening} onClick={tryIt}><Mic /><span>{listening ? tr('Listening…', 'Nakikinig…') : tr('Try it: tap, then say a number', 'Subukan mo. Pindutin at magsabi ng numero')}</span></button>
              <p class="say" aria-live="polite">{out}</p>
            </>
          )}
          <button class={'btn next' + (prefs.on ? ' alt' : '')} onClick={() => change({ on: !prefs.on })}>{prefs.on ? tr('Turn voice off', 'I-off ang mikropono') : tr('I am a grown-up: turn voice on', 'Nakatatanda ako. Paganahin ang mikropono')}</button>
        </>
      )}
      <p><Link href="/privacy">{tr('Read the privacy policy', 'Basahin ang patakaran sa pagkapribado')}</Link></p>
    </div></div>
  )
}
