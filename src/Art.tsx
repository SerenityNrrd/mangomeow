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
