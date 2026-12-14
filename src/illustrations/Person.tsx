/**
 * Parametric flat-style person, used for illustrations ("illo:person-*") and
 * for family-member avatars generated from a name.
 */

export interface PersonLook {
  skin: string
  hair: string
  shirt: string
  hairStyle: 'short' | 'long' | 'bun' | 'curly' | 'bald' | 'pigtails'
  age: 'child' | 'adult' | 'elder'
  glasses?: boolean
  beard?: boolean
}

const SKINS = ['#f5d0b0', '#e8b48f', '#c98e63', '#a0643f', '#7a4a2c', '#5b3720']
const HAIRS = ['#2b1d14', '#4a2f1d', '#7b4a2a', '#c48a3f', '#1c1c1c', '#8a5a3c']
const SHIRTS = ['#16a34a', '#f59e0b', '#0ea5e9', '#ec4899', '#8b5cf6', '#ef4444', '#14b8a6', '#eab308']

function hash(s: string): number {
  let h = 2166136261
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return h >>> 0
}

/** A stable look for a family member from their name, gender and role. */
export function lookFor(name: string, gender: 'm' | 'f', role?: string): PersonLook {
  const h = hash(name)
  const elder = role === 'sogro' || role === 'avo' || role === 'padrinho' || role === 'tio'
  const child = role === 'sobrinho' || role === 'afilhado' || role === 'filho' || role === 'enteado'
  const age: PersonLook['age'] = elder ? 'elder' : child ? 'child' : 'adult'
  const styles: PersonLook['hairStyle'][] =
    gender === 'f' ? (age === 'child' ? ['pigtails', 'long', 'curly'] : age === 'elder' ? ['bun', 'curly', 'short'] : ['long', 'curly', 'bun']) : age === 'elder' ? ['bald', 'short'] : ['short', 'curly']
  return {
    skin: SKINS[h % SKINS.length],
    hair: age === 'elder' ? (h % 3 === 0 ? '#9ca3af' : '#d1d5db') : HAIRS[(h >> 3) % HAIRS.length],
    shirt: SHIRTS[(h >> 6) % SHIRTS.length],
    hairStyle: styles[(h >> 9) % styles.length],
    age,
    glasses: age === 'elder' && (h >> 12) % 2 === 0,
    beard: gender === 'm' && age !== 'child' && (h >> 13) % 3 === 0,
  }
}

export function PersonFigure({ look }: { look: PersonLook }) {
  const { skin, hair, shirt, hairStyle, age } = look
  const headR = age === 'child' ? 19 : 17
  const cy = age === 'child' ? 54 : 50
  return (
    <g>
      {/* hair behind the head */}
      {hairStyle === 'long' && <path d={`M${60 - headR - 3} ${cy} q0 -26 ${headR + 3} -26 q${headR + 3} 0 ${headR + 3} 26 v26 h-${2 * headR + 6} z`} fill={hair} />}
      {hairStyle === 'curly' && (
        <g fill={hair}>
          {[-18, -9, 0, 9, 18].map((dx) => (
            <circle key={dx} cx={60 + dx} cy={cy - 14 + Math.abs(dx) / 2} r={9} />
          ))}
          <circle cx={60 - 19} cy={cy} r={8} />
          <circle cx={60 + 19} cy={cy} r={8} />
        </g>
      )}
      {hairStyle === 'pigtails' && (
        <g fill={hair}>
          <circle cx={60 - headR - 4} cy={cy + 2} r={8} />
          <circle cx={60 + headR + 4} cy={cy + 2} r={8} />
        </g>
      )}
      {hairStyle === 'bun' && <circle cx={60} cy={cy - headR - 6} r={9} fill={hair} />}
      {/* body */}
      <path d={`M${age === 'child' ? 34 : 28} 120 q0 -34 32 -34 q32 0 32 34 z`} fill={shirt} />
      <rect x={54} y={cy + headR - 6} width={12} height={12} rx={4} fill={skin} />
      {/* head */}
      <circle cx={60} cy={cy} r={headR} fill={skin} />
      {/* hair on top */}
      {hairStyle === 'short' && <path d={`M${60 - headR} ${cy - 2} q0 -${headR + 2} ${headR} -${headR + 2} q${headR} 0 ${headR} ${headR + 2} q-6 -9 -${headR} -9 q-${headR - 6} 0 -${headR} 9 z`} fill={hair} />}
      {(hairStyle === 'long' || hairStyle === 'bun' || hairStyle === 'pigtails') && (
        <path d={`M${60 - headR} ${cy - 1} q2 -${headR + 3} ${headR} -${headR + 3} q${headR - 2} 0 ${headR} ${headR + 3} q-10 -6 -${headR} -12 q-8 8 -${headR} 12 z`} fill={hair} />
      )}
      {hairStyle === 'bald' && <path d={`M${60 - headR} ${cy + 2} q0 -8 4 -10 v8 z M${60 + headR} ${cy + 2} q0 -8 -4 -10 v8 z`} fill={hair} />}
      {/* face */}
      <circle cx={53} cy={cy + 1} r={2.2} fill="#1f2937" />
      <circle cx={67} cy={cy + 1} r={2.2} fill="#1f2937" />
      <circle cx={49} cy={cy + 7} r={3} fill="#f472b6" opacity={0.35} />
      <circle cx={71} cy={cy + 7} r={3} fill="#f472b6" opacity={0.35} />
      {look.beard ? (
        <path d={`M48 ${cy + 6} q12 16 24 0 q-2 12 -12 12 q-10 0 -12 -12 z`} fill={hair} />
      ) : null}
      <path d={`M55 ${cy + 8} q5 5 10 0`} stroke="#7c2d12" strokeWidth={2} fill="none" strokeLinecap="round" />
      {look.glasses && (
        <g stroke="#374151" strokeWidth={1.6} fill="none">
          <circle cx={53} cy={cy + 1} r={5} />
          <circle cx={67} cy={cy + 1} r={5} />
          <path d={`M58 ${cy + 1} h4`} />
        </g>
      )}
    </g>
  )
}

/** Round avatar for a family member. */
export function PersonAvatar({ name, gender, role, size = 40 }: { name: string; gender: 'm' | 'f'; role?: string; size?: number }) {
  const look = lookFor(name, gender, role)
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden className="shrink-0 rounded-full">
      <clipPath id={`clip-${hash(name)}`}>
        <circle cx={60} cy={60} r={60} />
      </clipPath>
      <g clipPath={`url(#clip-${hash(name)})`}>
        <rect width={120} height={120} fill="#fde68a" />
        <g transform="translate(0 8)">
          <PersonFigure look={look} />
        </g>
      </g>
    </svg>
  )
}
