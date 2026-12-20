import type { MiddlewareHandler } from 'hono'
import { discoveryEnabled, indexRobots, previewRobots, privateRobots, publicPage, site } from '../src/lib/share.js'

// Public preview and discovery are separate from learner and classroom access.
// A user agent identifies a crawler's purpose. It is never an authentication check.
const previews = [
  'facebookexternalhit', 'facebookcatalog', 'meta-externalfetcher', 'twitterbot', 'linkedinbot', 'slackbot',
  'slack-imgproxy', 'discordbot', 'telegrambot', 'whatsapp', 'skypeuripreview', 'pinterest', 'redditbot',
  'embedly', 'quora link preview', 'vkshare', 'iframely', 'mastodon', 'applebot', 'teamsbot',
]
const search = [
  'googlebot', 'google-inspectiontool', 'googleother', 'bingbot', 'bingpreview', 'duckduckbot', 'slurp',
  'oai-searchbot', 'chatgpt-user', 'claude-searchbot', 'claude-user', 'perplexitybot', 'perplexity-user',
]
const training = ['GPTBot', 'ClaudeBot', 'CCBot', 'Google-Extended', 'Applebot-Extended', 'Meta-ExternalAgent', 'Bytespider']
export const NO_INDEX = privateRobots

export function robotsText(discovery: boolean) {
  const group = (agents: string[], rules: string[]) =>
    [...agents.map(a => 'User-agent: ' + a), ...rules, ''].join('\n') + '\n'
  const publicRules = ['Disallow: /', 'Allow: /$', 'Allow: /?', 'Allow: /grades', 'Allow: /families',
    'Allow: /worksheet$', 'Allow: /games/mango-links$', 'Allow: /games/word-trails$', 'Allow: /games/mango-pairs$', 'Allow: /games/mango-pop$', 'Allow: /resources$', 'Allow: /curriculum$', 'Allow: /privacy$', 'Allow: /try?', 'Allow: /share/']
  return group(training, ['Disallow: /']) + group(previews, publicRules) + (discovery
    ? group(['*'], [...publicRules, 'Allow: /assets/', 'Allow: /type/', 'Allow: /icon.svg', 'Allow: /favicon.svg',
      'Allow: /sitemap.xml', 'Allow: /llms.txt']) + 'Sitemap: ' + site + '/sitemap.xml\n'
    : group(['*'], ['Disallow: /']))
}

// Names crawlers and AI agents send in their User-Agent. Matched anywhere in it, ignoring case.
const BOTS = [
  // Search engines
  'googlebot', 'googleother', 'google-inspectiontool', 'storebot-google', 'adsbot-google', 'mediapartners-google', 'apis-google', 'feedfetcher-google', 'google-read-aloud', 'google-site-verification',
  'bingbot', 'bingpreview', 'msnbot', 'adidxbot', 'slurp', 'duckduckbot', 'duckassistbot', 'baiduspider', 'yandex', 'sogou', 'exabot', 'seznambot', 'naver', 'yeti', 'applebot', 'petalbot', 'qwantify', 'mojeek', 'coccoc',
  // AI crawlers and assistants
  'gptbot', 'chatgpt-user', 'oai-searchbot', 'claudebot', 'claude-user', 'claude-searchbot', 'claude-web', 'anthropic-ai', 'perplexitybot', 'perplexity-user', 'ccbot', 'bytespider', 'amazonbot', 'meta-externalagent', 'meta-externalfetcher',
  'facebookbot', 'cohere-ai', 'cohere-training-data-crawler', 'diffbot', 'youbot', 'ai2bot', 'imagesiftbot', 'timpibot', 'omgili', 'webzio', 'kangaroo bot', 'img2dataset', 'firecrawl', 'jina', 'mistralai-user', 'duckassist', 'iaskspider', 'pangubot', 'novaact', 'manus',
  ...previews, ...search, ...training.map(name => name.toLowerCase()),
  // SEO tools and archives
  'semrushbot', 'ahrefsbot', 'mj12bot', 'dotbot', 'rogerbot', 'screaming frog', 'dataforseobot', 'serpstatbot', 'blexbot', 'barkrowler', 'archive.org_bot', 'ia_archiver', 'heritrix', 'commoncrawl',
  // Scripting tools and headless browsers
  'headlesschrome', 'phantomjs', 'puppeteer', 'playwright', 'selenium', 'scrapy', 'python-requests', 'python-urllib', 'aiohttp', 'httpx', 'curl/', 'wget/', 'libwww', 'go-http-client', 'java/', 'okhttp', 'axios/', 'node-fetch', 'undici', 'httpclient', 'guzzlehttp',
]
// Anything else that calls itself a bot, crawler or spider.
const GENERIC = /bot\b|bot\/|crawl|spider|scrape|archiver|fetcher/i
// Real phones whose names happen to end in "bot".
const PHONES = /\bcubot\b/gi

/** Whether this User-Agent is a crawler, AI agent, link-preview bot or script rather than a person's browser. */
export function isBot(ua: string | undefined): boolean {
  if (!ua || !ua.trim()) return true
  const rest = ua.replace(PHONES, '')
  return BOTS.some(b => rest.toLowerCase().includes(b)) || GENERIC.test(rest)
}

const shareImage = /^\/share\/card-(home|letters|m)\.jpg$/
const assets = /^\/(?:assets\/[^/]+\.(?:js|css|woff2)|type\/[^/]+\.woff2|(?:fav)?icon\.svg)$/

export const lockdown = (discovery = discoveryEnabled): MiddlewareHandler => async (c, next) => {
  const path = c.req.path
  const read = c.req.method === 'GET' || c.req.method === 'HEAD'
  if (read && path === '/robots.txt') return c.text(robotsText(discovery), 200, { 'Cache-Control': 'no-cache' })
  const shared = read && (shareImage.test(path) || !!publicPage(new URL(c.req.url)))
  const discoverable = discovery && read && (shared || assets.test(path) || path === '/sitemap.xml' || path === '/llms.txt')
  const ua = (c.req.header('user-agent') ?? '').toLowerCase()
  if (path !== '/api/health' && isBot(ua)) {
    const previewRequest = shared && previews.some(a => ua.includes(a))
    const searchRequest = discoverable && search.some(a => ua.includes(a))
    if ((!previewRequest && !searchRequest) || training.some(a => ua.includes(a.toLowerCase()))) {
      return c.body(null, 403, { 'X-Robots-Tag': NO_INDEX, 'Cache-Control': 'no-store' })
    }
  }
  await next()
  c.header('X-Robots-Tag', discoverable ? indexRobots : shared ? previewRobots : NO_INDEX)
}
