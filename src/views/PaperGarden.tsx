import { lines, revealTime } from '../lib/garden'
import mango from '../../downloads/characters/Mango.svg?raw'
import haley from '../../downloads/characters/Haley.svg?raw'

// The two local character sheets are the same SVGs offered in the teacher kit.
const art = <defs>
  <g dangerouslySetInnerHTML={{__html:mango.slice(mango.indexOf('<defs>'),mango.indexOf('</defs>') + 7)}} />
  <g id="bug-guide" dangerouslySetInnerHTML={{__html:haley.slice(haley.indexOf('<g>'),haley.lastIndexOf('</svg>'))}} />
  <linearGradient id="sky-paper" x2="0" y2="1">
    <stop stop-color="#80d2e1"/><stop offset="1" stop-color="#fff3ca"/>
  </linearGradient>
  <linearGradient id="wing-paper" x2="0.5" y2="1">
    <stop stop-color="#ffcb44"/><stop offset="1" stop-color="#ee5527"/>
  </linearGradient>
  <filter id="paper-edge" x="-25%" y="-25%" width="150%" height="160%" color-interpolation-filters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius="3.6" result="edge"/>
    <feFlood flood-color="#fff9e9"/><feComposite in2="edge" operator="in" result="outline"/>
    <feOffset in="edge" dx="2" dy="5" result="behind"/>
    <feFlood flood-color="#164a42" flood-opacity=".24"/><feComposite in2="behind" operator="in" result="shade"/>
    <feMerge><feMergeNode in="shade"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <g id="paper-mango" filter="url(#paper-edge)"><use href="#mango"/></g>
  <g id="paper-haley" filter="url(#paper-edge)"><use href="#bug-guide"/></g>
  <g id="fold">
    <path d="M0 0Q-66 -80 0 -171Q64 -92 0 0" fill="currentColor"/>
    <path d="M0 0Q-66 -80 0 -171Q-8 -84 0 0" fill="#062f3b" opacity=".2"/>
    <path d="M-1 -38L-21 -69M-3 -62L19 -91M-3 -90L-19 -112" stroke="#fff6ca" fill="none" stroke-width="3" opacity=".45"/>
  </g>
  <g id="fan">
    {[-76,-47,-17,13,44,72].map((angle,i) => <use key={angle} href="#fold" transform={`rotate(${angle}) scale(${i%2 ? .9 : 1})`} style={{color:['#24826b','#006254','#339b76','#89bd53','#14846b','#75b94e'][i]}}/>)}
  </g>
  <g id="garden-flower">
    {[0,72,144,216,288].map(a => <g key={a} transform={`rotate(${a})`}>
      <path d="M-4 0Q-35 -19 -18 -37Q-7 -49 3 -40Q25 -41 19 -22Q21 -8 0 0" fill="currentColor"/>
      <path d="M0 0L1 -39Q23 -37 18 -20Q19 -9 0 0" fill="#942644" opacity=".22"/>
    </g>)}
    <circle r="13" fill="#ffbe2f"/><circle cx="-3" cy="-4" r="6" fill="#fff098"/>
  </g>
  <g id="spark"><path fill="#fff7ac" stroke="#f3aa29" stroke-width="2" d="M0 -24Q3 -3 18 0Q2 4 0 23Q-3 4 -18 0Q-3 -4 0 -24"/></g>
  <g id="cloud">
    <path fill="#7cb6bb" opacity=".48" d="M0 6Q6 -29 46 -24C53 -73 127 -89 147 -42Q202 -54 203 -17Q246 -23 251 7Z"/>
    <path fill="#fffdf2" d="M0 0Q6 -35 46 -30C53 -79 127 -95 147 -48Q202 -60 203 -23Q246 -29 251 1Z"/>
    <path fill="#e5f3e8" d="M24 -1Q105 -28 150 -28Q164 -26 203 -22Q240 -22 251 1Z"/>
  </g>
  <g id="drop"><path d="M0 -21 Q-20 3 -7 10 Q3 16 11 5 Q14 0 0 -21" fill="#1f86ca" stroke="#edffff" stroke-width="3"/><circle cx="4" cy="3" r="3" fill="white"/></g>
  <g id="butter-wing">
    <path fill="#292242" d="M1 -9Q20 -75 93 -101Q139 -119 126 -64Q125 -16 77 6Q129 24 96 64Q35 111 2 20Z"/>
    <path fill="url(#wing-paper)" d="M6 -5Q31 -67 102 -86Q114 -33 65 -6L19 7Q87 -13 91 35Q62 90 9 23Z"/>
    <path fill="none" stroke="#352642" stroke-width="5" d="M6 3Q40 -27 106 -53M52 -24L82 -88M51 -24L99 -23M3 10Q44 14 80 59M47 24L92 19M49 27L43 69M4 2L81 -2"/>
    <path fill="#ffd259" d="M13 12L40 23L34 51ZM58 -31L82 -77L94 -79L95 -48Z"/>
    {[[39,-66],[60,-80],[85,-92],[112,-95],[117,-76],[114,-57],[108,-42],[100,-26],[93,12],[105,26],[101,46],[89,61],[72,71],[52,76],[33,71]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%3===0?4.8:3.1} fill="#fff7d6"/>)}
  </g>
