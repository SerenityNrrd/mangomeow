import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import { helpers } from '../lib/helpers'

declare const __CHARACTER_ART_URLS__: Record<string, string>
const artUrls = __CHARACTER_ART_URLS__

// Story characters and teachers have artwork without joining the learner's helper choices.
const characters = [
  { id: 'mango', name: 'Mango', en: 'Mascot', fil: 'Maskot' },
  { id: 'jack', name: 'Jack', en: 'Bird friend', fil: 'Kaibigang ibon' },
  { id: 'ishtar', name: 'D. R. Ishtar', en: 'Science teacher', fil: 'Guro sa Agham' },
  ...helpers,
] as const
const descriptions: Record<typeof characters[number]['id'], [string, string]> = {
  round: ['A braided gray cat holding a ladybug and a magnifying glass.', 'Abuhing pusang may tirintas, hawak ang isang kulisap at lente.'],
  playful: ['A kitten jumping with a burger and flashing a peace sign.', 'Tumatalong kuting na may hawak na burger at nagpapakita ng peace sign.'],
  typing: ['A white cat in headphones at a colorful keyboard.', 'Puting pusang naka-headphones sa harap ng makulay na keyboard.'],
  badminton: ['A cat in a red jersey standing with a badminton racket and giving a thumbs-up.', 'Nakatayong pusang nakapulang uniporme, hawak ang raketa at nakataas ang hinlalaki.'],
  tiny: ['A winking cat in a bow tie holding a film clapperboard.', 'Kumukindat na pusang may bow tie at hawak na klaketa.'],
  lab: ['A kitten in glasses and an atom T-shirt drawing a cube.', 'Kuting na nakasalamin at may atom sa damit, gumuguhit ng hugis-kahon.'],
  guide: ['A cat carrying a map and a yellow flag with a paw print.', 'Pusang may dalang mapa at dilaw na bandilang may bakas ng paa.'],
  jack: ['A little yellow bird with a tuft of feathers and a cream heart on the belly.', 'Maliit na dilaw na ibon na may palong at hugis-puso sa tiyan.'],
  mango: ['A seated orange tabby with green eyes and black glasses.', 'Nakaupong pusang kulay kahel na may berdeng mata at itim na salamin.'],
  ishtar: ['A white-bearded silver tabby holding an egg in a wooden frame with a striped parachute.',
    'Pusang kulay-pilak na may puting balbas, hawak ang isang itlog sa balangkas na kahoy na may guhit-guhit na parasyut.'],
}

export function CharacterArt() {
  const { lang, tr } = useCopy()
  return <section class="kit-art" aria-labelledby="characters">
    <div class="kit-toolbar">
      <div>
        <h2 class="kit-heading" id="characters" tabIndex={-1}>{tr('Character art', 'Mga larawan ng tauhan')}</h2>
        <p>{tr('Choose a 1200 × 1200 PNG or a scalable SVG. Both have transparent backgrounds.',
          'Pumili ng 1200 × 1200 na PNG o SVG na puwedeng lakihan. Parehong walang background.')}</p>
      </div>
      <a class="btn" href={artUrls['MangoMeow-cats.zip']} download="MangoMeow-cats.zip">
        <Icon n="download" />{tr('Download all (ZIP)', 'I-download lahat (ZIP)')}
      </a>
    </div>
    <ul class="kit-grid" role="list">
      {characters.map(cat => (
        <li key={cat.id}>
          <div class="kit-portrait">
            <img src={artUrls['characters/' + cat.name + '.svg']} width="160" height="160" alt={tr(...descriptions[cat.id])} />
          </div>
          <h3>{cat.name}</h3>
          <p>{cat[lang]}</p>
          <div class="kit-files">
            {['png', 'svg'].map(format => {
              const file = cat.name + '.' + format
              const label = format.toUpperCase()
              return <a key={format} href={artUrls['characters/' + file]} download={'MangoMeow-' + file}
                aria-label={tr('Download ' + cat.name + ' as ' + label, 'I-download si ' + cat.name + ' bilang ' + label)}>
                <Icon n="download" />{label}
              </a>
            })}
          </div>
        </li>
      ))}
    </ul>
  </section>
}
