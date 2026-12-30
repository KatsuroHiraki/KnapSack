import { useState } from 'react'
import { Backpack } from '../../components/Backpack.jsx'
import { ButtonLink, C, Note, Prose, Section, Slider, Stage } from '../../components/ui.jsx'
import { LESSON } from '../../data/items.js'
import { dynamicProgramming } from '../../lib/algorithms.js'

const { items, capacity } = LESSON
const EARLIER = items.slice(0, 3)
const last = items[3]
const PACKS = Array.from({ length: capacity + 1 }, (_, w) => dynamicProgramming(EARLIER, w))

export function DpBrief() {
  const [w, setW] = useState(5)
  const without = PACKS[w]
  const fits = last.weight <= w
  const withRest = fits ? PACKS[w - last.weight] : null
  const withValue = fits ? last.value + withRest.value : 0
  const toItems = (r) => r.selected.map((i) => EARLIER[i])

  return (
    <>
      <Prose>
        <p>
          Quick: what is 7 + 8 + 5 + 9? It is 29. Now what is 7 + 8 + 5 + 9 <strong>+ 1</strong>? You did not add everything again. You remembered 29 and
          added one.
        </p>
        <p>
          That is the heart of <strong>Dynamic Programming</strong>. Solve small questions first, write the answers down, and use them to answer bigger
          questions.
        </p>
      </Prose>
      <Section title="Packing with a notebook">
        <Prose>
          <p>
            Suppose somebody has already worked out the best pack of laptop, camera and clothes for <strong>every bag size</strong> from 0 to 5 kg. Here is
            their notebook.
          </p>
        </Prose>
        <ol className="my-6 grid grid-cols-3 gap-4 sm:grid-cols-6">
          {PACKS.map((r, size) => {
            const used = size === w ? 'exclude' : fits && size === w - last.weight ? 'include' : null
            return (
              <li key={size} className={`rounded-lg p-2 text-center transition-opacity ${used ? 'bg-now-tint' : 'opacity-80'}`}>
                <Backpack items={toItems(r)} capacity={size} footer={`${size} kg`} className="w-full" />
                <p className="font-semibold tabular-nums">Value {r.value}</p>
              </li>
            )
          })}
        </ol>
        <Prose>
          <p>
            Now the headphones arrive: 1 kg, value 10. To decide about them, you do not start over. You look up <strong>two</strong> pages of the notebook.
            Change the bag size to see which two.
          </p>
        </Prose>
        <Stage label="Decide about the headphones">
          <Slider label="Bag size" value={w} min={0} max={capacity} suffix=" kg" onChange={setW} className="max-w-sm" />
          <div aria-live="polite" className="mt-5 grid gap-4 sm:grid-cols-2">
            <Note tone={!fits || without.value >= withValue ? 'good' : 'alt'} title="Leave the headphones">
              <p>
                Use the {w} kg page as it is: <strong>{without.value}</strong>.
              </p>
            </Note>
            <Note tone={!fits ? 'bad' : withValue >= without.value ? 'good' : 'alt'} title="Take the headphones">
              {fits ? (
                <p>
                  They use 1 kg, so look at the {w - 1} kg page: {withRest.value}. Add their value, 10: <strong>{withValue}</strong>.
                </p>
              ) : (
                <p>They weigh 1 kg and the bag holds 0 kg. Not possible.</p>
              )}
            </Note>
          </div>
          <p className="mt-4 font-semibold">
            Best with all four items at {w} kg: {Math.max(without.value, withValue)}
            {fits && without.value === withValue && '. Both choices are equally good here.'}
          </p>
        </Stage>
      </Section>
      <Section title="Why this beats checking everything">
        <Prose>
          <p>
            Every decision costs two look-ups and one comparison, however many combinations are hiding behind them. The work is one small decision for each
            item and each bag size: <C>n × W</C> decisions, where <C>n</C> is the number of items and <C>W</C> is the capacity. And because both choices are
            always compared, the answer is guaranteed to be optimal.
          </p>
          <p>The next section takes this apart slowly. You will build the notebook yourself, one cell at a time.</p>
        </Prose>
        <ButtonLink to="/dynamic-programming/the-idea" variant="secondary" className="mt-6">
          Open the Dynamic Programming lessons
        </ButtonLink>
      </Section>
    </>
  )
}
