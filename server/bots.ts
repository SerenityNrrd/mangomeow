// Keeps MangoMeow out of search engines, AI crawlers and link scrapers: only people who have the link find it.
// Three layers, because each one alone has gaps:
// 1. robots.txt turns every crawler away (well-behaved ones, Google, Bing, OpenAI, Anthropic, Common Crawl, obey it).
// 2. Every response says "do not index, follow, archive, snippet or train on this" (X-Robots-Tag),
//    and the page carries the same as a <meta name="robots"> tag.
// 3. Requests from known crawlers, AI agents, link-preview bots and scripting tools get a 403 with nothing in it.
// A scraper that pretends to be an ordinary browser can still get through; only a sign-in would stop that.
import type { MiddlewareHandler } from 'hono'

export const ROBOTS_TXT = 'User-agent: *\nDisallow: /\n'

export const NO_INDEX = 'noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate, noai, noimageai'

// Names crawlers and AI agents send in their User-Agent. Matched anywhere in it, ignoring case.
const BOTS = [
  // Search engines
  'googlebot', 'googleother', 'google-inspectiontool', 'storebot-google', 'adsbot-google', 'mediapartners-google', 'apis-google', 'feedfetcher-google', 'google-read-aloud', 'google-site-verification',
  'bingbot', 'bingpreview', 'msnbot', 'adidxbot', 'slurp', 'duckduckbot', 'duckassistbot', 'baiduspider', 'yandex', 'sogou', 'exabot', 'seznambot', 'naver', 'yeti', 'applebot', 'petalbot', 'qwantify', 'mojeek', 'coccoc',
  // AI crawlers and assistants
  'gptbot', 'chatgpt-user', 'oai-searchbot', 'claudebot', 'claude-user', 'claude-searchbot', 'claude-web', 'anthropic-ai', 'perplexitybot', 'perplexity-user', 'ccbot', 'bytespider', 'amazonbot', 'meta-externalagent', 'meta-externalfetcher',
  'facebookbot', 'cohere-ai', 'cohere-training-data-crawler', 'diffbot', 'youbot', 'ai2bot', 'imagesiftbot', 'timpibot', 'omgili', 'webzio', 'kangaroo bot', 'img2dataset', 'firecrawl', 'jina', 'mistralai-user', 'duckassist', 'iaskspider', 'pangubot', 'novaact', 'manus',
  // Link previews and social crawlers (they copy the page title, text and pictures)
  'facebookexternalhit', 'facebookcatalog', 'twitterbot', 'linkedinbot', 'slackbot', 'slack-imgproxy', 'discordbot', 'telegrambot', 'whatsapp', 'skypeuripreview', 'pinterest', 'redditbot', 'embedly', 'quora link preview', 'vkshare', 'iframely', 'mastodon',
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

export const lockdown = (): MiddlewareHandler => async (c, next) => {
  c.header('X-Robots-Tag', NO_INDEX)
  if (c.req.path === '/robots.txt') return c.text(ROBOTS_TXT, 200, { 'Cache-Control': 'public, max-age=86400' })
  // The container's own health check (wget) still gets through.
  if (c.req.path !== '/api/health' && isBot(c.req.header('user-agent'))) return c.body(null, 403)
  await next()
  c.header('X-Robots-Tag', NO_INDEX)
}
