import { Cat } from '../../Art'

// Each bubble has a distinct silhouette as well as a colour.
const orbs = [
  ['#fff4ac', '#ffcb24', '#eb720d', 'M0-11 3-4 10-3 5 2 6 9 0 6-6 9-5 2-10-3-3-4Z'],
  ['#ffd7dd', '#ff677e', '#d91b66', 'M0 10C-19-3-6-14 0-6 6-14 19-3 0 10Z'],
  ['#d6fdff', '#42d5ff', '#2772ea', 'M0-10 9 0 0 10-9 0Z'],
  ['#e4ffaf', '#7ee368', '#05af87', 'M0 3C-15 8-10-6-5-4-6-14 6-14 5-4 13-6 14 8 1 3L3 9H-3Z'],
  ['#f9ddff', '#cf93ff', '#9650f0', 'M4-9A10 10 0 1 0 10 5Q-5 6 4-9Z'],
  ['#fffbd4', '#fff199', '#ff7f35', 'M0-12 3-6 10-8 7-2 12 2 6 4 6 11 0 7-6 11-6 4-12 2-7-2-10-8-3-6Z'],
]

export function BubbleDefs() {
  return <defs>
    {orbs.map(([light, body, shade, path], i) => <g key={i}>
      <radialGradient id={'pop-light'+(i+1)} cx=".38" cy=".29" r=".72">
        <stop stop-color={light}/><stop offset=".54" stop-color={body}/><stop offset="1" stop-color={shade}/>
      </radialGradient>
      <g id={'pop-orb'+(i+1)}>
        <circle r="19.45" fill="#102940"/>
        <circle r="17.55" fill={'url(#pop-light'+(i+1)+')'}/>
        <path d="M-14 7Q0 23 14 7C10 20-10 20-14 7Z" fill="#fff" opacity=".29"/>
        <path d={path} fill="#152c44" stroke="#152c44" stroke-width="1.5" stroke-linejoin="round" transform="translate(0 1) scale(.85)"/>
        <ellipse cx="-5" cy="-12.5" rx="5" ry="2.2" fill="white" transform="rotate(-22 -5 -12.5)" opacity=".92"/>
        <circle cx="-12.5" cy="-6.6" r="1.8" fill="#fff"/>
      </g>
    </g>)}
  </defs>
}

export function Orb({ n, x=0, y=0 }: { n: number; x?: number; y?: number }) {
  return <use href={'#pop-orb'+n} x={x} y={y}/>
}

