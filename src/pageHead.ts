import { discoveryEnabled, headTags, indexRobots, preview, previewRobots, privateRobots, publicPage, structuredData } from './lib/share'

// Update metadata on in-app navigation too, including when leaving a public lesson.
export function syncHead(fallback: string, lang: string) {
  const page = publicPage(new URL(location.href))
  document.title = page && (page.story || lang === 'en') ? preview(page).title : fallback
  document.querySelectorAll('head [data-share], head meta[name="description"]').forEach(el => el.remove())
  const robots = document.querySelector<HTMLMetaElement>('head meta[name="robots"]')
  if (robots) robots.content = page ? (discoveryEnabled ? indexRobots : previewRobots) : privateRobots
  if (!page) return
  for (const [tag, attrs] of headTags(page)) {
    const el = document.createElement(tag)
    el.dataset.share = ''
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value)
    document.head.appendChild(el)
  }
  const data = document.createElement('script')
  data.type = 'application/ld+json'
  data.dataset.share = ''
  data.textContent = structuredData(page)
  document.head.appendChild(data)
}
