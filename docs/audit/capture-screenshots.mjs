import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(__dirname, 'screenshots')

const shots = [
  { name: '01-home-https', url: 'https://revistarafec.com/', fullPage: false },
  { name: '02-home-http-browser-bar', url: 'http://revistarafec.com/', fullPage: false },
  { name: '03-articulo-url-estructura', url: 'https://revistarafec.com/la-tensio-migratoria-explica-la-societat-catalana/miquel-hernandez-valles/', fullPage: false },
  { name: '04-avis-legal-404', url: 'https://revistarafec.com/avis-legal/', fullPage: true },
  { name: '05-wp-login', url: 'https://revistarafec.com/wp-login.php', fullPage: false },
  { name: '06-sitemap-500', url: 'https://revistarafec.com/wp-sitemap.xml', fullPage: true },
  { name: '07-movil-home', url: 'https://revistarafec.com/', viewport: { width: 390, height: 844 }, fullPage: true },
]

await mkdir(outDir, { recursive: true })
const browser = await chromium.launch()
for (const shot of shots) {
  const page = await browser.newPage(shot.viewport ?? { width: 1440, height: 900 })
  try {
    await page.goto(shot.url, { waitUntil: 'networkidle', timeout: 45000 })
    await page.waitForTimeout(1200)
    await page.screenshot({
      path: path.join(outDir, `${shot.name}.png`),
      fullPage: shot.fullPage ?? false,
    })
    console.log('OK', shot.name)
  } catch (err) {
    console.error('FAIL', shot.name, err.message)
  } finally {
    await page.close()
  }
}
await browser.close()
