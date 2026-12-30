import { useMemo } from 'react'
import { DpTable } from '../../components/DpTable.jsx'
import { PlayerControls } from '../../components/PlayerControls.jsx'
import { PythonCode } from '../../components/PythonCode.jsx'
import { Button, C, Disclosure, Prose, Section, Stage } from '../../components/ui.jsx'
import { MINI } from '../../data/items.js'
import { BACKTRACK_CODE, FULL_PROGRAM, KNAPSACK_CODE } from '../../data/python.js'
import { tracePython } from '../../lib/pythonTrace.js'
import { usePlayer } from '../../lib/usePlayer.js'

const { items, capacity } = MINI
const STEPS = tracePython(items, capacity)

/** what = plain English, why = the reason, link = what to look at in the table. */
function explain({ kind, vars, cell, result }) {
  const { i, w } = vars
  switch (kind) {
    case 'def':
      return {
        what: 'Defines a function called knapsack. It receives three things: a list of weights, a list of values, and the capacity of the bag.',
        why: 'Putting the steps in a function lets us use them again with any items and any bag.',
        link: 'No table yet. Item 1 is the headphones (1 kg, value 10) and item 2 is the camera (2 kg, value 20).',
      }
    case 'n':
      return {
        what: 'Counts the items and stores the number in n. There are 2 weights in the list, so n is 2.',
        why: 'We need to know how many rows the table will have and when to stop looping.',
        link: 'n decides the height of the table.',
      }
    case 'init':
      return {
        what: 'Builds a table filled with zeros. The inner part makes one row with capacity + 1 zeros. The outer part repeats it to get n + 1 rows.',
        why: 'The extra row and column stand for "no items" and "a 0 kg bag". Without them the first real cells would have nothing to look back at.',
        link: '3 rows (0 to 2) and 4 columns (0 to 3). Row 0 is already correct: no items means no value. The grey cells hold a 0 in Python too, but it is only a starting value.',
      }
    case 'for-i':
      return {
        what: `Starts working with item ${i}, the ${items[i - 1].name.toLowerCase()}. range(1, n + 1) counts 1, 2 and stops before 3.`,
        why: 'Items are added one at a time, so each row can build on the finished row above it. We start at 1 because row 0 is already done.',
        link: `We are now filling row ${i}.`,
      }
    case 'for-w':
      return {
        what: `Sets the bag size to ${w} kg. range(capacity + 1) counts 0, 1, 2, 3.`,
        why: 'Later rows may need the answer for any smaller bag, so every size gets an answer. This loop runs from start to finish for each item.',
        link: `The blue cell, row ${i} column ${w}, is the one being worked out.`,
      }
    case 'if':
      return {
        what: `Checks whether the item fits. weights[i - 1] is weights[${i - 1}], which is ${cell.item.weight}. Is ${cell.item.weight} <= ${w}? ${cell.fits ? 'True' : 'False'}.`,
        why: cell.fits
          ? 'It fits, so there are two choices to compare. Python goes into the indented block below.'
          : 'Taking an item that is too heavy is not allowed. Python skips to else.',
        link: cell.fits
          ? `We will need two cells from the row above: column ${w}, and column ${w} - ${cell.item.weight} = ${w - cell.item.weight}.`
          : `We will need only the cell directly above, column ${w}.`,
      }
    case 'max':
      return {
        what: `Compares leaving the item, dp[${i - 1}][${w}] = ${cell.exclude}, with taking it, ${cell.item.value} + dp[${i - 1}][${w - cell.item.weight}] = ${cell.item.value} + ${cell.rest} = ${cell.include}. It stores the larger: ${cell.result}.`,
        why: 'The cell must hold the best possible value, so we work out both options and let max() pick.',
        link: `The arrows show where the two numbers came from. ${cell.choice === 'include' ? 'Taking won.' : cell.choice === 'exclude' ? 'Leaving won.' : 'It was a tie.'}`,
      }
    case 'else':
      return {
        what: `The item does not fit, so the answer is copied from the row above: dp[${i - 1}][${w}] = ${cell.exclude}.`,
        why: 'An item that cannot go in cannot improve the pack. The best stays what it was before.',
        link: `The ${cell.result} moves straight down into row ${i}.`,
      }
    default:
      return {
        what: `Gives back the number in the last row and last column: dp[2][3] = ${result}.`,
        why: 'That cell covers all n items and the full capacity, which is exactly the question we asked.',
        link: 'The headphones and the camera weigh 3 kg together and are worth 30.',
      }
  }
}

function cellState(step, i, w) {
  const { cell, kind, wrote } = step
  if (kind === 'return') return i === items.length && w === capacity ? 'answer' : 'done'
  if (cell && i === cell.i && w === cell.w) return wrote ? 'fresh' : 'now'
  if (wrote && i === cell.i - 1) {
    if (w === cell.w) return cell.choice === 'include' ? 'alt' : 'good'
    if (cell.fits && w === cell.w - cell.item.weight) return cell.choice === 'exclude' ? 'alt' : 'good'
  }
  const filled = i === 0 || (i - 1) * (capacity + 1) + w < step.filled
  return filled ? 'done' : 'idle'
}

