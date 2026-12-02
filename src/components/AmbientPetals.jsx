import React from 'react'

const PETALS = [
  { left: '6%', delay: '0s', duration: '15s', size: 13, color: '#f59e0b', kind: 'marigold' },
  { left: '16%', delay: '-5s', duration: '18s', size: 11, color: '#dc2626', kind: 'rose' },
  { left: '29%', delay: '-9s', duration: '16s', size: 10, color: '#f97316', kind: 'marigold' },
  { left: '72%', delay: '-3s', duration: '17s', size: 12, color: '#e11d48', kind: 'rose' },
  { left: '84%', delay: '-11s', duration: '15s', size: 13, color: '#fbbf24', kind: 'marigold' },
  { left: '93%', delay: '-7s', duration: '19s', size: 11, color: '#be123c', kind: 'rose' },
]

/**
 * Lightweight CSS-animated drifting marigold & rose petals accent for the festival hero.
 * Strictly pointer-events-none and honors prefers-reduced-motion.
 */
export default function AmbientPetals() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {PETALS.map((petal, idx) => (
        <svg
          key={idx}
          width={petal.size}
          height={petal.size * 1.4}
          viewBox="0 0 14 20"
          fill="none"
          className="ambient-petal absolute -top-6"
          style={{
            left: petal.left,
            animationDelay: petal.delay,
            animationDuration: petal.duration,
          }}
        >
          {petal.kind === 'rose' ? (
            <path
              d="M7 19 C1 13, 1 4, 7 1 C13 4, 13 13, 7 19 Z"
              fill={petal.color}
              fillOpacity="0.48"
            />
          ) : (
            <path
              d="M7 19 C3 14, 3 5, 7 1 C11 5, 11 14, 7 19 Z"
              fill={petal.color}
              fillOpacity="0.52"
            />
          )}
        </svg>
      ))}
    </div>
  )
}
