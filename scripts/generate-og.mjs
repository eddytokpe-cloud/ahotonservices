#!/usr/bin/env node
/**
 * Génère public/og-image.png (1200 × 630) sans dépendance npm supplémentaire.
 * Le rendu est confié à Chrome ou Edge en mode headless ; les polices, le
 * logo et la photo sont intégrés en data URI pour un rendu hors ligne fidèle.
 *
 * Usage : npm run og [-- chemin-de-sortie.png]
 * Variable facultative : CHROME_PATH=/chemin/vers/chrome
 */
import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUTPUT = resolve(process.argv[2] ?? join(ROOT, 'public', 'og-image.png'))
const WIDTH = 1200
const HEIGHT = 630

function dataUri(relativePath, mime) {
  const bytes = readFileSync(join(ROOT, relativePath))
  return `data:${mime};base64,${bytes.toString('base64')}`
}

function findBrowser() {
  const env = process.env
  const candidates = []
  if (env.CHROME_PATH) candidates.push(env.CHROME_PATH)

  if (process.platform === 'win32') {
    for (const base of [
      env.PROGRAMFILES,
      env['PROGRAMFILES(X86)'],
      env.LOCALAPPDATA,
    ].filter(Boolean)) {
      candidates.push(join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'))
      candidates.push(join(base, 'Microsoft', 'Edge', 'Application', 'msedge.exe'))
    }
    candidates.push(
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    )
  } else if (process.platform === 'darwin') {
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
    )
  } else {
    for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) {
      const probe = spawnSync('which', [name], { encoding: 'utf8' })
      if (probe.status === 0 && probe.stdout.trim()) candidates.push(probe.stdout.trim())
    }
  }

  const found = candidates.find((candidate) => candidate && existsSync(candidate))
  if (!found) {
    throw new Error(
      'Chrome ou Edge introuvable. Installez Chromium ou définissez CHROME_PATH.',
    )
  }
  return found
}

