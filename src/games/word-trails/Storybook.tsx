import { Cat } from '../../Art'
import css from './storybook.css?inline'

export function Storybook({ words }: { words: string[] }) {
  return <>
    <style>{css}</style>
    <svg viewBox="0 0 420 322" class="win-art" aria-hidden="true" fill="none" stroke="#173f37" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <g id="wt-pine">
          <path stroke-width="7" d="M0-20V6"/>
          <path fill="#199678" d="M0-65L-17-34H-10L-26-7Q-2 0 26-7L10-34H17Z"/>
          <path d="M0-46L-8-33M-3-26L-9-16" stroke="#8ff5af" stroke-width="4"/>
        </g>
        <path id="wt-cloud" fill="white" stroke="#82d5d2" d="M0 0Q-7-21 15-20Q36-56 57-22Q78-26 78-6Q93-6 94 2Z"/>
        <path id="wt-twinkle" fill="#ffdf54" d="M0-17Q2-4 14 0Q2 3 0 17Q-3 4-14 0Q-2-5 0-17Z"/>
      </defs>
      <ellipse cx="210" cy="298" rx="190" ry="15" fill="#188772" opacity=".23" stroke="none"/>
      <g class="wb-rainbow" stroke-width="10" stroke-linecap="butt">
        {['#ff7487','#ffad47','#ffe45c','#6fdb89','#7394fb'].map((color,i) =>
          <path d={'M' + (63+9*i) + ' 174 A' + (147-9*i) + ' ' + (147-9*i) + ' 0 0 1 ' + (357-9*i) + ' 174'}
            stroke={color} pathLength="1"/>)}
      </g>
      <g class="wb-cloud">
        <use href="#wt-cloud" x="8" y="100"/><use href="#wt-cloud" x="319" y="68"/>
      </g>
      <g class="wb-hills" transform-origin="210 194">
        <path fill="#73bb99" d="M43 191L120 79L182 163L219 99L256 164L317 101L370 192Z"/>
        <path fill="#fffcdf" d="M95 115L120 79L151 121L124 113L112 125L108 113ZM293 126L317 101L335 132L317 126L308 135L304 125Z"/>
        <path fill="#9bd860" d="M38 193Q79 141 147 164Q224 115 271 159Q336 135 386 196L206 215Z"/>
        <use href="#wt-pine" x="63" y="180"/><use href="#wt-pine" x="336" y="177"/>
        <use href="#wt-pine" transform="translate(104 182) scale(.68)"/>
        <use href="#wt-pine" transform="translate(366 190) scale(.76)"/>
        <path d="M132 190Q129 162 171 164T216 148" stroke="#fff7bd" stroke-width="9" stroke-dasharray="5 12"/>
      </g>
      <g class="wb-explorer" transform-origin="200 189">
        <path fill="#ffad37" d="M177 129Q159 149 166 199L232 197Q242 158 222 129Z"/>
        <path fill="#ff6752" d="M164 133Q196 139 231 128L238 150L213 155L225 171L193 162L167 155Z"/>
        <g transform="translate(132 20)"><Cat size={135}/></g>
        <path fill="#ffad37" d="M186 170Q167 148 154 158Q145 169 166 189L194 190Z"/>
        <path fill="#fff4cf" d="M151 176Q145 158 160 160Q174 151 181 164Q194 165 189 181L186 190L159 187Z"/>
        <path d="M162 161L165 169M177 161L178 170" stroke-width="2.5"/>
        <g class="wb-flag" transform-origin="237 162">
          <path fill="#ffad37" d="M227 158L256 137L270 155L240 177"/>
          <path stroke="#71381e" stroke-width="6" d="M272 185L263 42"/>
          <path fill="#ff704e" d="M263 45L331 63L267 97Z"/>
          <path stroke="none" fill="#fff6b5" d="M286 56L290 63L300 64L293 71L295 79L286 75L279 79L280 70L274 65L282 64Z"/>
          <circle cx="263" cy="41" r="6" fill="#ffe260"/>
          <path fill="#fff3d5" d="M249 143Q252 122 269 128Q283 128 280 140Q286 150 274 155Q253 162 249 143Z"/>
          <path d="M280 140H271M277 132L270 133" stroke-width="2.5"/>
        </g>
      </g>
      <g class="wb-spark">
        <use href="#wt-twinkle" x="49" y="41"/><use href="#wt-twinkle" x="373" y="106"/>
        <use href="#wt-twinkle" transform="translate(87 22) scale(.55)"/><use href="#wt-twinkle" transform="translate(340 20) scale(.55)"/>
      </g>
      <path fill="#118971" d="M16 188Q130 166 210 198Q315 166 404 188L413 297Q300 285 231 310H189Q116 286 7 297Z"/>
      {[false,true].map(right => <g transform={right ? 'translate(420 0) scale(-1 1)' : undefined}>
        <path fill="#ffdfa0" d="M210 203Q119 166 26 188L17 289Q125 280 210 306Z"/>
        <path fill="#fffbed" d="M210 198Q131 167 32 179L23 280Q120 274 210 298Z"/>
        <path stroke="#ffd898" d="M41 184L34 268M199 206V284"/>
      </g>)}
      {words.map((word,i) => <g class="wb-word" style={{animationDelay: .42+i*.18+'s'}}>
        <text x={i < 3 ? 117 : 303} y={215+28*(i%3)} text-anchor="middle"
          fill="#153f3e" stroke="none" font-size="24" font-weight="800">{word}</text>
      </g>)}
      <path fill="#ff6a57" d="M333 278L335 312L346 302L359 310L357 278Z"/>
    </svg>
  </>
}
