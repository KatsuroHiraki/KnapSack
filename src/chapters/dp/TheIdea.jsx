import { useMemo, useState } from 'react'
import { Backpack } from '../../components/Backpack.jsx'
import { C, Note, Prose, Section, Segmented, Stage } from '../../components/ui.jsx'
import { LESSON } from '../../data/items.js'

const WEIGHTS = [3, 2, 1, 1] // Item 4 is decided first, then 3, 2 and 1.
const CAPACITY = 5
const W = 680
const ROW = 92

/** Every question the "leave it / take it" recursion asks, down to one remaining item. */
function callTree(remember) {
  const nodes = []
  const seen = new Set()
  const visit = (i, w, left, right, parent, skipped) => {
    const key = `${i}-${w}`
    const repeat = seen.has(key)
    const node = { id: nodes.length, i, w, key, x: (left + right) / 2, y: (4 - i) * ROW + 26, parent, repeat, skipped }
    nodes.push(node)
    if (!skipped) seen.add(key)
    if (i === 1) return
    const mid = (left + right) / 2
    const hide = skipped || (remember && repeat)
    visit(i - 1, w, left, mid, node, hide)
    if (WEIGHTS[i - 1] <= w) visit(i - 1, w - WEIGHTS[i - 1], mid, right, node, hide)
  }
  visit(4, CAPACITY, 0, W, null, false)
  return nodes
}

