import { alphabet, storyFor, type Story } from './mango.js'
import { skillById, STAGES, stageOf } from './skills.js'
import type { Lang } from './voice.js'

// Use the public address even when a preview is requested through the deployment host.
export const site = 'https://meow.nrrdy.net'
export const storyPath = '/try?activity=mango'
export const storyLink = (letter: string, lang: Lang) => storyPath +
  (letter === 'A' ? '' : '&letter=' + encodeURIComponent(letter)) + (lang === 'fil' ? '&lang=fil' : '')

const pages = new Map([
  ['/', ['Free lessons in English and Filipino for Pre-K to Grade 12', 'Learn at home with short lessons, printable worksheets and offline practice for Filipino families. No ads, fees or account required.']],
  ['/families', ['How to use MangoMeow at home', 'Get started with a child, choose a grade and save lessons for offline practice in English or Filipino.']],
  ['/grades', ['Browse free lessons by grade', 'Choose a level from Pre-K to Grade 12. Find a subject, try a sample lesson or print a worksheet.']],
  ['/worksheet', ['Printable worksheets and unit tests', 'Find free practice sheets and tests by grade and subject. Print the questions and answer keys separately.']],
  ['/games/mango-pop', ['Mango Pop', 'Fire bubbles with Mango, bounce shots off walls and drop hanging clusters for a big combo. Explore endless islands with charged Burst shots.']],
  ['/games/mango-pairs', ['Mango Pairs', 'Listen to picture cards and match each one to its word in English or Filipino. Collect mangoes in endless untimed memory rounds.']],
  ['/games/word-trails', ['Word Trails with Mango', 'Listen to a word and link touching letters to spell it. Play endless untimed trails in English and Filipino with picture clues and spoken words.']],
  ['/games/mango-links', ['Mango Links', 'Play a number puzzle with Zora. Link matching numbers, double them and collect mangoes at your own pace in English or Filipino.']],
  ['/deped', ['Books and teaching guides', 'Find official Philippine Department of Education textbooks, curriculum guides, activities and teaching schedules by grade.']],
  ['/read/life-cycles', ['Two lives, two cycles · Grade 4 Science', 'Read along in English, draw two life cycles and practise with a five-question quiz in this 30-minute MangoMeow class.']],
  ['/resources', ['Resource kit', 'Download Mango, Jack and the seven MangoMeow helpers as transparent PNGs or SVGs. Find English and Filipino MP3s for stories, words and classroom activities.']],
  ['/curriculum', ['Curriculum and lesson guide by grade', 'Explore the MangoMeow curriculum and find the topics children can practise at each level.']],
  ['/privacy', ['Privacy at MangoMeow', 'Learn how MangoMeow handles learner progress, information stored on a device and optional classroom features.']],
  ['/try?activity=count', ['Count mangoes with MangoMeow', 'Tap each mango once and count along in this free Pre-K maths activity.']],
  ['/try?activity=write', ['Practise writing letters', 'Follow the guide and trace a letter with a finger in this free kindergarten activity.']],
  ['/try?activity=spell', ['Spell a word', 'Listen to a word, then practise spelling it in this free Grade 1 mini lesson.']],
])

export interface PublicPage {
  path: string
  title: string
  description: string
  story?: Story
}

export function letterPage(lang: Lang, letter: string): PublicPage {
  const story = storyFor(lang, letter)
  const title = story.title + (lang === 'fil' ? ` Kasama sina ${story.name} at Jack` : ` Learn with ${story.name} and Jack`)
  const description = lang === 'fil'
    ? `Pakinggan ang tunog ng titik ${letter}. Sundan ang bituin at iguhit sa hangin ang malaking ${letter} at maliit na ${letter.toLowerCase()}.`
    : `Hear the sound of ${letter} in “${story.word}”. Follow the star to trace big ${letter} and little ${letter.toLowerCase()} in the air.`
  return { path: storyLink(letter, lang), title, description, story }
}

