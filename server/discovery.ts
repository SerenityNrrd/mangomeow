import { alphabet } from '../src/lib/mango.js'
import { SKILLS, STAGES } from '../src/lib/skills.js'
import { headTags, mainPages, preview, publicPage, site, storyLink, storyPath, structuredData, type PublicPage } from '../src/lib/share.js'

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const link = (href: string, title: string) => '<a href="' + escape(href) + '">' + escape(title) + '</a>'
const lessons = SKILLS.filter(skill => skill.lesson)
const paths = [
  ...mainPages, ...STAGES.map(s => '/grades?grade=' + s.id),
  ...lessons.map(s => '/try?unit=' + s.id),
  ...(['en', 'fil'] as const).flatMap(lang => alphabet[lang].map(letter => storyLink(letter, lang))),
]

export const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  paths.map(path => '  <url><loc>' + escape(site + path) + '</loc></url>').join('\n') + '\n</urlset>\n'

export const guide = [
  '# MangoMeow', '',
  '> Free English and Filipino lessons for families, from Pre-K through Grade 12. Learners can practise online, save lessons for offline use or print worksheets.', '',
  '## Find a lesson', '',
  ...mainPages.map(path => '- [' + publicPage(new URL(path, site))!.title + '](' + site + path + ')'),
  '', '## Alphabet stories with Shady and Mango', '',
  'Choose a letter, watch the star trace its shape and try the activity. No materials are needed.', '',
  '- [English alphabet, 26 letters](' + site + storyPath + ')',
  '- [Alpabetong Filipino, 28 titik](' + site + storyLink('M', 'fil') + ')',
  '- [All public lesson links](' + site + '/sitemap.xml)', '',
].join('\n')

// This is also the reading view for a family opening the link without JavaScript.
function summary(page: PublicPage) {
  const { story, title, description, path } = page
  const fil = story?.lang === 'fil'
  const parts = ['<main class="page-row compact"><h1>' + escape(title) + '</h1>']
  if (story) {
    parts.push('<p>' + (fil ? 'Basahin ang kuwento o buksan ang JavaScript para mapanood at mapakinggan ito.' :
      'Read the story here or enable JavaScript to watch and listen.') + '</p>')
    for (const cue of story.cues) parts.push('<p>' + escape(cue.text) + '</p>')
    parts.push('<h2>' + (fil ? 'Pumili ng titik' : 'Choose a letter') + '</h2>',
      '<p>' + alphabet[story.lang].map(l => link(storyLink(l, story.lang), l)).join(' · ') + '</p>')
  } else {
    parts.push('<p>' + escape(description) + '</p>')
    if (path.startsWith('/grades') || path === '/curriculum') {
      const grade = new URL(path, site).searchParams.get('grade')
      if (grade) {
        parts.push('<ul>' + lessons.filter(s => s.stage === grade).map(s =>
          '<li>' + link('/try?unit=' + s.id, s.title) + ' · ' + escape(s.sub) + '</li>').join('') + '</ul>')
      } else {
        parts.push('<ul>' + STAGES.map(s => '<li>' + link('/grades?grade=' + s.id, s.title) + '</li>').join('') + '</ul>')
      }
    } else if (path.startsWith('/try?')) {
      parts.push('<p>Enable JavaScript to try this interactive lesson.</p>')
    }
  }
  parts.push('<nav>' + [
    link('/', 'MangoMeow'), link('/grades', fil ? 'Mga aralin' : 'Browse lessons'),
    link(storyPath, 'English alphabet'), link(storyLink('M', 'fil'), 'Alpabetong Filipino'),
    link('/worksheet', fil ? 'Mga pagsasanay' : 'Worksheets'),
  ].join(' · ') + '</nav></main>')
  return parts.join('\n')
}

export function publicHtml(template: string, page: PublicPage, robots: string) {
  const { title, lang } = preview(page)
  const tags = headTags(page).map(([tag, attrs]) => '<' + tag + ' data-share ' +
    Object.entries(attrs).map(([k, v]) => k + '="' + escape(v) + '"').join(' ') + '>')
  tags.push('<script type="application/ld+json" data-share>' + structuredData(page) + '</script>')
  return template.replace('<html lang="en">', '<html lang="' + lang + '">')
    .replace(/<title>[^<]*<\/title>/, () => '<title>' + escape(title) + '</title>')
    .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="' + robots + '">')
    .replace(/<meta name="description"[^>]*>/, () => tags.join('\n  '))
    .replace('<div id="app"></div>', () => '<div id="app"><noscript>' + summary(page) + '</noscript></div>')
}
