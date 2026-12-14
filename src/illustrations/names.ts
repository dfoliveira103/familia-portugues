/** Every illustration that content can reference as "illo:<name>". */
export const ILLUSTRATION_NAMES = [
  'wave',
  'sun',
  'moon',
  'kiss',
  'hug',
  'heart',
  'house',
  'plane',
  'globe',
  'family',
  'phone',
  'coffee',
  'feijoada',
  'videocall',
  'cake',
  'suitcase',
  'person-grandma',
  'person-grandpa',
  'person-woman',
  'person-man',
  'person-girl',
  'person-boy',
] as const

export type IllustrationName = (typeof ILLUSTRATION_NAMES)[number]
