import type { HelperId } from '../lib/helpers'
import { HelperFace } from './HelperFace'

// Each pose fits the same 300-unit stage. Keep the relative heights and the
// head-to-body ratios, even in the smallest lesson feedback drawing.
const poses = { round: Haley, playful: Z, typing: Zora, badminton: Teo, tiny: Pip, lab: Myles, guide: Yen }

export function HelperCat({ id }: { id: HelperId }) {
  const Pose = poses[id]
  return <g fill="none" stroke="#201c19" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><Pose/></g>
}

function Haley() {
  return (
    <g transform="translate(1 5)">
      <g class="helper-tail" transform-origin="199 223">
        <path fill="#dce2eb" d="M190 216Q245 227 240 170C235 129 268 120 282 140Q291 156 273 157Q260 153 262 174Q268 249 187 231Z"/>
        <path fill="#fff3d5" d="M241 150Q254 119 279 137Q293 154 276 157Q265 154 263 166L256 156L252 161L249 151Z"/>
        <path stroke="#909ab0" stroke-width="4" d="M244 180L258 183M242 192L255 196"/>
      </g>
      {/* Bare paws under the pleated hem. */}
      <path fill="#dce2eb" d="M113 223L121 263Q100 267 105 281Q122 287 143 281L146 225ZM163 224L169 282Q191 288 208 282Q211 267 194 264L190 220Z"/>
      <path stroke="#909ab0" stroke-width="3.4" d="M123 252L131 251M185 254L192 253"/>
      <path stroke-width="2" d="M114 282Q113 277 118 274M124 283Q123 277 128 275M190 284Q191 278 187 275M200 283Q201 276 196 274"/>
      {/* The sleeve, upturned paw and ladybug share a pivot at her shoulder. */}
      <g class="helper-bug" transform-origin="108 148">
        <path fill="#323747" d="M120 129Q107 128 85 151L69 129L43 147Q79 207 116 167Z"/>
        <path fill="#dce2eb" d="M51 151L42 144Q23 142 20 133C14 122 26 113 35 120Q42 112 51 119C54 106 66 110 64 122L67 136Z"/>
        <path stroke-width="2.2" d="M35 120Q26 121 29 131M51 119Q39 119 41 132M55 128Q57 122 64 122"/>
        <path fill="#252936" d="M40 148Q60 145 65 127L76 138Q66 156 51 161Z"/>
        <g transform="translate(42 114) scale(-.82 .82)" stroke-width="3">
          <path d="M-11-5L-15 5M-5-2L-6 6M6-3L9 5M14-4L17 5"/>
          <path fill="#232229" d="M-9-16Q-26-19-26-5Q-26 3-11 0Z"/>
          <path d="M-23-13L-30-20M-17-14L-19-23"/>
          <circle fill="white" stroke="none" cx="-22" cy="-8" r="2.4"/>
          <path fill="#f24b36" d="M-16-2C-18-33 21-33 20-2Q6 5-16-2Z"/>
          <path d="M-5-22Q3-19 4 2"/>
          <g fill="#201c19" stroke="none">
            <circle cx="-8" cy="-10" r="3.2"/><circle cx="8" cy="-15" r="3"/><circle cx="13" cy="-6" r="2.6"/>
          </g>
        </g>
      </g>
      <path fill="#262935" d="M113 190L99 237Q146 251 198 237L186 191Z"/>
      <path stroke="#4e5266" d="M138 203L132 241M151 204L150 242M163 203L168 242"/>
      <path fill="#353949" d="M121 118Q108 125 99 152L103 180L86 237Q100 246 121 247L147 186L155 249Q190 249 212 238L198 185L206 153Q196 113 165 116Z"/>
      <path fill="#d7e8ff" d="M119 116L185 115L148 177Z"/>
      <path fill="#282732" d="M137 139L147 130L156 138L151 144L156 163L148 177L139 163L143 144Z"/>
      <path fill="#fffdf6" d="M119 121L146 131L177 114L166 147L147 135L133 148Z"/>
      <path fill="#494f63" d="M115 123L123 122L147 176L173 119L185 125L188 146L175 145L180 154L147 186L113 157L119 148L109 150Z"/>
      <path stroke-width="2" d="M96 195L116 201L113 208L94 202M180 200L198 195"/>
      <g fill="#939cb5" stroke-width="2">
        <circle cx="132" cy="188" r="3.8"/><circle cx="161" cy="188" r="3.8"/>
        <circle cx="126" cy="205" r="3.8"/><circle cx="162" cy="205" r="3.8"/>
      </g>
      {/* The lens hangs below her grip. */}
      <path fill="#323747" d="M192 128Q217 136 226 195L200 204L186 168"/>
      <path fill="#dce2eb" d="M201 199Q194 208 201 217L218 223Q234 214 226 198Z"/>
      <g transform="translate(169 242) rotate(55)">
        <rect x="-5" y="-82" width="10" height="66" rx="4" fill="#875b37"/>
        <path stroke="#f6bd55" stroke-width="3" d="M-3-77H3M-3-28H3"/>
        <circle r="21" fill="#f6b84a"/>
        <circle r="16" fill="#a8d7e6"/>
      </g>
      <path stroke="#fff" stroke-width="4" d="M158 243Q157 235 167 232"/>
      <path fill="#dce2eb" d="M202 205Q195 209 201 217Q203 223 209 222Q216 229 221 222Q231 220 229 209"/>
      <path stroke-width="2" d="M209 222L206 217M221 222L217 215"/>
      <path fill="#252936" d="M195 192Q214 190 226 183L231 199Q216 207 198 205Z"/>
      <g transform="translate(37 -18) rotate(-5 107 107) scale(1.04)">
        <g class="helper-head" transform-origin="107 139"><HelperFace id="round"/></g>
      </g>
    </g>
  )
}

