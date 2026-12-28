import { BisayaDownload } from './BisayaDownload'
import filSource from '../lib/fil-source-translations.json'
import translations from '../lib/lesson-translations.json'
import { questionGuide } from '../lib/question-guide'
import { createContext, type ComponentChildren } from 'preact'
import { useContext, useEffect, useState } from 'preact/hooks'
import { useCopy, Language } from '../Language'
import titles from '../lib/ceb-titles.json'
import prompts from '../lib/ceb-prompts.json'
import { lessonCue } from '../lib/lesson-cues'
import { filSkills } from '../lib/skill-copy'
import { skillById } from '../lib/skills'
import { recordings } from '../lib/guide-recordings'
import { speakAll, stopSpeaking } from '../lib/speak'
import { useLessonSession } from './session'

export function offlineBisaya(text: string) {
  const url = recordings[text]
  return typeof url === 'string' ? {url, text, lang:'ceb' as const, guide:true as const} : null
}

type Pair = 'default' | 'en' | 'fil' | 'ceb'
const Guide = createContext<Pair>('default')
export const usePair = () => useContext(Guide)
const key = (id: string) => 'mm.lessonGuide.' + id
function read(id: string, bisaya: boolean): Pair {
  try {
    const p = localStorage.getItem(key(id))
    if (p === 'default' || p === 'en' || p === 'fil' || p === 'ceb') return p
  } catch { /* storage disabled */ }
  return bisaya ? 'ceb' : 'default'
}

export function GuideSettings({ id }: { id: string }) {
  const { tr, siteLanguage } = useCopy()
  const [selected, set] = useState<Pair>()
  const pair = selected ?? read(id, siteLanguage === 'ceb')
  const [failed, fail] = useState(false)
  return <div style={{marginBlock:'0.75rem'}}>
    <label>{tr('Lesson guide', 'Gabay sa aralin')}
      <select style={{display:'block',width:'100%',font:'inherit',minHeight:'44px'}} value={pair}
        onChange={e => {
          const next = e.currentTarget.value as Pair
          try { localStorage.setItem(key(id),next); set(next); fail(false) } catch { fail(true) }
        }}>
        <option value="default">{tr('Original lesson', 'Orihinal na aralin')}</option>
        <option value="en">English</option>
        <option value="fil">Filipino + English</option>
        <option value="ceb">Bisaya (Cebuano) + English · Preview</option>
      </select>
    </label>
    <p class="note">{tr('Saved on this device. Translations and audio are still being checked. On the website, save the recordings before going offline. Android includes the available clips. Other lessons may have partial translations or require an installed voice.', 'Naka-save sa device na ito. Sinusuri pa ang mga salin at audio. Sa website, i-save muna ang mga rekording bago mag-offline. Kasama na sa Android ang mga available na rekording. Maaaring kulang ang salin sa ibang aralin o kailangan ng naka-install na boses.')}</p>
    {pair === 'ceb' && <BisayaDownload/>}
    {pair === 'ceb' && Object.keys(recordings).length > 0 && <small lang="en">Cebuano audio generated locally with Meta’s facebook/mms-tts-ceb model (CC BY-NC 4.0). MangoMeow adapted the text and encoded the audio as MP3. Model and license details at huggingface.co/facebook/mms-tts-ceb and creativecommons.org/licenses/by-nc/4.0/.</small>}
    {failed && <p role="alert">{tr('Could not save this setting.', 'Hindi na-save ang setting.')}</p>}
  </div>
}

export function translation(text: string) {
  if (text === 'All counted!') return 'Naihap na tanan!'
  if (text.startsWith('Touch or click the ') && text.endsWith(' to count with me.')) return 'Hikapa o i-click ang matag hulagway. Mag-ihap ta!'
  return (prompts as Record<string,string>)[text]
}

