import { useState } from 'react'
import type { FamilyRole } from '../../content/types'
import { GOALS, type FamilyMember, type Profile } from '../../profile/types'
import { COUNTRIES, LANGUAGES, STATES } from '../../profile/places'
import { ROLE_ORDER, ROLE_WORDS } from '../../engine/template/grammar'
import { useUi } from '../../i18n'
import { Choice, Field, inputClass } from '../../components/ui'
import { PersonAvatar } from '../../illustrations/Person'
import type { Settings } from '../../storage/types'

/**
 * Form sections shared by onboarding and Settings. Each edits part of a
 * draft profile; the parent decides when to save.
 */

export type Draft = Omit<Profile, 'uiLanguage'> & { uiLanguage?: Profile['uiLanguage'] }
type SectionProps = { draft: Draft; set: (patch: Partial<Draft>) => void }

const byName = <T extends { en: string }>(rec: Record<string, T>) => Object.entries(rec).sort((a, b) => a[1].en.localeCompare(b[1].en))

export function YouFields({ draft, set }: SectionProps) {
  const ui = useUi().onboarding.you
  return (
    <div className="space-y-5">
      <Field label={ui.name}>
        <input className={inputClass} value={draft.learnerName} onChange={(e) => set({ learnerName: e.target.value })} autoComplete="given-name" />
      </Field>
      <Field label={ui.native}>
        <select className={inputClass} value={draft.nativeLanguage} onChange={(e) => set({ nativeLanguage: e.target.value })}>
          {byName(LANGUAGES).map(([k, v]) => (
            <option key={k} value={k}>
              {v.en}
            </option>
          ))}
        </select>
      </Field>
      <fieldset>
        <legend className="mb-1 text-sm font-bold text-stone-600">{ui.gender}</legend>
        <p className="mb-2 text-xs text-stone-500">{ui.genderHelp}</p>
        <div className="space-y-2">
          {(['f', 'm', 'n'] as const).map((g) => (
            <Choice key={g} selected={draft.learnerGender === g} onClick={() => set({ learnerGender: g })}>
              {ui[g]}
              {g === 'n' && draft.learnerGender === 'n' && <span className="mt-1 block text-xs font-semibold text-stone-500">{ui.nHelp}</span>}
            </Choice>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

export function PartnerFields({ draft, set }: SectionProps) {
  const ui = useUi().onboarding.partner
  return (
    <div className="space-y-5">
      <Field label={ui.name}>
        <input className={inputClass} value={draft.partnerName} onChange={(e) => set({ partnerName: e.target.value })} />
      </Field>
      <fieldset>
        <legend className="mb-2 text-sm font-bold text-stone-600">{ui.relation}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(['marido', 'esposa', 'namorado', 'namorada'] as const).map((rel) => (
            <Choice key={rel} selected={draft.partnerRelation === rel} onClick={() => set({ partnerRelation: rel })}>
              {ui[rel]}
            </Choice>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

export function PlacesFields({ draft, set }: SectionProps) {
  const ui = useUi().onboarding.places
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <Field label={ui.yourCity}>
          <input className={inputClass} value={draft.learnerCity} onChange={(e) => set({ learnerCity: e.target.value })} />
        </Field>
        <Field label={ui.yourCountry}>
          <select className={inputClass} value={draft.learnerCountry} onChange={(e) => set({ learnerCountry: e.target.value })}>
            {byName(COUNTRIES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.en}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label={ui.familyCity}>
          <input className={inputClass} value={draft.familyCity} onChange={(e) => set({ familyCity: e.target.value })} placeholder="Belo Horizonte" />
        </Field>
        <Field label={ui.familyState}>
          <select className={inputClass} value={draft.familyState} onChange={(e) => set({ familyState: e.target.value })}>
            {Object.entries(STATES).map(([uf, s]) => (
              <option key={uf} value={uf}>
                {s.pt} ({uf})
              </option>
            ))}
          </select>
        </Field>
      </div>
    </div>
  )
}

const QUICK: { role: FamilyRole; gender: 'm' | 'f' }[] = [
  { role: 'sogro', gender: 'f' },
  { role: 'sogro', gender: 'm' },
  { role: 'cunhado', gender: 'm' },
  { role: 'cunhado', gender: 'f' },
  { role: 'sobrinho', gender: 'f' },
  { role: 'sobrinho', gender: 'm' },
  { role: 'avo', gender: 'f' },
  { role: 'tio', gender: 'f' },
]

export function FamilyEditor({ draft, set }: SectionProps) {
  const ui = useUi()
  const t = ui.onboarding.family
  const [name, setName] = useState('')
  const [role, setRole] = useState<FamilyRole>('sogro')
  const [gender, setGender] = useState<'m' | 'f'>('f')

  const add = () => {
    if (!name.trim()) return
    const m: FamilyMember = { id: crypto.randomUUID(), name: name.trim(), role, gender }
    set({ family: [...draft.family, m] })
    setName('')
  }
  const update = (id: string, patch: Partial<FamilyMember>) => set({ family: draft.family.map((m) => (m.id === id ? { ...m, ...patch } : m)) })
  const remove = (id: string) => set({ family: draft.family.filter((m) => m.id !== id) })
  const roleLabel = (r: FamilyRole, g: 'm' | 'f') => ui.roles[r]?.[g === 'm' ? 0 : 1] ?? ROLE_WORDS[r].pt[g === 'm' ? 0 : 1]

  return (
    <div className="space-y-4">
      <ul className="space-y-2">
        {draft.family.length === 0 && <li className="rounded-2xl bg-stone-100 p-4 text-sm text-stone-500">{t.empty}</li>}
        {draft.family.map((m) => (
          <li key={m.id} className="flex items-center gap-3 rounded-2xl border-2 border-stone-200 bg-white p-2">
            <PersonAvatar name={m.name} gender={m.gender} role={m.role} size={44} />
            <div className="min-w-0 flex-1">
              <input
                aria-label={t.name}
                className="w-full bg-transparent font-extrabold outline-none"
                value={m.name}
                onChange={(e) => update(m.id, { name: e.target.value })}
              />
              <select
                aria-label={t.role}
                className="w-full bg-transparent text-sm text-stone-500 outline-none"
                value={`${m.role}:${m.gender}`}
                onChange={(e) => {
                  const [r, g] = e.target.value.split(':') as [FamilyRole, 'm' | 'f']
                  update(m.id, { role: r, gender: g })
                }}
              >
                {ROLE_ORDER.flatMap((r) =>
                  (['f', 'm'] as const).map((g) => (
                    <option key={`${r}:${g}`} value={`${r}:${g}`}>
                      {roleLabel(r, g)}
                    </option>
                  )),
                )}
              </select>
            </div>
            <button type="button" onClick={() => remove(m.id)} className="px-2 text-xl font-black text-stone-300 hover:text-red-500" aria-label={`${ui.remove} ${m.name}`}>
              ✕
            </button>
          </li>
        ))}
      </ul>

      <div className="rounded-3xl border-2 border-dashed border-stone-300 p-4">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-stone-500">{t.suggestions}</p>
        <div className="mb-4 flex flex-wrap gap-2">
          {QUICK.map((q) => (
            <button
              key={`${q.role}${q.gender}`}
              type="button"
              onClick={() => {
                setRole(q.role)
                setGender(q.gender)
              }}
              className={`rounded-full border-2 px-3 py-1 text-sm font-bold ${role === q.role && gender === q.gender ? 'border-verde bg-green-50 text-verde-escuro' : 'border-stone-200 bg-white'}`}
            >
              {ROLE_WORDS[q.role].pt[q.gender === 'm' ? 0 : 1]}
            </button>
          ))}
        </div>
        <div className="grid gap-3">
          <Field label={t.name}>
            <input
              className={inputClass}
              value={name}
              placeholder={t.namePlaceholder}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && add()}
            />
          </Field>
          <Field label={t.role}>
            <select
              className={inputClass}
              value={`${role}:${gender}`}
              onChange={(e) => {
                const [r, g] = e.target.value.split(':') as [FamilyRole, 'm' | 'f']
                setRole(r)
                setGender(g)
              }}
            >
              {ROLE_ORDER.flatMap((r) =>
                (['f', 'm'] as const).map((g) => (
                  <option key={`${r}:${g}`} value={`${r}:${g}`}>
                    {roleLabel(r, g)}
                  </option>
                )),
              )}
            </select>
          </Field>
          <button type="button" onClick={add} disabled={!name.trim()} className="rounded-2xl border-2 border-b-4 border-verde bg-green-50 py-3 font-extrabold uppercase text-verde-escuro disabled:opacity-40">
            + {ui.add}
          </button>
        </div>
      </div>
    </div>
  )
}

export function GoalsFields({ draft, set }: SectionProps) {
  const ui = useUi()
  const t = ui.onboarding.goals
  const [other, setOther] = useState(draft.goals.filter((g) => !GOALS[g]).join(', '))
  const toggle = (g: string) => set({ goals: draft.goals.includes(g) ? draft.goals.filter((x) => x !== g) : [...draft.goals, g] })
  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-bold text-stone-600">{t.level}</legend>
        <div className="space-y-2">
          {(['iniciante', 'basico', 'intermediario'] as const).map((l) => (
            <Choice key={l} selected={draft.level === l} onClick={() => set({ level: l })}>
              {t[l]}
            </Choice>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-bold text-stone-600">{t.goals}</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(GOALS).map(([k, g]) => (
            <button
              key={k}
              type="button"
              aria-pressed={draft.goals.includes(k)}
              onClick={() => toggle(k)}
              className={`rounded-full border-2 px-3 py-2 text-sm font-bold ${draft.goals.includes(k) ? 'border-verde bg-green-50 text-verde-escuro' : 'border-stone-200 bg-white'}`}
            >
              {draft.goals.includes(k) ? '✓ ' : ''}
              {g.en}
            </button>
          ))}
        </div>
        <input
          className={`${inputClass} mt-3`}
          placeholder={t.other}
          value={other}
          onChange={(e) => setOther(e.target.value)}
          onBlur={() =>
            set({
              goals: [
                ...draft.goals.filter((g) => GOALS[g]),
                ...other
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              ],
            })
          }
        />
      </fieldset>
      <Field label={`${t.visit} (${ui.optional})`} help={t.visitHelp}>
        <input type="date" className={inputClass} value={draft.nextVisit ?? ''} onChange={(e) => set({ nextVisit: e.target.value || undefined })} />
      </Field>
    </div>
  )
}

export function HabitsFields({ settings, setSettings }: { settings: Settings; setSettings: (s: Partial<Settings>) => void }) {
  const t = useUi().onboarding.habits
  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-bold text-stone-600">{t.goal}</legend>
        <div className="space-y-2">
          {[10, 20, 30, 50].map((xp) => (
            <Choice key={xp} selected={settings.dailyGoalXp === xp} onClick={() => setSettings({ dailyGoalXp: xp })}>
              {t.goals[xp]}
            </Choice>
          ))}
        </div>
      </fieldset>
      <label className="flex items-start gap-3 rounded-2xl border-2 border-stone-200 bg-white p-4">
        <input type="checkbox" className="mt-1 h-5 w-5 accent-green-600" checked={settings.calmMode} onChange={(e) => setSettings({ calmMode: e.target.checked })} />
        <span>
          <span className="block font-extrabold">{t.calm}</span>
          <span className="text-sm text-stone-500">{t.calmHelp}</span>
        </span>
      </label>
    </div>
  )
}