function Z() {
  return (
    <g transform="translate(19 25)">
      {/* Curled tail and a pair of kicking feet. */}
      <g class="helper-tail" transform-origin="98 190">
        <path fill="#dc9154" d="M105 182C77 207 65 176 56 163C44 144 22 143 13 159C6 173 18 185 30 173C41 163 43 183 54 196C75 219 102 207 115 201Z"/>
        <path fill="#fff3d9" d="M40 150C28 146 17 151 13 159C6 173 18 185 30 173Q34 169 39 172L35 166L41 165L36 159Z"/>
        <path stroke="#91522f" stroke-width="4" d="M49 159L44 164M55 168L50 172"/>
      </g>
      <path fill="#e5a162" d="M106 193Q91 209 70 214L78 235Q103 235 128 213M140 212L151 237L176 231L165 204"/>
      <path fill="#fff5df" d="M87 232Q78 246 60 226Q45 209 60 202Q69 195 77 210L82 214Q80 227 87 232ZM145 231Q161 235 175 223Q190 221 194 238Q193 248 157 248Q144 246 145 231Z"/>
      <path stroke-width="2.3" d="M54 211Q62 208 67 214M59 220Q64 215 71 220M174 247Q177 241 172 237M184 245Q186 238 180 234"/>
      <path fill="#283952" d="M96 181L90 204L117 222L131 209L139 224L174 212L163 174Z"/>
      <path stroke="#76d5cd" stroke-width="3" d="M97 199L116 212M143 215L165 208"/>
      {/* Up in the air, just like his favorite pose. */}
      <g class="helper-punch" transform-origin="69 116">
        <path fill="#e5a162" d="M66 136Q31 119 25 68L49 59Q54 95 85 104Z"/>
        <g class="helper-peace" transform="translate(-26 4) scale(1.28)" stroke-width="2.05">
          <path fill="#fff5df" d="M39 51Q35 47 37 40L39 35L31 25C26 18 34 12 39 19L49 32L47 17C46 10 55 7 57 15L58 32Q64 36 63 44Q62 51 54 56Q45 62 39 51Z"/>
          <path fill="#ffad83" stroke="none" d="M43 49C39 47 43 43 46 45C47 41 52 43 51 47Q50 51 46 53Z"/>
          <path fill="#fff5df" d="M36 39Q32 33 39 33L48 40C53 45 47 49 43 46L36 40C31 37 29 45 34 48L38 51C42 54 46 49 43 46"/>
          <path fill="#fff5df" d="M59 33Q53 29 47 34L44 37C40 42 45 47 50 43L54 40"/>
          <path d="M51 43Q54 46 53 49"/>
        </g>
        <path stroke="#df8123" stroke-width="3.7" d="M6 40L-1 38M9 22L3 15M27 14L26 6"/>
      </g>
      <path fill="#e5a162" d="M173 146Q187 183 225 171L219 146Q203 157 192 131Z"/>
      <path fill="#3568aa" d="M109 117L73 99L53 132Q64 145 84 150L91 146Q75 174 88 190Q130 220 177 191Q186 178 170 165L175 153L181 164L202 143Q190 115 161 115Z"/>
      <path stroke-width="2.2" d="M86 134L91 146M175 153L176 142M61 125L87 141M102 184Q122 191 143 189"/>
      <path stroke="#79c9e7" stroke-width="3.5" d="M65 118Q70 127 79 130M181 154L195 142"/>
      <path fill="#244272" d="M102 120Q131 154 164 120Z"/>
      {/* Original pixel motifs: a star, a kitten and a mango. */}
      <g class="helper-pixels" transform-origin="134 165">
        <g stroke="none">
          <path fill="#ffdb65" d="M106 149H111V155H117V160H111V166H106V160H100V155H106Z"/>
          <path fill="#9ae3c4" d="M122 143H128V149H142V143H148V168H122Z"/>
          <path fill="#19283a" d="M126 154H131V159H126ZM139 154H144V159H139ZM132 161H138V164H132Z"/>
          <path fill="#ffad51" d="M156 151H165V163H161V168H152V157H156Z"/>
          <path fill="#9ae3c4" d="M156 145H161V150H156Z"/>
          <path fill="#aaccef" d="M108 172H116V179H108ZM125 175H132V182H125ZM152 175H159V182H152Z"/>
          <path fill="#ff9271" d="M138 174H146V181H138Z"/>
        </g>
      </g>
      <g transform="translate(21 -15) scale(1.025)">
        <g class="helper-head" transform-origin="107 135">
          <g transform="rotate(-6 107 87)" stroke-width="2.45"><HelperFace id="playful"/></g>
        </g>
      </g>
      {/* Snack in his other paw. */}
      <g transform="rotate(11 216 142)">
        <path fill="#ffb444" d="M190 135H242L239 148Q217 158 194 148Z"/>
        <rect x="189" y="128" width="54" height="12" rx="6" fill="#9a5433"/>
        <path fill="#95cc69" stroke-width="2.4" d="M190 120Q181 129 194 131L203 129L212 134L222 130L235 133Q246 132 241 121Z"/>
        <path fill="#ffc25c" d="M189 123Q189 104 211 102Q212 110 221 107Q222 116 235 111Q242 114 243 123Z"/>
        <path stroke="#fff4c6" stroke-width="2.6" d="M198 116L201 114M208 111L210 112M216 118L219 116"/>
        <path fill="#fff5df" d="M232 142Q240 137 243 145Q250 147 246 155Q243 161 237 161Q234 171 219 172Q205 163 211 153Q212 146 220 150Q220 143 232 142Z"/>
        <path stroke-width="2" d="M220 150L226 154M232 142Q230 147 235 149"/>
      </g>
    </g>
  )
}