// Never pass Cebuano to a Filipino or English synthesizer.
export function useLocalVoice(language: Pair) {
  const [voice, set] = useState<SpeechSynthesisVoice>()
  useEffect(() => {
    if (typeof speechSynthesis === 'undefined') return
    const refresh = () => set(speechSynthesis.getVoices().find(v => v.localService &&
      (language === 'fil' ? /^(fil|tl)(-|$)/i : new RegExp('^'+language+'(-|$)','i')).test(v.lang)))
    refresh()
    speechSynthesis.addEventListener('voiceschanged',refresh)
    return () => speechSynthesis.removeEventListener('voiceschanged',refresh)
  },[language])
  return voice
}

export function LessonGuide({id, lesson, children}: {id:string; lesson:string; children:ComponentChildren}) {
  const pair = read(id, useCopy().siteLanguage === 'ceb')
  const session = useLessonSession()
  const skill = skillById(lesson.split(':').pop()!)
  const local = useLocalVoice(pair)
  const english = useLocalVoice('en')
  const {tr} = useCopy()
  useEffect(() => {
    if (pair !== 'default' && skill) return stopSpeaking
  },[session?.paused, lesson, pair])
  if (!skill || pair === 'default') return <>{children}</>
  const title = (titles as Record<string,{ceb:string;en?:string}>)[skill.id]
  const en = title?.en ?? skill.title
  const first = pair === 'fil' ? filSkills[skill.id]?.[0] : pair === 'ceb' ? title?.ceb : undefined
  const cue = lessonCue(skill.lesson ?? '')
  const tip = pair === 'en' ? undefined : cue?.[pair]
  const clips = pair === 'ceb' ? [first,tip].flatMap(text => {
    const recording = text && offlineBisaya(text)
    return recording ? [recording] : []
  }) : []
  function listen() {
    stopSpeaking()
    for (const [text,voice] of [[first,local],[en,english],[tip,local],[cue?.en,english]] as const) {
      if (!text || !voice) continue
      const u = new SpeechSynthesisUtterance(text)
      u.voice = voice
      u.lang = voice.lang
      u.rate = 0.9
      speechSynthesis.speak(u)
    }
  }
  return <Guide.Provider value={pair}>
    <div style={{textAlign:'center',overflowWrap:'anywhere',padding:'0.5rem'}}>
      {first && <strong lang={pair}>{first}</strong>}
      <div lang="en">{en}</div>
      <details open={!session?.focus}>
      <summary style={{cursor:'pointer',minHeight:32}}>{tr('Learning tip','Gabay')}</summary>
      {tip && <div lang={pair}>{tip}</div>}
      <div lang="en">{cue?.en}</div>
      {english && (!first || local) && <button type="button" class="linkbtn" onClick={listen}>{tr('Hear guide','Pakinggan ang gabay')}</button>}
      {clips.length > 0 && <button type="button" class="linkbtn" onClick={() => speakAll(clips)}>{clips[0].url.startsWith('/bisaya/') ? 'Hear Bisaya offline' : 'Hear Bisaya'}</button>}
      {first && !local && !clips.length && <small>{tr('No local voice for this language.','Walang lokal na boses para sa wikang ito.')}</small>}
      </details>
    </div>
    <Language.Provider value="en"><div lang="en">{children}</div></Language.Provider>
  </Guide.Provider>
}

export function GuidePhrase({en,fil}: {en:string;fil?:string}) {
  const pair = usePair()
  const text = pair === 'ceb' ? translation(en) : pair === 'fil' ? fil : ''
  return text ? <p lang={pair}>{text}</p> : null
}

const copy: Record<string,string[]> = translations
function localText(source:string, pair:Pair) {
  if (!Object.hasOwn(copy,source)) return null
  return pair === 'fil' ? copy[source][0] : pair === 'ceb' ? copy[source][1] : null
}

