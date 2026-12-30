import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Backpack } from '../../components/Backpack.jsx'
import { ItemIcon } from '../../components/ItemIcon.jsx'
import { sum } from '../../components/Packer.jsx'
import { Button, Note, Prose, Section, Stage } from '../../components/ui.jsx'
import { LESSON } from '../../data/items.js'

const { items, capacity } = LESSON
const BEST = 50

function DecisionWalk() {
  const [choices, setChoices] = useState([])
  const taken = items.filter((_, k) => choices[k])
  const room = capacity - sum(taken, 'weight')
  const value = sum(taken, 'value')
  const item = items[choices.length]
  const fits = item && item.weight <= room

  return (
    <Stage label="Decide item by item">
      <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <div>
          <ol className="mb-6 grid grid-cols-4 gap-2">
            {items.map((it, k) => {
              const state = k === choices.length ? 'border-now bg-now-tint' : k > choices.length ? 'border-line bg-sunk' : choices[k] ? 'border-good bg-good-tint' : 'border-alt bg-alt-tint'
              return (
                <li key={it.id} className={`flex flex-col items-center gap-1 rounded-lg border px-1 py-2.5 text-center text-sm ${state}`}>
                  <ItemIcon name={it.name} className="size-6" />
                  <span className="max-sm:sr-only">{it.name}</span>
                  <span className="font-semibold">{k < choices.length ? (choices[k] ? 'Taken' : 'Left') : k === choices.length ? 'Now' : 'Later'}</span>
                </li>
              )
            })}
          </ol>
          <div aria-live="polite" className="min-h-28">
            {item ? (
              <>
                <p className="font-display text-xl font-semibold">
                  {item.name}: {item.weight} kg, value {item.value}
                </p>
                <p className="mt-1 text-soft">
                  {room} kg of room left.{' '}
                  {fits ? 'It fits, so the choice is yours.' : `It needs ${item.weight} kg, so it cannot go in. Leaving it is the only option.`}
                </p>
              </>
            ) : (
              <Note tone={value === BEST ? 'good' : 'alt'} title={`Your pack is worth ${value}`}>
                <p>
                  {value === BEST
                    ? 'That is the best possible for 5 kg. There is one other pack that also reaches 50. Can you find it?'
                    : `A pack worth ${BEST} exists. At which item did it go wrong? It is hard to tell, and that is exactly the problem.`}
                </p>
              </Note>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {item && (
              <>
                <Button onClick={() => setChoices([...choices, true])} disabled={!fits}>
                  Take it
                </Button>
                <Button variant="secondary" onClick={() => setChoices([...choices, false])}>
                  Leave it
                </Button>
              </>
            )}
            {choices.length > 0 && (
              <Button variant="quiet" onClick={() => setChoices([])}>
                <RotateCcw aria-hidden className="size-4" />
                Start again
              </Button>
            )}
          </div>
        </div>
        <Backpack items={taken} capacity={capacity} className="mx-auto w-full max-w-56" />
      </div>
    </Stage>
  )
}

export function TheDecision() {
  return (
    <>
      <Prose>
        <p>
          From here on we use four items and a 5 kg bag. The values are small so the arithmetic stays easy. Together the items weigh 10 kg, twice what fits, so
          taking everything is not an option.
        </p>
        <p>
          Forget about the whole pack for a moment. Take the items one at a time and ask a single question: <strong>take it, or leave it?</strong>
        </p>
      </Prose>
      <DecisionWalk />
      <Section title="Two choices, and each has a cost">
        <div className="grid gap-6 sm:grid-cols-2">
          <Note tone="good" title="Include the item">
            <p>You gain its value. You lose some room, so later items have less space.</p>
          </Note>
          <Note tone="alt" title="Exclude the item">
            <p>You gain nothing. You keep all your room for the items that are still to come.</p>
          </Note>
        </div>
      </Section>
      <Section title="What makes it hard">
        <Prose>
          <p>
            When you decide about the laptop, you cannot yet know whether those 3 kg would be more useful for something else. A single "take" or "leave" is
            only right or wrong depending on <strong>what the best use of the remaining room is</strong>.
          </p>
          <p>
            So we need a way to know, for any amount of room, the best that can be done with it. In other words, we need the notebook. The next stage gives each
            page of it a name.
          </p>
        </Prose>
      </Section>
    </>
  )
}
