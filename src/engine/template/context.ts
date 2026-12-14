import type { CastEntry, FamilyRole, LangCode } from '../../content/types'
import type { FamilyMember, Profile } from '../../profile/types'
import { GOALS } from '../../profile/types'
import { COUNTRIES, LANGUAGES, STATES, withDe, withEm } from '../../profile/places'
import { EXAMPLE_NAMES, ROLE_ALIASES, ROLE_WORDS, type Slot } from './grammar'

/** Something sentences can agree with: the learner, the partner, family members. */
export interface Subject {
  kind: 'subject'
  name: string
  slot: Slot
  /** Role word for family members ("sogra"), partner relation, etc. */
  rel?: { pt: string; en: string }
  /** true when the learner has nobody with this role and an example name is used. */
  example?: boolean
  memberIds?: string[]
}

/** A plain value with optional extra attributes ({pais_aluno.de}). */
export interface Value {
  kind: 'value'
  text: string
  attrs?: Record<string, string>
}

export type Entry = Subject | Value

export interface TemplateContext {
  lang: 'pt' | LangCode
  entries: Record<string, Entry>
  /** Cast declarations not yet resolved; resolved lazily by name. */
  cast: Record<string, CastEntry>
  family: FamilyMember[]
  seed: number
  /** Cache so an alias resolves to the same person for the whole session. */
  resolved: Record<string, Subject>
}

const val = (text: string, attrs?: Record<string, string>): Value => ({ kind: 'value', text, attrs })

function joinNames(names: string[], lang: 'pt' | LangCode): string {
  const and = lang === 'pt' ? 'e' : 'and'
  if (names.length <= 1) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} ${and} ${names[names.length - 1]}`
}

/** The learner's own role word towards the partner: esposa do Diego. */
function learnerRelation(p: Profile): { pt: string; en: string } {
  const married = p.partnerRelation === 'marido' || p.partnerRelation === 'esposa'
  if (married) {
    if (p.learnerGender === 'm') return { pt: 'marido', en: 'husband' }
    if (p.learnerGender === 'f') return { pt: 'esposa', en: 'wife' }
    return { pt: 'cônjuge', en: 'spouse' }
  }
  if (p.learnerGender === 'm') return { pt: 'namorado', en: 'boyfriend' }
  if (p.learnerGender === 'f') return { pt: 'namorada', en: 'girlfriend' }
  return { pt: 'namorado/a', en: 'partner' }
}

const PARTNER_EN = { marido: 'husband', esposa: 'wife', namorado: 'boyfriend', namorada: 'girlfriend' }

function formatDate(iso: string, lang: 'pt' | LangCode): string {
  const d = new Date(`${iso}T12:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString(lang === 'pt' ? 'pt-BR' : lang, { day: 'numeric', month: 'long' })
}

/**
 * Build the variables available to every template for a profile.
 * `lang` is the language of the text being rendered: "pt" for lesson
 * Portuguese, or the UI language for translations and instructions.
 */
export function buildContext(
  p: Profile,
  lang: 'pt' | LangCode,
  opts: { cast?: Record<string, CastEntry>; seed?: number; today?: Date } = {},
): TemplateContext {
  const pt = lang === 'pt'
  const country = COUNTRIES[p.learnerCountry]
  const state = STATES[p.familyState]
  const language = LANGUAGES[p.nativeLanguage]
  const partnerSlot: Slot = p.partnerRelation === 'marido' || p.partnerRelation === 'namorado' ? 'm' : 'f'
  const learnerRel = learnerRelation(p)

  const entries: Record<string, Entry> = {
    aluno_nome: val(p.learnerName),
    aluno: { kind: 'subject', name: p.learnerName, slot: p.learnerGender, rel: learnerRel },
    aluno_relacao: val(pt ? learnerRel.pt : learnerRel.en),
    parceiro_nome: val(p.partnerName),
    parceiro: {
      kind: 'subject',
      name: p.partnerName,
      slot: partnerSlot,
      rel: { pt: p.partnerRelation, en: PARTNER_EN[p.partnerRelation] },
    },
    parceiro_relacao: val(pt ? p.partnerRelation : PARTNER_EN[p.partnerRelation]),
    aluno_idioma_nativo: val(language ? (pt ? language.pt : language.en) : p.nativeLanguage),
    cidade_aluno: val(p.learnerCity, { de: `de ${p.learnerCity}`, em: `em ${p.learnerCity}` }),
    pais_aluno: country
      ? val(pt ? country.pt : country.enThe ? `the ${country.en}` : country.en, {
          de: withDe(country.pt, country.article),
          em: withEm(country.pt, country.article),
        })
      : val(p.learnerCountry),
    cidade_familia: val(p.familyCity, { de: `de ${p.familyCity}`, em: `em ${p.familyCity}` }),
    estado_familia: state
      ? val(state.pt, { de: withDe(state.pt, state.article), em: withEm(state.pt, state.article), uf: p.familyState })
      : val(p.familyState),
    nivel: val(p.level),
    objetivos: val(joinNames(p.goals.map((g) => (GOALS[g] ? (pt ? GOALS[g].pt : GOALS[g].en) : g)), lang)),
    familiares: val(joinNames(p.family.map((m) => m.name), lang)),
  }

  if (p.nextVisit) {
    const today = opts.today ?? new Date()
    const days = Math.max(0, Math.ceil((new Date(`${p.nextVisit}T12:00:00`).getTime() - today.getTime()) / 86_400_000))
    entries.data_proxima_visita = val(formatDate(p.nextVisit, lang))
    entries.dias_ate_visita = val(String(days))
  }

  return { lang, entries, cast: { ...opts.cast }, family: p.family, seed: opts.seed ?? 0, resolved: {} }
}