// Keep the original sentence in its original interactive element, with the
// same selection index, spoken text and evidence highlight.
const fromFil: Record<string,string[]> = filSource
export function ReadingLine({source, format, language}: {source:string; language?:string; format?:(s:string)=>ComponentChildren}) {
  const pair = usePair()
  if (language === 'fil') {
    const entry = Object.hasOwn(fromFil,source) ? fromFil[source] : null
    return <>
      {entry && pair === 'ceb' && entry[1] !== source && entry[1] !== entry[0] && <span lang="ceb" style={{display:'block'}}>{entry[1]}</span>}
      <span lang="fil">{source}</span>
      {entry && pair !== 'default' && entry[0] !== source && <span lang="en" style={{display:'block'}}>{entry[0]}</span>}
    </>
  }
  const text = localText(source,pair)
  const show = format ?? ((s:string) => s)
  return text && text !== source
    ? <><span lang={pair} style={{display:'block'}}>{show(text)}</span><span lang="en">{show(source)}</span></>
    : <>{show(source)}</>
}

// Reading questions retain the original wording and scoring. English-source
// questions already get a separate QuestionGuide in the quiz engine.
export function ReadingQuestion({source, language}: {source:string; language:string}) {
  if (language !== 'fil') return <span lang="en">{source}</span>
  return <>
    <ReadingLine source={source} language="fil" />
    <BisayaReading lines={[source]} />
  </>
}

export function QuestionGuide({data}: {data: {q?: unknown; ask?:unknown; lang?:string; guide?:{source:string;term:string}}}) {
  const pair = usePair()
  if (pair !== 'ceb' && pair !== 'fil' || data?.lang === 'fil') return null
  const question = typeof data?.q === 'string' ? data.q : data?.ask
  if (typeof question !== 'string') return null
  // Do not substitute translations for vocabulary being assessed.
  if (question.includes(' :: ')) return null
  const guide = data.guide
  const text = guide
    ? localText(guide.source,pair)?.replace(/\{(?:cat|acat|x|X|w)\}/g, () => guide.term)
    : localText(question,pair) ?? questionGuide(question,pair)
  if (!text) return null
  return <div lang={pair}>{text}{pair === 'ceb' && <BisayaListen texts={[text]} />}</div>
}

// Only offer a whole reading if every line can be played in Cebuano.
export function BisayaReading({lines}: {lines:string[]}) {
  const pair = usePair()
  if (pair !== 'ceb' || !lines.length) return null
  const texts = lines.map(line => Object.hasOwn(fromFil,line) ? fromFil[line][1] : localText(line,'ceb'))
  return texts.every((line): line is string => !!line) ? <BisayaListen texts={texts} /> : null
}

function BisayaListen({texts}: {texts:string[]}) {
  const voice = useLocalVoice('ceb')
  const [failed, setFailed] = useState(false)
  const clips = texts.map(offlineBisaya)
  const recorded = clips.every(c => c !== null)
  const key = texts.join('\n')
  useEffect(() => {
    setFailed(false)
    return stopSpeaking
  },[key])
  if (!recorded && !voice) return null
  function listen() {
    stopSpeaking()
    setFailed(false)
    if (recorded) return speakAll(clips)
    if (!voice) return
    try {
      for (const text of texts) {
        for (const sentence of text.split(/(?<=[.!?])\s+/)) {
          const utterance = new SpeechSynthesisUtterance(sentence)
          utterance.voice = voice
          utterance.lang = voice.lang
          utterance.rate = 0.9
          utterance.onerror = e => {
            if (e.error !== 'canceled' && e.error !== 'interrupted') setFailed(true)
          }
          speechSynthesis.speak(utterance)
        }
      }
    } catch { setFailed(true) }
  }
  return <span lang="ceb">
    <button type="button" class="linkbtn" style={{minHeight:44}} onClick={listen}>Paminawa sa Bisaya</button>
    {failed && <span role="status">Dili mapatukar ang audio. Sulayi pag-usab.</span>}
  </span>
}
