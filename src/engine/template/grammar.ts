import type { FamilyRole } from '../../content/types'

/**
 * Grammatical slot of a subject, used to pick a form:
 *  m  = masculine singular   f  = feminine singular
 *  mp = masculine plural     fp = feminine plural (all members feminine)
 *  n  = learner who prefers not to state a gender (neutral rewrites)
 */
export type Slot = 'm' | 'f' | 'mp' | 'fp' | 'n'

type Forms4 = [m: string, f: string, mp: string, fp: string]

/** Words that agree with a subject, usable as {alias.word}. */
export const AGREEING_WORDS: Record<string, Forms4> = {
  o: ['o', 'a', 'os', 'as'],
  um: ['um', 'uma', 'uns', 'umas'],
  do: ['do', 'da', 'dos', 'das'],
  no: ['no', 'na', 'nos', 'nas'],
  ao: ['ao', 'à', 'aos', 'às'],
  pelo: ['pelo', 'pela', 'pelos', 'pelas'],
  ele: ['ele', 'ela', 'eles', 'elas'],
  dele: ['dele', 'dela', 'deles', 'delas'],
  meu: ['meu', 'minha', 'meus', 'minhas'],
  seu: ['seu', 'sua', 'seus', 'suas'],
  esse: ['esse', 'essa', 'esses', 'essas'],
  este: ['este', 'esta', 'estes', 'estas'],
  querido: ['querido', 'querida', 'queridos', 'queridas'],
  lindo: ['lindo', 'linda', 'lindos', 'lindas'],
  obrigado: ['obrigado', 'obrigada', 'obrigados', 'obrigadas'],
}

/** Family role words in Portuguese and English. */
export const ROLE_WORDS: Record<FamilyRole, { pt: Forms4; en: Forms4 }> = {
  sogro: {
    pt: ['sogro', 'sogra', 'sogros', 'sogras'],
    en: ['father-in-law', 'mother-in-law', 'parents-in-law', 'mothers-in-law'],
  },
  cunhado: {
    pt: ['cunhado', 'cunhada', 'cunhados', 'cunhadas'],
    en: ['brother-in-law', 'sister-in-law', 'siblings-in-law', 'sisters-in-law'],
  },
  concunhado: {
    pt: ['concunhado', 'concunhada', 'concunhados', 'concunhadas'],
    en: ["sibling-in-law's husband", "sibling-in-law's wife", "siblings-in-law's partners", "siblings-in-law's wives"],
  },
  sobrinho: {
    pt: ['sobrinho', 'sobrinha', 'sobrinhos', 'sobrinhas'],
    en: ['nephew', 'niece', 'nephews and nieces', 'nieces'],
  },
  afilhado: {
    pt: ['afilhado', 'afilhada', 'afilhados', 'afilhadas'],
    en: ['godson', 'goddaughter', 'godchildren', 'goddaughters'],
  },
  avo: {
    pt: ['avô', 'avó', 'avós', 'avós'],
    en: ['grandpa', 'grandma', 'grandparents', 'grandmas'],
  },
  tio: {
    pt: ['tio', 'tia', 'tios', 'tias'],
    en: ['uncle', 'aunt', 'aunts and uncles', 'aunts'],
  },
  primo: {
    pt: ['primo', 'prima', 'primos', 'primas'],
    en: ['cousin', 'cousin', 'cousins', 'cousins'],
  },
  enteado: {
    pt: ['enteado', 'enteada', 'enteados', 'enteadas'],
    en: ['stepson', 'stepdaughter', 'stepchildren', 'stepdaughters'],
  },
  filho: {
    pt: ['filho', 'filha', 'filhos', 'filhas'],
    en: ['son', 'daughter', 'children', 'daughters'],
  },
  padrinho: {
    pt: ['padrinho', 'madrinha', 'padrinhos', 'madrinhas'],
    en: ['godfather', 'godmother', 'godparents', 'godmothers'],
  },
  genro: {
    pt: ['genro', 'nora', 'genros', 'noras'],
    en: ['son-in-law', 'daughter-in-law', 'children-in-law', 'daughters-in-law'],
  },
  amigo: {
    pt: ['amigo', 'amiga', 'amigos', 'amigas'],
    en: ['friend', 'friend', 'friends', 'friends'],
  },
}

export const ROLE_ORDER = Object.keys(ROLE_WORDS) as FamilyRole[]

/** Example names used when the learner has not added anyone with a role. */
export const EXAMPLE_NAMES: Record<FamilyRole, [m: string, f: string]> = {
  sogro: ['Seu José', 'Dona Maria'],
  cunhado: ['Rafa', 'Bia'],
  concunhado: ['Léo', 'Carla'],
  sobrinho: ['Pedrinho', 'Lulu'],
  afilhado: ['Davi', 'Alice'],
  avo: ['Vô Antônio', 'Vó Lourdes'],
  tio: ['Tio Beto', 'Tia Nena'],
  primo: ['Gui', 'Manu'],
  enteado: ['Lucas', 'Sofia'],
  filho: ['Theo', 'Helena'],
  padrinho: ['Padrinho Zeca', 'Madrinha Rosa'],
  genro: ['Marcos', 'Paula'],
  amigo: ['Caio', 'Júlia'],
}

const SLOT_INDEX: Record<Exclude<Slot, 'n'>, number> = { m: 0, f: 1, mp: 2, fp: 3 }

/**
 * "cansado" + "cansada" -> "cansado/a". Used for a neutral learner when the
 * author gave no neutral rewrite.
 */
export function slashForm(m: string, f: string): string {
  if (m === f) return m
  let i = 0
  while (i < m.length && i < f.length && m[i] === f[i]) i++
  if (i >= 3) return `${m}/${f.slice(i)}`
  return `${m}/${f}`
}

/** Pick an agreeing word for a slot. */
export function wordFor(forms: Forms4, slot: Slot): string {
  if (slot === 'n') return slashForm(forms[0], forms[1])
  return forms[SLOT_INDEX[slot]]
}

/**
 * Pick from author-written forms "{alias:m|f}", "{alias:m|f|n}" or
 * "{alias:m|f|mp|fp}". Learners use index 2 as their neutral form; groups use
 * indexes 2 and 3 as plurals.
 */
export function pickForm(forms: string[], slot: Slot): string {
  const [m, f = m] = forms
  switch (slot) {
    case 'm':
      return m
    case 'f':
      return f
    case 'n':
      return forms[2] ?? slashForm(m, f)
    case 'mp':
      return forms[2] ?? m
    case 'fp':
      return forms[3] ?? forms[2] ?? f
  }
}

/** Reverse index: "sogra" -> { role: sogro, slot: f }. */
export const ROLE_ALIASES: Record<string, { role: FamilyRole; slot: Exclude<Slot, 'n'> }> = (() => {
  const out: Record<string, { role: FamilyRole; slot: Exclude<Slot, 'n'> }> = {}
  for (const role of ROLE_ORDER) {
    const [m, f, mp, fp] = ROLE_WORDS[role].pt
    // Plain ASCII aliases too, so authors can type {avo} / {ava} without accents.
    out[m] ??= { role, slot: 'm' }
    out[f] ??= { role, slot: 'f' }
    out[mp] ??= { role, slot: 'mp' }
    out[fp] ??= { role, slot: 'fp' }
  }
  out['avo'] = { role: 'avo', slot: 'm' }
  out['ava'] = { role: 'avo', slot: 'f' }
  out['avos'] = { role: 'avo', slot: 'mp' }
  return out
})()
