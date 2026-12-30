import { C, Note, Prose, Section } from '../../components/ui.jsx'

const ROWS = [
  ['Approach', 'Check every combination and keep the best that fits', 'Sort by a rule, then take whatever still fits', 'Solve smaller bags first and reuse their answers'],
  ['Guarantees optimal solution?', ['good', 'Yes'], ['bad', 'No, not for 0/1 knapsack'], ['good', 'Yes']],
  ['Time complexity', 'O(2^n)', 'O(n log n)', 'O(n × W)'],
  ['Space complexity', 'O(n)', 'O(n)', 'O(n × W)'],
  ['Main advantage', 'Simple, and certain to be right', 'Very fast, even for huge lists', 'Optimal and practical when W is moderate'],
  ['Main disadvantage', 'Work doubles with every extra item', 'Can miss the best pack', 'Needs whole-number weights, and a large W needs a large table'],
]
const HEADS = ['Feature', 'Brute Force', 'Greedy', 'Dynamic Programming']

export function Compare() {
  return (
    <>
      <Prose>
        <p>Three approaches, three different bargains between speed, memory and certainty.</p>
      </Prose>
      <div className="my-8 overflow-x-auto rounded-xl border border-line bg-surface" tabIndex={0} role="region" aria-label="Comparison table">
        <table className="w-full min-w-[44rem] border-collapse text-left">
          <thead>
            <tr>
              {HEADS.map((h) => (
                <th key={h} scope="col" className="border-b-2 border-line-strong px-4 py-3 font-display text-lg font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([head, ...cells]) => (
              <tr key={head} className="border-b border-line last:border-0">
                <th scope="row" className="w-44 px-4 py-3 align-top font-semibold">
                  {head}
                </th>
                {cells.map((c, k) => (
                  <td key={k} className="px-4 py-3 align-top">
                    {Array.isArray(c) ? <span className={`font-semibold ${c[0] === 'good' ? 'text-good' : 'text-bad'}`}>{c[1]}</span> : c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Section title="What the complexity claims refer to">
        <Prose>
          <p>
            <C>n</C> is the number of items and <C>W</C> is the capacity. The table describes the versions used on this site:
          </p>
          <ul className="list-disc space-y-3 pl-5">
            <li>
              <strong>Brute force</strong> visits all <C>2^n</C> combinations and changes one item between visits, so each visit is constant work. It stores
              only the current and best combination, which takes O(n) space.
            </li>
            <li>
              <strong>Greedy</strong> spends most of its time sorting. The sorted order takes O(n) space.
            </li>
            <li>
              <strong>Dynamic Programming</strong> fills <C>(n + 1) × (W + 1)</C> cells with constant work in each. If you only need the best value and not
              the items, you can keep a single row and use O(W) space.
            </li>
          </ul>
        </Prose>
        <Note className="mt-6" title="Is O(n × W) really fast?">
          <p>
            It depends on W. Doubling the capacity doubles the table, and writing the capacity with one more digit makes it about ten times bigger. Because the
            time depends on the size of the number W and not only on how many items there are, computer scientists call it{' '}
            <strong>pseudo-polynomial</strong>. For everyday capacities it is excellent.
          </p>
        </Note>
      </Section>
      <Section title="When to use each one">
        <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-3">
          {[
            ['Brute force', 'About 20 items or fewer, or when you want to test that another algorithm is correct.'],
            ['Greedy', 'When a good answer right now beats a perfect one later, or when items can be divided.'],
            ['Dynamic Programming', 'When the answer must be the best, weights are whole numbers, and n × W fits comfortably in memory.'],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="font-display text-xl font-semibold">{k}</dt>
              <dd className="mt-1 text-soft">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  )
}