function buildHtml() {
  const fraunces = dataUri(
    'node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2',
    'font/woff2',
  )
  const frauncesItalic = dataUri(
    'node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-italic.woff2',
    'font/woff2',
  )
  const instrument = dataUri(
    'node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2',
    'font/woff2',
  )
  const logo = dataUri('public/ahoton-logo.webp', 'image/webp')
  const photo = dataUri('public/photos/hero-transport.jpg', 'image/jpeg')

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>AHOTON SERVICES — image de partage</title>
<style>
  @font-face {
    font-family: 'Fraunces';
    src: url('${fraunces}') format('woff2');
    font-weight: 100 900;
    font-style: normal;
    font-display: block;
  }
  @font-face {
    font-family: 'Fraunces';
    src: url('${frauncesItalic}') format('woff2');
    font-weight: 100 900;
    font-style: italic;
    font-display: block;
  }
  @font-face {
    font-family: 'Instrument Sans';
    src: url('${instrument}') format('woff2');
    font-weight: 200 800;
    font-style: normal;
    font-display: block;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
  body {
    font-family: 'Instrument Sans', sans-serif;
    color: #13222E;
    background: #FBF8F2;
  }
  .canvas {
    position: relative;
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    display: grid;
    grid-template-columns: 1fr 472px;
    padding: 56px 56px 52px 64px;
    gap: 48px;
    background: #FBF8F2;
  }
  .left {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .plaque {
    height: 64px;
    padding: 8px 12px;
    background: #ffffff;
    border: 1px solid rgba(19, 34, 46, 0.1);
    border-radius: 14px;
    box-shadow: 0 12px 26px -18px rgba(19, 34, 46, 0.4);
    display: grid;
    place-items: center;
  }
  .plaque img { height: 100%; width: auto; object-fit: contain; }
  .brand-copy .name {
    font-size: 19px;
    font-weight: 650;
    letter-spacing: 0.08em;
  }
  .brand-copy .place {
    margin-top: 4px;
    font-size: 12px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: rgba(19, 34, 46, 0.55);
  }
  h1 {
    margin: 44px 0 0;
    font-family: 'Fraunces', serif;
    font-weight: 400;
    font-size: 86px;
    line-height: 1.02;
    letter-spacing: -0.025em;
    color: #13222E;
  }
  h1 .line { display: block; white-space: nowrap; }
  h1 em { font-style: italic; font-weight: 340; color: #0C3F66; }
  .baseline {
    margin: 26px 0 0;
    max-width: 580px;
    font-size: 21px;
    line-height: 1.42;
    color: rgba(19, 34, 46, 0.72);
  }
  .proof {
    margin-top: auto;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .proof .pill {
    padding: 9px 15px;
    border: 1px solid rgba(19, 34, 46, 0.12);
    background: #F4EEE4;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    color: #13222E;
  }
  .proof .dot { width: 7px; height: 7px; border-radius: 999px; background: #F26A1B; }
  .right {
    position: relative;
    border-radius: 32px;
    overflow: hidden;
    background: #F4EEE4;
    box-shadow: 0 34px 80px -40px rgba(19, 34, 46, 0.55);
  }
  .right img.photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .right::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(15, 34, 51, 0.6), transparent 46%);
  }
  .badge {
    position: absolute;
    left: 22px;
    bottom: 22px;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    gap: 9px;
    padding: 11px 16px;
    border-radius: 999px;
    background: rgba(251, 248, 242, 0.94);
    font-size: 14px;
    font-weight: 600;
    color: #13222E;
  }
  .badge .dot { width: 8px; height: 8px; border-radius: 999px; background: #F26A1B; }
</style>
</head>
<body>
  <main class="canvas">
    <section class="left">
      <div class="brand">
        <div class="plaque"><img src="${logo}" alt=""></div>
        <div class="brand-copy">
          <div class="name">AHOTON SERVICES</div>
          <div class="place">Gbodjè · Abomey-Calavi · Bénin</div>
        </div>
      </div>

      <h1>
        <span class="line">Six savoir-faire,</span>
        <span class="line">un seul <em>interlocuteur.</em></span>
      </h1>

      <p class="baseline">
        Rénovation, froid, BTP, transport, santé, services : décrivez votre besoin et recevez un
        message prêt à envoyer sur WhatsApp.
      </p>

      <div class="proof">
        <span class="pill">6 pôles</span>
        <span class="dot"></span>
        <span class="pill">5 questions</span>
        <span class="dot"></span>
        <span class="pill">1 message WhatsApp</span>
      </div>
    </section>

    <aside class="right">
      <img class="photo" src="${photo}" alt="">
      <span class="badge"><span class="dot"></span>Gbodjè, Abomey-Calavi</span>
    </aside>
  </main>
</body>
</html>`
}

function pngSize(path) {
  const buffer = readFileSync(path)
  const signature = buffer.subarray(0, 8).toString('hex')
  if (signature !== '89504e470d0a1a0a') {
    throw new Error(`Le fichier ${path} n’est pas un PNG valide.`)
  }
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
}

function main() {
  const browser = findBrowser()
  const workDir = mkdtempSync(join(tmpdir(), 'ahoton-og-'))
  const profileDir = join(workDir, 'profile')
  const htmlPath = join(workDir, 'og.html')
  mkdirSync(dirname(OUTPUT), { recursive: true })
  writeFileSync(htmlPath, buildHtml(), 'utf8')

  try {
    const result = spawnSync(
      browser,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-extensions',
        '--disable-background-networking',
        '--disable-sync',
        '--metrics-recording-only',
        '--force-device-scale-factor=1',
        `--window-size=${WIDTH},${HEIGHT}`,
        '--virtual-time-budget=1500',
        '--run-all-compositor-stages-before-draw',
        `--user-data-dir=${profileDir}`,
        `--screenshot=${OUTPUT}`,
        pathToFileURL(htmlPath).href,
      ],
      { encoding: 'utf8', timeout: 90_000, windowsHide: true },
    )

    if (result.error) throw result.error
    if (result.status !== 0) {
      throw new Error(
        `Chrome/Edge a échoué (code ${result.status}).\n${result.stderr || result.stdout || ''}`,
      )
    }
    if (!existsSync(OUTPUT)) {
      throw new Error(`Capture introuvable : ${OUTPUT}\n${result.stderr || ''}`)
    }

    const size = pngSize(OUTPUT)
    if (size.width !== WIDTH || size.height !== HEIGHT) {
      throw new Error(
        `Dimensions inattendues : ${size.width}×${size.height} au lieu de ${WIDTH}×${HEIGHT}.`,
      )
    }
    console.log(`Image OG générée : ${OUTPUT} (${size.width}×${size.height})`)
  } finally {
    rmSync(workDir, { recursive: true, force: true })
  }
}

main()
