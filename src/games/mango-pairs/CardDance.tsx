import css from './card-dance.css?inline'

function Heart() {
  return <g stroke="#68234b" stroke-width="3.6">
    <path fill="#ff4d76" d="M0 27C-63-12-18-46 0-20C18-46 63-12 0 27Z"/>
    <path stroke="#fff5da" stroke-width="5" d="M-21-9Q-21-18-13-18"/>
  </g>
}

// These two characters wear the exact picture and word the player just paired.
function Buddy({ picture, word }: { picture?: string; word: string }) {
  const fill = picture ? '#8ae6d6' : '#ffcf55'
  const shoe = picture ? '#0e9989' : '#f87753'
  return <g transform={picture ? 'translate(116 152)' : 'translate(304 152)'}>
    <ellipse cx="0" cy="112" rx="62" ry="9" fill="#dc6590" opacity=".46" stroke="none"/>
    <g class={picture ? 'mc-left' : 'mc-right'}>
      <g transform={picture ? undefined : 'scale(-1 1)'}>
        <g class="mc-shoes" transform-origin="0 74">
          <path d="M-27 72L-33 105M28 72L36 103" stroke-width="10"/>
          <path fill={shoe} d="M-22 110H-63Q-69 95-49 91L-25 94ZM26 111H68Q69 96 53 92H28Z"/>
          <path stroke="#fff" d="M-45 95L-44 100M-37 96L-36 101M41 96L39 101M48 96L46 101"/>
        </g>
        <g class="mc-arm" transform-origin="-60 10">
          <path d="M-63 21Q-93 17-94-10" stroke-width="10"/>
          <path fill="#fff" d="M-102-4Q-120-28-110-30Q-105-41-98-33Q-88-39-86-23Q-73-29-78-14L-87-4Z"/>
          <path d="M-110-30L-105-23M-98-33L-96-24" stroke-width="3"/>
        </g>
        <g class="mc-five" transform-origin="62 30">
          <path d="M61 30Q86 26 82-7" stroke-width="10"/>
          <path fill="#fff" d="M74 1Q52-24 71-23Q71-40 81-36Q94-42 94-21L93-5Q91 3 74 1Z"/>
          <path d="M81-35L81-24" stroke-width="3"/>
        </g>
      </g>
      <rect x="-68" y="-80" width="136" height="168" rx="24" fill={shoe}/>
      <rect x="-68" y="-86" width="136" height="166" rx="24" fill={fill}/>
      <rect x="-59" y="-76" width="118" height="88" rx="16" fill="#fffdf5" stroke="none"/>
      {picture ? <image href={picture} x="-40" y="-73" width="80" height="80"/> :
        <text text-anchor="middle" y="-22" font-weight="800" font-size={Math.min(37, 186/word.length)} fill="#133f3d" stroke="none">{word}</text>}
      <path d="M-41 43Q-30 23-20 43M20 43Q30 23 41 43" stroke-width="6"/>
      <path fill="#a83357" d="M-12 48Q0 52 12 48Q0 76-12 48Z" stroke-width="3"/>
      <g fill="#f68480" stroke="none">
        <ellipse cx="-43" cy="54" rx="12" ry="6"/><ellipse cx="43" cy="54" rx="12" ry="6"/>
      </g>
    </g>
  </g>
}

export function CardDance({ picture, word }: { picture: string; word: string }) {
  return <>
    <style>{css}</style>
    <svg viewBox="0 0 420 296" class="win-art" aria-hidden="true" fill="none" stroke="#45213f" stroke-linecap="round" stroke-linejoin="round" stroke-width="4">
      <path fill="#ffb1b5" d="M-5 238Q90 215 201 237Q296 218 425 243V310H-5Z" stroke="none"/>
      <g class="mc-hearts">
        {[[30,65,.39],[93,30,.27],[138,56,.21],[280,49,.26],[361,33,.38],[397,91,.26],[210,234,.35]].map(([x,y,s], i) =>
          <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
            <g class="mc-float" style={{animationDelay: i * .085 + 's'}}><Heart/></g>
          </g>
        )}
      </g>
      <path stroke="#a82b54" stroke-width="5" d="M155 42L141 34M171 24L162 12M254 27L262 12M265 45L282 39"/>
      <g transform="translate(210 48)"><g class="mc-love"><Heart/></g></g>
      <Buddy picture={picture} word={word}/><Buddy word={word}/>
      <g class="mc-clap" stroke="#c14421" stroke-width="6">
        <path d="M210 104V90M196 107L189 97M224 107L231 97"/>
      </g>
      <path stroke="none" fill="#fff9eb" d="M-5 275Q20 261 47 280Q72 264 96 280Q119 263 144 280Q169 265 193 280Q218 261 242 280Q266 265 289 280Q312 263 337 280Q362 263 386 280Q409 265 425 274V303H-5Z"/>
    </svg>
  </>
}
