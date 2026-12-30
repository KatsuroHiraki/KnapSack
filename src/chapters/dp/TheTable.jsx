import { useMemo, useState } from 'react'
import { DpTable } from '../../components/DpTable.jsx'
import { ItemIcon } from '../../components/ItemIcon.jsx'
import { Legend } from '../../components/Legend.jsx'
import { PlayerControls } from '../../components/PlayerControls.jsx'
import { C, Note, Prose, Section, Segmented, Stage } from '../../components/ui.jsx'
import { LESSON } from '../../data/items.js'
import { buildTable, tableSteps } from '../../lib/algorithms.js'
import { usePlayer } from '../../lib/usePlayer.js'

const { items, capacity } = LESSON
const TABLE = buildTable(items, capacity)
const COLS = capacity + 1
const ALL = { detailed: tableSteps(items, capacity, true), quick: tableSteps(items, capacity, false) }

function stateOf(step, i, w) {
  if (step.phase === 'done') return i === items.length && w === capacity ? 'answer' : 'done'
  if (i === step.i && w === step.w) return step.phase === 'write' ? 'fresh' : 'now'
  const above = i === step.i - 1 && w === step.w
  const diagonal = step.fits && i === step.i - 1 && w === step.w - step.item.weight
  if (step.phase === 'compare' && (above || diagonal)) return 'source'
  if (step.phase === 'write' && above) return step.choice === 'include' ? 'alt' : 'good'
  if (step.phase === 'write' && diagonal) return step.choice === 'exclude' ? 'alt' : 'good'
  return i === 0 || (i - 1) * COLS + w < step.filled ? 'done' : 'idle'
}

function arrowsOf(step) {
  if (step.phase !== 'compare' && step.phase !== 'write') return []
  const { i, w, fits, item, choice, phase } = step
  const tone = (wins) => (phase === 'compare' ? 'now' : wins ? 'good' : 'alt')
  const out = [{ from: [i - 1, w], to: [i, w], tone: tone(choice !== 'include') }]
  if (fits) out.push({ from: [i - 1, w - item.weight], to: [i, w], tone: tone(choice !== 'exclude') })
  return out
}

function Option({ title, tone, formula, value }) {
  const tones = { now: 'border-now', good: 'border-good bg-good-tint', alt: 'border-alt bg-alt-tint', bad: 'border-bad bg-bad-tint' }
  return (
    <div className={`rounded-lg border-2 px-3 py-2 ${tones[tone]}`}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-semibold">{title}</p>
        <p className="font-display text-xl font-semibold tabular-nums">{value}</p>
      </div>
      <p className="font-mono text-sm">{formula}</p>
    </div>
  )
}

function Explain({ step }) {
  if (step.phase === 'start') {
    return (
      <>
        <h2 className="text-xl">Row 0 is ready</h2>
        <p className="mt-2 text-soft">
          With no items to choose from, every bag is worth 0. Those zeros are facts, not placeholders. Every other cell is grey because we have not worked it
          out yet.
        </p>
        <p className="mt-2 text-soft">Press Start, or Next to go at your own pace.</p>
      </>
    )
  }
  if (step.phase === 'done') {
    return (
      <>
        <h2 className="text-xl">The table is complete</h2>
        <p className="mt-2 text-soft">
          The bottom-right cell covers all four items and the full 5 kg bag, which is our original question. The best value is <strong className="text-ink">50</strong>.
        </p>
        <p className="mt-2 text-soft">Select any cell to see again how it got its number.</p>
      </>
    )
  }
  const { i, w, item, fits, exclude, include, rest, result, choice, phase } = step
  const written = phase === 'write'
  const name = item.name.toLowerCase()
  const why = {
    'too-heavy': `The ${name} cannot fit, so the best stays what it was without it: ${result}.`,
    include: `Taking gives ${include}, which beats ${exclude}. We write ${result}.`,
    exclude: `Leaving gives ${exclude}, which beats ${include}. We write ${result}.`,
    tie: `Both choices give ${result}, so we write ${result}. More than one pack reaches this value.`,
  }[choice]
  return (
    <>
      <h2 className="text-xl">
        <span className="font-mono text-lg">
          dp[{i}][{w}]
        </span>
      </h2>
      <p className="mt-1 text-soft">
        Best value from the first {i === 1 ? 'item' : `${i} items`} in a {w} kg bag. The new item is the {name}: {item.weight} kg, value {item.value}.
      </p>
      {phase === 'locate' ? (
        <p className="mt-4 font-medium">
          Does it fit? {item.weight} {fits ? '≤' : '>'} {w}, so {fits ? 'yes. We have two choices to compare.' : 'no. We can only leave it.'}
        </p>
      ) : (
        <>
          <div className="mt-4 grid gap-2">
            <Option
              title="Leave it"
              tone={!written ? 'now' : choice === 'include' ? 'alt' : 'good'}
              formula={`dp[${i - 1}][${w}]`}
              value={exclude}
            />
            <Option
              title="Take it"
              tone={!fits ? 'bad' : !written ? 'now' : choice === 'exclude' ? 'alt' : 'good'}
              formula={fits ? `${item.value} + dp[${i - 1}][${w} - ${item.weight}] = ${item.value} + ${rest}` : `needs ${item.weight} kg, bag holds ${w} kg`}
              value={fits ? include : 'No'}
            />
          </div>
          {written && (
            <>
              <p className="mt-3 rounded bg-sunk px-2 py-1.5 font-mono text-sm font-semibold">
                {fits ? `max(${exclude}, ${include}) = ${result}` : `copy ${result} from above`}
              </p>
              <p className="mt-3 font-medium">{why}</p>
            </>
          )}
        </>
      )}
    </>
  )
}

