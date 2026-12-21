import * as React from 'react'
import { m, useReducedMotion } from 'motion/react'
import type { PoleId } from '#/lib/site'

const NAVY = 'var(--ah-navy)'
const ORANGE = 'var(--ah-orange)'
const INK = 'var(--ah-ink)'
const PAPER = 'var(--ah-paper)'
const IVORY = 'var(--ah-ivory)'

type DrawPathProps = {
  d: string
  stroke?: string
  strokeWidth?: number | string
  fill?: string
  fillOpacity?: number | string
  strokeLinecap?: 'round' | 'butt' | 'square'
  strokeLinejoin?: 'round' | 'miter' | 'bevel'
  delay?: number
  duration?: number
  dash?: string
  opacity?: number
}

function DrawPath({
  d,
  stroke = NAVY,
  strokeWidth = 3,
  fill = 'none',
  fillOpacity,
  strokeLinecap = 'round',
  strokeLinejoin = 'round',
  delay = 0,
  duration = 0.9,
  dash,
  opacity,
}: DrawPathProps) {
  const reduce = useReducedMotion()
  return (
    <m.path
      d={d}
      fill={fill}
      fillOpacity={fillOpacity}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      strokeDasharray={dash}
      opacity={opacity}
      initial={reduce ? false : { pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: reduce ? 0 : duration, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    />
  )
}

export function ChevronGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 30" className={className} aria-hidden="true" focusable="false">
      <path d="M4 22 L18 6 L30 18" fill="none" stroke={ORANGE} strokeWidth="4" strokeLinecap="square" />
      <path d="M12 27 L24 14 L36 25" fill="none" stroke={NAVY} strokeWidth="3.5" strokeLinecap="square" />
    </svg>
  )
}

export function ThreadMotif({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 72"
      className={className}
      role="img"
      aria-label="Motif de liaison : un fil bleu ponctué de deux chevrons orange qui montent."
      preserveAspectRatio="none"
    >
      <DrawPath d="M0 46 H1200" stroke={NAVY} strokeWidth="1.5" opacity={0.35} duration={1.4} />
      <DrawPath d="M0 46 H360 L410 22" stroke={NAVY} strokeWidth="2.5" duration={1.2} delay={0.1} />
      <DrawPath d="M1160 46 H820 L770 22" stroke={ORANGE} strokeWidth="2.5" duration={1.2} delay={0.2} />
      <path d="M396 30 L416 12 L440 34" fill="none" stroke={ORANGE} strokeWidth="5" />
      <path d="M760 34 L784 12 L804 30" fill="none" stroke={NAVY} strokeWidth="4" />
      <circle cx="600" cy="46" r="7" fill={IVORY} stroke={NAVY} strokeWidth="2.5" />
      <circle cx="600" cy="46" r="2.5" fill={ORANGE} />
      <circle cx="300" cy="46" r="4" fill={ORANGE} />
      <circle cx="900" cy="46" r="4" fill={NAVY} />
    </svg>
  )
}