const show = (v) => (Array.isArray(v) ? `[${v.join(', ')}]` : String(v))

function Tracer() {
  const player = usePlayer(STEPS.length, { interval: 3200 })
  const step = STEPS[player.index]
  const before = STEPS[player.index - 1]
  const text = explain(step)
  const arrows = useMemo(() => {
    if (!step.wrote) return []
    const { i, w, fits, item, choice } = step.cell
    const out = [{ from: [i - 1, w], to: [i, w], tone: choice === 'include' ? 'alt' : 'good' }]
    if (fits) out.push({ from: [i - 1, w - item.weight], to: [i, w], tone: choice === 'exclude' ? 'alt' : 'good' })
    return out
  }, [step])
  const nextCell = STEPS.findIndex((s, k) => k > player.index && (s.kind === 'for-w' || s.kind === 'return'))

  /** Choosing a line jumps to the next time it runs, or the first time if it is finished. */
  const toLine = (n) => {
    const later = STEPS.findIndex((s, k) => k > player.index && s.lines.includes(n))
    player.go(later >= 0 ? later : STEPS.findIndex((s) => s.lines.includes(n)))
  }

  return (
    <Stage label="Python code walkthrough">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <PythonCode code={KNAPSACK_CODE} active={step.lines} onLine={toLine} label="knapsack function" />
          <h2 className="mt-5 mb-2 text-lg">Variables right now</h2>
          <dl className="flex flex-wrap gap-2 font-mono text-sm">
            {Object.entries(step.vars).map(([k, v]) => {
              const changed = before && show(before.vars[k] ?? '') !== show(v)
              return (
                <div key={k} className={`flex gap-2 rounded border px-2 py-1 ${changed ? 'border-now bg-now-tint' : 'border-line'}`}>
                  <dt className="text-soft">{k}</dt>
                  <dd className="font-semibold">{show(v)}</dd>
                </div>
              )
            })}
          </dl>
        </div>
        <div className="min-w-0">
          <div aria-live={player.playing ? 'off' : 'polite'} className="grid gap-3 xl:min-h-80">
            {[
              ['What it does', text.what],
              ['Why we need it', text.why],
              ['In the table', text.link],
            ].map(([h, t]) => (
              <div key={h}>
                <h2 className="text-lg">{h}</h2>
                <p className="text-soft">{t}</p>
              </div>
            ))}
          </div>
          <div className="mt-4">
            {step.hasTable ? (
              <DpTable
                compact
                caption="dp, as Python sees it now"
                table={step.table}
                items={items}
                capacity={capacity}
                activeRow={step.vars.i}
                activeCol={step.vars.w}
                arrows={arrows}
                cellState={(i, w) => cellState(step, i, w)}
              />
            ) : (
              <p className="rounded-lg bg-sunk px-4 py-6 text-center text-soft">The table has not been created yet.</p>
            )}
          </div>
        </div>
      </div>
      <div className="mt-5 mb-3">
        <Button size="sm" variant="quiet" disabled={nextCell < 0} onClick={() => player.go(nextCell)}>
          Skip to the next cell
        </Button>
      </div>
      <PlayerControls player={player} />
    </Stage>
  )
}

export function Walkthrough() {
  return (
    <>
      <Prose>
        <p>
          This is the table-filling method from the last section, written in Python. It is about fifteen lines, and you already know what every one of them has
          to do.
        </p>
        <p>
          We will run it with a tiny example so nothing gets lost: two items and a 3 kg bag. Press <strong>Next</strong> to run one line at a time, or select a
          line of code to jump to it.
        </p>
      </Prose>
      <Tracer />
      <Section title="If Python is new to you">
        <Prose>
          <ul className="list-disc space-y-3 pl-5">
            <li>
              <strong>Lists start counting at 0.</strong> In <C>weights = [1, 2]</C>, the first weight is <C>weights[0]</C>.
            </li>
            <li>
              <strong>range stops early.</strong> <C>range(4)</C> gives 0, 1, 2, 3. That is why you see <C>+ 1</C> so often here.
            </li>
            <li>
              <strong>Indentation is grammar.</strong> Lines pushed to the right belong to the <C>for</C>, <C>if</C> or <C>def</C> above them.
            </li>
          </ul>
        </Prose>
      </Section>
      <Section title="The complete program">
        <Prose className="mb-4">
          <p>
            Copy this into any Python 3 editor and run it. It uses the four items from the Dynamic Programming lessons. This site does not run Python itself:
            the figures run the same algorithm in JavaScript.
          </p>
        </Prose>
        <PythonCode code={FULL_PROGRAM} copy label="Complete program" />
        <div className="mt-6">
          <Disclosure title="How do I get the items as well as the value?">
            <Prose className="mb-4">
              <p>
                Walk back through the table, as in Stage 5. When a value differs from the one above it, that item was packed. The numbers returned are positions
                in the lists, counted from 0.
              </p>
            </Prose>
            <PythonCode code={BACKTRACK_CODE} copy label="Backtracking code" />
          </Disclosure>
        </div>
      </Section>
    </>
  )
}
