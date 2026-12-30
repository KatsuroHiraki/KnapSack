import { solveCell } from './algorithms.js'

/**
 * Runs the same algorithm as the Python lesson and records every line it visits.
 * `lines` are line numbers in KNAPSACK_CODE.
 */
export function tracePython(items, capacity) {
  const n = items.length
  const weights = items.map((i) => i.weight)
  const values = items.map((i) => i.value)
  const base = { weights, values, capacity }
  const table = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0))
  const steps = []
  let filled = 0
  const add = (kind, lines, vars, extra = {}) =>
    steps.push({ kind, lines, vars, filled, hasTable: kind !== 'def' && kind !== 'n', table: table.map((r) => [...r]), ...extra })

  add('def', [1], base)
  add('n', [2], { ...base, n })
  add('init', [3, 4], { ...base, n })
  for (let i = 1; i <= n; i++) {
    add('for-i', [5], { ...base, n, i })
    for (let w = 0; w <= capacity; w++) {
      const cell = solveCell(table, items, i, w)
      const vars = { ...base, n, i, w }
      add('for-w', [6], vars, { cell })
      add('if', [7], vars, { cell })
      table[i][w] = cell.result
      filled += 1
      if (cell.fits) add('max', [8, 9, 10, 11, 12], vars, { cell, wrote: true })
      else add('else', [13, 14], vars, { cell, wrote: true })
    }
  }
  add('return', [15], { ...base, n }, { result: table[n][capacity] })
  return steps
}