function slotOf(genders: ('m' | 'f')[]): Slot {
  if (genders.length > 1) return genders.every((g) => g === 'f') ? 'fp' : 'mp'
  return genders[0] ?? 'm'
}

function subjectFor(members: FamilyMember[], role: FamilyRole, example: boolean): Subject {
  const slot = slotOf(members.map((m) => m.gender))
  const words = ROLE_WORDS[role]
  const idx = { m: 0, f: 1, mp: 2, fp: 3, n: 0 }[slot]
  return {
    kind: 'subject',
    name: joinNames(
      members.map((m) => m.name),
      'pt',
    ),
    slot,
    rel: { pt: words.pt[idx], en: words.en[idx] },
    example,
    memberIds: example ? undefined : members.map((m) => m.id),
  }
}

function exampleMember(role: FamilyRole, gender: 'm' | 'f'): FamilyMember {
  const [m, f] = EXAMPLE_NAMES[role]
  return { id: `example-${role}-${gender}`, name: gender === 'm' ? m : f, role, gender }
}

/**
 * Resolve a cast alias to a family member (or several).
 *  - Gender is a preference only when the cast entry gives none; a gendered
 *    alias like "sogra" strictly wants a woman, so "sogra" and "sogro" never
 *    point at the same person.
 *  - Several matches rotate with the session seed.
 *  - Nobody matches -> an example name, flagged with `example: true`.
 */
export function resolveCast(ctx: TemplateContext, alias: string): Subject | undefined {
  if (ctx.resolved[alias]) return ctx.resolved[alias]

  let entry = ctx.cast[alias]
  if (!entry) {
    const auto = ROLE_ALIASES[alias]
    if (!auto) return undefined
    entry = {
      role: auto.role,
      gender: auto.slot === 'f' || auto.slot === 'fp' ? 'f' : auto.slot === 'm' ? 'm' : undefined,
      many: auto.slot === 'mp' || auto.slot === 'fp',
    }
  }

  const withRole = ctx.family.filter((m) => m.role === entry.role)
  const matching = entry.gender ? withRole.filter((m) => m.gender === entry.gender) : withRole

  let subject: Subject
  if (entry.many) {
    if (matching.length > 0) subject = subjectFor(matching, entry.role, false)
    else if (entry.gender) subject = subjectFor([exampleMember(entry.role, entry.gender)], entry.role, true)
    else subject = subjectFor([exampleMember(entry.role, 'm'), exampleMember(entry.role, 'f')], entry.role, true)
  } else if (matching.length > 0) {
    // Skip people already used by another alias in this session when possible.
    const used = new Set(Object.values(ctx.resolved).flatMap((s) => s.memberIds ?? []))
    const free = matching.filter((m) => !used.has(m.id))
    const pool = free.length > 0 ? free : matching
    subject = subjectFor([pool[ctx.seed % pool.length]], entry.role, false)
  } else {
    subject = subjectFor([exampleMember(entry.role, entry.gender ?? 'f')], entry.role, true)
  }

  ctx.resolved[alias] = subject
  return subject
}

/** Look up any template key: profile variables first, then cast aliases. */
export function lookup(ctx: TemplateContext, key: string): Entry | undefined {
  return ctx.entries[key] ?? resolveCast(ctx, key)
}

/** Same resolution for both languages: share the cache so names match. */
export function linkContexts(a: TemplateContext, b: TemplateContext): void {
  b.resolved = a.resolved
}
