import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Hono } from 'hono'
import { readFileSync } from 'node:fs'
import { isBot, lockdown, NO_INDEX, robotsText } from './bots.js'
import { publicHtml, sitemap, guide } from './discovery.js'
import { indexRobots, previewRobots, publicPage, site, storyPath } from '../src/lib/share.js'

const PHONE = 'Mozilla/5.0 (Linux; Android 13; SM-A145F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'

test('recognises people, link previews, crawlers, AI agents and scripts', () => {
  for (const ua of [PHONE, IPHONE, 'Mozilla/5.0 (Linux; Android 12; Cubot X50) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0']) assert.equal(isBot(ua), false, ua)
  for (const ua of ['Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)', 'CCBot/2.0 (https://commoncrawl.org/faq/)', 'facebookexternalhit/1.1',
    'WhatsApp/2.23.20.0', 'Mozilla/5.0 (compatible; bingbot/2.0)', 'PerplexityBot/1.0', 'curl/8.4.0', 'python-requests/2.31', 'Mozilla/5.0 HeadlessChrome/120.0', 'SomeNewCrawler/1.0', '', undefined]) assert.equal(isBot(ua), true, String(ua))
})

for (const discover of [false, true]) {
  const app = new Hono().use('*', lockdown(discover)).get('*', c => c.text('page'))
  const get = (path: string, ua: string) => app.request(path, { headers: { 'user-agent': ua } })

  test('public previews and discovery mode ' + discover, async () => {
    const robots = await get('/robots.txt', 'Googlebot/2.1')
    assert.equal(await robots.text(), robotsText(discover))
    assert.equal(robotsText(discover).includes('Sitemap:'), discover)
    for (const ua of ['WhatsApp/2.23.20.0', 'facebookexternalhit/1.1', 'Twitterbot', 'LinkedInBot', PHONE]) {
      for (const path of ['/', '/resources', storyPath, storyPath + '&letter=Ng&lang=fil', '/share/card-m.jpg', '/grades?grade=k']) {
        const r = await get(path, ua)
        assert.equal(r.status, 200, ua + path)
        assert.equal(r.headers.get('x-robots-tag'), discover ? indexRobots : previewRobots)
      }
    }
    for (const ua of ['Googlebot', 'bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'PerplexityBot']) {
      for (const path of ['/', '/sitemap.xml', '/llms.txt', storyPath, '/assets/index-v1.js']) {
        assert.equal((await get(path, ua)).status, discover ? 200 : 403, ua + path)
      }
    }
    for (const ua of ['GPTBot/1.2', 'ClaudeBot', 'CCBot', 'Applebot-Extended', 'SomeNewCrawler/1.0']) {
      assert.equal((await get(storyPath, ua)).status, 403)
    }
    assert.equal((await get('/api/health', 'Wget/1.21')).status, 200)
  })

  test('private routes stay excluded in discovery mode ' + discover, async () => {
    for (const path of ['/learn', '/classroom', '/teacher', '/card?code=abc', '/confirm?token=secret', '/signin', '/api/private',
      '/packs/k-read-week1.json', storyPath + '&token=abc', '/try?unit=unknown', '/worksheet?unit=k-sounds1&key=1']) {
      for (const agent of ['WhatsApp/2.0', 'Googlebot', 'OAI-SearchBot']) {
        const res = await get(path, agent)
        assert.equal(res.status, 403, agent + path)
        assert.equal(await res.text(), '')
      }
      assert.equal((await get(path, IPHONE)).headers.get('x-robots-tag'), NO_INDEX)
    }
  })
}

test('lesson links have useful previews and a readable story without JavaScript', () => {
  const template = readFileSync('index.html', 'utf8')
  const render = (path: string) => publicHtml(template, publicPage(new URL(path, site))!, indexRobots)
  assert.match(render(storyPath), /A is for apple! Learn with Mango and Jack/)
  const html = render(storyPath + '&letter=M&utm_source=DO_NOT_REFLECT')
  assert.match(html, /og:title" content="M is for Mango!/)
  assert.match(html, /og:image" content="https:\/\/meow\.nrrdy\.net\/share\/card-m.jpg"/)
  assert.match(html, /Now trace the little m in the air/)
  assert.doesNotMatch(html, /DO_NOT_REFLECT|noindex/)
  assert.equal(html.match(/<title>/g)?.length, 1)
  const fil = render(storyPath + '&letter=Ng&lang=fil')
  assert.match(fil, /<html lang="fil">/)
  assert.match(fil, /Titik Ng para sa ngiti/)
  assert.match(fil, /Kasama sina Z at Jack/)
  assert.match(html, /Mango the orange cat and Jack the yellow bird/)
  assert.match(fil, /activity=mango&amp;letter=Ng&amp;lang=fil/)
  assert.equal(JSON.parse(fil.match(/application\/ld\+json" data-share>(.*?)<\/script>/)![1])['@type'], 'LearningResource')
})

test('sitemap URLs round-trip to public pages, including all 54 alphabet stories', () => {
  const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].replaceAll('&amp;', '&'))
  assert.equal(new Set(paths).size, paths.length)
  assert.equal(paths.filter(path => path.includes(storyPath)).length, 54)
  for (const path of paths) {
    const page = publicPage(new URL(path))
    assert.ok(page?.description && page.title, path)
    assert.equal(site + page.path, path)
  }
  assert.doesNotMatch(sitemap + guide, /\/(signin|teacher|learn|card|confirm|api|classroom)(?:\b|\?)/)
})
