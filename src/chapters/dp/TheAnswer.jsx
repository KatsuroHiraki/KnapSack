import { useMemo, useState } from 'react'
import { Backpack } from '../../components/Backpack.jsx'
import { DpTable } from '../../components/DpTable.jsx'
import { sum } from '../../components/Packer.jsx'
import { PlayerControls } from '../../components/PlayerControls.jsx'
import { C, Note, Prose, Section, Segmented, Stage } from '../../components/ui.jsx'
import { LESSON } from '../../data/items.js'
import { backtrack, buildTable } from '../../lib/algorithms.js'
import { usePlayer } from '../../lib/usePlayer.js'

const { items, capacity } = LESSON
const TABLE = buildTable(items, capacity)

function describe(s) {
  const name = s.item.name.toLowerCase()
  const cell = `dp[${s.i}][${s.w}] = ${s.result}`
  if (s.choice === 'too-heavy') return `${cell}. The ${name} needs ${s.item.weight} kg and only ${s.w} kg is free, so it was left. Move straight up.`
  if (s.choice === 'include')
    return `${cell}, but the cell above is only ${s.exclude}. The value rose, so the ${name} must be in the pack. Move up and ${s.item.weight} kg to the left, to dp[${s.i - 1}][${s.nextW}].`
  if (s.choice === 'exclude') return `${cell}, the same as the cell above. The ${name} was not needed. Move straight up.`
  return s.taken
    ? `${cell}, and so is the cell above, so this is a tie. Taking the ${name} works too: ${s.item.value} + dp[${s.i - 1}][${s.nextW}] = ${s.include}. We chose to take it on ties, so move up and ${s.item.weight} kg left.`
    : `${cell}, the same as the cell above. We can reach ${s.result} without the ${name}, so leave it. Move straight up.`
}

function Backtracker({ takeOnTie }) {
  const steps = useMemo(() => backtrack(TABLE, items, capacity, takeOnTie), [takeOnTie])
  const player = usePlayer(steps.length + 2, { interval: 2600 })
  const k = player.index
  const visited = steps.slice(0, k)
  const current = k >= 1 && k <= steps.length ? steps[k - 1] : null
  const finished = player.atEnd
  const packed = visited.filter((s) => s.taken).map((s) => s.item)

  const arrows = useMemo(
    () => steps.slice(0, k).map((s) => ({ from: [s.i, s.w], to: [s.i - 1, s.nextW], tone: s.taken ? 'good' : 'alt' })),
    [steps, k],
  )
  const cellState = (i, w) => {
    if (current && i === current.i && w === current.w) return 'fresh'
    if (i === items.length && w === capacity) return 'answer'
    const hit = visited.find((s) => s.i === i && s.w === w)
    if (hit) return hit.taken ? 'good' : 'alt'
    if (current && i === current.i - 1 && w === current.w) return 'source'
    return 'done'
  }

  let text = `Start at the bottom-right cell, dp[4][5] = 50. We know the value. Now we ask which items produced it.`
  if (current) text = describe(current)
  if (finished) text = `We reached row 0, so every item has been decided. The pack is ${packed.map((p) => p.name).join(' and ')}.`

  return (
    <>
      <div className="my-5 grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_12rem]">
        <DpTable
          caption="Completed DP table with the backtracking path"
          table={TABLE}
          items={items}
          capacity={capacity}
          activeRow={current?.i}
          activeCol={current?.w}
          arrows={arrows}
          cellState={cellState}
        />
        <Backpack items={packed} capacity={capacity} className="mx-auto w-full max-w-48" />
      </div>
      <p aria-live={player.playing ? 'off' : 'polite'} className="mb-4 min-h-24 max-w-[66ch] font-medium">
        {text}
      </p>
      {finished && (
        <Note tone="good" className="mb-5" title="Final backpack">
          <p>
            {packed.map((p) => `${p.name} (${p.weight} kg, ${p.value})`).join(' + ')}. Total weight {sum(packed, 'weight')} kg, total value{' '}
            {sum(packed, 'value')}.
          </p>
        </Note>
      )}
      <PlayerControls player={player} />
    </>
  )
}

export function TheAnswer() {
  const [tie, setTie] = useState(false)
  return (
    <>
      <Prose>
        <p>
          The answer is the bottom-right cell, <C>dp[4][5] = 50</C>. The last row may choose from all four items, and the last column is the full 5 kg bag. No
          other cell answers the question we started with.
        </p>
        <p>
          But 50 is only a <strong>value</strong>. It does not say what to put in the bag. To find the items we walk backwards through the table, asking at
          every row: did this item make a difference?
        </p>
      </Prose>
      <Stage label="Backtracking">
        <Segmented
          label="When both choices are equally good"
          value={tie}
          onChange={setTie}
          options={[
            { value: false, label: 'Leave the item' },
            { value: true, label: 'Take the item' },
          ]}
        />
        <Backtracker key={String(tie)} takeOnTie={tie} />
      </Stage>
      <Section title="Two packs, one best value">
        <Prose>
          <p>
            Switch the setting above and run it again. You get a different pack: laptop and camera one way, clothes and headphones the other. Both weigh 5 kg
            and both are worth 50.
          </p>
          <p>
            Neither is more correct. The <strong>maximum value is unique, but the pack that reaches it may not be</strong>. The table guarantees the value. The
            tie rule only decides which of the equally good packs you hear about.
          </p>
        </Prose>
      </Section>
      <Section title="The rule for walking back">
        <Prose>
          <ol className="list-decimal space-y-3 pl-5">
            <li>
              Compare <C>dp[i][w]</C> with the cell directly above it, <C>dp[i-1][w]</C>.
            </li>
            <li>
              If they are <strong>different</strong>, item i is in the pack. Go up one row and left by its weight, because that room is used.
            </li>
            <li>
              If they are <strong>the same</strong>, you can do just as well without item i. Go straight up.
            </li>
            <li>Stop at row 0.</li>
          </ol>
          <p>
            That is one step for each item, so finding the pack takes only O(n) extra time once the table exists. It does need the whole table, which is the
            reason to keep every row.
          </p>
        </Prose>
      </Section>
    </>
  )
}
