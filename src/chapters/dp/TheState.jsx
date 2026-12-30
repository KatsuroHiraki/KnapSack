import { useState } from 'react'
import { Backpack } from '../../components/Backpack.jsx'
import { DpTable } from '../../components/DpTable.jsx'
import { ItemIcon } from '../../components/ItemIcon.jsx'
import { C, Note, Prose, Section, Stage, Stepper } from '../../components/ui.jsx'
import { LESSON } from '../../data/items.js'
import { buildTable, dynamicProgramming } from '../../lib/algorithms.js'

const { items, capacity } = LESSON
const TABLE = buildTable(items, capacity)

function StateExplorer() {
  const [i, setI] = useState(2)
  const [w, setW] = useState(3)
  const best = dynamicProgramming(items.slice(0, i), w)
  const packed = best.selected.map((k) => items[k])
  const names = packed.map((p) => p.name).join(' and ')
  return (
    <Stage label="State explorer">
      <p className="mb-6 text-center font-mono text-2xl font-semibold sm:text-3xl">
        dp[<span className="text-now">{i}</span>][<span className="text-now">{w}</span>] = <span className="text-good">{best.value}</span>
      </p>
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_12rem]">
        <div className="grid content-start gap-6">
          <div className="flex flex-wrap gap-8">
            <Stepper label="i, items allowed" value={i} min={0} max={items.length} onChange={setI} />
            <Stepper label="w, bag size" value={w} min={0} max={capacity} suffix=" kg" onChange={setW} />
          </div>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {items.map((it, k) => (
              <li
                key={it.id}
                className={`flex flex-col items-center rounded-lg border px-2 py-2.5 text-center text-sm ${
                  k >= i ? 'border-line bg-sunk text-faint' : best.selected.includes(k) ? 'border-good bg-good-tint' : 'border-line-strong bg-surface'
                }`}
              >
                <ItemIcon name={it.name} className="mb-1 size-6" />
                <span className="font-semibold">{it.name}</span>
                <span>
                  {it.weight} kg, value {it.value}
                </span>
                <span>{k >= i ? 'Not allowed yet' : best.selected.includes(k) ? 'Packed' : 'Allowed'}</span>
              </li>
            ))}
          </ul>
          <p aria-live="polite">
            Using only {i === 0 ? 'no items at all' : `the first ${i === 1 ? 'item' : `${i} items`}`} and a bag that holds {w} kg, the most value you can carry
            is <strong>{best.value}</strong>
            {names ? ` (${names})` : ''}.
          </p>
        </div>
        <Backpack items={packed} capacity={w} footer={w === 0 ? 'Holds nothing' : undefined} className="mx-auto w-full max-w-48" />
      </div>
      <p className="mt-6 mb-2 font-semibold">Where that answer lives in the table. Select any cell to read it.</p>
      <DpTable
        caption="All answers for the four items"
        table={TABLE}
        items={items}
        capacity={capacity}
        activeRow={i}
        activeCol={w}
        cellState={(r, c) => (r === i && c === w ? 'fresh' : 'done')}
        onCell={(r, c) => {
          setI(r)
          setW(c)
        }}
      />
    </Stage>
  )
}

export function TheState() {
  return (
    <>
      <Prose>
        <p>
          Imagine a shop that rents out backpacks in every size: 0 kg, 1 kg, 2 kg, and so on. You ask the shopkeeper, "If I may choose from the first two
          items, and I rent the 3 kg bag, what is the most value I can carry?"
        </p>
        <p>
          The shopkeeper does not calculate. They open a drawer labelled <strong>2 items, 3 kg</strong> and read the number inside. There is one drawer for
          every combination of "how many items" and "which bag".
        </p>
        <p>
          In code, that drawer is written <C>dp[i][w]</C>. Change the two numbers and see what is inside.
        </p>
      </Prose>
      <StateExplorer />
      <Section title="Reading the notation">
        <dl className="grid gap-x-6 sm:grid-cols-[8rem_minmax(0,1fr)]">
          {[
            ['i', 'How many items we may choose from, counted from the start of the list. i = 2 means laptop and camera. It does not mean we must take both.'],
            ['w', 'The size of the bag we are asking about. It is a limit, not the weight actually packed. A 3 kg bag with 2 kg in it still counts as w = 3.'],
            ['dp[i][w]', 'The highest total value possible under those two rules. It is a value, not a weight and not a list of items.'],
          ].map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="border-t border-line pt-3 font-mono text-lg font-semibold sm:pb-4">{k}</dt>
              <dd className="pb-4 text-soft sm:border-t sm:border-line sm:pt-3">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title="Why ask about bags we do not own?">
        <Prose>
          <p>
            Our real question is only <C>dp[4][5]</C>: all four items, 5 kg. But remember Stage 1. After taking a 3 kg laptop you need the best use of the
            remaining 2 kg, and that is the answer for a 2 kg bag. The smaller bags are there because bigger bags will need them.
          </p>
        </Prose>
      </Section>
      <Note className="mt-8" title="Check yourself">
        <p>
          Set i to 0. Every bag is worth 0, because there is nothing to pack. Now set w to 0. Again 0, because nothing fits. These easy answers are where the
          table starts.
        </p>
      </Note>
    </>
  )
}