</defs>

const sky = <g>
  <rect width="960" height="480" fill="url(#sky-paper)"/>
  <g transform="translate(749 111)">
    {Array.from({length:16},(_,i)=><path key={i} transform={`rotate(${i*22.5})`} d="M-7 -85L1 -109L8 -85Z" fill="#ffcf48"/>)}
    <circle cy="6" r="74" fill="#568e83" opacity=".3"/><circle r="74" fill="#ffce48"/>
    <path d="M0 -74A74 74 0 0 1 0 74Z" fill="#ffb138"/>
  </g>
  <use href="#cloud" transform="translate(478 124) scale(.74)"/>
  <use href="#cloud" transform="translate(688 167) scale(.93)"/>
  <use href="#cloud" transform="translate(-6 82) scale(.8)"/>
  <path fill="#79c3ac" d="M0 280L118 165L213 248L412 161L514 245L660 190L825 267L960 170V480H0Z"/>
  <path fill="#60ac99" d="M412 161L370 314L514 245ZM118 165L85 305L213 248ZM660 190L590 289L825 267Z"/>
  <path fill="#3d9b7e" d="M0 275Q160 197 386 333Q708 174 960 255V480H0Z"/>
  <path fill="#8aba4f" d="M0 257Q229 267 597 364Q886 237 960 290V480H0Z"/>
  <path fill="#b6d965" d="M0 355Q170 217 550 369Q765 392 960 275V480H0Z"/>
  <use href="#fan" transform="translate(42 350) scale(1.25)"/>
  <use href="#fan" transform="translate(928 323) scale(1.23)"/>
  <use href="#fan" transform="translate(529 419) scale(.85)"/>
  <use href="#garden-flower" style={{color:"#fff7d9"}} transform="translate(528 350) scale(.46)"/>
  <use href="#garden-flower" style={{color:"#fff7d9"}} transform="translate(578 333) scale(.29)"/>
  <use href="#fan" transform="translate(-21 -25) rotate(164) scale(1.16)"/>
  <use href="#fan" transform="translate(979 -19) rotate(193) scale(1.21)"/>
</g>

const fringe = <g>
  <path fill="#126352" d="M0 379Q88 364 176 446Q253 402 384 450Q436 423 521 449Q685 388 743 425Q888 339 960 370V480H0Z"/>
  {[[2,473,1.1],[145,524,.74],[320,526,.58],[529,522,.61],[713,536,.74],[919,502,1.08]].map(([x,y,k])=><use href="#fan" key={x} transform={`translate(${x} ${y}) scale(${k})`}/>)}
  {[[49,421,1],[139,446,.57],[371,461,.47],[656,469,.8],[846,425,.69],[922,405,1.15]].map(([x,y,k],i)=><use href="#garden-flower" key={x} style={{color:['#ff7661','#fff3d0','#ffca37'][i%3]}} transform={`translate(${x} ${y}) scale(${k}) rotate(${i*28})`}/>)}
</g>