function Builder() {
  const [detail, setDetail] = useState('detailed')
  const steps = ALL[detail]
  const player = usePlayer(steps.length, { interval: detail === 'detailed' ? 1300 : 1500 })
  const step = steps[player.index]
  const arrows = useMemo(() => arrowsOf(step), [step])

  const jump = (list, i, w) => list.findIndex((s) => s.phase === 'write' && s.i === i && s.w === w)
  const changeDetail = (next) => {
    const list = ALL[next]
    setDetail(next)
    player.go(step.i ? jump(list, step.i, step.w) : step.phase === 'done' ? list.length - 1 : 0)
  }

  return (
    <Stage label="DP table builder">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Segmented
          label="Steps for each cell"
          value={detail}
          onChange={changeDetail}
          options={[
            { value: 'detailed', label: 'Three: find, compare, write' },
            { value: 'quick', label: 'One' },
          ]}
        />
        <p className="text-sm text-soft tabular-nums">
          {step.filled} of {items.length * COLS} cells filled
        </p>
      </div>
      <ul className="my-5 flex flex-wrap gap-2">
        {items.map((it, k) => {
          const now = step.i === k + 1
          return (
            <li
              key={it.id}
              aria-current={now ? 'step' : undefined}
              className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm ${
                now ? 'border-now bg-now-tint font-semibold' : step.phase !== 'done' && (step.i ?? 0) < k + 1 ? 'border-line bg-sunk text-soft' : 'border-line-strong'
              }`}
            >
              <ItemIcon name={it.name} className="size-4" />
              {it.name}
              <span className="tabular-nums">
                {it.weight} kg, {it.value}
              </span>
            </li>
          )
        })}
      </ul>
      <div className="grid gap-6 xl:grid-cols-[auto_minmax(15rem,1fr)]">
        <div className="min-w-0">
          <DpTable
            caption="DP table, items down the side and capacity across the top"
            table={TABLE}
            items={items}
            capacity={capacity}
            activeRow={step.i}
            activeCol={step.w}
            arrows={arrows}
            cellState={(i, w) => stateOf(step, i, w)}
            onCell={(i, w) => player.go(i === 0 ? 0 : step.i === i && step.w === w ? player.index : jump(steps, i, w))}
          />
          <div className="mt-3">
            <Legend />
          </div>
        </div>
        <div aria-live={player.playing ? 'off' : 'polite'} className="min-h-80">
          <Explain step={step} />
        </div>
      </div>
      <PlayerControls player={player} />
    </Stage>
  )
}

export function TheTable() {
  return (
    <>
      <Prose>
        <p>
          Time to fill the notebook. Each <strong>row</strong> allows one more item. Each <strong>column</strong> is a bag size. We go left to right, top to
          bottom, so the row above is always finished before we need it.
        </p>
      </Prose>
      <Builder />
      <Section title="Three cells worth stopping at">
        <Prose>
          <ul className="list-disc space-y-3 pl-5">
            <li>
              <C>dp[1][2]</C> is 0. The laptop weighs 3 kg, so a 2 kg bag gains nothing from it.
            </li>
            <li>
              <C>dp[2][3]</C> is 30. The camera fits, but taking it leaves 1 kg, and the laptop does not fit in 1 kg. Camera alone is 20. Laptop alone is 30.
            </li>
            <li>
              <C>dp[2][5]</C> is 50. The camera brings 20, and the 3 kg that is left holds the laptop for 30. The table already knew that 30.
            </li>
          </ul>
        </Prose>
      </Section>
      <Note className="mt-8" title="Notice the pattern">
        <p>
          Numbers never get smaller as you move right or down. A bigger bag, or one more item to choose from, can only help or make no difference, because you
          are always free to ignore it.
        </p>
      </Note>
    </>
  )
}
