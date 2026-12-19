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

// The original pen strokes are transparent. Fit the paper and peach accents
// underneath them in each sketch's own coordinates, leaving the edges clear.
const sketches = {
  bird: {
    width: 176, height: 186,
    paper: 'M31 63Q39 22 66 6L66 16L92 1L86 11Q99 4 110 6L101 17L114 20Q130 35 141 67L147 64Q152 72 156 89L164 75Q181 117 145 136L142 132Q137 147 127 158Q140 162 138 173L132 171L128 176L122 173L123 179L108 169L89 170L78 182L76 177L67 181L70 175L56 178L71 165Q49 152 37 129L31 134Q4 127 7 99L13 88L16 100Q19 75 31 63Z',
    peach: 'M76 87L85 77L98 85L88 105Z M46 96Q54 91 64 96Q55 103 46 96 M109 96Q117 90 127 95Q118 103 109 96',
  },
  round: {
    width: 253, height: 193,
    paper: 'M150 157Q171 146 180 102C189 67 214 37 237 49C253 59 240 87 221 93Q190 105 180 140Q172 160 156 165Z M20 163Q12 109 27 35L14 15L46 15Q80 -3 125 12L155 11L143 31Q176 100 159 155Q183 178 151 182L121 181Q105 189 89 176Q71 189 53 180Q30 193 11 183Q-2 175 20 163Z',
    peach: 'M23 20L37 23L29 31Z M137 21L149 15L142 26Z M37 83Q46 79 53 84Q45 91 37 83 M117 81Q125 75 134 79Q128 88 117 81',
  },
  typing: {
    width: 315, height: 298,
    paper: 'M59 196L58 178Q81 168 89 156Q80 146 73 143Q95 133 99 124L78 127L98 113L89 112L97 103L90 102L106 89L92 93L118 71Q126 60 118 52Q102 43 103 7L143 28Q170 11 208 34L239 7Q251 40 227 60L236 77L255 92L236 88L246 99L240 97L249 124L267 151L258 144L281 190L296 193L309 213L306 219L269 217L276 239Q171 231 76 238L82 212L71 214Q65 222 44 220L40 230L17 234L1 226L8 207L22 206L6 204L21 195L13 193L28 190L25 185L39 190L36 185Z',
    peach: 'M110 17L131 30L117 44Z M220 34L236 19L231 44Z M122 96Q132 90 144 96Q133 104 122 96 M205 99Q215 92 226 97Q218 105 205 99',
  },
  tiny: {
    width: 282, height: 236,
    paper: 'M158 131C185 129 177 96 186 76C203 21 272 14 276 51C272 83 238 46 215 60Q197 65 198 90Q204 135 170 149Z M47 201C13 168 -17 105 45 107L42 83L33 68L54 66L36 10L79 27Q108 18 147 30L173 15L187 25L171 69L181 71L171 104L181 119C214 123 200 175 160 202Q179 204 178 213Q178 229 138 221L75 220Q43 230 33 216Q29 206 47 201Z',
    peach: 'M49 21L72 35L60 47Z M157 38L177 25L167 50Z M65 125Q78 118 89 126Q78 134 65 125 M131 127Q141 118 154 124Q143 132 131 127',
  },
  lab: {
    width: 291, height: 275,
    paper: 'M155 235Q101 230 52 246C-13 264 -11 227 62 233L155 232Z M162 120Q151 105 153 73L164 54L165 10L185 43Q200 39 222 42L237 14Q244 38 245 58L256 68L245 115L282 235Q300 250 258 256L232 257L227 248L199 251Q198 278 165 259L140 258Q132 245 150 241L146 232Q150 141 162 120Z',
    peach: 'M169 24L180 43L168 50Z M226 43L237 25L239 47Z M169 103Q177 98 186 104Q176 111 169 103 M222 104Q232 99 239 104Q229 111 222 104',
  },
}

export type Sketch = keyof typeof sketches | 'tall'

export function Drawing({ name }: { name: Sketch }) {
  if (name === 'tall') return <Cat full size={240} />
  const { width, height, paper, peach } = sketches[name]
  return (
    <svg class={'sketch sketch-' + name} viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
      <path fill="#fffdf6" d={paper} />
      <path fill="#ffbd91" d={peach} />
      <image href={`/sketches/${name}.png`} width={width} height={height} />
    </svg>
  )
}

export function Mango({ size = 42, faded = false }: { size?: number; faded?: boolean }) {
  return (
    <svg class="mango" width={size} height={size} viewBox="0 0 108 108" aria-hidden="true"
      fill="none" stroke="#191b14" stroke-linecap="round" stroke-linejoin="round" style={faded ? { opacity: 0.25 } : undefined}>
      <path fill="#ffd058" stroke-width="2.2" d="M60 26C81 23 95 48 80 73C67 94 30 108 13 96Q6 91 13 78C21 63 14 47 29 33Q41 21 54 27Z" />
      <path fill="#f5a337" stroke="none" d="M75 34Q91 58 71 79Q51 97 22 95C63 87 74 66 75 34" />
      <path stroke="#fff7da" stroke-width="5" d="M30 51Q33 39 44 36M28 61L29 58" />
      <path stroke-width="1.1" d="M13 90C10 83 19 73 17 62M21 51Q24 22 52 26M47 29Q54 31 64 27Q82 30 85 45M14 97Q28 106 52 94M36 96C62 92 99 57 81 39M64 89Q80 78 83 65" />
      <path stroke-width="1" opacity=".72" d="M78 53L84 45M77 61L85 51M73 70L84 57M68 78L82 64M60 86L78 73M52 91L65 83M40 95L50 90M28 98L36 95M23 76L24 75M27 79L28 77" />
      <path fill="#ae7340" stroke-width="1.8" d="M55 27Q59 14 47 8L50 5Q62 12 58 28Z" />
      <path fill="#8fcd91" stroke-width="1.9" d="M58 20C68 2 89 7 102 5Q85 29 58 20Z" />
      <path stroke-width="1.1" d="M57 22Q68 14 91 10M67 16L73 10M74 15L83 18M83 12L90 14M68 21Q85 25 96 12M50 30Q56 33 63 29" />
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
