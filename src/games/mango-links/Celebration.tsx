import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Mango } from '../../Art'
import { Icon } from '../../Sketch'
import { HelperFace } from '../../illustrations/HelperFace'
import { useCopy } from '../../Language'
import { TileValue } from './Board'
import { tileText } from './game'
import './celebration.css'

const muteKey = 'mm.links.muted'

export function useFanfare() {
  const [sound, setSound] = useState(() => {
    try { return localStorage.getItem(muteKey) !== '1' } catch { return true }
  })
  const audio = useRef<AudioContext>()
  function stop() {
    void audio.current?.close().catch(() => {})
    audio.current = undefined
  }
  useLayoutEffect(() => stop, [])
  function toggle() {
    if (sound) stop()
    setSound(!sound)
    try { localStorage.setItem(muteKey, sound ? '1' : '0') } catch { /* Session only */ }
  }
  function play() {
    if (!sound || !window.AudioContext) return
    try {
      stop()
      const ctx = audio.current = new AudioContext()
      void ctx.resume().catch(() => {})
      // A quick pickup, two hops and a soft, ringing C chord.
      for (const [beat, pitch, duration] of [
        [0, 392, .16], [1, 523, .16], [2, 659, .18], [3, 784, .33],
        [6, 659, .17], [7, 784, .17], [8, 1047, .56], [8, 523, .62], [8, 659, .55],
      ]) {
        const start = ctx.currentTime + .12 * beat
        const note = ctx.createOscillator(), gain = ctx.createGain()
        note.type = 'sine'
        note.frequency.value = pitch
        gain.gain.setValueAtTime(0, start)
        gain.gain.linearRampToValueAtTime(.065, start + .012)
        gain.gain.exponentialRampToValueAtTime(.0001, start + duration)
        note.connect(gain).connect(ctx.destination)
        note.start(start)
        note.stop(start + duration)
      }
    } catch { stop() }
  }
  return { sound, toggle, play, stop }
}

export function SoundButton({ sound, toggle }: Pick<ReturnType<typeof useFanfare>, 'sound' | 'toggle'>) {
  const { tr } = useCopy()
  return <button type="button" class="ml-sound" onClick={toggle} aria-pressed={sound}
    aria-label={tr('Celebration music', 'Musika sa pagdiriwang')}><Icon n="speaker"/></button>
}

