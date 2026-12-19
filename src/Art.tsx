import { createContext } from 'preact'
import { useContext } from 'preact/hooks'
import type { HelperId } from './lib/helpers'
import { shadyArt } from './lib/shady'
import { ReactionContext, ReactionMarks } from './HelperReactions'
import bird from './illustrations/bird.svg?raw'
import badminton from './illustrations/badminton.svg?raw'
import lab from './illustrations/lab.svg?raw'
import playful from './illustrations/playful.svg?raw'
import round from './illustrations/round.svg?raw'
import tiny from './illustrations/tiny.svg?raw'
import typing from './illustrations/typing.svg?raw'

/** The face and the full mascot share the drawing in the installed app icon. */
export function Cat({ size = 54, title, full = false }: { size?: number; title?: string; full?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      class={full ? 'sketch mascot' : 'mascot'}
      viewBox={full ? '26 22 242 265' : '27 16 161 138'}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <use href={shadyArt + (full ? '#mango' : '#portrait')} />
    </svg>
  )
}

// Bundle the cat illustrations with the offline app.
const sketches = {
  badminton: { width: 260, height: 260, art: badminton },
  playful: { width: 260, height: 260, art: playful },
  bird: { width: 176, height: 186, art: bird },
  round: { width: 253, height: 193, art: round },
  typing: { width: 315, height: 298, art: typing },
  tiny: { width: 282, height: 236, art: tiny },
  lab: { width: 291, height: 275, art: lab },
}

export type Sketch = keyof typeof sketches | 'tall'

// Only the coach and finish drawings in /try use this override. Outside a
// preview, the home page, picker and wordmark keep their original artwork.
export const PreviewGuide = createContext<HelperId | null | undefined>(undefined)

export function Drawing({ name }: { name: Sketch }) {
  const preview = useContext(PreviewGuide)
  const reaction = useContext(ReactionContext)
  if (preview !== undefined) name = preview ?? (name === 'tall' ? 'tiny' : name)
  if (name === 'tall') return <Cat full size={240} />
  const sketch = sketches[name]
  const { width, height } = sketch
  return (
    <svg class={'sketch sketch-' + name} viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
      <g key={reaction?.id ?? 0} data-reaction={reaction?.kind}>
        {/* Only the bundled, locally authored SVGs above supply markup. Keep their joints addressable. */}
        <g class="helper-pose" dangerouslySetInnerHTML={{ __html: sketch.art }} />
        {reaction && <g transform={`scale(${width / 100} ${width / 100})`}><ReactionMarks kind={reaction.kind}/></g>}
      </g>
    </svg>
  )
}

export function Mango({ size = 42, faded = false }: { size?: number; faded?: boolean }) {
  return (
    <svg class="mango" width={size} height={size} viewBox="0 0 108 108" aria-hidden="true"
      fill="none" stroke="#191b14" stroke-linecap="round" stroke-linejoin="round" style={faded ? { opacity: 0.25 } : undefined}>
      <path fill="#ffd058" stroke-width="2.2" d="M60 26C81 23 95 48 80 73C67 94 30 108 13 96Q6 91 13 78C21 63 14 47 29 33Q41 21 54 27Z" />
      <path fill="#f5a337" stroke="none" d="M75 34Q91 58 71 79Q51 97 22 95C63 87 74 66 75 34" />
      <path stroke="#fff7da" stroke-width="5" d="M30 51Q33 39 44 36M28 61L29 58" />
      <path stroke-width="1.1" d="M13 90C10 83 19 73 17 62M21 51Q24 22 52 26M47 29Q54 31 64 27Q82 30 85 45M14 97Q28 106 52 94M36 96C62 92 99 57 81 39M64 89Q80 78 83 65" />
      <path stroke-width="1" opacity=".72" d="M78 53L84 45M77 61L85 51M73 70L84 57M68 78L82 64M60 86L78 73M52 91L65 83M40 95L50 90M28 98L36 95M23 76L24 75M27 79L28 77" />
      <path fill="#ae7340" stroke-width="1.8" d="M55 27Q59 14 47 8L50 5Q62 12 58 28Z" />
      <path fill="#8fcd91" stroke-width="1.9" d="M58 20C68 2 89 7 102 5Q85 29 58 20Z" />
      <path stroke-width="1.1" d="M57 22Q68 14 91 10M67 16L73 10M74 15L83 18M83 12L90 14M68 21Q85 25 96 12M50 30Q56 33 63 29" />
    </svg>
  )
}

/** A different guide for each curriculum band. */
export function Grow({ stage, size = 54 }: { stage: number; size?: number }) {
  const guides: Sketch[] = ['round', 'bird', 'typing', 'tiny', 'tall', 'lab']
  const guide = guides[stage]
  return guide ? (
    <span class="band-guide" style={{ width: size }}>
      <Drawing name={guide} />
    </span>
  ) : (
    <Cat size={size} />
  )
}
