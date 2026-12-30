import { expect, it } from 'vitest'
import { KNAPSACK_CODE } from '../data/python.js'
import { MINI } from '../data/items.js'
import { buildTable } from './algorithms.js'
import { tracePython } from './pythonTrace.js'

it('trace ends with the real table and points at the right lines', () => {
  const steps = tracePython(MINI.items, MINI.capacity)
  expect(steps.at(-1).table).toEqual(buildTable(MINI.items, MINI.capacity))
  expect(steps.at(-1).result).toBe(30)
  const lines = KNAPSACK_CODE.split('\n')
  const first = { def: 'def', n: 'n =', init: 'dp = ', 'for-i': 'for i', 'for-w': 'for w', if: 'if', max: 'dp[i][w] = max', else: 'else', return: 'return' }
  for (const s of steps) expect(lines[s.lines[0] - 1].trim().startsWith(first[s.kind])).toBe(true)
})
