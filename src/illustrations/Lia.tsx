/**
 * Lia, the app's guide: a chatty scarlet macaw (arara-vermelha).
 * Moods change her eyes, beak and wings.
 */
export type LiaMood = 'happy' | 'cheer' | 'think' | 'sad'

const OUT = '#3b2a1a'

export function Lia({ mood = 'happy', size = 96, className }: { mood?: LiaMood; size?: number; className?: string }) {
  const wingUp = mood === 'cheer'
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} role="img" aria-label="Lia">
      {/* tail */}
      <path d="M58 92 l-8 26 l10 -6 l6 8 l2 -28 z" fill="#2563eb" stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
      <path d="M62 94 l4 22 l6 -4 l-2 -20 z" fill="#ef4444" stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
      {/* back wing */}
      <g transform={wingUp ? 'rotate(-50 44 62)' : undefined}>
        <path d="M44 56 q-20 10 -16 40 q14 -4 22 -20 z" fill="#facc15" stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
        <path d="M30 88 q-2 -10 4 -18 l8 4 q-4 10 -12 14 z" fill="#2563eb" />
      </g>
      {/* body */}
      <ellipse cx={62} cy={68} rx={22} ry={28} fill="#ef4444" stroke={OUT} strokeWidth={2.5} />
      {/* front wing */}
      <g transform={wingUp ? 'rotate(50 80 62)' : mood === 'think' ? 'rotate(-20 80 62)' : undefined}>
        <path d="M78 56 q18 10 14 38 q-14 -4 -20 -20 z" fill="#facc15" stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
        <path d="M90 88 q2 -10 -4 -18 l-8 4 q4 10 12 14 z" fill="#2563eb" />
      </g>
      {/* head */}
      <circle cx={62} cy={36} r={22} fill="#ef4444" stroke={OUT} strokeWidth={2.5} />
      <path d="M46 26 q-4 -14 6 -18 q0 8 6 10 z" fill="#ef4444" stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
      {/* white face patch */}
      <ellipse cx={70} cy={36} rx={12} ry={11} fill="#fff7ed" />
      {/* eye */}
      {mood === 'happy' || mood === 'cheer' ? (
        <path d="M65 34 q4 -5 8 0" stroke={OUT} strokeWidth={3} fill="none" strokeLinecap="round" />
      ) : mood === 'sad' ? (
        <g>
          <circle cx={69} cy={35} r={3.4} fill={OUT} />
          <path d="M64 29 l9 2" stroke={OUT} strokeWidth={2} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <circle cx={69} cy={34} r={3.6} fill={OUT} />
          <circle cx={70.2} cy={32.8} r={1.2} fill="#fff" />
        </g>
      )}
      {/* beak */}
      <path d="M78 34 q14 0 14 14 q-6 -6 -12 -4 z" fill="#f5f5f4" stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
      {mood === 'cheer' ? (
        <path d="M78 44 q6 6 10 6 q-6 4 -12 -2 z" fill="#1f2937" stroke={OUT} strokeWidth={1.5} />
      ) : (
        <path d="M78 44 q5 3 8 2 q-4 4 -9 0 z" fill="#1f2937" stroke={OUT} strokeWidth={1.5} />
      )}
      {/* cheek blush */}
      <circle cx={62} cy={44} r={3.2} fill="#f472b6" opacity={0.6} />
      {/* feet */}
      <path d="M54 96 v6 M50 102 h8 M68 96 v6 M64 102 h8" stroke="#6b7280" strokeWidth={3} strokeLinecap="round" />
      {mood === 'think' && (
        <g fill="#fff" stroke={OUT} strokeWidth={1.5}>
          <circle cx={98} cy={16} r={8} />
          <circle cx={90} cy={28} r={3} />
          <text x={98} y={20} fontSize={11} textAnchor="middle" fill={OUT} stroke="none" fontWeight={700}>
            ?
          </text>
        </g>
      )}
      {mood === 'cheer' && (
        <g fill="#facc15">
          <path d="M18 18 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z" />
          <path d="M104 10 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5 l4 -1.5 z" />
        </g>
      )}
    </svg>
  )
}