export function HeroIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 640"
      className={className}
      role="img"
      aria-label="Plan illustré façon risographie : un fil orange monte en trois étapes vers deux chevrons. Autour : un climatiseur, un fauteuil de salon, une maison en construction, une trousse médicale, un ordinateur et un colis."
    >
      <defs>
        <pattern id="ah-hero-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0 H0 V28" fill="none" stroke={NAVY} strokeOpacity="0.09" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="560" height="640" fill={PAPER} />
      <rect width="560" height="640" fill="url(#ah-hero-grid)" />

      <DrawPath d="M14 14 H546 V626 H14 Z" stroke={NAVY} strokeWidth="2" duration={1.1} />
      <path d="M14 14 H46 M14 14 V46 M546 14 H514 M546 14 V46 M14 626 H46 M14 626 V594 M546 626 H514 M546 626 V594" stroke={ORANGE} strokeWidth="3" fill="none" />

      <text x="48" y="52" fill={NAVY} fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="2">
        FIL 01 · PLAN DE PROJET
      </text>

      {/* Climatiseur */}
      <rect x="54" y="74" width="176" height="70" rx="8" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M66 92 H218" strokeWidth="2" delay={0.25} />
      <DrawPath d="M66 124 H190" strokeWidth="2.5" delay={0.35} />
      <DrawPath d="M140 124 H218" strokeWidth="2.5" delay={0.4} />
      <circle cx="208" cy="96" r="5" fill={ORANGE} />
      <DrawPath d="M82 170 C 98 184, 78 196, 94 212" stroke={NAVY} strokeWidth="2.5" delay={0.5} />
      <DrawPath d="M136 170 C 152 184, 132 196, 148 212" stroke={NAVY} strokeWidth="2.5" delay={0.6} />
      <DrawPath d="M190 170 C 206 184, 186 196, 202 212" stroke={ORANGE} strokeWidth="2.5" delay={0.7} />

      {/* Fil orange et chemin bleu */}
      <path d="M62 582 L184 452 L306 500 L450 176" fill="none" stroke={NAVY} strokeWidth="2" strokeDasharray="7 8" opacity="0.55" />
      <DrawPath d="M74 598 L196 466 L318 514 L462 190" stroke={ORANGE} strokeWidth="22" duration={1.5} delay={0.15} />
      <DrawPath d="M74 598 L196 466 L318 514 L462 190" stroke={IVORY} strokeWidth="2" strokeLinecap="butt" dash="3 14" duration={1.5} delay={0.2} />
      <path d="M466 222 L462 190 L435 209" fill="none" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <circle cx="196" cy="466" r="10" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <circle cx="196" cy="466" r="3.5" fill={ORANGE} />
      <circle cx="318" cy="514" r="10" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <circle cx="318" cy="514" r="3.5" fill={ORANGE} />

      {/* Deux chevrons qui montent */}
      <DrawPath d="M404 128 L470 70 L520 120" stroke={ORANGE} strokeWidth="14" strokeLinecap="square" strokeLinejoin="miter" duration={0.9} delay={0.75} />
      <DrawPath d="M432 172 L488 124 L530 164" stroke={NAVY} strokeWidth="12" strokeLinecap="square" strokeLinejoin="miter" duration={0.9} delay={0.9} />

      {/* Fauteuil */}
      <rect x="76" y="300" width="100" height="86" rx="22" fill={ORANGE} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M94 340 C 110 332, 142 332, 158 340" strokeWidth="2.5" delay={0.55} />
      <rect x="62" y="370" width="130" height="44" rx="10" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <rect x="52" y="350" width="22" height="52" rx="9" fill={PAPER} stroke={NAVY} strokeWidth="3" />
      <rect x="180" y="350" width="22" height="52" rx="9" fill={PAPER} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M78 414 V444" strokeWidth="3.5" delay={0.65} />
      <DrawPath d="M176 414 V444" strokeWidth="3.5" delay={0.65} />
      <DrawPath d="M62 414 H192" strokeWidth="2" delay={0.7} />

      {/* Maison en construction */}
      <DrawPath d="M360 362 V272 L430 224 L500 272 V362" strokeWidth="3.5" delay={0.5} />
      <DrawPath d="M344 276 L430 214 L516 276" strokeWidth="3" delay={0.6} />
      <rect x="416" y="308" width="30" height="54" fill={ORANGE} stroke={NAVY} strokeWidth="2.5" />
      <circle cx="439" cy="337" r="2.5" fill={NAVY} />
      <rect x="372" y="294" width="28" height="28" fill={IVORY} stroke={NAVY} strokeWidth="2.5" />
      <DrawPath d="M386 294 V322 M372 308 H400" strokeWidth="2" delay={0.75} />
      <DrawPath d="M372 362 H488" strokeWidth="3.5" delay={0.7} />
      <DrawPath d="M458 244 L482 244 L482 268 L458 268 Z" stroke={ORANGE} strokeWidth="2.5" fill={ORANGE} fillOpacity={0.2} delay={0.8} />

      {/* Trousse médicale */}
      <rect x="330" y="512" width="102" height="70" rx="10" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M356 512 C 356 488, 406 488, 406 512" strokeWidth="3" delay={0.6} />
      <path d="M376 526 H387 V538 H399 V549 H387 V561 H376 V549 H364 V538 H376 Z" fill={ORANGE} stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
      <DrawPath d="M334 534 H428" strokeWidth="2" delay={0.75} />

      {/* Ordinateur */}
      <rect x="452" y="506" width="84" height="56" rx="5" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M464 524 H504" stroke={ORANGE} strokeWidth="3" delay={0.75} />
      <DrawPath d="M464 536 H492" strokeWidth="2.5" delay={0.8} />
      <DrawPath d="M464 546 H482" strokeWidth="2.5" delay={0.85} />
      <path d="M440 574 H548 L540 588 H448 Z" fill={PAPER} stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
      <DrawPath d="M482 581 H506" strokeWidth="2" delay={0.9} />

      {/* Colis */}
      <rect x="206" y="544" width="84" height="56" fill={ORANGE} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M206 566 H290" stroke={IVORY} strokeWidth="4" delay={0.85} />
      <DrawPath d="M248 544 V600" stroke={IVORY} strokeWidth="4" delay={0.9} />
      <rect x="262" y="550" width="20" height="12" fill={IVORY} stroke={NAVY} strokeWidth="1.5" />

      {/* Repères */}
      <path d="M266 244 V262 M257 253 H275" stroke={NAVY} strokeWidth="2.5" />
      <circle cx="42" cy="282" r="4" fill={ORANGE} />
      <path d="M522 420 V438 M513 429 H531" stroke={ORANGE} strokeWidth="2.5" />
      <text x="48" y="618" fill={NAVY} fontFamily="IBM Plex Mono, monospace" fontSize="10.5" letterSpacing="1.6">
        GBODJÈ · ABOMEY-CALAVI · BÉNIN
      </text>
    </svg>
  )
}

