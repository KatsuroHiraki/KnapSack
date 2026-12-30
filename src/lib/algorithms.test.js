import { describe, expect, it } from 'vitest'
import * as A from './algorithms.js'
import { LESSON, TRAP, TRIP } from '../data/items.js'

const names = (set, r) => r.selected.map((i) => set.items[i].name)

describe('known examples', () => {
  it('trip: 10 kg holds RM6500', () => {
    const r = A.dynamicProgramming(TRIP.items, TRIP.capacity)
    expect([r.value, r.weight]).toEqual([6500, 10])
    expect(names(TRIP, r)).toEqual(['Laptop', 'Camera', 'Clothes', 'Headphones'])
  })
  it('lesson table matches a hand-worked one', () => {
    expect(A.buildTable(LESSON.items, LESSON.capacity)).toEqual([
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 30, 30, 30],
      [0, 0, 20, 30, 30, 50],
      [0, 0, 20, 30, 40, 50],
      [0, 10, 20, 30, 40, 50],
    ])
  })
  it('lesson has exactly two best packs and backtracking finds each', () => {
    const t = A.buildTable(LESSON.items, 5)
    const pick = (tie) => A.backtrack(t, LESSON.items, 5, tie).filter((s) => s.taken).map((s) => s.item.name).sort()
    expect(pick(false)).toEqual(['Camera', 'Laptop'])
    expect(pick(true)).toEqual(['Clothes', 'Headphones'])
    expect(A.listCombinations(LESSON.items, 5).filter((c) => c.fits && c.value === 50)).toHaveLength(2)
  })
  it('every greedy rule misses the best pack in the trap set', () => {
    const best = A.dynamicProgramming(TRAP.items, TRAP.capacity).value
    expect(best).toBe(960)
    const got = Object.keys(A.GREEDY_STRATEGIES).map((s) => A.greedy(TRAP.items, TRAP.capacity, s).value)
    expect(got).toEqual([650, 710, 530])
    expect(A.fractionalGreedy(TRAP.items, TRAP.capacity).value).toBeCloseTo(984)
  })
})

describe('random inputs', () => {
  let seed = 7
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n
  it('DP equals brute force; greedy never beats it; fractional is an upper bound', () => {
    for (let t = 0; t < 400; t++) {
      const items = Array.from({ length: rnd(10) }, (_, i) => ({ id: i, name: `${i}`, weight: 1 + rnd(12), value: rnd(50) }))
      const cap = rnd(35)
      const dp = A.dynamicProgramming(items, cap)
      const bf = A.bruteForce(items, cap)
      expect(dp.value).toBe(bf.value)
      expect(dp.value).toBe(dp.table[items.length][cap])
      expect(dp.weight).toBeLessThanOrEqual(cap)
      expect(bf.weight).toBeLessThanOrEqual(cap)
      for (const s of Object.keys(A.GREEDY_STRATEGIES)) {
        const g = A.greedy(items, cap, s)
        expect(g.weight).toBeLessThanOrEqual(cap)
        expect(g.value).toBeLessThanOrEqual(dp.value)
      }
      expect(A.fractionalGreedy(items, cap).value).toBeGreaterThanOrEqual(dp.value - 1e-9)
    }
  })
  it('batched brute force gives the same answer', () => {
    const items = Array.from({ length: 12 }, (_, i) => ({ weight: 1 + rnd(9), value: rnd(90), id: i }))
    const s = A.createBruteForce(items, 25)
    while (!s.run(37));
    expect(s.result()).toEqual(A.bruteForce(items, 25))
  })
})
