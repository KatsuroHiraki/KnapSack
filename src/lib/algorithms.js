/**
 * The three 0/1 knapsack algorithms, as plain functions with no UI in them.
 * An item is { id, name, weight, value }. Weights and capacities are whole numbers.
 * Every result has the same shape: { selected: [item indexes], weight, value, work }.
 */

const total = (items, selected, key) => selected.reduce((sum, i) => sum + items[i][key], 0)

const summarise = (items, selected, extra) => ({
  selected: [...selected].sort((a, b) => a - b),
  weight: total(items, selected, 'weight'),
  value: total(items, selected, 'value'),
  ...extra,
})

const maskToIndexes = (mask, n) => {
  const out = []
  for (let i = 0; i < n; i++) if (mask & (1 << i)) out.push(i)
  return out
}

/**
 * Brute force, written so that it can be paused between batches.
 * It visits all 2^n combinations in Gray-code order: consecutive combinations
 * differ by exactly one item, so each needs one addition or subtraction.
 */
export function createBruteForce(items, capacity) {
  const n = items.length
  const count = 2 ** n
  let k = 0
  let mask = 0
  let weight = 0
  let value = 0
  let best = 0
  let bestValue = 0

  return {
    count,
    get checked() {
      return k
    },
    /** Checks up to `batch` more combinations. Returns true once all are checked. */
    run(batch = Infinity) {
      const end = Math.min(count, k + batch)
      for (; k < end; k++) {
        if (k > 0) {
          const bit = 31 - Math.clz32(k & -k)
          mask ^= 1 << bit
          const sign = mask & (1 << bit) ? 1 : -1
          weight += sign * items[bit].weight
          value += sign * items[bit].value
        }
        if (weight <= capacity && value > bestValue) {
          bestValue = value
          best = mask
        }
      }
      return k >= count
    },
    result() {
      return summarise(items, maskToIndexes(best, n), { work: count })
    },
  }
}

export function bruteForce(items, capacity) {
  const search = createBruteForce(items, capacity)
  search.run()
  return search.result()
}

/** Every combination in counting order, for the visualisation of small inputs. */
export function listCombinations(items, capacity) {
  let bestValue = -1
  return Array.from({ length: 2 ** items.length }, (_, mask) => {
    const selected = maskToIndexes(mask, items.length)
    const weight = total(items, selected, 'weight')
    const value = total(items, selected, 'value')
    const fits = weight <= capacity
    const isNewBest = fits && value > bestValue
    if (isNewBest) bestValue = value
    return { mask, selected, weight, value, fits, isNewBest, bestValue }
  })
}

export const GREEDY_STRATEGIES = {
  ratio: { label: 'Best value per kg', compare: (a, b) => b.value / b.weight - a.value / a.weight },
  value: { label: 'Highest value', compare: (a, b) => b.value - a.value },
  weight: { label: 'Lightest', compare: (a, b) => a.weight - b.weight },
}

export function greedyOrder(items, strategy) {
  const { compare } = GREEDY_STRATEGIES[strategy]
  return items.map((_, i) => i).sort((a, b) => compare(items[a], items[b]) || a - b)
}

/** Greedy for 0/1 knapsack: sort once, then take each item that still fits. */
export function greedy(items, capacity, strategy = 'ratio') {
  let room = capacity
  const steps = greedyOrder(items, strategy).map((index) => {
    const taken = items[index].weight <= room
    const step = { index, taken, roomBefore: room }
    if (taken) room -= items[index].weight
    return { ...step, roomAfter: room }
  })
  const selected = steps.filter((s) => s.taken).map((s) => s.index)
  return summarise(items, selected, { steps, work: items.length })
}

/** Greedy by ratio when items may be cut. This one is always optimal. */
export function fractionalGreedy(items, capacity) {
  let room = capacity
  let value = 0
  const parts = []
  for (const index of greedyOrder(items, 'ratio')) {
    if (room <= 0) break
    const fraction = Math.min(1, room / items[index].weight)
    room -= fraction * items[index].weight
    value += fraction * items[index].value
    parts.push({ index, fraction })
  }
  return { parts, value, weight: capacity - room }
}

/** Works out one cell from the row above, and keeps both candidates for display. */
export function solveCell(table, items, i, w) {
  const item = items[i - 1]
  const exclude = table[i - 1][w]
  const fits = item.weight <= w
  const rest = fits ? table[i - 1][w - item.weight] : null
  const include = fits ? item.value + rest : null
  const result = fits ? Math.max(exclude, include) : exclude
  const choice = !fits ? 'too-heavy' : include > exclude ? 'include' : include < exclude ? 'exclude' : 'tie'
  return { i, w, item, fits, exclude, rest, include, result, choice }
}

/** The same bottom-up table as the Python lesson. */
export function buildTable(items, capacity) {
  const table = Array.from({ length: items.length + 1 }, () => new Array(capacity + 1).fill(0))
  for (let i = 1; i <= items.length; i++) {
    for (let w = 0; w <= capacity; w++) {
      table[i][w] = solveCell(table, items, i, w).result
    }
  }
  return table
}

/**
 * Walks from the bottom-right cell to row 0 to find which items were packed.
 * On a tie both answers are optimal; `takeOnTie` picks which one to follow.
 */
export function backtrack(table, items, capacity, takeOnTie = false) {
  const steps = []
  let w = capacity
  for (let i = items.length; i >= 1; i--) {
    const cell = solveCell(table, items, i, w)
    const taken = cell.choice === 'include' || (cell.choice === 'tie' && takeOnTie)
    const nextW = taken ? w - cell.item.weight : w
    steps.push({ ...cell, taken, nextW })
    w = nextW
  }
  return steps
}

export function dynamicProgramming(items, capacity) {
  const table = buildTable(items, capacity)
  const selected = backtrack(table, items, capacity)
    .filter((s) => s.taken)
    .map((s) => s.i - 1)
  return summarise(items, selected, { table, work: items.length * (capacity + 1) })
}

/**
 * Every moment of filling the table. `detailed` gives three moments for each
 * cell (find it, compare, write); otherwise each cell is a single moment.
 */
export function tableSteps(items, capacity, detailed = true) {
  const table = buildTable(items, capacity)
  const steps = [{ phase: 'start', filled: 0 }]
  let filled = 0
  for (let i = 1; i <= items.length; i++) {
    for (let w = 0; w <= capacity; w++) {
      const cell = solveCell(table, items, i, w)
      if (detailed) {
        steps.push({ ...cell, phase: 'locate', filled })
        steps.push({ ...cell, phase: 'compare', filled })
      }
      filled += 1
      steps.push({ ...cell, phase: 'write', filled })
    }
  }
  steps.push({ phase: 'done', filled })
  return steps
}

/** Average time of one run in milliseconds; short jobs repeat to beat timer rounding. */
export function timeRun(fn, budgetMs = 4) {
  const start = performance.now()
  let runs = 0
  let elapsed = 0
  do {
    fn()
    runs += 1
    elapsed = performance.now() - start
  } while (elapsed < budgetMs && runs < 20000)
  return elapsed / runs
}
