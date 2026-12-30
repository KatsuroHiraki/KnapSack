import { expect, it } from 'vitest'
import { MISTAKES } from './mistakes.js'
import { KNAPSACK_CODE } from './python.js'

it('each snippet differs from the correct code only on the marked line', () => {
  const good = KNAPSACK_CODE.split('\n')
  for (const m of MISTAKES) {
    const changed = m.code.split('\n').flatMap((l, k) => (l === good[k] ? [] : [k + 1]))
    expect(changed).toEqual(m.lines)
    expect(good[m.lines[0] - 1].trim()).toBe(m.fix)
  }
})
