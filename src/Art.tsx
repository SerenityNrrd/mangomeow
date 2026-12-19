const LINE = '#173f3a'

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
      <use href={full ? '/icon.svg#mango' : '/icon.svg#portrait'} />
    </svg>
  )
}

export type Sketch = 'round' | 'typing' | 'bird' | 'tiny' | 'lab' | 'tall'

export function Drawing({ name }: { name: Sketch }) {
  if (name === 'tall') return <Cat full size={240} />
  return <img class={'sketch sketch-' + name} src={'/sketches/' + name + '.png'} alt="" draggable={false} />
}

export function Mango({ size = 42, faded = false }: { size?: number; faded?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" style={faded ? { opacity: 0.25 } : undefined}>
      <path d="M20 8c11 0 16 9 14 18-2 8-9 12-16 11C9 36 5 29 7 21 9 13 13 8 20 8z" fill="#ffcb47" stroke={LINE} stroke-width="2" />
      <path d="M9 25c2 7 8 10 14 10-7 1-12-3-14-10z" fill="#f5a524" />
      <path d="M13 16c1-3 3-4 5-5" stroke="#fff6e0" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8" />
      <path d="M20 8c1-4 5-6 9-5-1 4-5 6-9 5z" fill="#3c9a62" stroke="#1f6a41" stroke-width="1.5" stroke-linejoin="round" />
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
