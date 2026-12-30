import { ItemIcon } from '../../components/ItemIcon.jsx'
import { Prose } from '../../components/ui.jsx'
import { DECIDE } from '../../data/items.js'
import { buildTable, solveCell } from '../../lib/algorithms.js'
import { Answers, Rounds } from './Rounds.jsx'

const TABLE = buildTable(DECIDE.items, DECIDE.capacity)
const ROUNDS = [
  [2, 3],
  [4, 4],
  [3, 7],
  [4, 7],
].map(([i, w]) => solveCell(TABLE, DECIDE.items, i, w))

function Round({ c, answered, answer }) {
  const right = c.choice === 'include' ? 'include' : 'exclude'
  const name = c.item.name.toLowerCase()
  const left = c.w - c.item.weight
  return (
    <>
      <div className="mb-5 rounded-xl border border-line bg-surface p-5">
        <div className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-lg bg-now-tint">
            <ItemIcon name={c.item.name} className="size-8" />
          </span>
          <div>
            <p className="font-display text-xl font-semibold">{c.item.name}</p>
            <p className="text-soft">
              {c.item.weight} kg, value {c.item.value}
            </p>
          </div>
        </div>
        <ul className="mt-5 grid gap-2 border-t border-line pt-4">
          <li>
            The bag holds <strong>{c.w} kg</strong>.
          </li>
          <li>
            Without the {name}, the best value for {c.w} kg is <strong>{c.exclude}</strong>.
          </li>
          {c.fits && (
            <li>
              If you take it, {left} kg is left. The best value the earlier items can give for {left} kg is <strong>{c.rest}</strong>.
            </li>
          )}
        </ul>
      </div>
      <Answers
        options={[
          { value: 'include', label: `Include the ${name}` },
          { value: 'exclude', label: `Exclude the ${name}` },
        ]}
        correct={right}
        answered={answered}
        onPick={(v) => answer(v === right)}
        className="grid gap-2 sm:grid-cols-2"
      />
      <div aria-live="polite" className="mt-5">
        {answered && (
          <div className="rounded-lg bg-now-tint px-4 py-3">
            {!c.fits ? (
              <p>
                It weighs {c.item.weight} kg and the bag holds {c.w} kg. There is nothing to compare: it has to be excluded.
              </p>
            ) : (
              <p>
                Include: {c.item.value} + {c.rest} = <strong>{c.include}</strong>. Exclude: <strong>{c.exclude}</strong>.{' '}
                {right === 'include'
                  ? 'Including gives more.'
                  : `Excluding gives more, even though the ${name} has the highest value of any single item. It takes up room that was better used.`}
              </p>
            )}
          </div>
        )}
      </div>
    </>
  )
}

export function IncludeExclude({ href }) {
  return (
    <>
      <Prose>
        <p>Each round gives you exactly what the algorithm sees when it fills one cell. Make the decision it would make.</p>
      </Prose>
      <Rounds rounds={ROUNDS} href={href} noun="Decision">
        {(c, api) => <Round c={c} {...api} />}
      </Rounds>
    </>
  )
}
