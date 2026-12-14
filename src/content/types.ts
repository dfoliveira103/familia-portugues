/**
 * Content schema: units, lessons and exercises.
 *
 * Lesson JSON files under /content are typed by these interfaces. Every
 * Portuguese string ("pt") is a TEMPLATE rendered by src/engine/template, so it
 * may contain {variables}. Every learner-language string is a `Tr` object with
 * one key per UI language ("en" for now) and may contain {variables} too.
 *
 * See docs/CONTENT_GUIDE.md for the authoring guide.
 */

/** Translations keyed by UI language code, e.g. { "en": "Hello" }. */
export type Tr = Partial<Record<LangCode, string>> & { en: string }

export type LangCode = 'en' | 'es' | 'fr' | 'de' | 'it'

/** Illustration reference: "illo:<name>" (SVG in src/illustrations) or "emoji:<char>". */
export type ImageRef = string

/**
 * A cast entry binds a template alias to a family member by role.
 * Example: "sogra": { "role": "sogro", "gender": "f" }
 * Aliases that are role words (sogra, cunhado, avó...) are cast automatically,
 * so most lessons never need to declare this.
 */
export interface CastEntry {
  role: FamilyRole
  /** Preferred gender; a member of the other gender is used if none matches. */
  gender?: 'm' | 'f'
  /** true = all members with this role (renders "Rafa e Bia", plural agreement). */
  many?: boolean
}

export type FamilyRole =
  | 'sogro' // sogro / sogra
  | 'cunhado' // cunhado / cunhada
  | 'concunhado'
  | 'sobrinho'
  | 'afilhado'
  | 'avo' // avô / avó (partner's grandparent)
  | 'tio'
  | 'primo'
  | 'enteado'
  | 'filho'
  | 'padrinho' // padrinho / madrinha
  | 'genro' // genro / nora
  | 'amigo'

export interface VocabItem {
  /** Stable id used by spaced repetition, e.g. "oi". */
  id: string
  pt: string
  tr: Tr
  image?: ImageRef
}

export interface Unit {
  id: string
  order: number
  title: { pt: string } & Tr
  description: Tr
  image: ImageRef
  /** Tailwind-friendly hex color for the unit's tiles. */
  color: string
  /** Lesson ids in order. Empty = "coming soon". */
  lessons: string[]
  /** Achievement granted when every lesson in the unit is done. */
  achievement?: string
}

export interface Lesson {
  id: string
  unitId: string
  title: { pt: string } & Tr
  /** Shown on the lesson start screen. */
  goal: Tr
  minutes: number
  /** XP for finishing the lesson (default 10). */
  xp?: number
  cast?: Record<string, CastEntry>
  vocab: VocabItem[]
  exercises: Exercise[]
}

interface ExerciseBase {
  /** Unique inside the lesson. Spaced repetition stores "lessonId/exerciseId". */
  id: string
  /** Instruction in the learner's language. Each type has a sensible default. */
  prompt?: Tr
  /** Vocab ids practised here; a mistake schedules them for review. */
  vocab?: string[]
  /** Extra cast for this exercise only. */
  cast?: Record<string, CastEntry>
}

export interface Choice {
  /** Portuguese option (template). */
  pt?: string
  /** Learner-language option, used when the option is a translation. */
  tr?: Tr
  correct?: boolean
  /** Shown after picking this option. */
  feedback?: Tr
}

/** 1. Word <-> picture matching (Drops style). 3 to 5 pairs. */
export interface MatchExercise extends ExerciseBase {
  type: 'match'
  pairs: { pt: string; image: ImageRef; tr?: Tr }[]
}

/** 2. Multiple choice. */
export interface MultipleChoiceExercise extends ExerciseBase {
  type: 'multiple_choice'
  /** Portuguese sentence or question shown big (optional). */
  pt?: string
  /** Learner-language question shown big (optional). */
  question?: Tr
  image?: ImageRef
  choices: Choice[]
}

/** 3. Build the sentence from word blocks. */
export interface BuildSentenceExercise extends ExerciseBase {
  type: 'build_sentence'
  /** What to build, in the learner's language. */
  translation: Tr
  /** The Portuguese answer (template). Blocks are its words, shuffled. */
  answer: string
  /** Other accepted orders/answers (templates). */
  accept?: string[]
  /** Wrong blocks mixed in. */
  distractors?: string[]
}

/** 4. Fill in the blank. Use "___" in the sentence where the gap is. */
export interface FillBlankExercise extends ExerciseBase {
  type: 'fill_blank'
  sentence: string
  translation?: Tr
  choices: Choice[]
}

/** 5. Listen (pt-BR TTS) and choose. */
export interface ListenChooseExercise extends ExerciseBase {
  type: 'listen_choose'
  /** Text spoken by TTS (template). Hidden until answered. */
  audio: string
  choices: Choice[]
}

/** 6. Simulated mini-dialogue with a family member. */
export interface DialogueExercise extends ExerciseBase {
  type: 'dialogue'
  /** Cast alias of who the learner is talking to, e.g. "sogra". */
  with: string
  scene?: Tr
  lines: DialogueLine[]
}

export type DialogueLine =
  | { from: 'them'; pt: string; tr?: Tr }
  | { from: 'me'; choices: Choice[] }

/** 7. WhatsApp message: read and answer a question, or pick a reply. */
export interface WhatsAppExercise extends ExerciseBase {
  type: 'whatsapp'
  /** Chat name (template), e.g. "Família {parceiro_sobrenome}" or "{sogra}". */
  chat: string
  /** true = group chat (sender names shown). */
  group?: boolean
  messages: WhatsAppMessage[]
  task:
    | { kind: 'read'; question: Tr; choices: Choice[] }
    | { kind: 'reply'; choices: Choice[] }
}

export interface WhatsAppMessage {
  /** Cast alias, "parceiro", or "me". */
  from: string
  pt: string
  time?: string
  /** Render as a voice note bubble that plays TTS. */
  voice?: boolean
}

/** 8. Culture note: a short card, no exercise. */
export interface CultureNote extends ExerciseBase {
  type: 'culture_note'
  title: Tr
  body: Tr
  image?: ImageRef
  /** Optional Portuguese example with audio. */
  pt?: string
}

export type Exercise =
  | MatchExercise
  | MultipleChoiceExercise
  | BuildSentenceExercise
  | FillBlankExercise
  | ListenChooseExercise
  | DialogueExercise
  | WhatsAppExercise
  | CultureNote

export type ExerciseType = Exercise['type']

export interface Achievement {
  id: string
  /** first_lesson | perfect_lesson | first_review | unit:<unitId> | streak:<days> | xp:<total> */
  rule: string
  title: Tr
  description: Tr
  image: ImageRef
}
