import { useEffect, useState } from 'preact/hooks'

/** QR code drawn as SVG. The generator (about 20 KB) loads only when a card is shown. */
export function QR({ text, size = 180 }: { text: string; size?: number }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    let live = true
    import('qrcode-generator').then(({ default: qrcode }) => {
      const qr = qrcode(0, 'M')
      qr.addData(text)
      qr.make()
      if (live) setSvg(qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true }))
    }).catch(() => {})
    return () => { live = false }
  }, [text])
  return <div class="qr" style={{ width: size, height: size }} role="img" aria-label="QR code to sign in" dangerouslySetInnerHTML={{ __html: svg }} />
}