// An arched leaf cut through with three bite holes.
const umbrella = <g>
  <path d="M478 157Q517 226 444 371" fill="none" stroke="#325735" stroke-width="14" stroke-linecap="round"/>
  <path d="M478 157Q517 226 444 371" fill="none" stroke="#89b536" stroke-width="6"/>
  <mask id="bites" maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="200">
    <rect width="500" height="200" fill="white"/>
    <g fill="black">
      <ellipse cx="155" cy="128" rx="16" ry="11"/>
      <ellipse cx="296" cy="119" rx="18" ry="15"/>
      <ellipse cx="365" cy="126" rx="12" ry="9"/>
    </g>
  </mask>
  <g mask="url(#bites)">
  <path fill="#417337" d="M32 191Q205 -15 482 163Q253 115 32 191"/>
  <path fill="#96cc3a" stroke="#397a3c" stroke-width="4" d="M31 183Q209 -25 482 160Q352 146 284 173Q179 142 31 183Z
"/>
  <path d="M36 180Q245 77 476 156Q353 142 284 170Q179 139 36 180" fill="#57a83f"/>
  <path fill="none" stroke="#356636" stroke-width="4" d="M32 183Q242 78 482 160M202 128L211 99M239 122L266 95M335 129L326 107M198 132L163 149M251 124L211 155M391 139L362 152"/>
  </g>
</g>

const range = (t:number,a:number,b:number) => Math.max(0,Math.min(1,(t-a)/(b-a)))
const ease = (t:number,a:number,b:number) => { const p=range(t,a,b); return p*p*(3-2*p) }
const hop = (t:number,a:number,b:number) => t<=a || t>=b ? 0 : Math.sin(Math.PI*range(t,a,b))

function Larva({t, scale, x, y, speak}: {t:number;scale:number;x:number;y:number;speak:number}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse rx="124" ry="14" fill="#114a39" opacity=".24"/>
    {Array.from({length:7},(_,i)=>{
      const cx= -93+i*29
      const cy= -28-(i===6?19:0)-16*Math.sin(i*.52)*(1+.8*Math.sin(t*.007-i*.31))
      return <g key={i} transform={`translate(${cx} ${cy})`}>
        <path d={`M-9 5L-13 ${-cy-3}L-4 ${-cy-3}`} stroke="#352038" stroke-width="7" stroke-linecap="round" fill="none"/>
        <circle r="26" fill={i%2?'#84c72c':'#bade39'} stroke="#335333" stroke-width="3.4"/>
        <circle cx="-5" cy="-7" r="7" fill="#ebf77b"/>
        <path fill="#5f9830" d="M-22 8Q0 29 23 4Q21 27 1 25Q-17 24 -22 8"/>
      </g>
    })}
    <g transform={`translate(91 ${-58-6*Math.sin(t*.006)})`}>
      <path d="M-15 -22Q-28 -58 -44 -55M10 -30Q10 -67 29 -61" stroke="#32273f" fill="none" stroke-width="4"/>
      <circle cx="-44" cy="-55" r="7" fill="#e95534"/><circle cx="29" cy="-61" r="7" fill="#e95534"/>
      <circle r="42" fill="#c8e442" stroke="#305532" stroke-width="4"/>
      {[-11,19].map(x=><g key={x}><ellipse cx={x} cy="-8" rx="13" ry="17" fill="#fffbe2"/>
        <ellipse cx={x+2} cy="-6" rx="8" ry="11" fill="#30253d"/><circle cx={x} cy="-10" r="3" fill="white"/>
        <ellipse cx={x*1.65} cy="11" rx="7" ry="5" fill="#fa9173"/></g>)}
      <path d={`M-8 12Q6 ${29+speak*18} 19 12Q6 20 -8 12`} stroke="#30253d" stroke-width="4" fill="#9f3846" stroke-linejoin="round"/>
    </g>
  </g>
}

function Butterfly({t,x,y,s,angle}: {t:number;x:number;y:number;s:number;angle:number}) {
  const width = .63 + .37*Math.cos(t*.018)
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
    <g transform={`scale(${width} 1)`}>
      <use href="#butter-wing"/><use href="#butter-wing" transform="scale(-1 1)"/>
    </g>
    <ellipse cy="7" rx="9" ry="47" fill="#292242"/>
    <path d="M0 -30Q-9 -64 -25 -68M0 -30Q9 -64 25 -68" fill="none" stroke="#292242" stroke-width="4" stroke-linecap="round"/>
    <circle cy="-31" r="15" fill="#292242"/>
    <circle cx="-6" cy="-33" r="3.4" fill="white"/><circle cx="6" cy="-33" r="3.4" fill="white"/>
  </g>
}

