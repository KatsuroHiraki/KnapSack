import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button } from './ui.jsx'

const TOKEN = /(#.*)|\b(def|for|in|if|else|return|_)\b|\b(range|len|max|min|print|append|knapsack)\b|\b(\d+)\b/g

/** A tiny highlighter: enough for the Python on this site, with no dependency. */
function highlight(line) {
  const out = []
  let from = 0
  for (const m of line.matchAll(TOKEN)) {
    if (m.index > from) out.push(line.slice(from, m.index))
    const cls = m[1] ? 'tok-com' : m[2] ? 'tok-kw' : m[3] ? 'tok-fn' : 'tok-num'
    out.push(
      <span key={m.index} className={cls}>
        {m[0]}
      </span>,
    )
    from = m.index + m[0].length
  }
  out.push(line.slice(from))
  return out
}

function CopyButton({ code }) {
  const [state, setState] = useState('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setState('done')
    } catch {
      setState('failed')
    }
    setTimeout(() => setState('idle'), 2000)
  }
  return (
    <Button size="sm" variant="secondary" onClick={copy}>
      {state === 'done' ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
      <span aria-live="polite">{state === 'done' ? 'Copied' : state === 'failed' ? 'Select the code to copy it' : 'Copy code'}</span>
    </Button>
  )
}

/**
 * `active` highlights line numbers (from 1). With `onLine` every non-empty line
 * becomes a button. `tones` maps a line number to good or bad after an answer.
 */
export function PythonCode({ code, active = [], onLine, tones = {}, copy, label = 'Python code', disabled }) {
  const lines = code.split('\n')
  return (
    <div className="min-w-0">
      <div className="overflow-x-auto rounded-lg border border-line bg-surface py-3" tabIndex={0} role="region" aria-label={label}>
        <ol className="w-max min-w-full font-mono text-[0.8rem] leading-7">
          {lines.map((line, k) => {
            const n = k + 1
            const tone = tones[n]
            const look =
              tone === 'good'
                ? 'bg-good-tint border-good'
                : tone === 'bad'
                  ? 'bg-bad-tint border-bad'
                  : active.includes(n)
                    ? 'bg-now-tint border-now'
                    : 'border-transparent'
            const body = (
              <>
                <span aria-hidden className="mr-3 inline-block w-6 text-right text-faint select-none">
                  {n}
                </span>
                <span className="whitespace-pre">{line ? highlight(line) : ' '}</span>
              </>
            )
            return (
              <li key={n} aria-current={active.includes(n) ? 'step' : undefined}>
                {onLine && line.trim() ? (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onLine(n)}
                    aria-label={`Line ${n}: ${line.trim()}`}
                    className={`block w-full border-l-4 pr-4 text-left transition-colors ${look} ${disabled ? '' : 'hover:bg-sunk'}`}
                  >
                    {body}
                  </button>
                ) : (
                  <div className={`border-l-4 pr-4 transition-colors ${look}`}>{body}</div>
                )}
              </li>
            )
          })}
        </ol>
      </div>
      {copy && (
        <div className="mt-2">
          <CopyButton code={code} />
        </div>
      )}
    </div>
  )
}
