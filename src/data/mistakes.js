import { KNAPSACK_CODE } from './python.js'

const swap = (from, to) => {
  if (!KNAPSACK_CODE.includes(from)) throw new Error(`Snippet not found: ${from}`)
  return KNAPSACK_CODE.replace(from, to)
}

/** `lines` are all the line numbers accepted as the location of the mistake. */
export const MISTAKES = [
  {
    code: swap('dp[i][w] = max(', 'dp[i][w] = min('),
    lines: [8],
    symptom: 'For the four lesson items this returns 0 instead of 50.',
    fix: 'dp[i][w] = max(',
    why: 'min() keeps the worse of the two choices. The cell must hold the best value, so it has to be max().',
  },
  {
    code: swap('if weights[i - 1] <= w:', 'if weights[i - 1] < w:'),
    lines: [7],
    symptom: 'A 5 kg item is refused by a 5 kg bag.',
    fix: 'if weights[i - 1] <= w:',
    why: 'With < an item that fits exactly is treated as too heavy. An item whose weight equals the capacity is allowed, so we need <=.',
  },
  {
    code: swap('dp[i - 1][w - weights[i - 1]]', 'dp[i][w - weights[i - 1]]'),
    lines: [11],
    symptom: 'With one item of 1 kg and value 10, a 3 kg bag reports 30.',
    fix: 'dp[i - 1][w - weights[i - 1]]',
    why: 'Reading from row i means the item may already be in that smaller pack, so it can be packed again and again. Row i - 1 only knows about earlier items.',
  },
  {
    code: swap('for w in range(capacity + 1):', 'for w in range(capacity):'),
    lines: [6],
    symptom: 'The function always returns 0.',
    fix: 'for w in range(capacity + 1):',
    why: 'range(capacity) stops one short, so the last column is never filled. The answer lives in that column, and it still holds its starting 0.',
  },
]
