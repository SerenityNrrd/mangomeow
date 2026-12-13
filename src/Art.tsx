// Placeholder mascot until Shady's Filipino folklore characters are ready.
// Soft brown outlines instead of black, so it sits well next to text meant for grown-ups too.
const LINE = '#6b3f12'

export function Cat({ size = 54, title }: { size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d="M25 37 L19 12 L43 25Z M75 37 L81 12 L57 25Z" fill="#f5a524" stroke={LINE} stroke-width="3" stroke-linejoin="round" />
      <path d="M27 30 L25 19 L35 25Z M73 30 L75 19 L65 25Z" fill="#f7b9a0" />
      <path d="M50 20c25 0 40 17 40 40S74 94 50 94 10 80 10 60s15-40 40-40z" fill="#ffcb47" stroke={LINE} stroke-width="3" />
      <path d="M14 68c5 15 19 24 36 24s31-9 36-24c-9 9-22 13-36 13s-27-4-36-13z" fill="#f5a524" opacity=".55" />
      <path d="M50 20c1-9 8-13 17-13-2 9-8 13-17 13z" fill="#3c9a62" stroke="#1f6a41" stroke-width="2.5" stroke-linejoin="round" />
      <ellipse cx="36" cy="54" rx="5" ry="6.5" fill="#3b2410" /><ellipse cx="64" cy="54" rx="5" ry="6.5" fill="#3b2410" />
      <circle cx="37.6" cy="51.5" r="1.8" fill="#fff6e0" /><circle cx="65.6" cy="51.5" r="1.8" fill="#fff6e0" />
      <circle cx="25" cy="67" r="6" fill="#f2805e" opacity=".4" /><circle cx="75" cy="67" r="6" fill="#f2805e" opacity=".4" />
      <path d="M46.5 63.5h7l-3.5 4z" fill="#d9603f" stroke="#d9603f" stroke-width="1.5" stroke-linejoin="round" />
      <path d="M50 68q-5 6-10 2M50 68q5 6 10 2" stroke="#3b2410" stroke-width="2.5" fill="none" stroke-linecap="round" />
    </svg>
  )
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

/** How many steps the mascot takes from mango to cat: one per stop on the road, Pre-K to the college test. */
export const GROW_STAGES = 7

/**
 * The mascot growing up with the learner: a plain mango at stage 0 (Pre-K), then it wakes up, grows ears,
 * a cat face, whiskers and a tail, and at the last stage (college test) it is a full cat in a graduation cap (leaf green, so it shows in light and dark mode).
 */
export function Grow({ stage, size = 54 }: { stage: number; size?: number }) {
  const s = Math.max(0, Math.min(GROW_STAGES - 1, stage))
  const scale = [0.72, 0.78, 0.84, 0.9, 0.95, 1, 1][s]
  // Ears start as small bumps and reach full size by stage 4.
  const ear = [0, 0, 0.55, 0.78, 1, 1, 1][s]
  const tipX = 34 - ear * 15, tipY = 31 - ear * 19
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <g transform={`translate(50 96) scale(${scale}) translate(-50 -96)`}>
        {s >= 5 && <><path d="M82 84c14 3 17-13 7-18" stroke={LINE} stroke-width="10" fill="none" stroke-linecap="round" /><path d="M82 84c14 3 17-13 7-18" stroke="#f5a524" stroke-width="5" fill="none" stroke-linecap="round" /></>}
        {ear > 0 && <path d={`M25 37 L${tipX} ${tipY} L43 25Z M75 37 L${100 - tipX} ${tipY} L57 25Z`} fill="#f5a524" stroke={LINE} stroke-width="3" stroke-linejoin="round" />}
        {s >= 4 && <path d="M27 30 L25 19 L35 25Z M73 30 L75 19 L65 25Z" fill="#f7b9a0" />}
        <path d="M50 20c25 0 40 17 40 40S74 94 50 94 10 80 10 60s15-40 40-40z" fill="#ffcb47" stroke={LINE} stroke-width="3" />
        <path d="M14 68c5 15 19 24 36 24s31-9 36-24c-9 9-22 13-36 13s-27-4-36-13z" fill="#f5a524" opacity=".55" />
        {s <= 1 && <path d="M22 50c3-10 9-16 17-19" stroke="#fff6e0" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8" />}
        {s < 6 && <path d="M50 20c1-9 8-13 17-13-2 9-8 13-17 13z" fill="#3c9a62" stroke="#1f6a41" stroke-width="2.5" stroke-linejoin="round" />}
        {s === 1 && <path d="M31 56q5-5 10 0M59 56q5-5 10 0" stroke="#3b2410" stroke-width="2.5" fill="none" stroke-linecap="round" />}
        {s >= 2 && <><ellipse cx="36" cy="54" rx="5" ry="6.5" fill="#3b2410" /><ellipse cx="64" cy="54" rx="5" ry="6.5" fill="#3b2410" /><circle cx="37.6" cy="51.5" r="1.8" fill="#fff6e0" /><circle cx="65.6" cy="51.5" r="1.8" fill="#fff6e0" /></>}
        {(s === 1 || s === 2) && <path d="M44 66q6 5 12 0" stroke="#3b2410" stroke-width="2.5" fill="none" stroke-linecap="round" />}
        {s >= 3 && <>
          <circle cx="25" cy="67" r="6" fill="#f2805e" opacity=".4" /><circle cx="75" cy="67" r="6" fill="#f2805e" opacity=".4" />
          <path d="M46.5 63.5h7l-3.5 4z" fill="#d9603f" stroke="#d9603f" stroke-width="1.5" stroke-linejoin="round" />
          <path d="M50 68q-5 6-10 2M50 68q5 6 10 2" stroke="#3b2410" stroke-width="2.5" fill="none" stroke-linecap="round" />
        </>}
        {s >= 4 && <path d="M4 60l14 3M4 70l14-2M96 60l-14 3M96 70l-14-2" stroke={LINE} stroke-width="2" stroke-linecap="round" opacity=".7" />}
        {s === 6 && <>
          <path d="M34 20v9c9 5 23 5 32 0v-9z" fill="#1f6a41" />
          <path d="M50 5 L82 16 L50 27 L18 16Z" fill="#3c9a62" stroke="#1f6a41" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M50 16 L76 18 V32" stroke="#ffc233" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" /><circle cx="76" cy="34" r="3.5" fill="#ffc233" />
        </>}
      </g>
    </svg>
  )
}