function Zora() {
  return (
    <g transform="translate(0 18) scale(.94)">
      {/* High-backed gaming chair. */}
      <path fill="#333449" d="M107 225L84 144Q80 131 100 112L143 77Q158 64 188 66L246 67Q267 67 269 85L266 119L295 147Q305 156 300 174L279 244Z"/>
      <path fill="#191e30" d="M120 189L103 141L159 89L248 87L246 128L278 161L264 207Z"/>
      <path stroke="#f987cd" stroke-width="4" d="M94 134L127 102M98 166L105 190"/>
      <path stroke="#75e4fe" stroke-width="4" d="M261 88L258 122L289 152Q296 158 292 171L283 193"/>
      {/* Gathered hood, dropped sleeves and a zip front. */}
      <path fill="#7085af" d="M131 142C150 113 245 111 263 143Q275 161 250 169Q274 183 276 224L223 246L92 225Q78 161 131 142Z"/>
      <path fill="#a9c8e4" d="M120 162Q150 187 183 161Q215 138 245 164L212 208L207 241L116 224Z"/>
      <path fill="#364261" d="M122 134Q159 122 210 130L241 158Q198 141 162 193Q127 164 109 155Z"/>
      <path fill="#93b6d9" d="M161 190Q184 133 235 130Q258 129 264 146Q241 140 215 165L170 199L166 238L153 235L155 190Z"/>
      <path stroke="#4e638b" stroke-width="3" d="M167 187Q190 152 223 145M143 193L150 201M158 204L156 231"/>
      <path stroke="#b0f0ff" stroke-width="4.3" d="M227 137Q246 130 256 141M195 178L215 162"/>
      <path stroke="#f9aedd" stroke-width="4.2" d="M94 186L107 167M132 172L144 179"/>
      <path stroke-width="2.5" d="M138 185L130 207M183 184L177 214"/>
      <path stroke="#fff7eb" stroke-width="4" d="M131 205L129 211M177 212L176 219"/>
      <g transform="translate(43 2) scale(1.12)">
        <g class="helper-head" transform-origin="107 135">
          <g transform="rotate(-5 107 87)" stroke-width="2.45"><HelperFace id="typing"/></g>
        </g>
      </g>
      {/* Chin tucked into a fingerless glove. */}
      <path fill="#fffcf4" d="M91 219L117 161L137 167Q133 216 113 234L99 235Z"/>
      <path fill="#302f46" d="M108 180L112 156L108 145Q112 136 124 141L141 152Q155 156 147 166L138 181L138 190Z"/>
      <path fill="#fffcf4" d="M109 149Q102 138 113 135Q119 129 124 136Q132 131 136 139Q146 136 148 150L139 155Q126 145 109 149Z"/>
      <path stroke-width="2" d="M113 135L118 141M124 136L127 142M136 139L137 145"/>
      <path stroke="#ff80be" stroke-width="2.7" d="M115 174L132 180"/>
      <path fill="#84a4ca" d="M86 201L129 218L122 239L80 228Z"/>
      {/* A slanted mechanical keyboard. */}
      <g transform="translate(89 217) rotate(7)">
        <path fill="#28263e" d="M0 0H166L188 42L186 52L-15 51L-18 43Z"/>
        <path stroke="#b488fa" stroke-width="3" d="M-11 47L175 47"/>
        <path fill="#ff8dcf" d="M5 6H161L176 40H-9Z"/>
        <path fill="#bbadfb" stroke="none" d="M39 8H104V38H29Z"/>
        <path fill="#6de2fe" stroke="none" d="M100 8H159L172 38H109Z"/>
        <path stroke-width="2.1" d="M3 17H165M-3 28H169M19 7L12 39M39 7L33 39M59 7L56 28M79 7V28M99 7L101 28M119 7L124 39M139 7L146 39"/>
        <path fill="#eee7ff" stroke-width="2.1" d="M51 28H112L115 39H50Z"/>
      </g>
      {/* Right sleeve, watch and tapping paw. */}
      <path fill="#94b7d6" d="M239 164Q270 155 286 198Q295 222 274 233L222 240L213 207L236 199L225 191"/>
      <path stroke="#cff3ff" stroke-width="4" d="M252 168Q269 173 279 198"/>
      <path stroke-width="2.5" d="M237 200L260 196M235 202L250 208"/>
      <g class="helper-keys" transform-origin="242 217">
        <path fill="#fffaf8" d="M255 199L224 204L217 236L270 228Z"/>
        <path fill="#29283e" d="M224 203L242 202L254 232L236 236Z"/>
        <rect x="222" y="203" width="25" height="23" rx="6" transform="rotate(-13 234 214)" fill="#464367"/>
        <path stroke="#77e8fa" stroke-width="2.6" d="M230 214H239M234 210V218"/>
        <path fill="#303149" d="M224 204Q198 195 183 213L185 233L231 233Z"/>
        <path fill="#fffcf5" d="M218 228Q205 210 188 209Q177 208 169 222C159 230 167 240 176 235Q180 244 191 239Q197 244 206 240Q213 244 219 237Z"/>
        <path stroke-width="2.3" d="M176 235Q175 230 181 225M191 239Q188 233 194 228M206 240Q204 235 207 231"/>
      </g>
      {/* Near edge of the screen and a luminous pixel heart. */}
      <path fill="#292c46" d="M13 157L71 166L100 251L36 240Z"/>
      <path fill="#474968" d="M71 166L79 161L108 244L100 251Z"/>
      <path stroke="#f892cd" stroke-width="3" d="M22 167L41 232L82 240"/>
      <g class="helper-pixels" transform-origin="56 201">
        <path fill="#ff89c9" stroke-width="2" d="M40 191H46V186H53V191H59V186H68V191H73V203H68V208H63V214H57V209H51V204H45Z"/>
        <path stroke="#ffe3fe" stroke-width="2.6" d="M46 195L48 198"/>
      </g>
    </g>
  )
}