// Zora leaps out of her chair in her headset and favourite hoodie.
function Dance() {
  return <svg class="ml-dance" viewBox="0 0 400 280" aria-hidden="true" fill="none" stroke="#251f34"
    stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <ellipse class="ml-shadow" cx="200" cy="257" rx="81" ry="9" fill="#eb962c" stroke="none"/>
    {[false,true].map(right => <g transform={right ? 'translate(400 0) scale(-1 1)' : undefined}>
      <g class="ml-sparks" fill="#fffef6">
        <path d="M58 94Q59 118 78 120Q60 124 58 146Q55 124 37 120Q55 116 58 94Z"/>
        <path d="M110 31L114 42L125 46L114 50L110 62L106 50L95 46L106 42Z"/>
        <path fill="#ff7292" d="M87 210C43 182 74 158 87 180C103 157 124 187 87 210Z"/>
      </g>
      <path stroke="#20645e" stroke-width="5" d="M63 68L86 81M88 57L96 71M44 164L31 169M115 221L98 240"/>
    </g>)}
    <g class="ml-dancer">
      <g class="ml-tail" transform-origin="220 207">
        <path fill="#fcfaf7" d="M219 196C273 219 268 145 302 172Q313 186 294 192Q278 240 219 218Z"/>
        <path stroke="#b4bad6" stroke-width="6" d="M281 188L290 194M274 197L283 205M265 204L271 215"/>
      </g>
      {[false,true].map(right => <g transform={right ? 'translate(400 0) scale(-1 1)' : undefined}>
        <g class={right ? 'ml-kick' : 'ml-step-foot'} transform-origin="186 198">
          <path fill="#fffaf8" d="M172 199L169 230C145 229 143 254 162 255H188Q197 252 195 200Z"/>
          <path fill="#383451" d="M163 202L162 224L197 229L201 204Z"/>
          <path stroke="#fc8ac4" d="M165 218L194 222"/>
          <path d="M159 254Q157 249 161 246M170 254Q168 248 172 245"/>
        </g>
        <g class={right ? 'ml-wave-right' : 'ml-wave-left'} transform-origin="168 161">
          <path fill="#fcfaf7" d="M137 144L122 122C120 104 110 110 110 116Q104 106 98 114Q86 111 87 124Q78 130 94 141L112 157Z"/>
          <path d="M87 124L96 127M98 114L103 121M110 116L113 121"/>
          <path fill="#383451" d="M92 141L125 122L139 139L107 160Z"/>
          <path stroke="#ff96d5" d="M102 144L125 130"/>
          <path fill="#96badf" d="M175 144L146 151L131 131L100 154Q142 218 176 176Z"/>
          <path stroke="#477398" d="M111 151L122 168M146 151L136 156"/>
        </g>
      </g>)}
      <path fill="#9abfea" d="M157 143Q130 110 200 111T243 143Q253 173 241 210Q200 224 159 210Q148 174 157 143Z"/>
      <path fill="#637ea9" d="M151 140Q201 185 249 140L244 128H157Z"/>
      <path fill="#ff629c" d="M182 170H194V176H206V170H218V188H212V194H206V200H194V194H188V188H182Z"/>
      <path stroke="#dbfcff" stroke-width="4" d="M164 203Q200 215 236 203M170 156V177M230 156V177"/>
      <g class="ml-bop" transform-origin="200 141">
        <g transform="translate(93 3)"><HelperFace id="typing"/></g>
      </g>
    </g>
  </svg>
}

export function Celebration({ cleared, finish, music }: {
  cleared: number[]; finish: () => void; music: ReturnType<typeof useFanfare>
}) {
  const { tr } = useCopy()
  const modal = useRef<HTMLDialogElement>(null)
  const level = cleared[cleared.length - 1]
  const span = cleared.length > 1 ? cleared[0] + '–' + level : level
  useLayoutEffect(() => {
    const dialog = modal.current!
    dialog.showModal()
    dialog.querySelector('button')?.focus({ preventScroll: true })
    dialog.scrollTop = 0
    return () => music.stop()
  }, [])
  return <dialog class="ml-party" ref={modal} aria-labelledby="ml-cheer ml-award" aria-describedby="ml-prizes" onClose={finish}>
    <div class="ml-party-scene">
      <div aria-hidden="true" class="ml-confetti">
        {Array.from({length: 46}, (_, i) => <i style={{ left: (i * 47 % 100) + '%',
          '--drift': (i % 2 ? 1 : -1) * (15 + i % 5 * 9) + 'px', animationDelay: ((i * i * 31 + i * 187) % 1987 - 550) + 'ms' }}/>)}
      </div>
      <h2 id="ml-cheer">{tr('Hooray!', 'Ang galing!')}</h2>
      <p id="ml-award">{tr((cleared.length > 1 ? 'Levels ' : 'Level ') + span + ' cleared!', 'Natapos ang Antas ' + span + '!')}</p>
      <Dance/>
    </div>
    <div id="ml-prizes">{cleared.map((n, i) =>
      <strong style={{ animationDelay: (i * 200 + 200) + 'ms' }}>
        <Mango size={42}/><span aria-hidden="true"><TileValue value={32} shift={n}/></span>
        <span class="ml-sr">{tr('A mango for ', 'Isang mangga para sa ') + tileText(32, n)}. </span>
      </strong>
    )}</div>
    <div class="ml-party-actions">
      <button type="button" class="ml-continue" onClick={() => modal.current?.close()}>
        {tr('Next goal', 'Susunod na mithiin')} <span aria-hidden="true"><TileValue value={64} shift={level}/></span>
        <span class="ml-sr">{tileText(64, level)}</span><Icon n="next"/>
      </button>
      <SoundButton {...music}/>
    </div>
  </dialog>
}
