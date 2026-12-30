import { useState } from 'react'
import { Backpack } from '../../components/Backpack.jsx'
import { PlayerControls } from '../../components/PlayerControls.jsx'
import { C, Note, Prose, Section, Segmented, Stage } from '../../components/ui.jsx'
import { LESSON } from '../../data/items.js'
import { buildTable, dynamicProgramming, solveCell } from '../../lib/algorithms.js'
import { usePlayer } from '../../lib/usePlayer.js'

const { items, capacity } = LESSON
const TABLE = buildTable(items, capacity)
const CASES = {
  include: { cell: [2, 5], label: 'Taking wins' },
  exclude: { cell: [2, 3], label: 'Leaving wins' },
  heavy: { cell: [3, 2], label: 'Too heavy' },
  tie: { cell: [4, 5], label: 'A tie' },
}
const packFor = (i, w) => dynamicProgramming(items.slice(0, i), w).selected.map((k) => items[k])

function Choices({ cell: [i, w] }) {
  const { item, fits, exclude, include, rest, result, choice } = solveCell(TABLE, items, i, w)
  const player = usePlayer(4, { interval: 2600 })
  const step = player.index
  const decided = step === 3
  const leaveTone = decided && choice === 'include' ? 'alt' : decided ? 'good' : 'now'
  const takeTone = !fits ? 'bad' : decided ? (choice === 'exclude' ? 'alt' : 'good') : 'now'
  const text = [
    `We are filling dp[${i}][${w}]. The bag holds ${w} kg and the ${item.name.toLowerCase()} (${item.weight} kg, value ${item.value}) has just become available.`,
    `Leave it: the bag stays as good as it was without the ${item.name.toLowerCase()}. That answer is one row up, dp[${i - 1}][${w}] = ${exclude}.`,
    fits
      ? `Take it: gain ${item.value}, and ${w} - ${item.weight} = ${w - item.weight} kg is left. The best use of ${w - item.weight} kg is also one row up, dp[${i - 1}][${w - item.weight}] = ${rest}. Together, ${item.value} + ${rest} = ${include}.`
      : `Take it? It weighs ${item.weight} kg and the bag holds ${w} kg. This option does not exist.`,
    !fits
      ? `Only one option is left, so dp[${i}][${w}] = ${result}.`
      : choice === 'tie'
        ? `Both options give ${result}. Either is fine, so dp[${i}][${w}] = ${result}.`
        : `${Math.max(include, exclude)} is more than ${Math.min(include, exclude)}, so ${choice === 'include' ? 'taking' : 'leaving'} wins and dp[${i}][${w}] = ${result}.`,
  ][step]

  const column = (shown, title, tone, pack, formula, value) => (
    <div className="min-w-0 text-center">
      <p className="font-display text-lg font-semibold">{title}</p>
      <Backpack items={shown ? pack : []} capacity={w} tone={tone} className="mx-auto my-2 w-full max-w-44" />
      <p className="min-h-6 font-mono text-xs sm:text-base">{shown ? formula : ''}</p>
      <p className={`mt-1 font-display text-2xl font-semibold tabular-nums ${decided && tone === 'good' ? 'text-good' : ''}`}>{shown ? value : '?'}</p>
    </div>
  )

  return (
    <>
      <p aria-live={player.playing ? 'off' : 'polite'} className="my-5 min-h-20 max-w-[62ch] font-medium">
        {text}
      </p>
      <div className="mb-6 grid grid-cols-2 gap-4">
        {column(step >= 1, 'Leave it', leaveTone, packFor(i - 1, w), `dp[${i - 1}][${w}]`, exclude)}
        {column(
          step >= 2,
          'Take it',
          takeTone,
          fits ? [...packFor(i - 1, w - item.weight), { ...item, tone: decided ? undefined : 'now' }] : [item],
          fits ? `${item.value} + dp[${i - 1}][${w - item.weight}]` : `${item.weight} kg > ${w} kg`,
          fits ? include : 'Not possible',
        )}
      </div>
      <p className="mb-5 rounded-lg bg-sunk px-3 py-3 text-center font-mono text-sm font-semibold sm:text-base">
        {!decided
          ? `dp[${i}][${w}] = ?`
          : fits
            ? `dp[${i}][${w}] = max(${exclude}, ${item.value} + ${rest}) = ${result}`
            : `dp[${i}][${w}] = dp[${i - 1}][${w}] = ${result}`}
      </p>
      <PlayerControls player={player} />
    </>
  )
}

export function TheRecurrence() {
  const [name, setName] = useState('include')
  return (
    <>
      <Prose>
        <p>
          Now join the two ideas. Stage 1 said every item is a choice between taking and leaving. Stage 2 gave us a drawer for every smaller answer. So to fill
          a new drawer, we work out <strong>both choices</strong> using drawers that are already full, and keep the better one.
        </p>
      </Prose>
      <Stage label="Compare both choices">
        <Segmented
          label="Situation"
          value={name}
          onChange={setName}
          options={Object.entries(CASES).map(([value, c]) => ({ value, label: c.label }))}
        />
        <Choices key={name} cell={CASES[name].cell} />
      </Stage>
      <Section title="Writing it as a formula">
        <Prose>
          <p>You have already used this rule four times. A rule that builds an answer from smaller answers is called a <strong>recurrence relation</strong>.</p>
        </Prose>
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8">
          <div>
            <h3 className="mb-3 text-xl">If the item is too heavy for the bag</h3>
            <pre className="overflow-x-auto rounded-lg bg-sunk px-4 py-3 font-mono" tabIndex={0}>
              dp[i][w] = dp[i-1][w]
            </pre>
            <Prose className="mt-3">
              <p>
                It cannot go in, so having it available changes nothing. Copy the answer from the row above. Example: clothes weigh 4 kg, so{' '}
                <C>dp[3][2] = dp[2][2] = 20</C>.
              </p>
            </Prose>
          </div>
          <div>
            <h3 className="mb-3 text-xl">Otherwise, compare both choices</h3>
            <pre className="overflow-x-auto rounded-lg bg-sunk px-4 py-3 font-mono" tabIndex={0}>
              dp[i][w] = max(<span className="font-semibold text-alt">dp[i-1][w]</span>,{' '}
              <span className="font-semibold text-good">value[i] + dp[i-1][w-weight[i]]</span>)
            </pre>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Note tone="alt" title="Case 1: exclude the item">
                <p>
                  <C>dp[i-1][w]</C> is the best without this item, in the same size bag. It wins when including the item would push out something at least as good.
                </p>
              </Note>
              <Note tone="good" title="Case 2: include the item">
                <p>
                  <C>value[i]</C> is what the item adds. <C>dp[i-1][w-weight[i]]</C> is the best use of the room that is left after it goes in.
                </p>
              </Note>
            </div>
            <p className="mt-3 text-sm text-soft">In these two boxes the colours only tell the cases apart. In the figures, green marks whichever case wins.</p>
          </div>
        </div>
      </Section>
      <Section title="Why max(), and why the row above?">
        <Prose>
          <p>
            <C>max()</C> returns the larger of two numbers. The cell must hold the best value possible, and there are only two ways to get it, so the larger one
            is the answer. We never have to guess which choice is right.
          </p>
          <p>
            Both cases read from row <C>i-1</C>, the answers that do not involve the current item. That is what stops us from packing the same item twice. If
            the second case read from row <C>i</C>, it could find a pack that already contains the item and add it again.
          </p>
        </Prose>
      </Section>
    </>
  )
}
