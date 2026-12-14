/**
 * Country and language names in Portuguese, with the article each takes.
 * Portuguese contracts prepositions with the country's article:
 * "dos Estados Unidos", "da Alemanha", "do Canadá", "de Portugal".
 */

type Article = 'o' | 'a' | 'os' | 'as' | ''

export interface Country {
  en: string
  /** English needs "the" in sentences: "from the United States". */
  enThe?: boolean
  pt: string
  article: Article
  /** Language usually spoken, key of LANGUAGES. */
  language: string
}

export const COUNTRIES: Record<string, Country> = {
  US: { enThe: true, en: 'United States', pt: 'Estados Unidos', article: 'os', language: 'en' },
  GB: { enThe: true, en: 'United Kingdom', pt: 'Reino Unido', article: 'o', language: 'en' },
  IE: { en: 'Ireland', pt: 'Irlanda', article: 'a', language: 'en' },
  CA: { en: 'Canada', pt: 'Canadá', article: 'o', language: 'en' },
  AU: { en: 'Australia', pt: 'Austrália', article: 'a', language: 'en' },
  NZ: { en: 'New Zealand', pt: 'Nova Zelândia', article: 'a', language: 'en' },
  ZA: { en: 'South Africa', pt: 'África do Sul', article: 'a', language: 'en' },
  IN: { en: 'India', pt: 'Índia', article: 'a', language: 'hi' },
  DE: { en: 'Germany', pt: 'Alemanha', article: 'a', language: 'de' },
  AT: { en: 'Austria', pt: 'Áustria', article: 'a', language: 'de' },
  CH: { en: 'Switzerland', pt: 'Suíça', article: 'a', language: 'de' },
  FR: { en: 'France', pt: 'França', article: 'a', language: 'fr' },
  BE: { en: 'Belgium', pt: 'Bélgica', article: 'a', language: 'nl' },
  NL: { enThe: true, en: 'Netherlands', pt: 'Holanda', article: 'a', language: 'nl' },
  IT: { en: 'Italy', pt: 'Itália', article: 'a', language: 'it' },
  ES: { en: 'Spain', pt: 'Espanha', article: 'a', language: 'es' },
  PT: { en: 'Portugal', pt: 'Portugal', article: '', language: 'pt' },
  SE: { en: 'Sweden', pt: 'Suécia', article: 'a', language: 'sv' },
  NO: { en: 'Norway', pt: 'Noruega', article: 'a', language: 'no' },
  DK: { en: 'Denmark', pt: 'Dinamarca', article: 'a', language: 'da' },
  FI: { en: 'Finland', pt: 'Finlândia', article: 'a', language: 'fi' },
  PL: { en: 'Poland', pt: 'Polônia', article: 'a', language: 'pl' },
  RU: { en: 'Russia', pt: 'Rússia', article: 'a', language: 'ru' },
  UA: { en: 'Ukraine', pt: 'Ucrânia', article: 'a', language: 'uk' },
  JP: { en: 'Japan', pt: 'Japão', article: 'o', language: 'ja' },
  CN: { en: 'China', pt: 'China', article: 'a', language: 'zh' },
  KR: { en: 'South Korea', pt: 'Coreia do Sul', article: 'a', language: 'ko' },
  MX: { en: 'Mexico', pt: 'México', article: 'o', language: 'es' },
  AR: { en: 'Argentina', pt: 'Argentina', article: 'a', language: 'es' },
  CL: { en: 'Chile', pt: 'Chile', article: 'o', language: 'es' },
  CO: { en: 'Colombia', pt: 'Colômbia', article: 'a', language: 'es' },
  PE: { en: 'Peru', pt: 'Peru', article: 'o', language: 'es' },
  IL: { en: 'Israel', pt: 'Israel', article: '', language: 'he' },
  NG: { en: 'Nigeria', pt: 'Nigéria', article: 'a', language: 'en' },
  PH: { enThe: true, en: 'Philippines', pt: 'Filipinas', article: 'as', language: 'tl' },
  AE: { enThe: true, en: 'United Arab Emirates', pt: 'Emirados Árabes Unidos', article: 'os', language: 'ar' },
}

