// Placeholder mascot until Shady's Filipino folklore characters are ready.
export function Cat({ size = 54, title }: { size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d="M24 34 L20 8 L42 24Z M76 34 L80 8 L58 24Z" fill="#f2a20c" stroke="#22190a" stroke-width="4" stroke-linejoin="round" />
      <path d="M50 18c26 0 40 18 40 42s-16 34-40 34S10 84 10 60s14-42 40-42z" fill="#ffc229" stroke="#22190a" stroke-width="4" />
      <path d="M22 70c6 14 18 20 28 20 14 0 26-6 32-18-14 6-40 8-60-2z" fill="#f2a20c" />
      <path d="M50 18c2-8 8-12 16-12-2 8-8 12-16 12z" fill="#1e7a46" stroke="#22190a" stroke-width="3" />
      <circle cx="36" cy="52" r="6" fill="#22190a" /><circle cx="64" cy="52" r="6" fill="#22190a" />
      <circle cx="38" cy="50" r="2" fill="#fff" /><circle cx="66" cy="50" r="2" fill="#fff" />
      <path d="M45 62 L55 62 L50 67Z" fill="#d9452d" />
      <path d="M50 67 q-6 6 -11 2 M50 67 q6 6 11 2" stroke="#22190a" stroke-width="3" fill="none" stroke-linecap="round" />
    </svg>
  )
}

export function Mango({ size = 42, faded = false }: { size?: number; faded?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" style={faded ? { opacity: 0.25 } : undefined}>
      <path d="M20 8c11 0 16 9 14 18-2 8-9 12-16 11C9 36 5 29 7 21 9 13 13 8 20 8z" fill="#ffc229" stroke="#22190a" stroke-width="2.5" />
      <path d="M10 26c2 6 7 9 12 9-6 0-10-3-12-9z" fill="#f2a20c" />
      <path d="M20 8c1-4 5-6 9-5-1 4-5 6-9 5z" fill="#1e7a46" stroke="#22190a" stroke-width="2" />
    </svg>
  )
}