// Only known public pages and catalog entries get previews. Never reflect a shared
// query string, learner identifier, invitation or recovery code in metadata.
export function publicPage(url: URL): PublicPage | undefined {
  const { pathname, searchParams: q } = url
  const allowed = (...keys: string[]) => Array.from(q.keys()).every(key =>
    (/^(utm_[a-z_]+|fbclid|gclid|share)$/.test(key) || keys.includes(key)) && q.getAll(key).length === 1)
  let path = pathname
  if (path === '/try') {
    if (q.get('activity') === 'mango' && allowed('activity', 'lang', 'letter')) {
      const letter = q.get('letter') ?? 'A'
      const lang = q.get('lang') ?? (/^(ñ|ng)$/i.test(letter) ? 'fil' : 'en')
      if (lang !== 'fil' && lang !== 'en') return
      const match = alphabet[lang].find(l => l.toLowerCase() === letter.toLowerCase())
      return match ? letterPage(lang, match) : undefined
    }
    if (q.has('unit') && allowed('unit')) {
      const skill = skillById(q.get('unit')!)
      if (!skill?.lesson) return
      return { path: '/try?unit=' + skill.id, title: skill.title + ' · ' + stageOf(skill.stage).title, description: skill.sub }
    }
    if (!allowed('activity')) return
    path += '?activity=' + (q.get('activity') ?? 'count')
  } else if (path === '/grades' && q.has('grade') && allowed('grade')) {
    const stage = STAGES.find(s => s.id === q.get('grade'))
    if (!stage) return
    return { path: path + '?grade=' + stage.id, title: stage.title + ' lessons and practice',
      description: 'Explore free ' + stage.title + ' lessons by subject. Open a sample activity or find a printable practice sheet.' }
  } else if (!allowed()) return
  const entry = pages.get(path)
  return entry && { path, title: entry[0], description: entry[1] }
}

export const mainPages = Array.from(pages.keys())

export function preview(page: PublicPage) {
  const { story, path } = page
  const image = !story ? 'home' : story.letter === 'M' ? 'm' : 'letters'
  const alt = story?.lang === 'fil' ? 'Si Mango na pusang kulay kahel at si Jack na ibon kasama ang ' + (image === 'm' ? 'titik M.' : 'mga titik A, B at C.')
    : 'Mango the orange cat and Jack the yellow bird with ' + (image === 'm' ? 'uppercase and lowercase M.' : image === 'letters' ? 'the letters ABC.' : 'the MangoMeow name.')
  return {
    title: page.title.includes('MangoMeow') ? page.title : page.title + ' | MangoMeow',
    description: page.description, url: site + path, image: site + '/share/card-' + image + '.jpg' + (image === 'letters' ? '?v=2' : ''), alt,
    lang: story?.lang ?? 'en',
  }
}

export function headTags(page: PublicPage) {
  const { title, description, url, image, alt, lang } = preview(page)
  const properties = {
    'og:type': 'website', 'og:site_name': 'MangoMeow', 'og:locale': lang === 'fil' ? 'fil_PH' : 'en_PH',
    'og:title': title, 'og:description': description, 'og:url': url,
    'og:image': image, 'og:image:secure_url': image, 'og:image:type': 'image/jpeg',
    'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': alt,
  }
  const names = {
    description, 'twitter:card': 'summary_large_image', 'twitter:title': title,
    'twitter:description': description, 'twitter:image': image, 'twitter:image:alt': alt,
  }
  const tags: Array<[string, Record<string, string>]> = [['link', { rel: 'canonical', href: url }]]
  for (const [property, content] of Object.entries(properties)) tags.push(['meta', { property, content }])
  for (const [name, content] of Object.entries(names)) tags.push(['meta', { name, content }])
  return tags
}

export function structuredData(page: PublicPage) {
  const { title, description, url, image, lang } = preview(page)
  const reading = page.path === '/read/life-cycles'
  const lesson = reading || page.path.startsWith('/try?')
  const website = { '@type': 'WebSite', name: 'MangoMeow', url: site + '/', inLanguage: ['en', 'fil'] }
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': page.path === '/' ? 'WebSite' : lesson ? 'LearningResource' : page.path.startsWith('/grades') || ['/resources', '/deped'].includes(page.path) ? 'CollectionPage' : 'WebPage',
    name: page.path === '/' ? 'MangoMeow' : title,
    description, url, image, isAccessibleForFree: true,
    inLanguage: reading ? 'en' : page.story ? lang : ['en', 'fil'],
    ...(reading && { educationalLevel: 'Grade 4', learningResourceType: 'Read-along', timeRequired: 'PT30M' }),
    isPartOf: page.path === '/' ? undefined : website,
    ...(page.story && {
      educationalLevel: 'Kindergarten', learningResourceType: 'Animated lesson',
      teaches: page.story.cues[1].text, timeRequired: 'PT' + Math.ceil(page.story.duration) + 'S',
    }),
  }).replace(/</g, '\\u003c')
}

// Public indexing and link previews can be switched independently.
export const discoveryEnabled: boolean = false
export const privateRobots = 'noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate, noai, noimageai'
export const indexRobots = 'index, follow, max-image-preview:large'
export const previewRobots = 'noindex, nofollow, noarchive'
