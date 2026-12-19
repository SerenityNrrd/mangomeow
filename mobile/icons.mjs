// Compile the site's existing vector icon into the two platforms' resource sizes.
import sharp from 'sharp'
import { readFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

process.chdir(dirname(fileURLToPath(import.meta.url)))
const icon = readFileSync('../public/icon.svg')
const ios = 'ios/App/App/Assets.xcassets'
const android = 'android/app/src/main/res'
async function output(path, size, padding = 0, background = '#ffde82') {
  mkdirSync(dirname(path), { recursive: true })
  const art = await sharp(icon, { density: 500 }).resize(size - padding * 2).png().toBuffer()
  await sharp({ create: { width: size, height: size, channels: 3, background } })
    .composite([{ input: art }]).removeAlpha().png().toFile(path)
}
await output(ios + '/AppIcon.appiconset/AppIcon-512@2x.png', 1024)
for (const [i, suffix] of ['-2', '-1', ''].entries()) {
  await output(ios + '/Splash.imageset/splash-2732x2732' + suffix + '.png', 512 * (i + 1), 200 * (i + 1), '#fffdf5')
}
for (const [density, scale] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
  const prefix = android + '/mipmap-' + density + '/ic_launcher'
  await output(prefix + '_foreground.png', 108 * scale, 22 * scale)
  await output(prefix + '.png', 48 * scale)
  await output(prefix + '_round.png', 48 * scale)
}
await output(android + '/drawable/splash.png', 512, 200, '#fffdf5')
