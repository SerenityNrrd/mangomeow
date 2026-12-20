import { Orb } from './Art'
import css from './whale.css?inline'

// Reuse the exact bubble symbols from the board in the whale's fountain.
export function Whale() {
  return <>
    <style>{css}</style>
    <svg class="win-art" viewBox="0 0 420 304" aria-hidden="true" fill="none" stroke="#102b45" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="whale-skin" x2=".2" y2="1">
          <stop stop-color="#8ae5ff"/><stop offset=".46" stop-color="#50b8ff"/><stop offset="1" stop-color="#4e74e9"/>
        </linearGradient>
        <path id="whale-star" fill="#fff9ae" stroke="none" d="M0-15Q1-2 11 0Q1 2 0 15Q-2 2-11 0Q-2-2 0-15Z"/>
      </defs>
      <g class="wp-stars">
        {[[30,34],[386,19],[91,128],[292,123],[115,14],[41,153],[333,47],[372,191]].map(([x,y]) =>
          <use href="#whale-star" x={x} y={y}/>)}
      </g>
      <g fill="#fff" stroke="none">
        <circle cx="66" cy="48" r="3"/><circle cx="257" cy="25" r="3"/><circle cx="337" cy="117" r="4"/>
        <circle cx="89" cy="22" r="2"/><circle cx="18" cy="118" r="4"/><circle cx="393" cy="76" r="3"/>
      </g>
      <path fill="#7547a0" stroke="none" d="M0 205Q45 159 101 221L297 230Q346 191 368 204Q390 178 420 187V270H0Z"/>
      <path fill="#3885cd" stroke="#befbff" d="M-5 228Q41 208 96 231T204 226T318 230T427 224V310H-5Z"/>
      <g class="wp-spout">
        <path fill="#6de6ff" stroke="#edffff" stroke-width="3" d="M182 122Q186 76 128 86C108 89 116 67 137 70Q170 67 186 92Q168 46 192 49Q209 49 198 91Q221 60 251 74C271 84 255 98 244 90Q205 78 201 126Z"/>
        <path stroke="#fff" d="M190 107Q186 87 163 81M198 101L212 84"/>
      </g>
      {[[59,97,3],[114,48,2],[192,32,1],[277,52,4],[364,85,5]].map(([x,y,n],i) =>
        <g transform={'translate(' + x + ' ' + y + ')'} stroke="none">
          <g class="wp-orb" style={{ '--from': (192-x)+'px', '--rise': (115-y)+'px', animationDelay: i * .09 + 's' }}>
            <g transform={i === 2 ? 'scale(1.42)' : 'scale(1.16)'}><Orb n={n}/></g>
          </g>
          <path class="wp-burst" style={{animationDelay: (.64+i*.09)+'s'}} stroke="#fffaba" stroke-width="5"
            d="M0-19V-30M0 19V30M-19 0H-30M19 0H30M14 14L21 21M-14 14L-21 21M14-14L21-21M-14-14L-21-21"/>
        </g>
      )}
      <g class="wp-whale">
        <g class="wp-tail" transform-origin="286 218">
          <path fill="url(#whale-skin)" d="M260 217Q320 224 326 178Q285 165 301 127Q332 128 344 158Q364 122 397 134Q398 177 350 183Q344 250 264 254Z"/>
          <path stroke="#cefaff" d="M357 159Q368 144 385 143M311 138L319 143"/>
        </g>
        <path fill="url(#whale-skin)" d="M310 216Q307 296 172 281C58 268 47 117 180 111Q272 108 291 201Q294 220 310 216Z"/>
        <path fill="#fff9df" stroke="none" d="M98 234C132 184 204 194 238 229Q266 259 299 244C263 293 132 290 98 234Z"/>
        <path stroke="#9bbed8" stroke-width="3" d="M140 234L151 265M172 235L181 270M204 233L212 266"/>
        <path stroke="#eaffff" stroke-width="8" d="M112 156Q125 137 149 133M163 129L166 128"/>
        <g fill="#ff91ae" stroke="none"><ellipse cx="119" cy="208" rx="16" ry="8"/><ellipse cx="232" cy="208" rx="16" ry="8"/></g>
        <path stroke-width="6" d="M117 191Q130 168 144 190M207 190Q220 168 233 191"/>
        <path fill="#773857" d="M153 198Q176 204 197 198Q177 246 153 198Z"/>
        <path fill="#ff9b99" stroke="none" d="M163 211Q176 205 187 211Q175 228 163 211Z"/>
        <path class="wp-fin" transform-origin="257 218" fill="#5595ee" d="M242 227Q273 267 298 243Q305 234 286 228Q273 222 268 208"/>
        <path fill="#cdfaff" stroke="none" d="M241 151L246 145L251 151L246 157ZM255 163L259 159L263 163L259 167Z"/>
      </g>
      <g class="wp-surf">
        <path fill="#22c9ce" stroke="#efffff" stroke-width="6" d="M-35 257Q0 236 41 255Q14 216 39 224Q65 231 68 254Q72 214 90 229Q104 239 90 259Q137 275 191 258T296 256Q336 270 365 253T455 255V319H-35Z"/>
        <path stroke="#acffff" d="M21 274Q46 263 71 275M222 269Q250 263 277 274M356 276L384 263"/>
        <path fill="#fff9eb" stroke="#102b45" stroke-width="3" d="M-32 282Q12 269 68 290T188 290T314 290T452 280V320H-32Z"/>
      </g>
    </svg>
  </>
}