function PoleFrame({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <svg viewBox="0 0 400 280" className="block h-auto w-full" role="img" aria-label={label}>
      <rect width="400" height="280" fill={PAPER} />
      <path d="M0 70 H400 M0 140 H400 M0 210 H400 M80 0 V280 M160 0 V280 M240 0 V280 M320 0 V280" stroke={NAVY} strokeOpacity="0.08" strokeWidth="1" fill="none" />
      <path d="M8 8 H392 V272 H8 Z" stroke={NAVY} strokeOpacity="0.35" strokeWidth="1.5" fill="none" />
      <path d="M8 8 H26 M8 8 V26 M392 8 H374 M392 8 V26 M8 272 H26 M8 272 V254 M392 272 H374 M392 272 V254" stroke={ORANGE} strokeWidth="2.5" fill="none" />
      {children}
    </svg>
  )
}

function RenovationArt() {
  return (
    <PoleFrame label="Rénovation et entretien : un fauteuil orange, un rouleau de peinture et des bulles de nettoyage.">
      <rect x="92" y="62" width="118" height="86" rx="24" fill={ORANGE} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M112 108 C 128 98, 170 98, 188 108" delay={0.2} />
      <rect x="76" y="138" width="150" height="44" rx="10" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <rect x="68" y="114" width="24" height="56" rx="10" fill={PAPER} stroke={NAVY} strokeWidth="3" />
      <rect x="210" y="114" width="24" height="56" rx="10" fill={PAPER} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M94 182 V218" strokeWidth="3.5" delay={0.3} />
      <DrawPath d="M208 182 V218" strokeWidth="3.5" delay={0.3} />
      <DrawPath d="M76 182 H226" strokeWidth="2" delay={0.35} />
      <g transform="rotate(-24 318 80)">
        <rect x="276" y="56" width="84" height="28" rx="14" fill={ORANGE} stroke={NAVY} strokeWidth="3" />
        <DrawPath d="M300 56 V84 M322 56 V84" strokeWidth="2" delay={0.4} />
      </g>
      <DrawPath d="M312 108 L286 192" strokeWidth="5" delay={0.45} />
      <DrawPath d="M286 192 L274 220" strokeWidth="8" stroke={NAVY} delay={0.5} />
      <circle cx="262" cy="82" r="9" fill={IVORY} stroke={NAVY} strokeWidth="2.5" />
      <circle cx="282" cy="58" r="5" fill={IVORY} stroke={NAVY} strokeWidth="2.5" />
      <circle cx="246" cy="58" r="4" fill={ORANGE} />
      <path d="M334 154 V172 M325 163 H343" stroke={NAVY} strokeWidth="2.5" />
    </PoleFrame>
  )
}

