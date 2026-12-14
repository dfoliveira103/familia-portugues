import { describe, expect, it } from 'vitest'
import { ACHIEVEMENTS, LESSONS, UNITS } from './loader'
import type { Choice, Exercise, Tr } from './types'
import { buildContext, renderTemplate } from '../engine/template'
import { ILLUSTRATION_NAMES } from '../illustrations/names'
import { normalize, splitTemplate } from '../engine/lesson/text'
import { anna, mark, sam } from '../test/fixtures'

/**
 * Content checks: run `npm test` after editing any JSON in /content.
 * Every template must render for a learner of each gender, with and without
 * family members, and every question must have exactly one right answer.
 */

const profiles = { anna, mark, sam }

function* strings(e: Exercise): Generator<{ pt?: string; tr?: Tr }> {
  const choices = (cs: Choice[]) => cs.map((c) => ({ pt: c.pt, tr: c.tr ?? c.feedback }))
  yield { tr: e.prompt }
  switch (e.type) {
    case 'match':
      for (const p of e.pairs) yield { pt: p.pt, tr: p.tr }
      break
    case 'multiple_choice':
      yield { pt: e.pt, tr: e.question }
      yield* choices(e.choices)
      break
    case 'build_sentence':
      yield { pt: e.answer, tr: e.translation }
      for (const d of [...(e.accept ?? []), ...(e.distractors ?? [])]) yield { pt: d }
      break
    case 'fill_blank':
      yield { pt: e.sentence, tr: e.translation }
      yield* choices(e.choices)
      break
    case 'listen_choose':
      yield { pt: e.audio }
      yield* choices(e.choices)
      break
    case 'dialogue':
      yield { pt: `{${e.with}}`, tr: e.scene }
      for (const l of e.lines) {
        if (l.from === 'them') yield { pt: l.pt, tr: l.tr }
        else yield* choices(l.choices)
      }
      break
    case 'whatsapp':
      yield { pt: e.chat }
      for (const m of e.messages) yield { pt: m.from === 'me' || m.from === 'parceiro' ? m.pt : `{${m.from}} ${m.pt}` }
      if (e.task.kind === 'read') yield { tr: e.task.question }
      yield* choices(e.task.choices)
      break
    case 'culture_note':
      yield { pt: e.pt, tr: e.title }
      yield { tr: e.body }
      break
  }
}

function choiceSets(e: Exercise): Choice[][] {
  switch (e.type) {
    case 'multiple_choice':
    case 'fill_blank':
    case 'listen_choose':
      return [e.choices]
    case 'dialogue':
      return e.lines.flatMap((l) => (l.from === 'me' ? [l.choices] : []))
    case 'whatsapp':
      return [e.task.choices]
    default:
      return []
  }
}

function images(e: Exercise): string[] {
  if (e.type === 'match') return e.pairs.map((p) => p.image)
  if ((e.type === 'multiple_choice' || e.type === 'culture_note') && e.image) return [e.image]
  return []
}

const validImage = (ref: string) =>
  ref.startsWith('emoji:') || (ILLUSTRATION_NAMES as readonly string[]).includes(ref.replace(/^illo:/, ''))

describe('content', () => {
  it('has units in order with existing lessons', () => {
    expect(UNITS.map((u) => u.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    for (const u of UNITS) {
      expect(validImage(u.image), u.image).toBe(true)
      for (const id of u.lessons) {
        expect(LESSONS[id], id).toBeDefined()
        expect(LESSONS[id].unitId).toBe(u.id)
      }
    }
  })

  it('achievements reference real images', () => {
    for (const a of ACHIEVEMENTS) expect(validImage(a.image), a.id).toBe(true)
  })

  for (const lesson of Object.values(LESSONS)) {
    describe(lesson.id, () => {
      it('has 8 to 12 exercises with unique ids', () => {
        expect(lesson.exercises.length).toBeGreaterThanOrEqual(8)
        expect(lesson.exercises.length).toBeLessThanOrEqual(12)
        const ids = lesson.exercises.map((e) => e.id)
        expect(new Set(ids).size).toBe(ids.length)
      })

      it('references known vocab and images', () => {
        const vocab = new Set(lesson.vocab.map((v) => v.id))
        for (const e of lesson.exercises) {
          for (const v of e.vocab ?? []) expect(vocab.has(v), `${e.id}: ${v}`).toBe(true)
          for (const img of images(e)) expect(validImage(img), `${e.id}: ${img}`).toBe(true)
        }
        for (const v of lesson.vocab) if (v.image) expect(validImage(v.image), v.id).toBe(true)
      })

      it('has exactly one right answer per question', () => {
        for (const e of lesson.exercises)
          for (const set of choiceSets(e)) expect(set.filter((c) => c.correct).length, e.id).toBe(1)
      })

      it('has 3 to 5 pairs in match exercises', () => {
        for (const e of lesson.exercises)
          if (e.type === 'match') {
            expect(e.pairs.length).toBeGreaterThanOrEqual(3)
            expect(e.pairs.length).toBeLessThanOrEqual(5)
          }
      })

      for (const [name, profile] of Object.entries(profiles)) {
        it(`renders every template for ${name}`, () => {
          const ptCtx = buildContext(profile, 'pt', { cast: lesson.cast })
          const enCtx = buildContext(profile, 'en', { cast: lesson.cast })
          const check = (t: string | undefined, ctx: typeof ptCtx) => {
            if (!t) return
            const r = renderTemplate(t, ctx)
            expect(r.missing, t).toEqual([])
          }
          check(lesson.title.pt, ptCtx)
          check(lesson.goal.en, enCtx)
          for (const e of lesson.exercises)
            for (const s of strings(e)) {
              check(s.pt, ptCtx)
              check(s.tr?.en, enCtx)
            }
        })

        it(`keeps build-sentence blocks unambiguous for ${name}`, () => {
          const ctx = buildContext(profile, 'pt', { cast: lesson.cast })
          for (const e of lesson.exercises) {
            if (e.type !== 'build_sentence') continue
            const answer = splitTemplate(e.answer).map((w) => normalize(renderTemplate(w, ctx).text))
            for (const d of e.distractors ?? [])
              expect(answer, `${e.id}: distractor "${d}" is part of the answer`).not.toContain(normalize(renderTemplate(d, ctx).text))
          }
        })

        it(`keeps choices distinct for ${name}`, () => {
          const pt = buildContext(profile, 'pt', { cast: lesson.cast })
          const en = buildContext(profile, 'en', { cast: lesson.cast })
          for (const e of lesson.exercises)
            for (const set of choiceSets(e)) {
              const labels = set.map((c) => normalize(c.pt ? renderTemplate(c.pt, pt).text : renderTemplate(c.tr?.en ?? '', en).text))
              expect(new Set(labels).size, `${e.id}: ${labels.join(' / ')}`).toBe(labels.length)
            }
        })
      }
    })
  }
})
