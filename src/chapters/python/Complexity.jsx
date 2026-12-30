import { useState } from 'react'
import { C, Note, Prose, Section, Slider, Stage } from '../../components/ui.jsx'

function AreaExplorer() {
  const [n, setN] = useState(4)
  const [w, setW] = useState(5)
  const cells = n * (w + 1)
  return (
    <Stage label="Table size explorer">
      <div className="grid gap-6 sm:grid-cols-2">
        <Slider label="n, number of items" value={n} min={1} max={20} onChange={setN} />
        <Slider label="W, bag capacity" value={w} min={1} max={40} suffix=" kg" onChange={setW} />
      </div>
      <div
        role="img"
        aria-label={`Table with ${n} item rows and ${w + 1} capacity columns`}
        className="mt-6 grid max-w-full gap-px"
        style={{ gridTemplateColumns: `repeat(${w + 1}, minmax(0, 1fr))`, width: `${((w + 1) / 41) * 100}%`, minWidth: '4rem' }}
      >
        {Array.from({ length: cells }, (_, k) => (
          <span key={k} className="aspect-square rounded-[1px] bg-now" />
        ))}
      </div>
      <p aria-live="polite" className="mt-4 font-semibold tabular-nums">
        {n} items × {w + 1} bag sizes = {cells} cells to work out
      </p>
      <p className="text-soft">Double n and the shape gets twice as tall. Double W and it gets about twice as wide. The work is the area.</p>
    </Stage>
  )
}

export function Complexity() {
  return (
    <>
      <Prose>
        <p>
          Two letters describe the size of the problem. <C>n</C> is the <strong>number of items</strong>. <C>W</C> is the <strong>capacity</strong> of the bag.
          In the code, W is the variable called <C>capacity</C>.
        </p>
      </Prose>
      <AreaExplorer />
      <Section title="Time: O(n × W)">
        <Prose>
          <p>
            The outer loop runs <C>n</C> times. For each of those, the inner loop runs <C>W + 1</C> times. Inside, there is one check, up to two look-ups and
            one <C>max</C>, which take the same time whatever the size of the problem. So the total grows with n × W.
          </p>
          <p>Big O notation keeps what matters when the numbers get large. The extra + 1 does not, so we drop it.</p>
        </Prose>
      </Section>
      <Section title="Space: O(n × W)">
        <Prose>
          <p>
            Space means memory. The list <C>dp</C> has n + 1 rows with W + 1 numbers in each, and all of them stay in memory until the function ends.
          </p>
          <p>
            Since each row only reads the one above, a more compact version keeps a single row and uses O(W) space. The price is that you can no longer walk back
            to find the items.
          </p>
        </Prose>
      </Section>
      <Section title="A feel for the numbers">
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Work compared">
          <table className="w-full min-w-[32rem] text-left">
            <thead>
              <tr className="border-b-2 border-line-strong">
                {['Items', 'Capacity', 'DP cells', 'Brute force combinations'].map((h) => (
                  <th key={h} scope="col" className="py-2 pr-4 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                [4, 5],
                [20, 50],
                [40, 100],
                [100, 1000],
              ].map(([n, w]) => (
                <tr key={n} className="border-b border-line">
                  <td className="py-2.5 pr-4">{n}</td>
                  <td className="py-2.5 pr-4">{w.toLocaleString('en-MY')} kg</td>
                  <td className="py-2.5 pr-4">{(n * (w + 1)).toLocaleString('en-MY')}</td>
                  <td className="py-2.5 pr-4">{n < 50 ? (2 ** n).toLocaleString('en-MY') : 'A number with 31 digits'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Note className="mt-10" title="When the table is a bad idea">
        <p>
          If you measured the bag in grams instead of kilograms, W would go from 5 to 5,000 and the table would grow a thousand times, although the items are the
          same. Choose the largest unit that still keeps every weight a whole number.
        </p>
      </Note>
    </>
  )
}
