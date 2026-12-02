import React from 'react'

/**
 * Pure geometric Pookkalam concentric mandala ornament.
 * No faces or cartoon characters — strictly architectural Kerala lotus & temple geometry.
 */
export function PookkalamMandala({
  className = '',
  strokeColor = '#c89b3c',
  opacity = 0.22,
  rings = 3,
}) {
  const outerPetals = Array.from({ length: 16 }, (_, i) => i * 22.5)
  const midPetals = Array.from({ length: 12 }, (_, i) => i * 30)
  const innerPetals = Array.from({ length: 8 }, (_, i) => i * 45)

  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      style={{ opacity }}
    >
      {/* Outer hairline dotted temple ring */}
      <circle
        cx="200"
        cy="200"
        r="192"
        stroke={strokeColor}
        strokeWidth="0.9"
        strokeDasharray="3 6"
      />
      <circle cx="200" cy="200" r="184" stroke={strokeColor} strokeWidth="0.7" />

      {/* Outer 16-petal geometric lotus ring */}
      {outerPetals.map((angle) => (
        <g key={`outer-${angle}`} transform={`rotate(${angle} 200 200)`}>
          <path
            d="M200 18 C210 42, 214 62, 200 84 C186 62, 190 42, 200 18 Z"
            stroke={strokeColor}
            strokeWidth="0.85"
          />
          <circle cx="200" cy="36" r="1.8" fill={strokeColor} />
        </g>
      ))}

      {rings >= 2 && (
        <>
          <circle cx="200" cy="200" r="126" stroke={strokeColor} strokeWidth="0.9" />
          <circle
            cx="200"
            cy="200"
            r="118"
            stroke={strokeColor}
            strokeWidth="0.6"
            strokeDasharray="2 5"
          />
          {/* Middle 12-petal scalloped lotus ring */}
          {midPetals.map((angle) => (
            <g key={`mid-${angle}`} transform={`rotate(${angle} 200 200)`}>
              <path
                d="M200 84 L211 114 L200 132 L189 114 Z"
                stroke={strokeColor}
                strokeWidth="0.85"
              />
              <line
                x1="200"
                y1="84"
                x2="200"
                y2="132"
                stroke={strokeColor}
                strokeWidth="0.45"
              />
            </g>
          ))}
        </>
      )}

      {rings >= 3 && (
        <>
          <circle cx="200" cy="200" r="68" stroke={strokeColor} strokeWidth="0.9" />
          {/* Inner 8-petal temple flower */}
          {innerPetals.map((angle) => (
            <g key={`inner-${angle}`} transform={`rotate(${angle} 200 200)`}>
              <path
                d="M200 134 C208 152, 208 168, 200 184 C192 168, 192 152, 200 134 Z"
                stroke={strokeColor}
                strokeWidth="0.85"
              />
            </g>
          ))}
          <circle cx="200" cy="200" r="24" stroke={strokeColor} strokeWidth="0.9" />
          <circle cx="200" cy="200" r="6" fill={strokeColor} />
        </>
      )}
    </svg>
  )
}

/**
 * Geometric Kasavu gold temple diamond divider between sections.
 */
export function KasavuDivider({ className = '', dark = false }) {
  const gold = dark ? '#e5c368' : '#c89b3c'
  const maroon = dark ? '#f59e0b' : '#7a1c12'

  return (
    <div
      className={`flex items-center justify-center gap-3 select-none ${className}`}
      aria-hidden="true"
    >
      <span
        className="h-px flex-1 max-w-[120px] sm:max-w-[180px]"
        style={{
          background: `linear-gradient(90deg, transparent, ${gold})`,
        }}
      />
      <svg width="46" height="16" viewBox="0 0 46 16" fill="none">
        <path d="M2 8 L8 4 L14 8 L8 12 Z" stroke={gold} strokeWidth="1" />
        <path d="M16 8 L23 2 L30 8 L23 14 Z" stroke={gold} strokeWidth="1.2" />
        <circle cx="23" cy="8" r="2.2" fill={maroon} />
        <path d="M32 8 L38 4 L44 8 L38 12 Z" stroke={gold} strokeWidth="1" />
      </svg>
      <span
        className="h-px flex-1 max-w-[120px] sm:max-w-[180px]"
        style={{
          background: `linear-gradient(90deg, ${gold}, transparent)`,
        }}
      />
    </div>
  )
}

/**
 * Refined geometric House Crest medallion (pure concentric geometry, zero cartoons).
 */
export function HouseCrest({ color = '#c89b3c', size = 38 }) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="24" cy="24" r="22" stroke={color} strokeWidth="1.2" opacity="0.35" />
      <circle cx="24" cy="24" r="18" stroke={color} strokeWidth="0.9" strokeDasharray="2 2.5" opacity="0.55" />
      {petals.map((deg) => (
        <path
          key={deg}
          d="M24 7 C26.4 13, 26.4 16.5, 24 20.5 C21.6 16.5, 21.6 13, 24 7 Z"
          fill={color}
          fillOpacity="0.16"
          stroke={color}
          strokeWidth="0.95"
          transform={`rotate(${deg} 24 24)`}
        />
      ))}
      <circle cx="24" cy="24" r="4.5" fill={color} />
      <circle cx="24" cy="24" r="2" fill="#fbf7ef" />
    </svg>
  )
}

/**
 * Corner Kasavu gold architectural frame ornament.
 */
export function KasavuCorner({ className = '', flipX = false, flipY = false, color = '#c89b3c' }) {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{
        transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`,
      }}
    >
      <path d="M2 38 V6 C2 3.8 3.8 2 6 2 H38" stroke={color} strokeWidth="1.2" opacity="0.65" />
      <path d="M7 32 V9 C7 7.9 7.9 7 9 7 H32" stroke={color} strokeWidth="0.7" opacity="0.45" />
      <path d="M12 12 L16 8 L20 12 L16 16 Z" stroke={color} strokeWidth="0.9" opacity="0.75" />
      <circle cx="16" cy="12" r="1.4" fill={color} opacity="0.85" />
    </svg>
  )
}