function Actors({ t, line, mouth }: { t:number; line:number; mouth:number }) {
  const start = t<21000
  const peeking = start ? 0 : 1-ease(t,56500,59600)
  const tilt = -3+5*hop(t,300,3100)-8*hop(t,10100,11400)+8*hop(t,16600,18000)+4*hop(t,61900,63700)
  const tip = 1.7*Math.sin(.004*t)
  const left = start ? 82 : 54
  const lift = start ? -14*hop(t,6800,8080)+6*hop(t,10550,11080) : -16*hop(t,61000,62200)
  const drip = range(t,10150,10800)
  return <g>
    <g transform={`translate(${left-330*peeking} ${132+lift}) scale(1.72) rotate(${tilt} 106 104)`}>
      <use href="#paper-mango"/>
      {lines[line].who==='Mango' && <ellipse cx="106" cy="118" rx={4+mouth*6} ry={1.6+mouth*5} fill="#742e35" stroke="#2d1c21" stroke-width="1.9"/>}
      {drip>=1 && t<11900 && <g fill="#3daada" opacity=".8">
        <ellipse cx="129" cy={82+range(t,10800,11900)*15} rx="5" ry="8"/>
        <circle cx="118" cy="79" r="3"/><circle cx="140" cy="86" r="3"/>
      </g>}
    </g>
    <g transform={`translate(${513+338*peeking} 147) scale(1.42) rotate(${tip-7*hop(t,3600,6300)} 145 115)`}>
      <use href="#paper-haley"/>
      {lines[line].who==='Haley' && <ellipse cx="149" cy="109" rx={4+mouth*6} ry={2+mouth*6} fill="#8a3640" stroke="#2d1c21" stroke-width="2"/>}
    </g>
    {start && <>
      <g transform={`rotate(${tip} 290 155)`}>
        {umbrella}
        <Larva t={t} scale={.43+.235*ease(t,12000,16000)} x={191+ease(t,4300,15200)*62} y={93} speak={0}/>
      </g>
      {t<10820 && <use href="#drop" transform={`translate(298 ${143+142*drip*drip}) scale(${.4+.6*range(t,7100,10220)})`}/>}
      {t>10620 && t<11700 && <g transform={`translate(401 226) rotate(-10) scale(${hop(t,10620,11700)})`}>
        <text font-size="48" text-anchor="middle" font-weight="900" fill="#154579" stroke="#fff" stroke-width="8" paint-order="stroke">Drip!</text>
      </g>}
      {t>12700 && t<17000 && <path d="M497 86Q431 38 364 73M383 46L361 74L396 78" stroke="#32303f" fill="none" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>}
      {t<3600 && <g transform={`translate(482 ${116+6*Math.sin(t*.008)}) rotate(9)`}>
        <text x="0" y="0" font-size="93" font-weight="900" fill="#943442" stroke="#fffbe3" stroke-width="10" paint-order="stroke">?</text>
        <path d="M-5 -41L-31 -59M60 -35L89 -41M54 -11L76 -3" stroke="#943442" stroke-width="7" stroke-linecap="round"/>
      </g>}
      {t<12500 && <g stroke="#f4ffff" opacity=".68" stroke-width="4" stroke-linecap="round">
        {Array.from({length:32},(_,i)=>{
          const x=(i*211+71)%960,y=(i*73+t*.28)%540-34
          if(x<459 && y>62 || x>550 && y>130) return null
          return <path key={i} d={`M${x} ${y}l-6 15`}/>
        })}
      </g>}
    </>}
  </g>
}

