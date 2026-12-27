import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { indexReading, wordAt, type Chapter } from '../lib/read-along'
import { Icon } from '../Sketch'

function clock(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
}

function Question({ q, id, choose }: { q: NonNullable<Chapter['quiz']>; id: number; choose: (correct: boolean) => void }) {
  const [answer, setAnswer] = useState(-1)
  return <fieldset class="read-question noprint">
    <legend>{q.prompt}</legend>
    {q.choices.map((choice, i) => <label key={i}>
      <input type="radio" name={'question-' + id} checked={answer === i} onChange={() => {
        setAnswer(i)
        choose(i === q.answer)
      }} />
      {'ABC'[i]}. {choice}
    </label>)}
    <p role="status">{answer >= 0 && <><strong>{answer === q.answer ? 'Correct! ' : 'Try again. '}</strong>{q.why}</>}</p>
  </fieldset>
}

interface Props {
  chapters: Chapter[]
  recording: string
  duration: number
  figures?: Record<number, preact.ComponentChildren>
}

export function ReadAlong({ chapters, recording, duration, figures }: Props) {
  const audio = useRef<HTMLAudioElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const article = useRef<HTMLDivElement>(null)
  const index = useMemo(() => indexReading(chapters), [chapters])
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [highlight, setHighlight] = useState(true)
  const [follow, setFollow] = useState(true)
  const [second, setSecond] = useState(0)
  const [current, setCurrent] = useState(0)
  const [working, setWorking] = useState(false)
  const [scores, setScores] = useState<Record<number, boolean>>({})
  const questions = chapters.filter(ch => ch.quiz).length
  const lastQuestion = chapters.map(ch => !!ch.quiz).lastIndexOf(true)
  const ch = chapters[current]
  const next = chapters[current + 1]
  const chapterAt = (time: number) => chapters.reduce((last, c, i) => time >= c.start ? i : last, 0)

  function play(from?: number) {
    const player = audio.current!
    if (player.error) player.load()
    setFailed(false)
    if (from !== undefined) player.currentTime = from
    player.play().catch(error => { if (error.name !== 'AbortError') setFailed(true) })
  }
  function toggle() {
    const player = audio.current!
    if (player.paused) play(player.ended ? 0 : undefined)
    else player.pause()
  }
  function sentence(direction: number) {
    const time = audio.current!.currentTime * 1000 + 35
    const n = wordAt(index.words, time)
    const previous = index.words[n]?.sentence ?? -1
    const step = direction < 0 && working ? 0 : direction
    const at = index.sentences[Math.min(index.sentences.length - 1, Math.max(0, previous + step))]
    setFollow(true)
    play(at / 1000)
  }

  useEffect(() => {
    const player = audio.current!
    const hide = () => { if (document.hidden) player.pause() }
    const away = () => { if (!player.paused) setFollow(false) }
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Tab') away()
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey ||
        (e.target as Element)?.closest('input,button,a,select,textarea,dialog,summary,[contenteditable]')) return
      if (e.key === ' ' && !e.shiftKey && player.currentTime > 0) {
        e.preventDefault()
        toggle()
      } else if (['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)) away()
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('wheel', away, { passive: true })
    window.addEventListener('touchmove', away, { passive: true })
    window.addEventListener('keydown', keys)
    return () => {
      player.pause()
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('wheel', away)
      window.removeEventListener('touchmove', away)
      window.removeEventListener('keydown', keys)
    }
  }, [])

  useEffect(() => {
    const player = audio.current!
    const root = article.current!
    // Touch only the two changing words. The screen reader sees continuous text.
    const words = root.querySelectorAll<HTMLElement>('[data-word]')
    const tasks = chapters.map((_, i) => root.querySelector<HTMLElement>('[data-task="'+i+'"]'))
    const bar = controls.current!
    let last = -1, lastTask = -1, frame = 0
    function reveal(target: HTMLElement | null) {
      if (!target || !follow || player.paused || document.querySelector('dialog[open], .a11y-panel')) return
      const box = target.getBoundingClientRect()
      const top = Math.max(0, bar.getBoundingClientRect().bottom)
      if (box.top >= top + 8 && box.bottom < innerHeight * .84) return
      window.scrollBy({ top: box.top - Math.max(bar.offsetHeight + 22, innerHeight * .34), behavior: 'instant' })
    }
    function clear() {
      if (last >= 0) {
        words[last].removeAttribute('data-speaking')
        words[last].parentElement!.removeAttribute('data-reading')
      }
      if (lastTask >= 0) tasks[lastTask]?.removeAttribute('data-working')
    }
    function sync() {
      const time = player.currentTime
      const part = chapterAt(time)
      const chapter = chapters[part]
      const quiet = (time - chapter.start) * 1000 >= chapter.speechEnd
      const task = quiet && chapter.task ? part : -1
      const pos = wordAt(index.words, time * 1000 + 35)
      const word = quiet || pos < 0 || index.words[pos].at < chapter.start * 1000 ? -1 : pos
      setSecond(Math.floor(Math.min(duration, time)))
      setCurrent(part)
      setWorking(task >= 0)
      if (word === last && task === lastTask) return
      clear()
      last = word
      lastTask = task
      if (word >= 0 && highlight) {
        words[word].setAttribute('data-speaking', '')
        words[word].parentElement!.setAttribute('data-reading', '')
        reveal(words[word])
      }
      if (task >= 0) {
        tasks[task]?.setAttribute('data-working', '')
        reveal(tasks[task])
      }
    }
    function tick() {
      sync()
      if (!player.paused) frame = requestAnimationFrame(tick)
    }
    tick()
    player.addEventListener('seeked', sync)
    player.addEventListener('timeupdate', sync)
    return () => {
      cancelAnimationFrame(frame)
      player.removeEventListener('seeked', sync)
      player.removeEventListener('timeupdate', sync)
      clear()
    }
  }, [index, playing, follow, highlight])

  const transcript = useMemo(() => chapters.map((part, i) => {
    const quiz = part.quiz
    return <section key={i} data-part={i} class={'reading-section' + (quiz ? ' quiz-page' : '')}>
      <h2><button class="read-time noprint" aria-label={clock(part.start) + ' · Play ' + part.title}
        onClick={() => { setFollow(true); play(part.start) }}>{clock(part.start)}</button>{part.title}</h2>
      {index.text[i].map((tokens, j) => {
        const sentences: typeof tokens[] = []
        for (const token of tokens) {
          if (sentences.at(-1)?.[0].sentence !== token.sentence) sentences.push([])
          sentences[sentences.length - 1].push(token)
        }
        return <p key={j}>{sentences.map((group, s) => <span class="read-sentence" key={s}
          onClick={() => {
            if (window.getSelection()?.isCollapsed === false) return
            setFollow(true)
            play(index.sentences[group[0].sentence] / 1000)
          }}>
          {group.map(({index,word}, k) => <>{k > 0 && ' '}<span data-word={index}>{word}</span></>)}{s < sentences.length - 1 ? ' ' : ''}
        </span>)}</p>
      })}
      {quiz && <p class="answer-line">My answer __________</p>}
      {part.task && <div class="read-task" data-task={i}>
        {quiz ? <Question q={quiz} id={i} choose={correct => setScores(old => ({...old, [i]: correct}))} />
          : <p><strong>Your turn</strong> {part.task}</p>}
      </div>}
      {figures?.[i]}
      {i === lastQuestion && <div class="read-score noprint" role="status">
        {Object.keys(scores).length === questions
          ? 'Practice score • ' + Object.values(scores).filter(Boolean).length + ' of ' + questions + ' correct. You can change your answers.'
          : Object.keys(scores).length + ' of ' + questions + ' questions answered'}
      </div>}
    </section>
  }), [index, scores, figures])

  return <>
    <audio ref={audio} src={recording} preload="metadata" onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)} onError={() => { setPlaying(false); setFailed(true) }} />
    <div class="read-options noprint">
      <label>Jump to a section
        <select value={current} onChange={e => {
          const to = Number(e.currentTarget.value)
          setFollow(true)
          play(chapters[to].start)
        }}>
          {chapters.map((c,i) => <option key={i} value={i}>{clock(c.start)} · {c.title}</option>)}
        </select>
      </label>
      <label>Speed
        <select onChange={e => { audio.current!.playbackRate = Number(e.currentTarget.value) }} value={audio.current?.playbackRate ?? 1}>
          {[.75, 1, 1.25, 1.5].map(val => <option key={val} value={val}>{val}×</option>)}
        </select>
      </label>
      <label class="read-check"><input type="checkbox" checked={highlight} onChange={() => setHighlight(!highlight)}/> Highlight words</label>
    </div>
    <div class="reader-bar noprint" ref={controls} role="group" aria-label="Read-along player">
      <div class="read-row">
        <button class="read-play" onClick={toggle}>
          {playing ? 'Pause' : second >= duration ? 'Replay' : second ? 'Resume' : 'Listen'}
        </button>
        <button title="Previous sentence" aria-label="Previous sentence" onClick={() => sentence(-1)}><Icon n="back" /></button>
        <button title="Next sentence" aria-label="Next sentence" onClick={() => sentence(1)}><Icon n="next" /></button>
        <button class="read-follow" title="Keep the narration in view" aria-pressed={follow} onClick={() => setFollow(!follow)}>
          {follow ? 'Following' : 'Follow'}
        </button>
        <span class="read-now">{ch.title}</span>
      </div>
      <div class="read-progress">
        <span>{clock(second)}</span>
        <input aria-label="Position in class" type="range" min="0" max={duration} step="1" value={second}
          aria-valuetext={clock(second) + ' of ' + clock(duration)} onInput={e => {
            audio.current!.currentTime = Number(e.currentTarget.value)
          }} />
        <span>{clock(duration)}</span>
      </div>
      {failed && <p role="alert">Audio unavailable. You can read the full chapter below or press the play button to try again.</p>}
      <span class="read-announce" role="status">{working ? 'Your turn. ' + ch.task : ''}</span>
      {working && next && <div class="read-work">
        <span>Your turn · {clock(next.start - second)} left</span>
        <button onClick={() => { setFollow(true); play(next.start) }}>Continue now</button>
      </div>}
    </div>
    <div ref={article} class="read-text">{transcript}</div>
  </>
}
