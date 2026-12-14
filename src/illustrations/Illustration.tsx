import type { ReactNode } from 'react'
import { PersonFigure, type PersonLook } from './Person'
import type { IllustrationName } from './names'

/** Hand-made flat SVG illustrations. All share a 120x120 canvas. */

const OUTLINE = '#3b2a1a'

const people: Record<string, PersonLook> = {
  'person-grandma': { skin: '#e8b48f', hair: '#d1d5db', shirt: '#ec4899', hairStyle: 'bun', age: 'elder', glasses: true },
  'person-grandpa': { skin: '#c98e63', hair: '#9ca3af', shirt: '#0ea5e9', hairStyle: 'bald', age: 'elder', beard: true },
  'person-woman': { skin: '#a0643f', hair: '#2b1d14', shirt: '#f59e0b', hairStyle: 'curly', age: 'adult' },
  'person-man': { skin: '#f5d0b0', hair: '#4a2f1d', shirt: '#16a34a', hairStyle: 'short', age: 'adult' },
  'person-girl': { skin: '#c98e63', hair: '#7b4a2a', shirt: '#8b5cf6', hairStyle: 'pigtails', age: 'child' },
  'person-boy': { skin: '#7a4a2c', hair: '#1c1c1c', shirt: '#ef4444', hairStyle: 'short', age: 'child' },
}

const Heart = ({ x, y, s = 1, fill = '#ef4444' }: { x: number; y: number; s?: number; fill?: string }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0 4 C0 -2 8 -4 10 2 C12 -4 20 -2 20 4 C20 12 10 17 10 17 C10 17 0 12 0 4 Z"
    fill={fill}
  />
)

