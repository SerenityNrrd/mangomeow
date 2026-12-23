import { useLessonSession } from './lessons/session'
import { createContext, type ComponentChildren } from 'preact'
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Drawing, PreviewGuide } from './Art'
import { AnswerReactions } from './HelperReactions'
import { useCopy } from './Language'
import { Icon } from './Sketch'
import { helperFor, helpers, readHelper, saveHelper, type HelperId } from './lib/helpers'
import { helperClip } from './lib/helperVoice'
import type { Lang } from './lib/voice'
import { classroom } from './lib/classroom'
import { offlineRecording, saveHelperVoices, voiceDownloads } from './lib/packs'
import { speakAll, stopSpeaking } from './lib/speak'
import type { Subject } from './lib/skills'
import './helpers.css'

type Choice = { selected: HelperId | null; open: () => void; preview: boolean; picking: boolean }
const Helper = createContext<Choice | null>(null)

// A preview keeps Mango narrating until a child actually chooses a cat.
// Registered learners see their saved cat, or the default shown in the picker.
export function useHelperFeedback(language?: Lang) {
  const selected = useContext(Helper)?.selected
  const { lang } = useCopy()
  const focus = useLessonSession()?.focus
  return selected && !focus ? {
    cheer: helperClip(selected, language ?? lang, 'cheer'),
    encourage: helperClip(selected, language ?? lang, 'encourage'),
  } : null
}
export function usePickingHelper() {
  const choosing = useContext(Helper)?.picking
  const paused = useLessonSession()?.paused
  return !!(choosing || paused)
}

export function HelperChoices({ value, onPick }: { value: HelperId; onPick: (id: HelperId) => void }) {
  const { lang, tr } = useCopy()
  const intro = helperClip(value, lang, 'intro')
  const name = helperFor(value).name
  const [unavailable, setUnavailable] = useState(false)
  useLayoutEffect(() => stopSpeaking, [lang])
  useEffect(() => {
    let active = true
    const refresh = async () => {
      const canPlay = classroom || (navigator.onLine && voiceDownloads() !== 'never') || await offlineRecording(intro.url)
      if (active) setUnavailable(!canPlay)
    }
    void refresh()
    window.addEventListener('online', refresh)
    window.addEventListener('offline', refresh)
    return () => {
      active = false
      window.removeEventListener('online', refresh)
      window.removeEventListener('offline', refresh)
    }
  }, [intro.url])
  return (
    <fieldset class="helper-options" lang={lang}>
      <legend>{tr('Pick your helper', 'Pumili ng kasama')}</legend>
      <div class="helper-grid">
        {helpers.map(cat => (
          <label key={cat.id} class={'helper-card' + (value === cat.id ? ' chosen' : '')}>
            <input type="radio" name="helper" value={cat.id} checked={value === cat.id} onChange={() => onPick(cat.id)}
              onClick={() => speakAll([helperClip(cat.id, lang, 'intro')])}/>
            <span class="helper-check" aria-hidden="true">{value === cat.id && <Icon n="check"/>}</span>
            <Drawing name={cat.id}/>
            <b>{cat.name}</b>
            <span>{cat[lang]}</span>
          </label>
        ))}
      </div>
      <div class="helper-intro">
        {unavailable ? <small role="status">{tr('This voice isn’t saved on this device.', 'Hindi nakatabi ang boses na ito sa device.')}</small> :
        <button type="button" onClick={() => speakAll([intro])}>
          <Icon n="speaker" />{tr('Hear ', 'Pakinggan si ')}{name}
        </button>}
        <span>“{intro.text}”</span>
      </div>
    </fieldset>
  )
}