const skies = [
  ['#247bb5','#6adec9','#fff3ad','#2092a9'],
  ['#6047a1','#f99091','#ffe583','#5452a4'],
  ['#182863','#5c74c8','#ffbec2','#26428a'],
]
export function Coast({ level }: { level: number }) {
  const [top, mid, light, sea] = skies[Math.floor(level / 2) % skies.length]
  return <g>
    <defs>
      <linearGradient id="pop-sky" x2="0" y2="1">
        <stop stop-color={top}/><stop offset=".73" stop-color={mid}/><stop offset="1" stop-color={light}/>
      </linearGradient>
      <linearGradient id="pop-sea" x2="0" y2="1">
        <stop stop-color={sea}/><stop offset="1" stop-color="#103556"/>
      </linearGradient>
      <g id="pop-isle">
        <path fill="#14576a" d="M-15 357Q-9 332 14 340T52 346Q82 343 101 357Z"/>
        <path d="M28 347Q20 321 44 298Q25 325 34 347Z" fill="#15394c"/>
        <path d="M43 302Q23 295 16 317Q26 306 32 308L31 306ZM43 302Q32 278 7 292L22 292 23 295 26 293ZM43 302Q46 275 68 277L57 285 53 285 53 288ZM43 302Q64 285 78 308L63 302 61 298 59 301ZM43 302Q63 301 60 323L53 312 53 308 50 310Z" fill="#114e57" stroke="#114e57" stroke-width="2" stroke-linejoin="round"/>
        <path d="M45 301Q33 290 39 281Q47 287 45 301" fill="#166466"/>
      </g>
      <path id="pop-cloud" d="M0 0Q2-10 15-9C19-40 50-27 51-15Q66-20 69-7Q82-9 85 0Z"/>
    </defs>
    <rect width="360" height="358" fill="url(#pop-sky)"/>
    <g fill="white" opacity=".48">
      <use href="#pop-cloud" transform="translate(-26 236) scale(1.4)"/>
      <use href="#pop-cloud" transform="translate(265 198) scale(1.4)"/>
      <use href="#pop-cloud" transform="translate(199 257) scale(.6)"/>
      <use href="#pop-cloud" transform="translate(40 163) scale(.7)"/>
    </g>
    <circle cx="252" cy="339" r="41" fill="#fff6bd" opacity=".37"/>
    <circle cx="252" cy="339" r="31" fill="#fffbd3"/>
    <path d="M0 355Q54 345 84 329T121 331Q149 321 166 346L216 353Q303 337 360 320V361H0Z" fill={sea} opacity=".5"/>
    <path d="M0 320Q51 308 96 350Q142 332 162 357H0M260 355L330 328L360 315V355Z" fill="#125574" opacity=".57"/>
    <use href="#pop-isle"/>
    <use href="#pop-isle" transform="translate(360 0) scale(-1 1)"/>
    <use href="#pop-isle" transform="translate(336 111) scale(-.69 .69)"/>
    <path d="M106 269q7-4 12 2 3-9 11-9m-45-20q6-2 10 3 4-6 8-5m142 48q7-5 11 0 1-6 8-8" fill="none" stroke="#193a54" stroke-width="2.5" stroke-linecap="round"/>
    <path fill="url(#pop-sea)" d="M0 356H360V450H0Z"/>
    <path fill="none" stroke="#a7f8ff" opacity=".7" stroke-width="2" stroke-linecap="round" d="M13 366h66m-19 7h33m-84 12h23m83-20h25m143 11h50m-21 7h49m-249 18h34m127 3h20m-67 12h22m-129 8h-19m202-4h56"/>
    <path d="M222 360h60m-54 6h42m-28 7h38m-36 9h17m-16 8h22" stroke="#ffed9b" stroke-width="3" opacity=".75" stroke-linecap="round"/>
    <path d="M0 416Q52 403 96 423T199 429Q322 398 360 409V448H0Z" fill="#1cb8b6" stroke="#9af7ed" stroke-width="3"/>
    <g transform="translate(42 394) rotate(-10) translate(-41 -35)"><Cat size={80}/></g>
    <path d="M0 419Q35 404 90 423T192 439T292 426Q334 414 360 423V448H0Z" fill="#148692" stroke="#c8ffef" stroke-width="4"/>
    <path d="M298 437q23-8 45-7M9 430q22-8 40-5" fill="none" stroke="#67deda" stroke-width="3" stroke-linecap="round"/>
    <path d="M2 356H358" stroke="#112d42" stroke-width="5"/>
    <path d="M2 356H358" stroke="#fff3b9" stroke-width="2.5" stroke-dasharray="8 7"/>
  </g>
}

export function Cannon({ angle }: { angle: number }) {
  return <g transform="translate(180 406)" stroke="#102b45" stroke-width="3.5" stroke-linejoin="round">
    <path fill="#ec7635" d="M-31 36v-8l14-19h34l14 19v8Z"/>
    <rect x="-39" y="31" width="78" height="10" rx="5" fill="#ffcd40"/>
    <g transform={'rotate(' + angle + ')'}>
      <rect x="-16" y="-46" width="32" height="46" rx="8" fill="#ff9045"/>
      <path d="M-9-40v17" stroke="#ffe391" stroke-width="5" stroke-linecap="round"/>
      <rect x="-21" y="-46" width="42" height="12" rx="5" fill="#ffcf48"/>
      <path d="M-15-41H-2" stroke="white" stroke-width="3" stroke-linecap="round"/>
    </g>
    <circle r="27" fill="#e87d33"/><circle r="24" fill="#ffe77a"/>
  </g>
}
