import type { Profile } from '../profile/types'

export const anna: Profile = {
  learnerName: 'Anna',
  nativeLanguage: 'en',
  uiLanguage: 'en',
  learnerGender: 'f',
  partnerName: 'Diego',
  partnerRelation: 'marido',
  learnerCity: 'Chicago',
  learnerCountry: 'US',
  familyCity: 'Belo Horizonte',
  familyState: 'MG',
  family: [
    { id: '1', name: 'Dona Célia', role: 'sogro', gender: 'f' },
    { id: '2', name: 'Rafa', role: 'cunhado', gender: 'm' },
    { id: '3', name: 'Lulu', role: 'sobrinho', gender: 'f' },
    { id: '4', name: 'Tom', role: 'sobrinho', gender: 'm' },
  ],
  level: 'iniciante',
  goals: ['sogra', 'visita'],
  nextVisit: '2026-12-20',
}

export const mark: Profile = {
  ...anna,
  learnerName: 'Mark',
  learnerGender: 'm',
  partnerName: 'Ana',
  partnerRelation: 'namorada',
  learnerCountry: 'DE',
  nativeLanguage: 'de',
  family: [],
}

export const sam: Profile = { ...anna, learnerName: 'Sam', learnerGender: 'n', learnerCountry: 'PT' }
