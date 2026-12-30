import { useState } from 'react'
import { DpTable } from '../../components/DpTable.jsx'
import { C, Disclosure, Prose, Segmented } from '../../components/ui.jsx'
import { MINI } from '../../data/items.js'
import { buildTable } from '../../lib/algorithms.js'

const TABLE = buildTable(MINI.items, MINI.capacity)

function GridReader() {
  const [[r, c], setAt] = useState([2, 1])
  return (
    <div className="mt-4">
      <p className="mb-2 font-mono font-semibold" aria-live="polite">
        dp[{r}][{c}] is {TABLE[r][c]}
      </p>
      <DpTable
        caption="A 2D array. Select a cell to see how it is addressed."
        table={TABLE}
        items={MINI.items}
        capacity={MINI.capacity}
        activeRow={r}
        activeCol={c}
        cellState={(i, w) => (i === r && w === c ? 'fresh' : 'done')}
        onCell={(i, w) => setAt([i, w])}
      />
    </div>
  )
}

function OffByOne() {
  const [i, setI] = useState(1)
  return (
    <div className="mt-4">
      <Segmented
        label="Current item, i"
        value={i}
        onChange={setI}
        options={[
          { value: 1, label: '1' },
          { value: 2, label: '2' },
        ]}
      />
      <div className="mt-4 flex gap-2 font-mono">
        {MINI.items.map((it, k) => (
          <div key={it.id} className={`rounded-lg border-2 px-4 py-2 text-center ${k === i - 1 ? 'border-now bg-now-tint' : 'border-line'}`}>
            <p className="text-sm">weights[{k}]</p>
            <p className="text-xl font-semibold">{it.weight}</p>
            <p className="font-sans text-sm">{it.name}</p>
          </div>
        ))}
      </div>
      <p className="mt-3">
        Item number {i} is stored at position {i} - 1 = {i - 1}.
      </p>
    </div>
  )
}

export function Questions() {
  return (
    <>
      <Prose className="mb-6">
        <p>Seven questions almost everyone has the first time they read this code. Open the ones you are unsure about.</p>
      </Prose>
      <Disclosure heading="h2" title="What is a 2D array?" defaultOpen>
        <Prose>
          <p>
            A list of lists. Think of a sheet of squared paper: the first number picks the row, the second picks the column. In Python, <C>dp[2]</C> is the
            whole of row 2, and <C>dp[2][1]</C> is one number inside it.
          </p>
        </Prose>
        <GridReader />
      </Disclosure>
      <Disclosure heading="h2" title="Why do we fill the table with zeros first?">
        <Prose>
          <p>
            Row 0 means "no items to choose from", and column 0 means "a bag that holds nothing". The best value in both cases really is 0, so those zeros are
            correct answers.
          </p>
          <p>
            Every other zero is a starting value that gets replaced before anything reads it. We could have put anything there, but zero is convenient because
            it makes row 0 right at the same time.
          </p>
        </Prose>
      </Disclosure>
      <Disclosure heading="h2" title="Why are there two loops, one inside the other?">
        <Prose>
          <p>
            Because every cell has two coordinates. The outer loop chooses the row (which items are allowed) and the inner loop chooses the column (which bag).
            For each item, the inner loop visits every bag size before the outer loop moves on.
          </p>
          <p>That order matters. It guarantees that the whole row above is finished before we need to read from it.</p>
        </Prose>
      </Disclosure>
      <Disclosure heading="h2" title="Why i - 1?">
        <Prose>
          <p>It appears for two different reasons, which is why it is confusing.</p>
          <p>
            In <C>weights[i - 1]</C>, it corrects the counting. Our items are numbered from 1, because row 0 is used for "no items", but Python lists are
            numbered from 0.
          </p>
          <p>
            In <C>dp[i - 1][w]</C>, it means "the row above", the best answer <strong>before</strong> this item was available.
          </p>
        </Prose>
        <OffByOne />
      </Disclosure>
      <Disclosure heading="h2" title="Why w - weights[i - 1]?">
        <Prose>
          <p>
            It is the room left after packing the item. In a 5 kg bag, a 3 kg laptop leaves 5 - 3 = 2 kg. So we look up the best pack for 2 kg and add the
            laptop's value to it.
          </p>
          <p>
            The check <C>if weights[i - 1] {'<='} w</C> comes first, so this number is never negative. That is important in Python, because <C>dp[0][-1]</C>{' '}
            is not an error. It quietly reads from the end of the row and gives a wrong answer.
          </p>
        </Prose>
      </Disclosure>
      <Disclosure heading="h2" title="What does max() do here?">
        <Prose>
          <p>
            <C>max(30, 50)</C> gives 50. In our code the first number is the best value if we leave the item, and the second is the best value if we take it.
            Choosing the larger one is the entire decision.
          </p>
        </Prose>
      </Disclosure>
      <Disclosure heading="h2" title="Why return dp[n][capacity]?">
        <Prose>
          <p>
            Read it as a sentence: the best value using all <C>n</C> items in a bag of size <C>capacity</C>. That is the question we were asked. Every other
            cell answers a smaller question.
          </p>
          <p>
            The table has <C>n + 1</C> rows numbered 0 to n, so row <C>n</C> is the last one. The same goes for the columns.
          </p>
        </Prose>
      </Disclosure>
    </>
  )
}