function FroidArt() {
  return (
    <PoleFrame label="Froid et climatisation : un climatiseur mural, des flux d’air, un boîtier réseau et un éclair.">
      <rect x="44" y="48" width="178" height="66" rx="7" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M56 66 H210" strokeWidth="2" delay={0.2} />
      <DrawPath d="M56 99 H160" strokeWidth="2.5" delay={0.25} />
      <DrawPath d="M178 99 H210" strokeWidth="2.5" delay={0.3} />
      <circle cx="202" cy="70" r="4.5" fill={ORANGE} />
      <DrawPath d="M74 138 C 92 152, 72 166, 90 182" strokeWidth="2.5" delay={0.35} />
      <DrawPath d="M122 138 C 140 152, 120 166, 138 182" strokeWidth="2.5" delay={0.42} />
      <DrawPath d="M170 138 C 188 152, 168 166, 186 182" stroke={ORANGE} strokeWidth="2.5" delay={0.5} />
      <rect x="270" y="54" width="88" height="58" rx="4" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <circle cx="292" cy="83" r="5" fill={ORANGE} />
      <DrawPath d="M297 83 H318 L334 66" strokeWidth="2.5" delay={0.45} />
      <DrawPath d="M297 83 H320 L336 100" strokeWidth="2.5" delay={0.5} />
      <circle cx="338" cy="64" r="5" fill={IVORY} stroke={NAVY} strokeWidth="2.5" />
      <circle cx="340" cy="102" r="5" fill={IVORY} stroke={NAVY} strokeWidth="2.5" />
      <DrawPath d="M314 112 V196" stroke={NAVY} strokeWidth="3" delay={0.55} />
      <path d="M330 160 L300 204 H318 L306 238 L342 184 H322 L334 160 Z" fill={ORANGE} stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
      <DrawPath d="M84 212 H214" strokeWidth="2" delay={0.6} />
      <DrawPath d="M100 198 V226 M132 198 V226 M164 198 V226 M196 198 V226" strokeWidth="2" delay={0.65} />
      <path d="M248 38 V52 M241 45 H255" stroke={NAVY} strokeWidth="2.5" />
    </PoleFrame>
  )
}

