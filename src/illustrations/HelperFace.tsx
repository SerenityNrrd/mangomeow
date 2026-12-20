import type { HelperId } from '../lib/helpers'

// Mango's original coordinate system and outlines in public/icon.svg. One
// face shape for the whole cast. Each pose positions its own neck pivot.
type Cat = { id: HelperId }
const coats = {
  round:   { fur: '#dce2eb', stripes: '#909ab0', eyes: '#955b41' },
  playful: { fur: '#e5a162', stripes: '#bc6331', eyes: '#91d879' },
  typing:  { fur: '#fcfaf7', stripes: '#b4bad6', eyes: '#76cefa' },
  badminton: { fur: '#f6c580', stripes: '#bc7644', eyes: '#a56b46' },
  tiny:    { fur: '#d98851', stripes: '#9d4d35', eyes: '#e49d41' },
  lab:     { fur: '#ebbe87', stripes: '#b5794b', eyes: '#db9b47' },
  guide:   { fur: '#f2b578', stripes: '#be6b3e', eyes: '#995136' },
}
const cream = '#fff3d5'

export function HelperFace({ id }: Cat) {
  const { fur, stripes, eyes } = coats[id]
  const glasses = id === 'lab' || id === 'tiny'
  const bright = id === 'playful' || id === 'badminton' || id === 'guide'
  return (
    <>
      {id === 'guide' && <path fill="#28242d" d="M68 60Q43 76 51 116L45 137Q70 145 105 130Q138 144 171 137L164 123Q176 78 147 54Z"/>}
      {id === 'typing' && <>
        <path fill="#d9e4fb" d="M109 41Q108 17 129 17Q148 5 157 23Q171 47 145 53Z"/>
        <path stroke="#8587ab" d="M124 35Q121 25 135 19M137 37Q139 24 151 24"/>
        <path fill="#393449" d="M122 33L153 25L156 37L121 42Z"/>
        <path stroke="#83daff" d="M135 31L138 37M142 29L145 35M149 28L152 34"/>
      </>}
      <path fill={fur} d="M63 66Q45 44 38 31Q51 32 76 41Q86 34 103 32L96 38Q107 31 126 30L111 40L126 39L118 44L130 45Q143 40 172 38L152 69Q169 77 161 100L182 114L163 109L172 117L162 116L165 124Q142 118 119 139Q107 151 96 137Q83 119 52 118L55 114L33 123L47 108L33 111L50 99L46 96L52 86L47 87L57 74Z"/>
      <path fill="#ff9573" stroke-width="1.6" d="M49 43Q61 45 74 49Q65 52 62 62ZM140 56L162 45L151 65Q148 57 140 56Z"/>
      <path fill={stripes} stroke="none" d="M85 46Q92 47 98 61Q88 56 85 46M100 44L111 46Q109 54 105 61Q101 54 100 44M117 49L125 48Q122 55 113 60ZM51 105L64 108L47 109ZM157 105L169 109L156 109Z"/>
      <path fill={cream} stroke="none" d="M57 117Q76 102 93 102Q106 92 122 103Q141 105 160 122Q139 119 118 138Q107 149 97 136Q83 119 52 118Z"/>
      <Hair id={id}/>
      <path stroke-width="1.9" d={id === 'round' ? 'M73 62L91 66M124 66L141 62' : 'M74 62Q81 58 88 61M127 62Q134 58 141 62'}/>
      <g fill="#a65d2d" stroke="none">
        <circle cx="79" cy="111" r="1.35"/><circle cx="86" cy="109" r="1.35"/><circle cx="84" cy="115" r="1.35"/>
        <circle cx="133" cy="111" r="1.35"/><circle cx="126" cy="109" r="1.35"/><circle cx="128" cy="115" r="1.35"/>
      </g>
      {glasses && <>
        <path fill="#fffdf6" stroke-width="4" d="M50 71Q74 65 101 71Q106 72 103 82L98 98Q80 99 67 106Q59 107 57 98ZM111 81Q108 72 114 71Q140 66 165 72L158 98Q155 109 147 107Q134 100 116 98Z"/>
        <path stroke-width="4.5" d="M43 71L54 70M104 75Q107 73 111 75M162 72L173 73"/>
      </>}
      {[false, true].map(right => (
        <g key={String(right)} transform={right ? 'translate(214 0) scale(-1 1)' : undefined}>
          {right && id === 'tiny' ? <path stroke-width="3.8" d="M69 91Q84 76 96 90"/> :
          <g class="helper-eyes">
            {!glasses && <ellipse fill="#fffdf6" cx="81" cy="86" rx="17" ry="16.3"/>}
            {/* Both eyes look toward Haley's ladybug, including the mirrored one. */}
            <g transform={id === 'round' ? (right ? 'translate(2 2)' : 'translate(-6 2)') : undefined}>
              {glasses ? <path fill={eyes} stroke-width="1.7" d="M76 101C66 91 72 75 85 75C96 75 102 88 95 97Q86 97 76 101Z"/> :
              <circle fill={eyes} stroke-width="1.6" cx="83" cy="87" r={id === 'round' ? 11.7 : 13}/>}
              <g stroke="none" transform={glasses ? 'translate(3 1)' : undefined}>
                <circle cx="83" cy="87" r="8.6" fill="#201c19"/>
                <circle cx={right ? 86 : 80} cy="83" r="3.4" fill="white"/>
                <circle cx={right ? 79 : 87} cy="90" r="1.4" fill="white"/>
              </g>
            </g>
            {id === 'round' && <path fill={fur} stroke="none" d="M64 70L84 67L98 71L100 81L64 75Z"/>}
            {id === 'round' && <path stroke-width="3.2" d="M60 72Q63 76 70 76L97 80"/>}
            {(id === 'guide' || id === 'typing') && <path stroke-width="2.7" d="M68 76Q62 77 60 71M72 72L67 68"/>}
          </g>}
        </g>
      ))}
      <path class="helper-smile" opacity="0" stroke-width="4" d="M69 91Q82 72 96 89M118 89Q131 72 145 91"/>
      <path fill="#201c19" stroke-width="1.4" d="M100 101Q105 103 111 101L106 108Z"/>
      <path class={bright ? undefined : 'helper-smile'} opacity={bright ? 1 : 0} fill="#ff9983" stroke-width="1.8" d="M96 115Q107 135 117 115Z"/>
      <path fill={cream} stroke-width="2" d={id === 'round' ? 'M106 108L97 115M106 108L115 115' : 'M93 113Q102 121 106 108Q110 121 120 113'}/>
      {!bright && id !== 'round' && <path stroke-width="1.7" d="M103 120Q106 123 109 120"/>}
    </>
  )
}

