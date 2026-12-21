#!/usr/bin/env node
/**
 * Génère public/og-image.png (1200 × 630) sans dépendance npm supplémentaire.
 * Le rendu est confié à Chrome ou Edge en mode headless ; les polices et le
 * logo sont intégrés en data URI pour un rendu hors ligne fidèle.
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
  const anton = dataUri('node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2', 'font/woff2')
  const instrument = dataUri(
    'node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2',
    'font/woff2',
  )
  const mono = dataUri(
    'node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2',
    'font/woff2',
  )
  const logo = dataUri('public/ahoton-logo.webp', 'image/webp')

  const poles = [
    ['01', 'Rénovation & entretien'],
    ['02', 'Froid & climatisation'],
    ['03', 'BTP & immobilier'],
    ['04', 'Transport & logistique'],
    ['05', 'Santé & bureautique'],
    ['06', 'Services & accompagnement'],
  ]

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>AHOTON SERVICES — image de partage</title>
<style>
  @font-face {
    font-family: 'Anton';
    src: url('${anton}') format('woff2');
    font-weight: 400;
    font-style: normal;
    font-display: block;
  }
  @font-face {
    font-family: 'Instrument Sans';
    src: url('${instrument}') format('woff2');
    font-weight: 200 800;
    font-style: normal;
    font-display: block;
  }
  @font-face {
    font-family: 'IBM Plex Mono';
    src: url('${mono}') format('woff2');
    font-weight: 500;
    font-style: normal;
    font-display: block;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
  body {
    font-family: 'Instrument Sans', sans-serif;
    color: #071E33;
    background: #FBF9F5;
  }
  .canvas {
    position: relative;
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    display: grid;
    grid-template-columns: 1fr 428px;
    background-color: #FBF9F5;
    background-image:
      linear-gradient(rgba(0, 60, 112, 0.055) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0, 60, 112, 0.055) 1px, transparent 1px);
    background-size: 36px 36px;
  }
  .ribbon {
    position: absolute;
    inset: 0 0 auto 0;
    height: 12px;
    background: #F96400;
    z-index: 5;
  }
  .left {
    position: relative;
    padding: 54px 44px 42px 64px;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 18px;
  }
  .plaque {
    width: 108px;
    height: 82px;
    padding: 8px;
    background: #ffffff;
    border: 1px solid rgba(7, 30, 51, 0.16);
    box-shadow: 5px 5px 0 0 rgba(0, 60, 112, 0.12);
    display: grid;
    place-items: center;
  }
  .plaque img { width: 100%; height: 100%; object-fit: contain; }
  .brand-copy .name {
    font-family: 'Anton', sans-serif;
    font-size: 26px;
    line-height: 1;
    letter-spacing: 0.035em;
  }
  .brand-copy .place {
    margin-top: 8px;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 12px;
    letter-spacing: 0.13em;
    text-transform: uppercase;
    color: rgba(7, 30, 51, 0.66);
  }
  h1 {
    margin: 28px 0 0;
    font-family: 'Anton', sans-serif;
    font-weight: 400;
    font-size: 97px;
    line-height: 0.91;
    letter-spacing: 0.004em;
    text-transform: uppercase;
    color: #003C70;
  }
  h1 .line { display: block; white-space: nowrap; }
  h1 .accent { color: #F96400; }
  .baseline {
    margin: 24px 0 0;
    max-width: 600px;
    font-size: 22px;
    line-height: 1.38;
    font-weight: 500;
    color: rgba(7, 30, 51, 0.82);
  }
  .baseline strong { color: #071E33; font-weight: 700; }
  .proof {
    margin-top: auto;
    display: flex;
    align-items: center;
    gap: 12px;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 13px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #003C70;
  }
  .proof .pill {
    padding: 8px 11px 7px;
    border: 1px solid rgba(0, 60, 112, 0.32);
    background: rgba(255, 255, 255, 0.72);
  }
  .proof .dot { width: 7px; height: 7px; border-radius: 999px; background: #F96400; }
  .side {
    position: relative;
    overflow: hidden;
    background: #003C70;
    color: #FBF9F5;
    padding: 55px 40px 40px 44px;
    display: flex;
    flex-direction: column;
  }
  .side::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(251, 249, 245, 0.07) 1px, transparent 1px),
      linear-gradient(90deg, rgba(251, 249, 245, 0.07) 1px, transparent 1px);
    background-size: 36px 36px;
  }
  .thread {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .watermark {
    position: absolute;
    right: -18px;
    bottom: -72px;
    font-family: 'Anton', sans-serif;
    font-size: 310px;
    line-height: 1;
    color: rgba(251, 249, 245, 0.055);
    transform: rotate(-6deg);
    letter-spacing: -0.02em;
  }
  .side-kicker {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 12px;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: #F96400;
    padding-bottom: 15px;
    border-bottom: 1px solid rgba(251, 249, 245, 0.24);
  }
  .side-kicker .count { color: rgba(251, 249, 245, 0.68); }
  .pole-list {
    position: relative;
    list-style: none;
    margin: 14px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
  }
  .pole-list li {
    display: grid;
    grid-template-columns: 38px 1fr;
    align-items: baseline;
    gap: 10px;
    padding: 13px 0 12px;
    border-bottom: 1px solid rgba(251, 249, 245, 0.17);
  }
  .pole-list .num {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 13px;
    color: #F96400;
    letter-spacing: 0.05em;
  }
  .pole-list .label {
    font-size: 22px;
    line-height: 1.14;
    font-weight: 650;
    color: #FBF9F5;
    letter-spacing: -0.01em;
  }
  .side-foot {
    position: relative;
    margin-top: auto;
    padding-top: 18px;
    display: flex;
    align-items: center;
    gap: 12px;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 12px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: rgba(251, 249, 245, 0.78);
  }
  .side-foot .arrow {
    color: #F96400;
    font-size: 16px;
    line-height: 1;
  }
</style>
</head>
<body>
  <main class="canvas">
    <div class="ribbon"></div>
    <section class="left">
      <div class="brand">
        <div class="plaque"><img src="${logo}" alt=""></div>
        <div class="brand-copy">
          <div class="name">AHOTON SERVICES</div>
          <div class="place">Gbodjè · Abomey-Calavi · Bénin</div>
        </div>
      </div>

      <h1>
        <span class="line">Six pôles.</span>
        <span class="line">Un seul <span class="accent">fil.</span></span>
      </h1>

      <p class="baseline">
        Décrivez votre besoin en <strong>cinq questions</strong>. L’assistant prépare un message
        clair, prêt à envoyer sur <strong>WhatsApp</strong>.
      </p>

      <div class="proof">
        <span class="pill">5 questions</span>
        <span class="dot"></span>
        <span class="pill">1 message WhatsApp</span>
      </div>
    </section>

    <aside class="side">
      <svg class="thread" viewBox="0 0 428 630" fill="none" aria-hidden="true">
        <path d="M 18 660 C 32 594, 4 548, 16 488 S 32 420, 16 360 S 4 292, 18 232 S 30 164, 16 108 S 8 42, 22 -20" stroke="#F96400" stroke-width="8" stroke-linecap="round"/>
        <path d="M -12 612 C 64 590, 140 606, 214 584 S 336 570, 440 596" stroke="#2B86D1" stroke-width="5" stroke-linecap="round" opacity="0.6"/>
        <circle cx="18" cy="232" r="9" fill="#FBF9F5"/>
        <circle cx="18" cy="232" r="4.5" fill="#F96400"/>
      </svg>
      <div class="watermark" aria-hidden="true">06</div>

      <div class="side-kicker">
        <span>Les six pôles</span>
        <span class="count">01 — 06</span>
      </div>

      <ol class="pole-list">
        ${poles
          .map(
            ([number, label]) =>
              `<li><span class="num">${number}</span><span class="label">${label}</span></li>`,
          )
          .join('\n        ')}
      </ol>

      <div class="side-foot">
        <span class="arrow">→</span>
        <span>Décrire mon projet</span>
      </div>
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