function BtpArt() {
  return (
    <PoleFrame label="BTP et immobilier : une maison en construction, une grue, une brique, une clé et un écrou.">
      <DrawPath d="M84 218 V132 L152 82 L220 132 V218" strokeWidth="3.5" delay={0.15} />
      <DrawPath d="M72 136 L152 74 L232 136" strokeWidth="3" delay={0.25} />
      <rect x="136" y="164" width="32" height="54" fill={ORANGE} stroke={NAVY} strokeWidth="2.5" />
      <circle cx="161" cy="192" r="2.5" fill={NAVY} />
      <rect x="96" y="156" width="24" height="24" fill={IVORY} stroke={NAVY} strokeWidth="2.5" />
      <DrawPath d="M108 156 V180 M96 168 H120" strokeWidth="2" delay={0.4} />
      <DrawPath d="M100 116 L184 116" strokeWidth="2" stroke={ORANGE} delay={0.35} />
      <DrawPath d="M308 96 V226" strokeWidth="4" delay={0.35} />
      <DrawPath d="M308 96 H236" strokeWidth="4" delay={0.45} />
      <DrawPath d="M308 96 L280 70" strokeWidth="2.5" delay={0.5} />
      <DrawPath d="M262 96 V132" strokeWidth="2" delay={0.55} />
      <path d="M246 140 H286 V164 H246 Z" fill={ORANGE} stroke={NAVY} strokeWidth="2.5" />
      <DrawPath d="M266 140 V164 M246 152 H286" stroke={NAVY} strokeWidth="1.5" delay={0.6} />
      <DrawPath d="M282 226 H334" strokeWidth="4" delay={0.55} />
      <circle cx="340" cy="206" r="11" fill={PAPER} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M351 206 H382 V216 M372 206 V214 M382 206 V216" strokeWidth="3.5" delay={0.65} />
      <circle cx="66" cy="60" r="12" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <circle cx="66" cy="60" r="4" fill={PAPER} stroke={NAVY} strokeWidth="2" />
    </PoleFrame>
  )
}

function TransportArt() {
  return (
    <PoleFrame label="Transport et logistique : un utilitaire de livraison, des colis, une lettre et un diable de manutention.">
      <DrawPath d="M34 108 H82 M24 128 H74 M40 148 H82" strokeWidth="3" stroke={NAVY} delay={0.7} />
      <rect x="70" y="84" width="142" height="92" rx="4" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <path d="M70 104 H212 V122 H70 Z" fill={ORANGE} />
      <DrawPath d="M92 144 L112 132 L132 144" strokeWidth="3" delay={0.35} />
      <path d="M212 132 H252 L282 162 V202 H212 Z" fill={PAPER} stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
      <path d="M226 142 H250 L266 160 H226 Z" fill={IVORY} stroke={NAVY} strokeWidth="2.5" />
      <circle cx="118" cy="206" r="19" fill={INK} stroke={NAVY} strokeWidth="3" />
      <circle cx="118" cy="206" r="6" fill={IVORY} />
      <circle cx="252" cy="206" r="19" fill={INK} stroke={NAVY} strokeWidth="3" />
      <circle cx="252" cy="206" r="6" fill={IVORY} />
      <DrawPath d="M84 228 H264" strokeWidth="2" delay={0.5} />
      <rect x="300" y="58" width="58" height="50" fill={ORANGE} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M300 80 H358 M329 58 V108" stroke={IVORY} strokeWidth="3.5" delay={0.6} />
      <rect x="312" y="126" width="54" height="36" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M326 144 H352" strokeWidth="2.5" delay={0.65} />
      <path d="M296 190 L338 164" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
      <DrawPath d="M300 190 H352" strokeWidth="4" delay={0.7} />
      <circle cx="296" cy="190" r="7" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <circle cx="356" cy="190" r="7" fill={IVORY} stroke={NAVY} strokeWidth="3" />
    </PoleFrame>
  )
}