function LeafCloseup({t, mouth, line}: {t:number; mouth:number; line:number}) {
  const cracking = range(t,23100,24900)
  const crawl = ease(t,24800,28000)
  const bites = [26210,27370,28370,29480].filter(s=>t>=s).length
  const growing = .33+.45*ease(t,24400,26500)+.54*ease(t,28000,28600)+.65*ease(t,29200,29990)
  return <g>
    <g transform="rotate(-3 480 300)">
      <path d="M-35 435Q127 209 511 303Q786 207 996 246Q630 596 -35 435Z" fill="#336936"/>
      <path d="M-35 410Q154 188 498 282Q813 225 996 224Q739 511 292 434L-35 410Z" fill="#9acb35"/>
      <path d="M-16 398Q518 410 994 222Q724 451 314 453L-35 427Z" fill="#6ca737"/>
      <path d="M-30 403Q553 398 1000 214M188 394L101 326M360 375L257 288M579 337L495 292M382 381L255 423M604 332L497 421M753 297L662 381" stroke="#407532" stroke-width="7" fill="none"/>
      {[0,1,2,3].slice(0,bites).map(i=><circle key={i} cx={555+i*53} cy={278-i*10} r={25+i*3} fill="#71b090"/>)}
    </g>
    {t<25500 && <g opacity={1-ease(t,24900,25500)} transform={`translate(${365-40*cracking} 217) rotate(${-16*cracking})`}>
      <ellipse cy="115" rx="109" ry="21" fill="#537f33" opacity=".52"/>
      <ellipse cx="0" rx="84" ry="104" fill="#fff6b9" stroke="#e5b148" stroke-width="5"/>
      {[-56,-32,0,32,56].map(x=><path key={x} d={`M0 -101 Q${x*2} -4 0 103`} fill="none" stroke="#e9c065" stroke-width="3.5"/>)}
      <path d="M-61 -49Q-33 -96 10 -85" stroke="white" stroke-width="12" stroke-linecap="round" fill="none"/>
      {cracking>0 && <path d="M55 -73L34 -17L64 -19L35 29L64 22L48 84" stroke="#896134" stroke-width={cracking*9} fill="none"/>}
    </g>}
    {t>24400 && <Larva t={t} x={423+76*crawl} y={313+6*hop(t,26000,26500)} scale={ease(t,24400,25100)*growing} speak={line===7?mouth:0}/>}
    {t>25600 && t<29980 && [26200,27360,28320,29460].map((start,i)=>
      <g key={i} transform={`translate(${i<2?659:225} 148) rotate(${i<2?9:-9}) scale(${hop(t,start-120,start+660)})`}>
        <text fill="#73314a" font-size="49" stroke="#fffdfa" font-weight="900" text-anchor="middle" stroke-width="10" paint-order="stroke">{i<2?'Chomp!':'Bigger!'}</text>
      </g>)}
    <g transform="translate(474 398)">
      <rect x="-192" y="-37" width="384" height="72" rx="12" fill="#fff7d8" stroke="#62482a" stroke-width="3"/>
      <text text-anchor="middle" y="12" font-size="35" fill="#233b35" font-weight="800">{t<25050?'Egg':'Caterpillar · larva'}</text>
    </g>
  </g>
}