function Teo() {
  return (
    <g transform="translate(6 0) scale(1.12)" stroke-width="2.65">
      {/* A ringed tail, white sneakers and matching laces. */}
      <g class="helper-tail" transform-origin="146 198">
        <path fill="#f6c580" d="M136 186Q174 212 204 179C226 154 250 164 247 181C246 191 237 194 230 187Q225 181 216 193Q180 230 136 205Z"/>
        <path fill="#654135" d="M209 174C231 155 250 165 247 181Q244 197 230 187Q225 182 219 189L220 182L214 183L216 178Z"/>
        <path stroke="#b87544" stroke-width="4.5" d="M199 187L206 194M187 195L193 202"/>
      </g>
      <path fill="#f6c580" d="M75 194L67 232L92 237L106 199M120 196L135 237L159 228L148 186"/>
      <path fill="#fffdf6" d="M67 213L95 219L90 237L62 234ZM130 217L157 211L163 229L134 236Z"/>
      <path stroke="#db3040" stroke-width="3" d="M71 219L91 223M136 221L154 217"/>
      <path fill="#fffdf6" d="M97 227Q85 231 75 224C61 219 39 227 39 243Q44 249 93 247Q99 240 97 227ZM131 228Q141 232 154 224C170 218 190 228 190 243Q182 249 136 247Q130 242 131 228Z"/>
      <path fill="#ed3443" stroke-width="2.3" d="M95 238L82 237L71 226L61 226L78 242L96 242ZM133 238L146 237L157 226L167 226L150 242L134 242Z"/>
      <path stroke-width="2.1" d="M40 241L95 242M56 226L61 231M50 229L54 234M134 242H189M173 226L168 231M179 229L175 234"/>
      {/* Sports kit and striped wristbands. */}
      <path fill="#263447" d="M75 176L60 202Q76 217 104 213L111 198L119 213Q143 213 164 201L147 173Z"/>
      <path stroke="#fffdf6" stroke-width="2.8" d="M75 190L70 201M148 190L154 200"/>
      <path fill="#f6c580" d="M52 130Q33 157 29 146L11 151Q16 201 68 158L175 155Q195 159 191 126L172 124Q173 144 163 123Z"/>
      <path fill="#fffdf6" d="M13 159Q26 163 37 148L43 157Q37 171 21 171ZM169 142L166 126L189 125L192 141Z"/>
      <path stroke="#db3040" stroke-width="3.4" d="M21 165Q32 165 37 156M172 133L187 132"/>
      <path fill="#ed293b" d="M82 108Q52 110 39 141L62 159L72 149L65 183Q107 199 154 183L149 148L160 158L181 137Q167 110 137 109Z"/>
      <path fill="#b41e34" stroke="none" d="M73 148L85 173L81 181L69 181ZM148 150L140 174L145 182L152 181Z"/>
      <path stroke-width="2" d="M72 149L74 139M149 148L146 136M81 181Q113 189 143 179"/>
      <path stroke="#fff5dc" stroke-width="4" d="M47 138L62 150M160 149L172 137M88 118L110 135L132 118"/>
      <path fill="#fff5dc" stroke="none" d="M99 144H122V149L110 173H102L114 150H99Z"/>
      <g class="helper-head" transform-origin="111 112">
        <g transform="translate(11 -6) scale(.92)" stroke-width="2.65"><HelperFace id="badminton"/></g>
      </g>
      {/* A single wrist pivot keeps the palm, racket and curled fingers together. */}
      <g class="helper-racket" transform-origin="177 141">
        <g transform="translate(181 131) rotate(27)">
          <path fill="#fff7e5" d="M-5 16Q-15 16-17 7Q-23-3-15-12L5-9L12 9Q9 16-5 16Z"/>
          <path stroke-width="5" d="M0-50V24"/>
          <path stroke="#ffcc53" stroke-width="2" d="M0-47V-21"/>
          <path fill="#245e68" d="M-6-23Q0-26 6-23V30Q0 32-6 30Z"/>
          <path stroke="#99e3d8" stroke-width="2.4" d="M-4-20L4-17M-4-14L4-11M-4 12L4 15M-4 18L4 21M-4 24L4 27"/>
          <path fill="#52cdb9" stroke-width="2.5" d="M-6 27Q0 29 6 27L7 32Q0 35-7 32Z"/>
          <g transform="translate(0 -79)">
            <ellipse rx="27" ry="36" fill="#52cdb9"/>
            <ellipse rx="22" ry="30" fill="#fffdf6" stroke-width="1.8"/>
            <path stroke="#41586a" stroke-width="1.25" d="M0 -30V30M-7 -28V28M7 -28V28M-14 -23V23M14 -23V23M-20 0H20M-21 -8H21M-21 8H21M-18 -16H18M-18 16H18M-13 -24H13M-13 24H13"/>
            <path stroke="#fffdf6" stroke-width="2.5" d="M-17 -24Q-12 -32 0 -33"/>
          </g>
          {/* Fingertips hook around the tape. The thumb overlaps the first finger. */}
          <path fill="#fff7e5" d="M-3-12Q-2-16 6-16C15-16 19-11 16-5Q20 0 16 5Q18 13 9 14H0Q-7 14-6 7Q-10 4-8-2Z"/>
          <path stroke-width="2.3" d="M16-5Q10-7 2-5M16 5Q9 3 0 5"/>
          <path fill="#fff7e5" d="M-17 7Q-23-3-15-12C-12-16-7-16-4-12L2-5C6 1 1 6-4 3L-10-1"/>
        </g>
      </g>
      {/* Raised thumb. */}
      <g class="helper-thumb" transform-origin="28 150">
        <path fill="#fff7e5" d="M13 156Q3 144 15 132L22 126Q23 107 31 109Q42 110 37 128Q54 128 50 139Q54 148 47 152Q46 159 35 158Q23 164 13 156Z"/>
        <path stroke-width="2.3" d="M50 139L38 138M47 152L36 149M37 128Q31 128 29 133"/>
      </g>
      {/* A feather shuttle in flight. */}
      <g class="helper-shuttle" transform-origin="33 50">
        <g transform="translate(32 53) rotate(-37)">
          <path fill="#fffdf6" stroke-width="2.4" d="M-7 1L-17 -23Q-16 -30 -9 -27Q-5 -33 0 -29Q5 -33 9 -27Q17 -30 17 -23L7 1Z"/>
          <path stroke-width="1.5" d="M-8 -26L-3 -3M8 -26L3 -3M0 -28V-3M-13 -15H13"/>
          <path fill="#ffd05a" stroke-width="2.3" d="M-8 -4H8V3C8 14 -8 14 -8 3Z"/>
          <path stroke-width="2.6" d="M-7 0H7"/>
        </g>
      </g>
    </g>
  )
}