function SanteArt() {
  return (
    <PoleFrame label="Santé et bureautique : une trousse médicale à croix orange, un ordinateur portable, une rame de papier et un stylo.">
      <rect x="44" y="100" width="124" height="88" rx="10" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M68 100 C 68 74, 144 74, 144 100" strokeWidth="3" delay={0.2} />
      <path d="M96 120 H112 V136 H128 V152 H112 V168 H96 V152 H80 V136 H96 Z" fill={ORANGE} stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
      <DrawPath d="M48 120 H164" strokeWidth="2" delay={0.35} />
      <rect x="222" y="68" width="126" height="86" rx="5" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M236 92 H286" stroke={ORANGE} strokeWidth="4" delay={0.4} />
      <DrawPath d="M236 110 H320 M236 124 H304 M236 138 H290" strokeWidth="2.5" delay={0.45} />
      <path d="M208 168 H362 L352 184 H218 Z" fill={PAPER} stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
      <DrawPath d="M268 176 H302" strokeWidth="2" delay={0.55} />
      <rect x="190" y="208" width="90" height="14" fill={IVORY} stroke={NAVY} strokeWidth="2.5" transform="rotate(-5 235 215)" />
      <rect x="198" y="222" width="102" height="16" fill={PAPER} stroke={NAVY} strokeWidth="2.5" transform="rotate(3 249 230)" />
      <DrawPath d="M202 230 H288" strokeWidth="2" delay={0.6} />
      <path d="M318 200 L352 240 L338 244 L330 232 L318 236 Z" fill={ORANGE} stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M64 56 V70 M57 63 H71" stroke={NAVY} strokeWidth="2.5" />
      <circle cx="172" cy="60" r="5" fill={ORANGE} />
    </PoleFrame>
  )
}

function ServicesArt() {
  return (
    <PoleFrame label="Services et accompagnement : une cloche de traiteur, une bobine de fil et une aiguille, une toque d’études, un épi de maïs et un bouclier.">
      <DrawPath d="M74 196 C 74 138, 180 138, 180 196" strokeWidth="3.5" delay={0.15} />
      <path d="M74 196 C 74 138, 180 138, 180 196 Z" fill={ORANGE} fillOpacity="0.25" />
      <DrawPath d="M56 196 H198" strokeWidth="3.5" delay={0.25} />
      <DrawPath d="M70 212 H184" strokeWidth="2.5" delay={0.3} />
      <circle cx="127" cy="142" r="7" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M108 120 C 116 110, 138 110, 146 120" stroke={ORANGE} strokeWidth="2.5" delay={0.35} />
      <rect x="252" y="66" width="58" height="72" rx="5" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      <DrawPath d="M262 80 H300 M262 92 H300 M262 104 H300 M262 116 H300" stroke={ORANGE} strokeWidth="2" delay={0.35} />
      <DrawPath d="M252 84 H240 M310 108 H324" strokeWidth="2.5" delay={0.45} />
      <DrawPath d="M322 110 L352 150" strokeWidth="3" delay={0.5} />
      <circle cx="352" cy="150" r="3" fill={NAVY} />
      <DrawPath d="M280 162 L320 146 L360 162 L320 178 Z" fill={NAVY} stroke={NAVY} strokeWidth="3" delay={0.45} />
      <DrawPath d="M298 172 V196 C 298 208, 310 212, 320 212" strokeWidth="3" delay={0.55} />
      <path d="M320 190 L330 196 L320 202 Z" fill={ORANGE} />
      <path d="M56 110 C 76 84, 98 96, 100 118 C 80 122, 64 120, 56 110 Z" fill={IVORY} stroke={NAVY} strokeWidth="2.5" />
      <DrawPath d="M58 112 C 72 110, 86 112, 98 118" strokeWidth="2" delay={0.5} />
      <DrawPath d="M100 118 C 108 134, 104 148, 92 160" stroke={NAVY} strokeWidth="2.5" delay={0.55} />
      <DrawPath d="M348 194 L366 222 L348 250 L330 222 Z" strokeWidth="3" fill={IVORY} delay={0.55} />
      <path d="M338 222 L346 230 L360 214" fill="none" stroke={ORANGE} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </PoleFrame>
  )
}

const POLE_ART: Record<PoleId, React.ComponentType> = {
  renovation: RenovationArt,
  froid: FroidArt,
  btp: BtpArt,
  transport: TransportArt,
  sante: SanteArt,
  services: ServicesArt,
}

export function PoleIllustration({ id, className }: { id: PoleId; className?: string }) {
  const Art = POLE_ART[id]
  return (
    <div className={className}>
      <Art />
    </div>
  )
}
