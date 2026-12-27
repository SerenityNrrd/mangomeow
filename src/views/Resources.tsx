import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import { Link } from '../app'
import { Cat } from '../Art'
import { useCopy } from '../Language'
import { Icon, Marker } from '../Sketch'
import library from '../lib/audio-library.json'
import { helpers } from '../lib/helpers'
import { helperClip, helperLines, type HelperLine } from '../lib/helperVoice'
import { alphabet, storyFor, type Story } from '../lib/mango'
import { stopSpeaking } from '../lib/speak'
import { clipUrl, recordingUrl, type Lang } from '../lib/voice'
import { CharacterArt } from './CharacterArt'
import './resources.css'

const pageSize = 12
const types = {
  story: ['Letter stories', 'Mga kuwento ng titik'],
  helper: ['Helper voices', 'Mga boses ng kasama'],
  word: ['Words and sounds', 'Mga salita at tunog'],
  number: ['Numbers', 'Mga bilang'],
  phrase: ['Phrases and questions', 'Mga parirala at tanong'],
} as const

interface Entry {
  lang: Lang
  title: string
  type: keyof typeof types
  url: string
  story?: Story
  helper?: string
  line?: HelperLine
}

const entries: Entry[] = []
for (const lang of ['en', 'fil'] as const) {
  for (const letter of alphabet[lang]) {
    const story = storyFor(lang, letter)
    entries.push({ lang, title: story.title, type: 'story', url: story.url, helper: story.name, story })
  }
  for (const title of library[lang]) {
    const type = /^\d+$/.test(title) ? 'number' : title.includes(' ') ? 'phrase' : 'word'
    entries.push({ lang, title, type, url: recordingUrl(clipUrl(title, lang)) })
  }
  for (const cat of helpers) for (const line of helperLines) {
    const { text, url } = helperClip(cat.id, lang, line)
    entries.push({ lang, title: cat.name + ' — ' + text, type: 'helper', url, helper: cat.name, line })
  }
}
// Show a few familiar examples first, then sort numbers numerically and words alphabetically.
const examples = ['M is for Mango!', 'M para kay Mango!', 'Good job!', 'Magaling!', 'cat', 'pusa']
const rank = (title: string) => examples.includes(title) ? examples.indexOf(title) : examples.length
const collator = new Intl.Collator('fil', { numeric: true })
entries.sort((a, b) => rank(a.title) - rank(b.title) || collator.compare(a.helper ?? a.title, b.helper ?? b.title))

function find(query: string, language: string, type: string) {
  const q = query.trim().toLowerCase()
  const matches = entries.filter(e => (!language || e.lang === language) && (!type || e.type === type))
  if (!q) return matches
  const score = (e: Entry) => {
    const text = e.title.toLowerCase()
    if (text === q || e.helper?.toLowerCase() === q || e.story?.letter.toLowerCase() === q) return 0
    if (text.startsWith(q)) return 1
    if (text.includes(q)) return 2
    if (e.story?.cues.some(c => c.text.toLowerCase().includes(q))) return 3
    return 4
  }
  return matches.filter(e => score(e) < 4).sort((a, b) => score(a) - score(b))
}