function Pip() {
  return (
    <g transform="translate(19 61) scale(.92)">
      {/* A curling tail behind the tails of his jacket. */}
      <g class="helper-tail" transform-origin="101 194">
        <path fill="#d98851" d="M108 183C72 218 45 191 38 167C31 144 7 151 14 173C23 204 65 237 113 201Z"/>
        <path fill="#fff0ce" d="M38 167C31 144 7 151 14 173L19 183L26 175L30 178L34 170L40 172Z"/>
        <path stroke="#884326" stroke-width="5" d="M45 185L32 193M54 195L44 203"/>
      </g>
      <path fill="#443750" d="M100 174L92 210H123L132 191L141 210H172L158 174Z"/>
      <path fill="#fff0ce" d="M93 204Q70 206 75 220Q80 226 119 221L123 205ZM141 205L145 221Q187 226 190 219Q194 207 170 203Z"/>
      <path stroke-width="2.1" d="M85 222Q83 216 89 213M96 222Q94 216 100 213M169 222Q171 216 165 213M180 222Q182 216 176 213"/>
      {/* One open paw presents the show. */}
      <g class="helper-wave" transform-origin="58 131">
        <g transform="rotate(-12 41 119)">
          <path fill="#fff0ce" d="M52 134Q33 139 18 119C7 110 15 103 22 108C19 98 28 96 33 105Q38 95 46 111C46 99 58 102 58 117Q63 126 52 134Z"/>
          <path stroke-width="2.1" d="M22 108L30 116M33 105L37 112M46 111Q48 118 44 122"/>
        </g>
        <path fill="#fffaf0" d="M43 139L52 117L68 126L55 146Z"/>
      </g>
      <path fill="#805093" d="M103 115Q85 135 62 120L46 147Q66 164 89 156L80 195Q109 196 131 174Q155 195 185 192L176 157Q201 203 235 175L218 150Q194 158 176 124L151 108Z"/>
      <path fill="#fffaf0" d="M96 115L132 176L163 110Z"/>
      <path fill="#3e3049" d="M99 114L79 132L98 137L91 145L130 176ZM158 111L182 130L162 136L171 143L132 176Z"/>
      <path stroke-width="2.4" d="M89 156L91 147M176 157L175 146M55 148L67 126"/>
      <g fill="#ffce50" stroke-width="2">
        <circle cx="132" cy="151" r="2.6"/><circle cx="132" cy="162" r="2.6"/>
      </g>
      <path fill="#dc4743" d="M128 122Q99 105 103 124L105 137Q107 146 127 133L137 133Q161 146 161 132L161 118Q160 109 137 122Z"/>
      <path stroke-width="2" d="M114 125L124 128L116 132M149 123L139 128L148 131"/>
      <circle fill="#ffce50" cx="132" cy="127" r="9"/>
      <path stroke="#fff7cd" stroke-width="2.3" d="M127 126L130 123"/>
      <g transform="translate(18 -31) scale(1.02)">
        <g class="helper-head" transform-origin="107 135">
          <g transform="rotate(-7 107 87)" stroke-width="2.45"><HelperFace id="tiny"/></g>
        </g>
      </g>
      {/* Film slate with a hinged, striped top. */}
      <g transform="translate(188 112) rotate(-8)">
        <rect width="76" height="58" rx="5" fill="#303142"/>
        <g class="helper-slate" transform-origin="5 5">
          <g transform="rotate(-19 5 6)">
            <rect y="-9" width="77" height="14" rx="3" fill="#303142"/>
            <path fill="#fffaf1" stroke="none" d="M9 -7H18L26 3H17ZM30 -7H39L47 3H38ZM51 -7H60L68 3H59Z"/>
          </g>
        </g>
        <path fill="#fffaf1" stroke="none" d="M16 3H25L17 13H8ZM37 3H46L38 13H29ZM58 3H67L59 13H50Z"/>
        <path stroke="#fffaf1" stroke-width="2" d="M2 16H74M40 26H66M40 35H57M40 44H63"/>
        <path fill="#ffcf50" stroke-width="1.6" d="M22 22L26 31L36 32L29 39L31 49L22 44L13 49L15 39L8 32L18 31Z"/>
        <circle cx="5" cy="4" r="3.5" fill="#b9c8c8" stroke-width="1.8"/>
      </g>
      <path fill="#fff0ce" d="M209 171Q208 163 216 161Q218 153 226 157Q234 151 238 159C248 156 252 173 237 178Q214 187 209 171Z"/>
      <path stroke-width="2.2" d="M216 161L219 167M226 157L228 164M238 159L238 166"/>
      <path fill="#ffcf50" stroke-width="2.4" d="M29 54Q30 69 44 70Q30 71 29 86Q27 71 14 70Q27 69 29 54Z"/>
      <path stroke="#d57e24" stroke-width="3.5" d="M212 51L215 40M222 56L232 48"/>
    </g>
  )
}