export const LANGUAGES: Record<string, { en: string; pt: string }> = {
  en: { en: 'English', pt: 'inglês' },
  es: { en: 'Spanish', pt: 'espanhol' },
  fr: { en: 'French', pt: 'francês' },
  de: { en: 'German', pt: 'alemão' },
  it: { en: 'Italian', pt: 'italiano' },
  nl: { en: 'Dutch', pt: 'holandês' },
  sv: { en: 'Swedish', pt: 'sueco' },
  no: { en: 'Norwegian', pt: 'norueguês' },
  da: { en: 'Danish', pt: 'dinamarquês' },
  fi: { en: 'Finnish', pt: 'finlandês' },
  pl: { en: 'Polish', pt: 'polonês' },
  ru: { en: 'Russian', pt: 'russo' },
  uk: { en: 'Ukrainian', pt: 'ucraniano' },
  ja: { en: 'Japanese', pt: 'japonês' },
  zh: { en: 'Chinese', pt: 'chinês' },
  ko: { en: 'Korean', pt: 'coreano' },
  hi: { en: 'Hindi', pt: 'hindi' },
  he: { en: 'Hebrew', pt: 'hebraico' },
  ar: { en: 'Arabic', pt: 'árabe' },
  tl: { en: 'Tagalog', pt: 'tagalo' },
  pt: { en: 'Portuguese (European)', pt: 'português de Portugal' },
}

/** Brazilian states: UF -> name and article ("de Minas Gerais", "do Rio de Janeiro", "da Bahia"). */
export const STATES: Record<string, { pt: string; article: Article }> = {
  AC: { pt: 'Acre', article: 'o' },
  AL: { pt: 'Alagoas', article: '' },
  AP: { pt: 'Amapá', article: 'o' },
  AM: { pt: 'Amazonas', article: 'o' },
  BA: { pt: 'Bahia', article: 'a' },
  CE: { pt: 'Ceará', article: 'o' },
  DF: { pt: 'Distrito Federal', article: 'o' },
  ES: { pt: 'Espírito Santo', article: 'o' },
  GO: { pt: 'Goiás', article: '' },
  MA: { pt: 'Maranhão', article: 'o' },
  MT: { pt: 'Mato Grosso', article: '' },
  MS: { pt: 'Mato Grosso do Sul', article: '' },
  MG: { pt: 'Minas Gerais', article: '' },
  PA: { pt: 'Pará', article: 'o' },
  PB: { pt: 'Paraíba', article: 'a' },
  PR: { pt: 'Paraná', article: 'o' },
  PE: { pt: 'Pernambuco', article: '' },
  PI: { pt: 'Piauí', article: 'o' },
  RJ: { pt: 'Rio de Janeiro', article: 'o' },
  RN: { pt: 'Rio Grande do Norte', article: 'o' },
  RS: { pt: 'Rio Grande do Sul', article: 'o' },
  RO: { pt: 'Rondônia', article: '' },
  RR: { pt: 'Roraima', article: '' },
  SC: { pt: 'Santa Catarina', article: '' },
  SP: { pt: 'São Paulo', article: '' },
  SE: { pt: 'Sergipe', article: '' },
  TO: { pt: 'Tocantins', article: 'o' },
}

const DE: Record<Article, string> = { o: 'do', a: 'da', os: 'dos', as: 'das', '': 'de' }
const EM: Record<Article, string> = { o: 'no', a: 'na', os: 'nos', as: 'nas', '': 'em' }

/** "dos Estados Unidos", "de Portugal" */
export function withDe(name: string, article: Article): string {
  return `${DE[article]} ${name}`
}
/** "nos Estados Unidos", "em Portugal" */
export function withEm(name: string, article: Article): string {
  return `${EM[article]} ${name}`
}
