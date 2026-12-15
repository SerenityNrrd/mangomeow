import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Hono } from 'hono'
import { isBot, lockdown, NO_INDEX } from './bots.js'

const PHONE = 'Mozilla/5.0 (Linux; Android 13; SM-A145F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'

test('people get in; crawlers, AI agents, link previews and scripts do not', () => {
  for (const ua of [PHONE, IPHONE, 'Mozilla/5.0 (Linux; Android 12; Cubot X50) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0']) assert.equal(isBot(ua), false, ua)
  for (const ua of ['Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)', 'CCBot/2.0 (https://commoncrawl.org/faq/)', 'facebookexternalhit/1.1',
    'WhatsApp/2.23.20.0', 'Mozilla/5.0 (compatible; bingbot/2.0)', 'PerplexityBot/1.0', 'curl/8.4.0', 'python-requests/2.31', 'Mozilla/5.0 HeadlessChrome/120.0', 'SomeNewCrawler/1.0', '', undefined]) assert.equal(isBot(ua), true, String(ua))
})

test('every response says noindex, robots.txt says keep out, bots get nothing', async () => {
  const app = new Hono().use('*', lockdown()).get('*', c => c.text('lessons'))
  const robots = await app.request('/robots.txt', { headers: { 'user-agent': 'Googlebot/2.1' } })
  assert.equal(await robots.text(), 'User-agent: *\nDisallow: /\n')
  const bot = await app.request('/learn', { headers: { 'user-agent': 'GPTBot/1.2' } })
  assert.equal(bot.status, 403)
  assert.equal(await bot.text(), '')
  const person = await app.request('/learn', { headers: { 'user-agent': PHONE } })
  assert.equal(await person.text(), 'lessons')
  assert.equal(person.headers.get('x-robots-tag'), NO_INDEX)
  assert.equal((await app.request('/api/health', { headers: { 'user-agent': 'Wget/1.21' } })).status, 200)
})