function Myles() {
  return (
    <g transform="translate(5 24) scale(.89)">
      <g class="helper-tail" transform-origin="210 226">
        <path fill="#eab474" d="M209 213Q273 239 269 176C265 131 305 145 300 181Q291 270 201 240Z"/>
        <path fill="#694239" d="M269 174C266 136 301 142 300 176L291 172L289 182L279 173L276 181Z"/>
        <path stroke="#a76142" stroke-width="7" d="M268 194L292 201M261 210L279 224"/>
      </g>
      {/* Short legs, yellow laces and a roomy science tee. */}
      <path fill="#ebbe87" d="M128 231L123 264L149 266L155 234ZM185 232L192 266L220 263L211 231Z"/>
      <path fill="#fffaf0" d="M124 249L152 251L149 268L120 265ZM189 251L217 248L222 267L191 267Z"/>
      <path stroke="#7364bd" stroke-width="3" d="M127 255L148 257M194 256L215 254"/>
      <path fill="#6954b8" d="M117 260Q130 258 151 265L150 283Q122 288 93 280Q90 263 117 260ZM190 265Q216 255 228 260Q246 265 245 280Q218 287 191 283Z"/>
      <path fill="#fffdf6" d="M93 274Q117 281 151 276L151 284Q124 290 92 281ZM190 276Q220 280 245 273L246 281Q223 289 190 284Z"/>
      <path stroke="#ffdb65" stroke-width="3.5" d="M112 262L120 269M121 261L129 268M211 268L218 261M221 268L229 262"/>
      <path fill="#2e3856" d="M118 206L112 241L157 249L169 230L182 249L228 240L218 202Z"/>
      <path stroke="#889ecc" stroke-width="3" d="M119 235L151 241M187 241L220 234"/>
      <path fill="#ebbe87" d="M228 159L238 183L218 196L225 213Q277 201 254 154Z"/>
      <path fill="#7658c2" d="M133 128Q103 129 80 153L105 181L118 170Q109 192 110 214Q160 229 228 214Q225 187 219 167L228 178L259 163Q243 130 203 127Z"/>
      <path stroke="#bba2fd" stroke-width="3.5" d="M90 151L107 170M231 169L249 160M119 207Q166 220 216 208"/>
      <path fill="#543e99" d="M137 136Q169 187 202 135Z"/>
      <path stroke-width="2" d="M118 170L121 159M219 167L215 158"/>
      <g transform="translate(169 186)" stroke="#e4fafc" stroke-width="2.4">
        <ellipse rx="26" ry="9"/>
        <ellipse rx="26" ry="9" transform="rotate(60)"/>
        <ellipse rx="26" ry="9" transform="rotate(-60)"/>
        <circle fill="#ffce58" stroke="#3d2b57" stroke-width="1.7" r="6.6"/>
        <circle fill="#9bffef" stroke="none" cx="23" cy="-4" r="3.8"/>
      </g>
      <path fill="#fff2da" d="M237 199Q229 184 215 190C206 193 204 198 208 202Q205 210 214 212Q219 223 230 213Q238 209 237 199Z"/>
      <path stroke-width="2.2" d="M208 202L216 199M214 212L220 207"/>
      {/* Pinched chalk and raised forearm share one elbow. */}
      <g transform="translate(-11 0)">
        <g class="helper-chalk" transform-origin="100 164">
          <path fill="#ebbe87" d="M96 158L112 176Q95 196 68 174Q57 164 54 144L77 136Z"/>
          <path fill="#fff2da" d="M52 148Q40 138 47 125Q54 116 70 123Q84 126 81 145Q71 157 52 148Z"/>
          <path fill="#f4faf9" stroke-width="2.7" d="M39 110L46 104L71 134L64 141Z"/>
          <path fill="#fff2da" d="M56 126Q50 118 60 113C65 110 70 113 71 118Q81 117 81 126Q89 134 81 142L74 146Q64 146 66 138Q59 137 61 131Z"/>
          <path stroke-width="2.5" d="M71 118L66 123M81 126L75 132"/>
          <path fill="#fff2da" d="M46 141C39 127 51 119 62 130Q67 137 56 140"/>
        </g>
        {/* Wireframe cube at the end of the chalk. */}
        <g stroke="#207f80" stroke-width="3.6">
          <path d="M18 71L41 58L67 69L66 94L42 106L18 96ZM18 71L43 83L67 69M43 83L42 106"/>
          <path stroke-width="2.4" stroke-dasharray="3 5" d="M41 62V83L22 94M41 83L62 93"/>
        </g>
      </g>
      <g transform="translate(44 -11) scale(1.18)">
        <g class="helper-head" transform-origin="107 135">
          <g transform="rotate(-4 107 87)" stroke-width="2.45"><HelperFace id="lab"/></g>
        </g>
      </g>
      <g class="helper-bulb" transform-origin="274 62">
        <g transform="translate(274 62) rotate(18)">
          <path stroke="#ed9a17" stroke-width="3.5" d="M0-34V-28M-21-25L-17-20M-31-6L-26-5M-30 12L-24 10M21-25L17-20M31-6L26-5M30 12L24 10"/>
          <path fill="#ffcb43" d="M-9 18Q-9 13-15 8C-27-5-17-22 0-22C17-22 27-5 15 8Q9 13 9 18Z"/>
          <path stroke="#fff7bf" stroke-width="3.7" d="M-13-5Q-12-13-5-15"/>
          <path stroke-width="2" d="M-4 17L-7-1L-2 3L1-2L4 3L8-1L4 17"/>
          <path fill="#c7dfdf" d="M-10 17H10V25L5 31H-5L-10 25Z"/>
          <path stroke-width="2" d="M-9 23L9 21M-7 27L7 25"/>
        </g>
      </g>
    </g>
  )
}