const art: Record<IllustrationName, () => ReactNode> = {
  wave: () => (
    <g>
      <path d="M44 100 v-40 q0 -6 6 -6 q6 0 6 6 v-14 q0 -6 6 -6 q6 0 6 6 v4 q0 -6 6 -6 q6 0 6 6 v8 q0 -6 6 -6 q6 0 6 6 v30 q0 22 -24 22 q-14 0 -22 -10 l-16 -18 q-4 -6 1 -10 q5 -3 9 2 z" fill="#f5c08f" stroke={OUTLINE} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M30 30 q-6 8 -4 18 M22 26 q-8 12 -4 26" stroke="#f59e0b" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M96 30 q6 8 4 18 M104 26 q8 12 4 26" stroke="#f59e0b" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  ),
  sun: () => (
    <g>
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={58} y={10} width={6} height={18} rx={3} fill="#f59e0b" transform={`rotate(${i * 30} 61 60)`} />
      ))}
      <circle cx={61} cy={60} r={28} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.5} />
      <circle cx={51} cy={56} r={3} fill={OUTLINE} />
      <circle cx={71} cy={56} r={3} fill={OUTLINE} />
      <path d="M50 67 q11 10 22 0" stroke={OUTLINE} strokeWidth={3} fill="none" strokeLinecap="round" />
      <circle cx={45} cy={65} r={4} fill="#f472b6" opacity={0.5} />
      <circle cx={77} cy={65} r={4} fill="#f472b6" opacity={0.5} />
    </g>
  ),
  moon: () => (
    <g>
      <rect x={8} y={8} width={104} height={104} rx={30} fill="#1e3a8a" />
      <path d="M72 26 a36 36 0 1 0 22 58 a30 30 0 1 1 -22 -58 z" fill="#fde68a" stroke={OUTLINE} strokeWidth={2.5} />
      <path d="M56 70 q5 4 10 0" stroke={OUTLINE} strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <path d="M52 60 q3 -3 6 0" stroke={OUTLINE} strokeWidth={2.5} fill="none" strokeLinecap="round" />
      {[
        [28, 30],
        [96, 22],
        [92, 96],
        [24, 90],
      ].map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y - 5} l1.6 3.4 l3.4 1.6 l-3.4 1.6 l-1.6 3.4 l-1.6 -3.4 l-3.4 -1.6 l3.4 -1.6 z`} fill="#fef3c7" />
      ))}
    </g>
  ),
  kiss: () => (
    <g>
      <circle cx={60} cy={62} r={38} fill="#fcd9b6" stroke={OUTLINE} strokeWidth={2.5} />
      <path d="M40 56 q6 -5 12 0" stroke={OUTLINE} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M70 52 l10 4 l-10 4" stroke={OUTLINE} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M58 76 q6 -4 6 2 q0 6 -6 4 q6 2 6 6 q0 6 -6 2" stroke={OUTLINE} strokeWidth={3} fill="#f87171" strokeLinejoin="round" />
      <circle cx={38} cy={70} r={6} fill="#f472b6" opacity={0.45} />
      <Heart x={84} y={66} s={1.1} />
      <Heart x={96} y={40} s={0.7} fill="#f472b6" />
    </g>
  ),
  hug: () => (
    <g>
      <g transform="translate(-18 0)">
        <PersonFigure look={people['person-woman']} />
      </g>
      <g transform="translate(18 0)">
        <PersonFigure look={people['person-man']} />
      </g>
      <path d="M34 96 q26 -14 52 0" stroke="#f5d0b0" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M86 98 q-26 -14 -52 0" stroke="#a0643f" strokeWidth={9} fill="none" strokeLinecap="round" />
      <Heart x={50} y={8} s={1} />
    </g>
  ),
  heart: () => (
    <g>
      <Heart x={18} y={24} s={4.2} />
      <path d="M36 44 q4 -10 14 -10" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
    </g>
  ),
  house: () => (
    <g>
      <rect x={26} y={56} width={68} height={50} rx={4} fill="#fde68a" stroke={OUTLINE} strokeWidth={2.5} />
      <path d="M16 60 L60 22 L104 60 Z" fill="#ef4444" stroke={OUTLINE} strokeWidth={2.5} strokeLinejoin="round" />
      <rect x={52} y={78} width={18} height={28} rx={3} fill="#16a34a" stroke={OUTLINE} strokeWidth={2.5} />
      <rect x={34} y={68} width={14} height={14} rx={2} fill="#bae6fd" stroke={OUTLINE} strokeWidth={2} />
      <rect x={76} y={68} width={12} height={12} rx={2} fill="#bae6fd" stroke={OUTLINE} strokeWidth={2} />
      <Heart x={53} y={38} s={0.8} fill="#fff" />
      <path d="M100 106 q-4 -16 6 -24 q2 14 -6 24 z M104 106 q6 -10 12 -10" fill="#22c55e" stroke="#15803d" strokeWidth={1.5} />
    </g>
  ),
  plane: () => (
    <g>
      <path d="M14 96 q30 -10 56 -36" stroke="#93c5fd" strokeWidth={4} strokeDasharray="6 7" fill="none" strokeLinecap="round" />
      <g transform="rotate(-30 70 56)">
        <rect x={34} y={48} width={70} height={16} rx={8} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.5} />
        <path d="M62 50 l-12 -22 h10 l18 22 z" fill="#16a34a" stroke={OUTLINE} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M62 62 l-12 22 h10 l18 -22 z" fill="#16a34a" stroke={OUTLINE} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M38 50 l-8 -12 h8 l8 12 z" fill="#facc15" stroke={OUTLINE} strokeWidth={2} strokeLinejoin="round" />
        {[76, 84, 92].map((x) => (
          <circle key={x} cx={x} cy={55} r={2.6} fill="#38bdf8" />
        ))}
      </g>
    </g>
  ),
  globe: () => (
    <g>
      <circle cx={60} cy={60} r={42} fill="#38bdf8" stroke={OUTLINE} strokeWidth={2.5} />
      <path d="M36 34 q10 -4 16 4 q4 8 -4 12 q-8 4 -6 12 q2 8 -6 10 q-8 -6 -10 -18 q0 -12 10 -20 z" fill="#22c55e" />
      <path d="M66 48 q12 -6 20 2 q6 10 -2 18 q-6 8 -4 18 q-8 4 -12 -6 q-4 -10 -2 -18 q-4 -8 0 -14 z" fill="#22c55e" />
      <path d="M58 22 q8 2 10 8 q-6 2 -12 -2 z" fill="#22c55e" />
      <ellipse cx={60} cy={60} rx={42} ry={14} fill="none" stroke="#fff" strokeWidth={1.5} opacity={0.5} />
      <Heart x={70} y={62} s={0.8} fill="#facc15" />
    </g>
  ),
  family: () => (
    <g>
      <g transform="translate(-34 6) scale(0.95)">
        <PersonFigure look={people['person-grandpa']} />
      </g>
      <g transform="translate(34 6) scale(0.95)">
        <PersonFigure look={people['person-grandma']} />
      </g>
      <g transform="translate(-12 22) scale(0.85)">
        <PersonFigure look={people['person-girl']} />
      </g>
      <g transform="translate(26 22) scale(0.85)">
        <PersonFigure look={people['person-boy']} />
      </g>
      <Heart x={50} y={6} s={1} />
    </g>
  ),
  phone: () => (
    <g>
      <rect x={34} y={12} width={52} height={96} rx={10} fill="#1f2937" stroke={OUTLINE} strokeWidth={2.5} />
      <rect x={39} y={22} width={42} height={76} rx={4} fill="#ecfdf5" />
      <rect x={42} y={28} width={28} height={12} rx={6} fill="#fff" stroke="#d1d5db" />
      <rect x={50} y={46} width={28} height={12} rx={6} fill="#bbf7d0" />
      <rect x={42} y={64} width={22} height={12} rx={6} fill="#fff" stroke="#d1d5db" />
      <text x={47} y={73} fontSize={8}>😂</text>
      <circle cx={90} cy={26} r={14} fill="#22c55e" stroke={OUTLINE} strokeWidth={2.5} />
      <text x={90} y={31} fontSize={13} textAnchor="middle" fill="#fff" fontWeight={700}>
        3
      </text>
    </g>
  ),
  coffee: () => (
    <g>
      <path d="M44 34 q-6 -8 0 -14 M60 34 q-6 -8 0 -14 M76 34 q-6 -8 0 -14" stroke="#9ca3af" strokeWidth={3} fill="none" strokeLinecap="round" />
      <ellipse cx={60} cy={100} rx={40} ry={8} fill="#e5e7eb" stroke={OUTLINE} strokeWidth={2} />
      <path d="M30 42 h60 v26 q0 26 -30 26 q-30 0 -30 -26 z" fill="#fff" stroke={OUTLINE} strokeWidth={2.5} />
      <path d="M90 50 q16 0 14 14 q-2 12 -16 10" stroke={OUTLINE} strokeWidth={2.5} fill="none" />
      <ellipse cx={60} cy={44} rx={28} ry={5} fill="#7c2d12" />
      <Heart x={50} y={58} s={1} fill="#ef4444" />
    </g>
  ),
  feijoada: () => (
    <g>
      <path d="M40 30 q-6 -8 0 -14 M60 28 q-6 -8 0 -14 M80 30 q-6 -8 0 -14" stroke="#9ca3af" strokeWidth={3} fill="none" strokeLinecap="round" />
      <ellipse cx={60} cy={46} rx={44} ry={10} fill="#3f1d0b" stroke={OUTLINE} strokeWidth={2.5} />
      {[34, 46, 58, 70, 82, 52, 64].map((x, i) => (
        <ellipse key={x + i} cx={x} cy={i > 4 ? 42 : 47} rx={4} ry={2.6} fill="#1c0f08" />
      ))}
      <circle cx={42} cy={44} r={4} fill="#b91c1c" />
      <circle cx={76} cy={45} r={4} fill="#b91c1c" />
      <path d="M16 46 q0 50 44 50 q44 0 44 -50" fill="#78350f" stroke={OUTLINE} strokeWidth={2.5} />
      <rect x={6} y={52} width={14} height={8} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={2} />
      <rect x={100} y={52} width={14} height={8} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={2} />
      <path d="M30 66 q30 10 60 0" stroke="#a16207" strokeWidth={3} fill="none" opacity={0.6} />
      <path d="M86 20 q8 -10 18 -4 q-6 10 -18 4 z" fill="#22c55e" />
    </g>
  ),
  videocall: () => (
    <g>
      <rect x={14} y={20} width={92} height={66} rx={8} fill="#1f2937" stroke={OUTLINE} strokeWidth={2.5} />
      <rect x={20} y={26} width={80} height={54} rx={4} fill="#bae6fd" />
      <svg x={30} y={26} width={60} height={54} viewBox="0 10 120 110">
        <PersonFigure look={people['person-grandma']} />
      </svg>
      <rect x={76} y={58} width={20} height={18} rx={3} fill="#fde68a" stroke={OUTLINE} strokeWidth={1.5} />
      <rect x={50} y={86} width={20} height={12} fill="#374151" />
      <rect x={36} y={98} width={48} height={6} rx={3} fill="#374151" />
      <Heart x={88} y={6} s={0.9} />
    </g>
  ),
  cake: () => (
    <g>
      <rect x={58} y={14} width={4} height={18} rx={2} fill="#38bdf8" />
      <path d="M60 4 q6 6 0 10 q-6 -4 0 -10 z" fill="#f59e0b" />
      <rect x={26} y={32} width={68} height={26} rx={6} fill="#fbcfe8" stroke={OUTLINE} strokeWidth={2.5} />
      <rect x={18} y={58} width={84} height={34} rx={6} fill="#f472b6" stroke={OUTLINE} strokeWidth={2.5} />
      <path d="M26 40 q8 8 17 0 q8 8 17 0 q8 8 17 0 q8 8 17 0" stroke="#fff" strokeWidth={4} fill="none" />
      <path d="M18 70 q10 8 21 0 q10 8 21 0 q10 8 21 0 q10 8 21 0" stroke="#fff" strokeWidth={4} fill="none" />
      <ellipse cx={60} cy={96} rx={52} ry={6} fill="#e5e7eb" stroke={OUTLINE} strokeWidth={2} />
      {[
        [34, 80, '#facc15'],
        [56, 84, '#22c55e'],
        [80, 80, '#38bdf8'],
      ].map(([x, y, c]) => (
        <circle key={String(x)} cx={Number(x)} cy={Number(y)} r={3} fill={String(c)} />
      ))}
    </g>
  ),
  suitcase: () => (
    <g>
      <rect x={46} y={20} width={28} height={14} rx={5} fill="none" stroke={OUTLINE} strokeWidth={4} />
      <rect x={20} y={32} width={80} height={70} rx={10} fill="#f59e0b" stroke={OUTLINE} strokeWidth={2.5} />
      <rect x={36} y={32} width={8} height={70} fill="#b45309" />
      <rect x={76} y={32} width={8} height={70} fill="#b45309" />
      <circle cx={60} cy={62} r={13} fill="#16a34a" stroke={OUTLINE} strokeWidth={2} />
      <path d="M48 62 L60 54 L72 62 L60 70 Z" fill="#facc15" />
      <circle cx={60} cy={62} r={4.5} fill="#1d4ed8" />
      <circle cx={34} cy={106} r={5} fill={OUTLINE} />
      <circle cx={86} cy={106} r={5} fill={OUTLINE} />
    </g>
  ),
  'person-grandma': () => <PersonFigure look={people['person-grandma']} />,
  'person-grandpa': () => <PersonFigure look={people['person-grandpa']} />,
  'person-woman': () => <PersonFigure look={people['person-woman']} />,
  'person-man': () => <PersonFigure look={people['person-man']} />,
  'person-girl': () => <PersonFigure look={people['person-girl']} />,
  'person-boy': () => <PersonFigure look={people['person-boy']} />,
}

interface Props {
  /** "illo:<name>", "emoji:<char>" or a bare illustration name. */
  src: string
  size?: number
  className?: string
  /** Soft round background behind the drawing. */
  backdrop?: string | false
  label?: string
}

export function Illustration({ src, size = 96, className, backdrop = '#fef3c7', label }: Props) {
  if (src.startsWith('emoji:')) {
    return (
      <span role="img" aria-label={label} className={className} style={{ fontSize: size * 0.7, lineHeight: 1 }}>
        {src.slice(6)}
      </span>
    )
  }
  const name = src.replace(/^illo:/, '') as IllustrationName
  const draw = art[name]
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {backdrop && <circle cx={60} cy={62} r={56} fill={backdrop} />}
      {draw ? draw() : <text x={60} y={66} textAnchor="middle">?</text>}
    </svg>
  )
}