function CallTree() {
  const [remember, setRemember] = useState(false)
  const [picked, setPicked] = useState('2-4')
  const nodes = useMemo(() => callTree(remember), [remember])
  const asked = nodes.filter((n) => !n.skipped)
  const worked = remember ? asked.filter((n) => !n.repeat).length : asked.length
  const [pi, pw] = picked.split('-')
  const copies = asked.filter((n) => n.key === picked).length

  return (
    <Stage label="Repeated questions">
      <Segmented
        label="When a question comes up again"
        value={remember}
        onChange={setRemember}
        options={[
          { value: false, label: 'Work it out again' },
          { value: true, label: 'Look up the answer' },
        ]}
      />
      <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label="Tree of questions">
        <div className="relative min-w-[600px]" style={{ aspectRatio: `${W + 90} / ${ROW * 3 + 60}` }}>
          <svg viewBox={`-90 0 ${W + 90} ${ROW * 3 + 60}`} className="absolute inset-0 size-full">
            {[4, 3, 2, 1].map((i) => (
              <text key={i} x="-86" y={(4 - i) * ROW + 31} fontSize="14" fill="var(--soft)">
                {i} {i === 1 ? 'item' : 'items'}
              </text>
            ))}
            {nodes.map(
              (n) =>
                n.parent && (
                  <line
                    key={n.id}
                    x1={n.parent.x}
                    y1={n.parent.y + 18}
                    x2={n.x}
                    y2={n.y - 18}
                    stroke="var(--line-strong)"
                    strokeWidth="1.5"
                    strokeDasharray={n.skipped ? '3 4' : undefined}
                    opacity={n.skipped ? 0.35 : 1}
                  />
                ),
            )}
            {nodes.map((n) => {
              const same = n.key === picked && !n.skipped
              const lookup = remember && n.repeat && !n.skipped
              return (
                <g
                  key={n.id}
                  role={n.skipped ? undefined : 'button'}
                  tabIndex={n.skipped ? undefined : 0}
                  aria-pressed={n.skipped ? undefined : same}
                  aria-label={n.skipped ? undefined : `${n.i} ${n.i === 1 ? 'item' : 'items'}, ${n.w} kg${lookup ? ', looked up' : ''}`}
                  onClick={() => !n.skipped && setPicked(n.key)}
                  onKeyDown={(e) => {
                    if (n.skipped || (e.key !== 'Enter' && e.key !== ' ')) return
                    e.preventDefault()
                    setPicked(n.key)
                  }}
                  opacity={n.skipped ? 0.25 : 1}
                  className={n.skipped ? '' : 'cursor-pointer'}
                >
                  <rect
                    x={n.x - 31}
                    y={n.y - 18}
                    width="62"
                    height="36"
                    rx="7"
                    fill={same ? 'var(--now)' : lookup || n.skipped ? 'var(--idle-tint)' : 'var(--surface)'}
                    stroke={same ? 'var(--now)' : 'var(--line-strong)'}
                    strokeWidth="1.5"
                    strokeDasharray={lookup || n.skipped ? '4 3' : undefined}
                  />
                  <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="15" fontWeight="650" fill={same ? 'var(--on-state)' : 'var(--ink)'}>
                    {n.w} kg
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      </div>
      <div aria-live="polite" className="mt-4">
        <p>
          <strong>
            "What is the best pack from the first {pi} {pi === '1' ? 'item' : 'items'} in a {pw} kg bag?"
          </strong>{' '}
          appears {copies === 1 ? 'once' : `${copies} times`}.
        </p>
        <p className="mt-1 text-soft">
          {remember
            ? `Only ${worked} questions are worked out. Dashed boxes are looked up in the notebook, and everything below them is never asked.`
            : `${worked} questions are worked out in total. Select any box to find its copies.`}
        </p>
      </div>
    </Stage>
  )
}

export function TheIdea() {
  const [how, setHow] = useState('table')
  const best5 = LESSON.items.slice(0, 2)
  return (
    <>
      <Prose>
        <p>
          Dynamic Programming has an intimidating name for a very ordinary habit: <strong>when you work something out, write it down</strong>, so that you
          never have to work it out again.
        </p>
        <p>To see why that helps with packing, let us look at what happens when we do not write anything down.</p>
      </Prose>
      <Section title="The same question keeps coming back">
        <Prose>
          <p>
            You have four items weighing 3, 2, 1 and 1 kg, and a 5 kg bag. Look at the last item. If you <strong>leave</strong> it, you still have three items
            to decide and all 5 kg (the left branch). If you <strong>take</strong> it, you have three items to decide and 4 kg of room (the right branch). Each
            branch then splits again for the next item.
          </p>
        </Prose>
        <CallTree />
        <Prose>
          <p>
            The two 1 kg items cause the repeat. Take the first and leave the second, or the other way around: both roads lead to "two items left, 4 kg of
            room". When a problem keeps asking itself the same smaller questions, we say it has <strong>overlapping subproblems</strong>.
          </p>
          <p>Four repeats look harmless here. With 30 or 40 items, repeats make up almost all of the work.</p>
        </Prose>
      </Section>
      <Section title="Best packs are built from best packs">
        <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,1fr)_13rem]">
          <Prose>
            <p>
              Say the best 5 kg pack contains the camera, which weighs 2 kg. Then the other 3 kg must hold the best possible 3 kg pack of the other items.
            </p>
            <p>
              Why? Because if there were a better way to fill those 3 kg, you could swap it in and get a better 5 kg pack. But we said this one was already
              the best, so that cannot happen.
            </p>
            <p>
              This is called <strong>optimal substructure</strong>: the best answer to a big question contains the best answers to smaller ones. It is what
              lets us trust the notebook.
            </p>
          </Prose>
          <Backpack
            items={[{ ...best5[0] }, { ...best5[1], tone: 'now' }]}
            capacity={5}
            footer="Best 3 kg + camera"
            className="mx-auto w-full max-w-52"
          />
        </div>
      </Section>
      <Section title="Two ways to keep the notebook">
        <Segmented
          label="Style"
          hideLabel
          value={how}
          onChange={setHow}
          options={[
            { value: 'memo', label: 'Memoization' },
            { value: 'table', label: 'Tabulation' },
          ]}
        />
        <div aria-live="polite" className="mt-5 rounded-xl border border-line bg-surface p-5 sm:p-6">
          {how === 'memo' ? (
            <Prose>
              <h3 className="text-xl text-ink">Memoization works from the top down</h3>
              <p>
                Start with the big question. Whenever you need a smaller answer, check the notebook first. If it is there, use it. If not, work it out and write
                it in. The tree above in "Look up the answer" mode is memoization.
              </p>
              <p>
                <strong>Good:</strong> it only answers the questions that actually come up. <strong>Less good:</strong> it uses recursion, and very deep
                recursion can hit Python's limit.
              </p>
            </Prose>
          ) : (
            <Prose>
              <h3 className="text-xl text-ink">Tabulation works from the bottom up</h3>
              <p>
                Start with the smallest questions and fill in every page of the notebook in order. By the time you reach a big question, the small answers it
                needs are already there. The notebook becomes a table.
              </p>
              <p>
                <strong>Good:</strong> it is a pair of simple loops, and you can see every answer. <strong>Less good:</strong> it fills in some cells that the
                final answer never uses.
              </p>
            </Prose>
          )}
        </div>
        <Prose className="mt-5">
          <p>
            Both avoid repeated work, and both take at most about <C>n × W</C> steps. From here on we use <strong>tabulation</strong>, because a table is easy
            to look at.
          </p>
        </Prose>
      </Section>
      <Note tone="now" className="mt-10" title="What you need to remember">
        <p>
          Dynamic Programming fits when small questions repeat (overlapping subproblems) and best answers are made from best answers (optimal
          substructure). Knapsack has both.
        </p>
      </Note>
    </>
  )
}