function Yen() {
  return (
    <g transform="translate(0 9)">
      {/* The tip of the tail peeks out behind the map. */}
      <g class="helper-tail" transform-origin="114 206">
        <path fill="#e7a567" d="M120 200Q62 235 36 205C22 188 6 200 13 214Q39 255 122 219Z"/>
        <path fill="#443536" d="M38 207C24 187 6 200 13 214Q20 225 33 230Q31 218 43 212Z"/>
        <path fill="#b86c44" stroke="none" d="M48 216L56 219Q50 224 52 234L44 232Q44 221 48 216ZM66 221L73 221L71 233H63Z"/>
      </g>
      {/* Walking shorts, socks and trainers. */}
      <path fill="#f2b578" d="M107 204L101 246L125 250L137 211M151 212L163 249L187 241L179 203"/>
      <path fill="#fffdf5" d="M100 227L130 233L127 250L96 246ZM157 233L185 226L191 244L161 249Z"/>
      <path stroke="#335ac5" d="M103 234L125 238M162 237L182 232"/>
      <path fill="#fffdf5" d="M97 240Q107 248 125 244Q131 253 126 265Q104 271 71 264Q68 247 97 240ZM163 245Q175 247 189 238Q215 240 218 260Q207 269 164 265Q159 254 163 245Z"/>
      <path fill="#345bcb" stroke-width="2.4" d="M72 258Q102 264 128 259L126 266Q104 271 71 264ZM162 259Q192 262 217 254L218 261Q207 269 164 265Z"/>
      <path stroke-width="2.5" d="M84 246L90 251M92 243L98 248M192 241L187 247M201 243L196 250"/>
      <path fill="#324166" d="M100 181L92 216Q105 226 134 226L141 210L149 226Q176 226 193 214L178 179Z"/>
      <path fill="#51648a" stroke-width="2.5" d="M92 208Q108 217 136 218L134 227Q107 227 90 217ZM146 218Q171 217 191 207L194 216Q171 227 149 227Z"/>
      <path stroke-width="2.2" d="M142 211L146 205M166 192Q170 200 183 202"/>
      {/* The raised forearm ends behind the palm. */}
      <path fill="#f2b578" d="M100 155L93 183Q66 184 71 159L79 138ZM178 157Q206 195 232 150L212 135Q202 150 192 134Z"/>
      <path fill="#fffdf6" d="M109 119L139 116L169 118L185 143L180 155L187 189Q144 202 94 190L102 153L91 143Z"/>
      <path fill="#315ad4" d="M114 120Q101 140 99 161L92 155L71 148Q77 124 105 119ZM166 119Q182 135 181 158L188 162L208 142Q195 120 166 119Z"/>
      <path stroke="#e4f5ff" stroke-width="2.8" d="M78 143L94 149M188 154L201 141"/>
      <path stroke="#a2bedf" stroke-width="2.5" d="M111 187Q145 192 178 184M115 130Q136 160 164 131"/>
      {/* A compass on a fine gold chain. */}
      <path stroke="#b67426" stroke-width="2.8" d="M111 125Q117 150 141 160Q162 151 169 123"/>
      <path stroke="#ffcf54" stroke-width="1.6" d="M111 125Q117 150 141 160Q162 151 169 123"/>
      <circle fill="#ffca50" stroke-width="2.4" cx="141" cy="167" r="11"/>
      <circle fill="#fff9dc" stroke="#bc7726" stroke-width="1.3" cx="141" cy="167" r="7.6"/>
      <path fill="#df5242" stroke="none" d="M145 161L144 169L138 165Z"/>
      <path fill="#1a6668" stroke="none" d="M137 173L144 169L138 165Z"/>
      <g transform="translate(33 -11) scale(0.98)">
        <g class="helper-head" transform-origin="107 135">
          <g transform="rotate(-5 107 87)" stroke-width="2.45"><HelperFace id="guide"/></g>
        </g>
      </g>
      {/* The front toes curl over the near edge of the map. */}
      <g class="helper-map" transform-origin="92 165">
        <g transform="translate(65 170) rotate(8)">
          <path fill="#fff7d5" d="M-41-28L-15-21L11-31L38-24V29L11 22L-15 32L-41 25Z"/>
          <path fill="#86d6bb" stroke="none" d="M-38-24L-15-18L-7-20L-16 1L-33-2L-38 3ZM11-28L35-21V-12L27-5L11-13L1-10ZM14 8L25 8L35 3V25L12 19L3 22Z"/>
          <path fill="#71c6ea" stroke="none" d="M-38 11Q-21 12-11 18Q2 22 4 12L14 4L17-2L24-4Q26 3 16 10C6 17 4 30-13 25L-38 21Z"/>
          <path stroke="#8d8768" stroke-width="2" d="M-15-20V30M11-29V21"/>
          <path stroke="#205761" stroke-width="2.8" stroke-dasharray="3 5" d="M-28 5Q-6 18-6 1C-5-10 3-3 11 0"/>
          <circle fill="#ffd151" stroke-width="2" cx="-28" cy="5" r="4.7"/>
          <path fill="#f5594c" stroke-width="2.2" d="M11 1C6-4 1-9 1-14A10 10 0 1 1 21-14Q21-9 11 1Z"/>
          <circle cx="11" cy="-14" r="3.8" fill="#fffbe6" stroke="none"/>
          <path fill="#fff3d7" d="M41-8C36-15 21-13 22-4Q18 1 22 6C21 17 42 19 46 9Q51 1 41-8Z"/>
          <path stroke-width="2.4" d="M22-4L30-3M22 6L30 6"/>
        </g>
      </g>
      {/* Pole, flag and gripping paw all pivot at the same wrist. */}
      <g class="helper-flag" transform-origin="220 146">
        <g transform="translate(222 141) rotate(7)">
          <path fill="#fff3d7" d="M-12 14Q-22 8-17-5Q-15-14-2-13L10-10L9 10Q2 20-12 14Z"/>
          <path fill="#fabe4d" d="M-3-110H3V35Q0 38-3 35Z"/>
          <circle cy="-112" r="5.8" fill="#ff8860"/>
          <path fill="#ffce43" d="M3-104C20-116 38-98 57-108L46-86L58-69C35-59 24-78 3-65Z"/>
          <path stroke="#fff5bc" stroke-width="2.6" d="M9-101Q19-106 36-101"/>
          <g fill="#174c56" stroke="none" transform="translate(26 -86) rotate(6)">
            <path d="M-10 5C-3-7 4-7 11 5Q14 13 5 11Q0 9-5 11Q-14 13-10 5Z"/>
            <ellipse cx="-11.5" cy="-3" rx="3" ry="4"/>
            <ellipse cx="-4" cy="-9" rx="3.4" ry="4.5"/>
            <ellipse cx="4" cy="-9" rx="3.4" ry="4.5"/>
            <ellipse cx="11.5" cy="-3" rx="3" ry="4"/>
          </g>
          <path fill="#fff3d7" d="M-2-13C5-18 20-14 16-5Q20 0 16 5C18 15 0 17-5 12Q-9 9-7 5Q-11 1-7-5Z"/>
          <path stroke-width="2.3" d="M16-5Q10-7 2-5M16 5Q10 3 1 5"/>
          <path fill="#fff3d7" d="M-17 6Q-22-11-12-15Q-7-17 1-6C5 1-2 6-7 1L-10-2"/>
        </g>
      </g>
    </g>
  )
}
