import type { HeroId } from '../game/types'

interface CatPortraitProps {
  heroId: HeroId
}

const CAT_PALETTES: Record<
  HeroId,
  { fur: string; light: string; muzzle: string; line: string; eye: string; accent: string }
> = {
  orange: {
    fur: '#df8f47',
    light: '#f6c17e',
    muzzle: '#ffe1bd',
    line: '#8f4827',
    eye: '#35251d',
    accent: '#f6c96b',
  },
  black: {
    fur: '#262c46',
    light: '#424b70',
    muzzle: '#3a4160',
    line: '#111627',
    eye: '#ffd27a',
    accent: '#78e0cc',
  },
  white: {
    fur: '#dfe5f5',
    light: '#fbffff',
    muzzle: '#ffffff',
    line: '#98a4c8',
    eye: '#34544d',
    accent: '#a8b5ff',
  },
}

function CatEyes({ heroId, eye }: { heroId: HeroId; eye: string }) {
  if (heroId === 'white') {
    return (
      <g fill="none" stroke={eye} strokeLinecap="round" strokeWidth="2.6">
        <path d="M32 48c3.6-3.4 8.4-3.4 12 0" />
        <path d="M52 48c3.6-3.4 8.4-3.4 12 0" />
      </g>
    )
  }

  if (heroId === 'black') {
    return (
      <g>
        <path d="M29 45 44 49 31 53Z" fill={eye} />
        <path d="M67 45 52 49 65 53Z" fill={eye} />
        <rect x="35" y="47" width="2.6" height="4" rx="1.3" fill="#14192c" />
        <rect x="58.4" y="47" width="2.6" height="4" rx="1.3" fill="#14192c" />
      </g>
    )
  }

  return (
    <g>
      <ellipse cx="37" cy="49" rx="5.3" ry="6.2" fill={eye} />
      <ellipse cx="59" cy="49" rx="5.3" ry="6.2" fill={eye} />
      <circle cx="38.4" cy="47" r="1.7" fill="#fff7dc" />
      <circle cx="60.4" cy="47" r="1.7" fill="#fff7dc" />
    </g>
  )
}

export function CatPortrait({ heroId }: CatPortraitProps) {
  const palette = CAT_PALETTES[heroId]

  return (
    <svg
      className="cat-portrait"
      viewBox="0 0 96 96"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="48" cy="48" r="45" fill={palette.fur} opacity="0.16" />
      <path
        d="M17 42 14 13 38 27h20l24-14-3 29v17c0 17-13 28-31 28S17 76 17 59Z"
        fill={palette.fur}
        stroke={palette.line}
        strokeLinejoin="round"
        strokeWidth="2.4"
      />
      <path d="M22 26 21 18 31 24Z" fill={palette.light} />
      <path d="M74 26 75 18 65 24Z" fill={palette.light} />
      <path
        d="M48 27c-5 0-9 1-13 4"
        fill="none"
        stroke={palette.light}
        strokeLinecap="round"
        strokeWidth="4"
        opacity="0.8"
      />
      <ellipse cx="48" cy="60" rx="21" ry="15" fill={palette.muzzle} />
      <CatEyes heroId={heroId} eye={palette.eye} />
      <path d="M44 58h8l-4 4.5Z" fill={palette.line} />
      <path
        d="M48 62v3M41 66c2 2.8 4.4 4.2 7 4.2s5-1.4 7-4.2"
        fill="none"
        stroke={palette.line}
        strokeLinecap="round"
        strokeWidth="2.1"
      />
      <path
        d="M19 54h16M19 61h15M77 54H61M77 61H62"
        fill="none"
        stroke={palette.line}
        strokeLinecap="round"
        strokeWidth="1.5"
        opacity="0.6"
      />
      {heroId === 'orange' && (
        <path
          d="M40 30 38 23M48 29v-7M56 30l2-7"
          fill="none"
          stroke={palette.accent}
          strokeLinecap="round"
          strokeWidth="2.4"
        />
      )}
      {heroId === 'black' && (
        <path
          d="M28 72 39 69M57 69l11 3"
          fill="none"
          stroke={palette.accent}
          strokeLinecap="round"
          strokeWidth="2.2"
          opacity="0.75"
        />
      )}
      {heroId === 'white' && (
        <circle cx="66" cy="34" r="3.2" fill={palette.accent} opacity="0.85" />
      )}
    </svg>
  )
}

export function BossPortrait() {
  return (
    <svg
      className="boss-portrait"
      viewBox="0 0 180 180"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="90" cy="96" r="82" fill="#f6c96b" opacity="0.08" />
      <circle cx="90" cy="96" r="66" fill="#1a2341" />
      <path
        d="M64 28 90 12l26 16-9 18H73Z"
        fill="#f6c96b"
        opacity="0.9"
      />
      <circle cx="76" cy="50" r="9" fill="#0c1227" />
      <circle cx="104" cy="50" r="9" fill="#0c1227" />
      <circle cx="76" cy="50" r="4" fill="#f6c96b" opacity="0.75" />
      <circle cx="104" cy="50" r="4" fill="#f6c96b" opacity="0.75" />
      <circle cx="45" cy="66" r="17" fill="#384366" stroke="#f6c96b" strokeWidth="2" />
      <circle cx="135" cy="66" r="17" fill="#384366" stroke="#f6c96b" strokeWidth="2" />
      <circle cx="45" cy="66" r="8" fill="#6483d9" opacity="0.7" />
      <circle cx="135" cy="66" r="8" fill="#6483d9" opacity="0.7" />
      <rect
        x="38"
        y="62"
        width="104"
        height="86"
        rx="38"
        fill="#3d496b"
        stroke="#f6c96b"
        strokeWidth="2.2"
      />
      <rect x="54" y="76" width="72" height="40" rx="14" fill="#0e152d" />
      <path
        d="M56 88h19v6H56ZM105 88h19v6h-19Z"
        fill="#ff8275"
      />
      <path
        d="M73 113h34v6H73ZM80 121h20v5H80Z"
        fill="#8d9bcc"
        opacity="0.75"
      />
      <path
        d="M90 62v18"
        fill="none"
        stroke="#f6c96b"
        strokeWidth="2.4"
      />
      <circle cx="90" cy="82" r="5" fill="#ff8275" />
      <path
        d="M58 139v12M78 142v12M102 142v12M122 139v12"
        fill="none"
        stroke="#f6c96b"
        strokeLinecap="round"
        strokeWidth="3"
        opacity="0.8"
      />
      <path
        d="M18 140c14 15 32 25 53 30"
        fill="none"
        stroke="#f6c96b"
        strokeLinecap="round"
        strokeWidth="2"
        opacity="0.35"
      />
    </svg>
  )
}
