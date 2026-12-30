import { DpTable } from '../../components/DpTable.jsx'
import { C, Prose } from '../../components/ui.jsx'
import { PREDICT } from '../../data/items.js'
import { buildTable, solveCell } from '../../lib/algorithms.js'
import { Answers, Rounds } from './Rounds.jsx'

const { items, capacity } = PREDICT
const TABLE = buildTable(items, capacity)
const ROUNDS = [
  [1, 1],
  [2, 3],
  [2, 5],
  [3, 4],
  [3, 6],
].map(([i, w]) => solveCell(TABLE, items, i, w))

/** Wrong answers come from real slips: only one choice, forgetting to add, adding too much. */
function optionsFor(c) {
  const candidates = [c.result, c.exclude, c.item.value, c.include, c.rest, c.exclude + c.item.value, c.result + 1, c.result + 2]
  const unique = [...new Set(candidates.filter((x) => x !== null))].slice(0, 4)
  return unique.sort((a, b) => a - b).map((v) => ({ value: v, label: String(v) }))
}

function Round({ c, answered, answer }) {
  const index = (c.i - 1) * (capacity + 1) + c.w
  const state = (i, w) => {
    if (i === c.i && w === c.w) return answered ? 'fresh' : 'now'
    if (answered && i === c.i - 1) {
      if (w === c.w) return c.choice === 'include' ? 'alt' : 'good'
      if (c.fits && w === c.w - c.item.weight) return c.choice === 'exclude' ? 'alt' : 'good'
    }
    return i === 0 || (i - 1) * (capacity + 1) + w < index ? 'done' : 'idle'
  }
  const arrows = answered
    ? [
        { from: [c.i - 1, c.w], to: [c.i, c.w], tone: c.choice === 'include' ? 'alt' : 'good' },
        ...(c.fits ? [{ from: [c.i - 1, c.w - c.item.weight], to: [c.i, c.w], tone: c.choice === 'exclude' ? 'alt' : 'good' }] : []),
      ]
    : []
  return (
    <>
      <p className="mb-4 font-display text-xl font-semibold">
        What goes in dp[{c.i}][{c.w}]?
      </p>
      <p className="mb-4 text-soft">
        Row {c.i} adds the {c.item.name.toLowerCase()}: {c.item.weight} kg, value {c.item.value}. The bag holds {c.w} kg.
      </p>
      <div className="rounded-xl border border-line bg-surface p-3 sm:p-4">
        <DpTable
          caption="Unfinished DP table"
          table={TABLE}
          items={items}
          capacity={capacity}
          activeRow={c.i}
          activeCol={c.w}
          cellState={state}
          arrows={arrows}
          cellText={(i, w) => (!answered && i === c.i && w === c.w ? '?' : undefined)}
        />
      </div>
      <div className="my-5">
        <Answers options={optionsFor(c)} correct={c.result} answered={answered} onPick={(v) => answer(v === c.result)} className="grid grid-cols-2 gap-2 sm:grid-cols-4" />
      </div>
      <div aria-live="polite">
        {answered && (
          <div className="rounded-lg bg-now-tint px-4 py-3">
            <p className="font-semibold">
              {c.fits ? `max(${c.exclude}, ${c.item.value} + ${c.rest}) = ${c.result}` : `${c.item.weight} kg does not fit in ${c.w} kg, so copy ${c.result} from above`}
            </p>
            {c.fits && (
              <p>
                Leaving gives <C>dp[{c.i - 1}][{c.w}]</C> = {c.exclude}. Taking gives {c.item.value} plus <C>dp[{c.i - 1}][{c.w - c.item.weight}]</C> = {c.rest}, so{' '}
                {c.include}.
              </p>
            )}
          </div>
        )}
      </div>
    </>
  )
}

export function PredictCell({ href }) {
  return (
    <>
      <Prose>
        <p>The table is partly filled. Work out the cell marked with a question mark before you choose. These are new items, so the numbers differ from the lesson.</p>
      </Prose>
      <Rounds rounds={ROUNDS} href={href} noun="Cell">
        {(c, api) => <Round c={c} {...api} />}
      </Rounds>
    </>
  )
}