function Hair({ id }: Cat) {
  switch (id) {
    case 'round': return <>
      {[false, true].map(right => <g key={String(right)} transform={right ? 'translate(214 0) scale(-1 1)' : undefined}>
        <g class="helper-braid" transform-origin="62 110">
          <path fill="#292c3b" d="M60 95Q48 106 57 116Q51 125 60 133Q55 143 65 149Q60 159 71 164Q68 173 77 182Q78 174 82 164Q91 156 82 147Q87 138 78 131Q83 122 75 114Q79 104 70 99Z"/>
          <path stroke-width="2.6" d="M57 116Q69 118 78 131Q68 134 65 149Q73 149 82 163M75 114L66 120M60 133L66 138M82 147L74 152M71 164L76 157"/>
          <path stroke="#565d76" d="M60 121L66 126M72 136L67 142M68 154L72 158"/>
          <path stroke="#99a8c9" stroke-width="3" d="M71 166L82 164"/>
        </g>
      </g>)}
      <path fill="#242939" d="M107 32Q86 23 67 45Q51 61 57 98L67 66Q88 64 98 50L96 58L108 40Q112 62 144 65L154 94Q166 68 145 44Q126 23 107 32Z"/>
      <path stroke="#535c77" stroke-width="3.4" d="M69 56Q79 40 95 38M77 56L88 47M119 38Q138 42 145 56"/>
    </>
    case 'playful': return <>
      <path fill="#3f3031" d="M63 52Q67 43 80 39L77 31L94 34L90 24L104 30L112 21L118 33L132 29L129 37Q146 39 152 60L141 55L139 62L126 54L123 61L113 53L107 62L97 55L91 61L83 54L74 61L73 54Z"/>
      <path stroke="#77534a" stroke-width="2.6" d="M82 46L90 42M98 44L103 39M122 41L128 48"/>
    </>
    case 'badminton': return <>
      <path fill="#3d3030" d="M63 57L76 38L70 34L86 34C100 21 121 23 132 32L141 30L138 38Q149 45 153 59L139 51L137 57L126 49Q108 58 95 56L100 51Q82 61 63 57Z"/>
      <path stroke="#78564d" stroke-width="2.4" d="M90 45Q98 36 116 36M106 44L119 40"/>
    </>
    case 'typing': return <Headset/>
    case 'lab': return <>
      <path fill="#3b3031" d="M62 68Q57 53 69 42Q60 34 66 19Q76 27 90 24L85 16Q97 23 115 22Q139 19 148 38L153 36Q160 55 152 66L139 50Q99 41 82 51L84 46Q71 53 62 68Z"/>
      <path stroke="#78594a" stroke-width="3" d="M74 30Q80 37 99 33M95 29Q119 23 133 34M139 41L145 46"/>
    </>
    case 'guide': return <>
      <path fill="#29252d" d="M110 35Q72 19 57 65L54 95L68 61Q98 58 111 42Q129 60 147 62L158 87Q162 57 145 41Q131 28 110 35Z"/>
      <path stroke="#574c59" stroke-width="3" d="M73 53Q81 41 95 40M88 50L96 45M124 39Q137 40 143 51"/>
    </>
    case 'tiny': return <>
      <path fill="#9d4d31" d="M64 59Q79 31 110 33L123 22L121 34Q136 34 148 55L127 46Q110 59 89 56L96 48Z"/>
      <path stroke="#e5955e" stroke-width="3" d="M90 45L106 39M106 47L118 42"/>
    </>
  }
}

function Headset() {
  return <>
    <path fill="#ccdaef" d="M106 39Q77 25 58 70L64 105L65 131Q48 121 53 103Q59 79 51 63Q73 8 110 31Q145 19 161 67Q151 88 160 108Q167 124 151 132Q157 119 149 103L150 69Q126 65 107 45Q82 67 58 70Z"/>
    <path stroke="#8489ab" stroke-width="2.2" d="M74 52Q83 38 102 37M114 36Q134 38 143 50"/>
    <path stroke="#2f3043" stroke-width="8" d="M45 85Q39 24 107 24Q173 24 169 86"/>
    <path stroke="#a499f2" d="M44 65C55 10 152 10 169 65"/>
    <rect x="30" y="68" width="26" height="40" rx="10" fill="#2d324c"/>
    <rect x="158" y="68" width="26" height="40" rx="10" fill="#2d324c"/>
    <path stroke="#70dffd" stroke-width="5" d="M41 77Q36 87 41 98"/>
    <path stroke="#ff79ba" stroke-width="5" d="M173 77Q178 88 173 98"/>
  </>
}
