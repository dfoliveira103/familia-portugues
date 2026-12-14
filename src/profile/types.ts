import type { FamilyRole, LangCode } from '../content/types'

/** Grammatical gender used for agreement. "n" = prefer not to say (neutral rewrites). */
export type LearnerGender = 'm' | 'f' | 'n'
export type MemberGender = 'm' | 'f'

export type PartnerRelation = 'marido' | 'esposa' | 'namorado' | 'namorada'

export type Level = 'iniciante' | 'basico' | 'intermediario'

export interface FamilyMember {
  id: string
  name: string
  role: FamilyRole
  gender: MemberGender
}

export interface Profile {
  learnerName: string
  nativeLanguage: string // key of LANGUAGES (src/profile/places.ts)
  uiLanguage: LangCode
  learnerGender: LearnerGender
  partnerName: string
  /** The partner's role to the learner: "meu marido", "minha namorada". */
  partnerRelation: PartnerRelation
  learnerCity: string
  learnerCountry: string // key of COUNTRIES
  familyCity: string
  familyState: string // UF, e.g. "MG"
  family: FamilyMember[]
  level: Level
  goals: string[] // keys of GOALS, or free text
  nextVisit?: string // ISO date
}

export const GOALS: Record<string, { en: string; pt: string }> = {
  sogra: { en: 'Talk with my mother-in-law', pt: 'conversar com a sogra' },
  visita: { en: 'Visit Brazil', pt: 'visitar o Brasil' },
  piadas: { en: "Get the family's jokes", pt: 'entender as piadas da família' },
  filhos: { en: 'Raise bilingual kids', pt: 'criar os filhos bilíngues' },
  whatsapp: { en: 'Keep up with the family WhatsApp', pt: 'acompanhar o WhatsApp da família' },
  videochamada: { en: 'Video calls with the grandparents', pt: 'fazer videochamada com os avós' },
}