function HelperDialog({ current, onSave, onClose }: {
  current: HelperId
  onSave: (id: HelperId) => void
  onClose: () => void
}) {
  const { lang, tr } = useCopy()
  const [draft, pick] = useState(current)
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const d = dialog.current!
    d.showModal()
    d.querySelector<HTMLInputElement>('input:checked')?.focus()
    return () => d.close()
  }, [])
  return (
    <dialog ref={dialog} lang={lang} class="helper-dialog" aria-label={tr('Pick your helper', 'Pumili ng kasama')}
      onClose={onClose} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close() }}>
      <form method="dialog" onSubmit={() => onSave(draft)}>
        <button class="helper-close" type="button" aria-label={tr('Close', 'Isara')} onClick={() => dialog.current?.close()}><Icon n="close"/></button>
        <HelperChoices value={draft} onPick={pick}/>
        <button class="btn" type="submit">
          {tr('Learn with', 'Piliin si')} {helperFor(draft).name} <Icon n="next"/>
        </button>
      </form>
    </dialog>
  )
}

// Keep the dialog outside the lesson tree so choosing a different cat never resets a question.
export function Helpers({ learnerId, preview = false, children }: {
  learnerId?: string
  preview?: boolean
  children: ComponentChildren
}) {
  const [selected, select] = useState(() => readHelper(learnerId) ?? (preview ? null : helpers[0].id))
  const [picking, show] = useState(false)
  const { lang, tr } = useCopy()
  const name = helperFor(selected).name
  const open = () => { stopSpeaking(); show(true) }
  useEffect(() => {
    if (!selected) return
    const save = () => { void saveHelperVoices(selected, lang).catch(() => {}) }
    save()
    window.addEventListener('online', save)
    return () => window.removeEventListener('online', save)
  }, [selected, lang])
  return (
    <Helper.Provider value={{ selected, open, preview, picking }}>
      {preview ? <>
        <div class="page-row helper-preview">
          <button type="button" lang={lang} aria-haspopup="dialog" onClick={open}>
            {selected && <Drawing name={selected}/>}
            {selected ? tr('Change helper', 'Palitan ang kasama') : tr('Pick your helper', 'Pumili ng kasama')}
            <Icon n="pen"/>
          </button>
        </div>
        <PreviewGuide.Provider value={selected}><AnswerReactions>{children}</AnswerReactions></PreviewGuide.Provider>
      </> : <AnswerReactions>{children}</AnswerReactions>}
      {picking && <HelperDialog current={helperFor(selected).id} onClose={() => show(false)}
        onSave={id => { select(id); saveHelper(id, learnerId) }}/>}
      <span class="visually-hidden" role="status" lang={lang}>{selected && tr(`${name} is your helper.`, `Si ${name} ang kasama mo.`)}</span>
    </Helper.Provider>
  )
}

export function HelperButton({ dashboard = false }: { dashboard?: boolean }) {
  const choice = useContext(Helper)
  const { lang, tr } = useCopy()
  if (!choice || choice.preview) return null
  const cat = helperFor(choice.selected)
  const action = choice.selected ? tr('Change helper', 'Palitan ang kasama') : tr('Pick your helper', 'Pumili ng kasama')
  return (
    <button type="button" class={dashboard ? 'helper-road' : 'helper-bar'} lang={lang} aria-haspopup="dialog"
      aria-label={action + ', ' + cat.name} title={action} onClick={choice.open}>
      <Drawing name={cat.id}/>
      {dashboard ? <span>{action}</span> : <Icon n="pen"/>}
    </button>
  )
}

export function HelperResult() {
  const choice = useContext(Helper)
  if (useLessonSession()?.focus) return null
  const fallback = choice && !choice.preview ? helpers[0].id : 'tiny'
  return <span class="helper-result"><Drawing name={choice?.selected ?? fallback}/></span>
}

export function HelperFeedback({ message, subject }: { message: string; subject?: Subject }) {
  const choice = useContext(Helper)
  // Jack is the science preview guide. The learner's own cat always takes precedence.
  const speaker = useLessonSession()?.focus ? null : choice?.preview && !choice.selected
    ? subject === 'sci' ? { id: 'bird' as const, name: 'Jack' } : null
    : choice && helperFor(choice.selected)
  return (
    <p class="say" aria-live="polite" aria-atomic="true">
      {message && speaker && <Drawing name={speaker.id}/>}
      {message && <span>
        {speaker && <><strong class="helper-speaker">{speaker.name}</strong>{' '}</>}
        {message}
      </span>}
    </p>
  )
}
