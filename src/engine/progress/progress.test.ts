import { describe, expect, it } from 'vitest'
import { emptyState } from '../../storage/types'
import { awardXp, currentStreak, lessonXp } from './gamification'
import { dueItems, markRight, markWrong } from './review'

describe('streak and XP', () => {
  it('counts consecutive days and resets after a gap', () => {
    let p = emptyState().progress
    p = awardXp(p, 10, '2026-12-01')
    p = awardXp(p, 10, '2026-12-01')
    p = awardXp(p, 10, '2026-12-02')
    expect(p.streak.current).toBe(2)
    expect(p.xpTotal).toBe(30)
    expect(p.xpByDay['2026-12-01']).toBe(20)
    expect(currentStreak(p, '2026-12-03')).toBe(2)
    expect(currentStreak(p, '2026-12-04')).toBe(0)
    p = awardXp(p, 10, '2026-12-05')
    expect(p.streak).toEqual({ current: 1, longest: 2, lastDay: '2026-12-05' })
  })

  it('handles month boundaries', () => {
    let p = awardXp(emptyState().progress, 10, '2026-11-30')
    p = awardXp(p, 10, '2026-12-01')
    expect(p.streak.current).toBe(2)
  })

  it('gives a perfect bonus', () => {
    expect(lessonXp(undefined, 1)).toBe(15)
    expect(lessonXp(12, 0.8)).toBe(12)
  })
})

describe('spaced repetition', () => {
  it('schedules wrong answers and grows intervals', () => {
    let q = markWrong({}, 'l1/e1', '2026-12-01')
    expect(q['l1/e1'].due).toBe('2026-12-02')
    expect(dueItems(q, '2026-12-01')).toEqual([])
    expect(dueItems(q, '2026-12-02')).toEqual(['l1/e1'])
    q = markRight(q, 'l1/e1', '2026-12-02')
    expect(q['l1/e1']).toEqual({ box: 1, due: '2026-12-04' })
    for (let i = 0; i < 5; i++) q = markRight(q, 'l1/e1', '2026-12-04')
    expect(q['l1/e1']).toBeUndefined()
  })
})