function Pupa({ t }: {t:number}) {
  const opening = ease(t,54000,56500)
  return <g opacity={1-ease(t,55500,57300)}>
    <path d="M-30 166Q158 153 469 59Q629 87 754 20L780 -30Q593 45 449 6L-30 91Z" fill="#633e30"/>
    <path d="M-30 120Q210 105 465 38Q624 67 755 6L769 -21Q594 37 454 3L-30 86Z" fill="#985634"/>
    <use href="#fold" transform="translate(385 72) rotate(-115) scale(1.25)" style={{color:"#397f44"}}/>
    <use href="#fold" transform="translate(567 53) rotate(102) scale(1.4)" style={{color:"#559d3d"}}/>
    <g transform={`translate(479 55) rotate(${-4+Math.sin(t*.005)*3})`}>
      <path d="M0 -10L0 63" stroke="#443037" stroke-width="12"/>
      <g transform={`translate(${-opening*72} 0) rotate(${opening*15})`}>
        <path fill="#235947" d="M-4 24Q-65 33 -65 96L-86 151Q-104 271 -4 282Q86 266 91 161L60 86Q58 38 -4 24"/>
        <path fill="#76cf8d" d="M-4 24Q-62 35 -64 97L-81 153Q-101 253 -4 272Q84 263 87 161L60 86Q58 38 -4 24"/>
        <path fill="#338776" d="M-4 24Q-50 142 0 273Q84 257 87 161L60 86Q58 38 -4 24"/>
        <path d="M-64 98Q0 134 67 99M-78 145Q-12 175 80 140M-51 66Q-4 90 54 67" stroke="#185b55" stroke-width="5" fill="none"/>
        <path d="M-65 95Q0 126 65 95" stroke-dasharray="1 16" stroke-linecap="round" stroke="#ffdb5e" stroke-width="10" fill="none"/>
        <path d="M-45 152Q-61 196 -39 225" stroke="#c1edab" stroke-width="12" fill="none" stroke-linecap="round"/>
        <g opacity={ease(t,47800,50000)*(1-ease(t,53900,54800))*.82} transform="translate(1 198) scale(.55 .68)">
          <use href="#butter-wing"/><use href="#butter-wing" transform="scale(-1 1)"/>
        </g>
        {opening>0 && <path d="M45 103L-14 168L45 172L-15 229L28 260" fill="none" stroke="#153e38" stroke-width={opening*15}/>}
      </g>
    </g>
    <g transform="translate(480 396)">
      <rect x="-191" y="-35" width="382" height="68" rx="12" stroke="#614225" stroke-width="3" fill="#fffae0"/>
      <text text-anchor="middle" y="11" font-size="35" font-weight="800" fill="#233b35">Chrysalis · pupa</text>
    </g>
  </g>
}

// All moving parts use the recording's clock, even when seeking backwards or slowing down.
export function PaperGarden({ time, line, still }: {time:number; line:number; still:boolean}) {
  const t = still ? [0,4900,10850,15800,18300,22100,29950,31600,35800,40100,45100,49900,54800,58100,61600,66200,67600][line] : time
  const mouth = still ? 0 : Math.max(0,...lines[line].marks.map(ms=>hop(t,ms-40,ms+230)))
  const up = ease(t,55200,58000)
  const fly = range(t,60150,66230)
  const land = ease(t,63600,66230)
  const flap = t>66230 ? 66230+(t-66230)*.24 : t
  const x = 486+Math.sin(fly*Math.PI*2)*222*(1-land) - 250*land
  const y = 275-56*up - 102*hop(t,60150,64300)+71*land
  const s = ease(t,54700,57200)*(1.26-.59*fly-.25*land)
  const night = hop(t,50400,52400)
  return <svg class="paper-world" viewBox="0 0 960 480" aria-hidden="true" focusable="false">
    {art}{sky}
    {night>0 && <g>
      <rect width="960" height="480" fill="#192752" opacity={night*.93}/>
      <circle cx={55+range(t,50400,52400)*823} cy={205-110*night} r="32" fill="#fff4d0"/>
      {Array.from({length:16},(_,i)=><use href="#spark" key={i} transform={`translate(${(i*79+330)%960} ${50+i*13}) scale(${night*.5})`}/>)}
    </g>}
    {(t<21000 || t>56500) && <Actors t={t} line={line} mouth={mouth}/>}
    {t>=21000 && t<revealTime && <LeafCloseup t={t} line={line} mouth={mouth}/>}
    {t>=revealTime && t<59200 && <Pupa t={t}/>}
    {t>=54700 && <Butterfly t={flap} x={x} y={y} s={s} angle={Math.sin(fly*4*Math.PI)*16+land*6}/>}
    {t>=55700 && t<69500 && [0,1,2,3,4].map(i=><use href="#spark" key={i}
      transform={`translate(${x+(i%2?1:-1)*(102+24*i)*s} ${y+(-94+i*46)*s}) scale(${(.6+.35*Math.cos(t*.01+i))*s})`}/>)}
    {t>=57100 && t<60200 && <g transform="translate(480 397)">
      <rect x="-182" y="-34" width="364" height="68" rx="12" stroke="#614225" stroke-width="3" fill="#fffae0"/>
      <text text-anchor="middle" y="11" font-size="35" font-weight="800" fill="#233b35">Adult butterfly</text>
    </g>}
    {fringe}
  </svg>
}