// Native select labels can't wrap. In very narrow layouts show the same
// selection underneath the native control so large text stays readable.
function Filter({ label, value, options, onChange }: {
  label: string; value: string; options: Record<string, string>; onChange: (value: string) => void
}) {
  return <label>{label}
    <span class="rec-choice">
      <select value={value} onChange={e => onChange(e.currentTarget.value)}>
        {Object.entries(options).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
      </select>
      <span aria-hidden="true">{options[value]}<Icon n="down" /></span>
    </span>
  </label>
}

export default function Resources() {
  const { lang, tr } = useCopy()
  const [query, setQuery] = useState('')
  const [language, setLanguage] = useState('')
  const [type, setType] = useState('')
  const [start, setStart] = useState(0)
  const [playing, setPlaying] = useState('')
  const [failed, setFailed] = useState('')
  const audio = useRef<HTMLAudioElement>(null)
  const results = useRef<HTMLHeadingElement>(null)
  const matches = useMemo(() => find(query, language, type), [query, language, type])
  const end = Math.min(start + pageSize, matches.length)
  const count = (n: number) => n.toLocaleString(lang)
  const typeLabel = (key: keyof typeof types) => types[key][lang === 'en' ? 0 : 1]
  const lineLabel = { intro: tr('Introduction', 'Pagpapakilala'), cheer: tr('Correct answer', 'Tamang sagot'), encourage: tr('Try again', 'Subukan ulit') }

  useLayoutEffect(() => {
    // A shared section link can arrive before this lazy page has rendered.
    if (location.hash === '#audio' || location.hash === '#characters') {
      const heading = document.getElementById(location.hash.slice(1))
      heading?.focus({ preventScroll: true })
      heading?.scrollIntoView()
    }
    const player = audio.current!
    const hide = () => { if (document.hidden) player.pause() }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      player.pause()
    }
  }, [])

  function changePage(index = 0, focus = false) {
    audio.current?.pause()
    setPlaying('')
    setFailed('')
    setStart(index)
    if (focus) requestAnimationFrame(() => {
      results.current?.focus({ preventScroll: true })
      results.current?.scrollIntoView({ block: 'start' })
    })
  }

  function toggle(url: string) {
    const player = audio.current!
    if (playing === url) { player.pause(); return }
    stopSpeaking()
    setFailed('')
    if (player.getAttribute('src') !== url) player.src = url
    player.play().catch(error => {
      if (error.name !== 'AbortError' && player.getAttribute('src') === url) setFailed(url)
    })
  }

  return <section class="recordings page-row">
    <header class="rec-intro">
      <div>
        <h1>{tr('Resource', 'Mga')}{' '}<span>{tr('kit', 'kagamitan')}<Marker /></span></h1>
        <p>{tr('Download pictures and recordings for home or class.', 'Mag-download ng mga larawan at rekording para sa bahay o klase.')}</p>
        <nav class="rec-links" aria-label={tr('Resources', 'Mga kagamitan')}>
          <Link href="/read/life-cycles"><Icon n="speaker" />{tr('Science read-along', 'Pagbasa sa Agham')}</Link>
          <Link href="/deped"><Icon n="book" />{tr('DepEd books', 'Mga aklat ng DepEd')}</Link>
          <a href="#characters"><Icon n="picture" />{tr('Character art', 'Mga larawan')}</a>
          <a href="#audio"><Icon n="speaker" />{tr('Audio library', 'Mga rekording')}</a>
          <Link href="/worksheet"><Icon n="print" />{tr('Worksheets', 'Pagsasanay')}</Link>
          <Link href="/plan"><Icon n="book" />{tr('Lesson plans', 'Mga plano')}</Link>
        </nav>
      </div>
      <div class="rec-sketch" aria-hidden="true">
        <svg viewBox="0 0 110 90" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="6">
          <path d="M8 47v1m13-13v21m13-36v49m13-57v65m13-49v33m13-40v48m13-32v17m13-10v2" />
        </svg>
        <Cat full size={185} />
      </div>
    </header>

    <CharacterArt />
    <h2 class="kit-heading" id="audio" tabIndex={-1}>{tr('Audio library', 'Mga rekording')}</h2>
    <div class="rec-tools" role="search" aria-labelledby="audio">
      <label>{tr('Search recordings', 'Maghanap ng rekording')}
        <input type="search" value={query} placeholder={tr('Try “mango”', 'Gaya ng “pusa”')}
          onInput={e => { changePage(); setQuery(e.currentTarget.value) }} />
      </label>
      <Filter label={tr('Language', 'Wika')} value={language} onChange={value => { changePage(); setLanguage(value) }}
        options={{ '': tr('Both languages', 'Parehong wika'), en: 'English', fil: 'Filipino' }} />
      <Filter label={tr('Type', 'Uri')} value={type} onChange={value => { changePage(); setType(value) }}
        options={{ '': tr('All recordings', 'Lahat ng rekording'),
          ...Object.fromEntries(Object.keys(types).map(key => [key, typeLabel(key as keyof typeof types)])) }} />
    </div>
    <div class="rec-summary">
      <h3 ref={results} tabIndex={-1} aria-live="polite" aria-atomic="true">
        {matches.length ? (matches.length <= pageSize ? '' : count(start + 1) + '–' + count(end) + tr(' of ', ' sa ')) +
          count(matches.length) + tr(matches.length === 1 ? ' recording' : ' recordings', ' rekording')
          : tr('No recordings found', 'Walang nakitang rekording')}
      </h3>
      {(query || language || type) && <button type="button" onClick={() => {
        setQuery(''); setLanguage(''); setType(''); changePage(0, true)
      }}>{tr('Clear filters', 'Alisin ang mga filter')}</button>}
    </div>
    <audio ref={audio} preload="none" onPlay={e => setPlaying(e.currentTarget.getAttribute('src') || '')}
      onPause={e => { if (e.currentTarget.paused) setPlaying('') }} onEnded={() => setPlaying('')}
      onError={e => setFailed(e.currentTarget.getAttribute('src') || '')} />
    {matches.length === 0 && <p>{tr('Try a shorter word or choose both languages.', 'Subukan ang mas maikling salita o piliin ang parehong wika.')}</p>}
    <ul class="rec-list" role="list">
      {matches.slice(start, end).map(({ title, lang: tongue, url, type, story, line }) => {
        const active = playing === url
        const name = tongue === 'en' ? 'English' : 'Filipino'
        const description = title + ' (' + name + ')'
        const file = url.split('?')[0].split('/').pop()
        return <li key={url} class={active ? 'rec-active' : ''}>
          <button type="button" class="rec-play" aria-label={(active ? tr('Pause ', 'Ihinto muna ang ') : tr('Play ', 'Pakinggan ang ')) + description}
            onClick={() => toggle(url)}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
              <path d={active ? 'M5 3h5v18H5zM14 3h5v18h-5z' : 'M6 3Q5 2 5 5V19Q5 22 8 20L21 12Q22 11 19 10Z'} />
            </svg>
          </button>
          <div class="rec-copy">
            <strong lang={tongue}>{title}</strong>
            <span>{name} · {typeLabel(type)}{line ? ' · ' + lineLabel[line] : ''}{story ? ' · ' + story.name + ' · ' + Math.ceil(story.duration) + ' s' : ''}</span>
            {story && <details><summary>{tr('Read along', 'Sabayang basahin')}</summary>
              <p lang={tongue}>{story.cues.map(c => c.text).join(' ')}</p>
            </details>}
            {failed === url && <p role="alert">{tr('Audio unavailable. Check your connection and try again.', 'Hindi mapatugtog. Tingnan ang koneksiyon at subukang muli.')}</p>}
          </div>
          <a class="rec-save" href={url} download={'MangoMeow-' + (story ? 'story' : tongue) + '-' + file}
            aria-label={tr('Download MP3 of ', 'I-download ang MP3 ng ') + description}>
            <Icon n="download" /> <span>{tr('Download', 'I-download')} </span>MP3
          </a>
        </li>
      })}
    </ul>
    {matches.length > pageSize && <nav class="rec-pages" aria-label={tr('Recordings', 'Mga rekording')}>
      <button type="button" class="btn alt" disabled={!start} onClick={() => changePage(start - pageSize, true)}><Icon n="back" />{tr('Previous', 'Bumalik')}</button>
      <button type="button" class="btn alt" disabled={end === matches.length} onClick={() => changePage(end, true)}>{tr('Next', 'Susunod')}<Icon n="next" /></button>
    </nav>}
  </section>
}
