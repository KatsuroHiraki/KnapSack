const STATES = [
  ['now', 'bg-now', 'Current step'],
  ['good', 'bg-good', 'Selected or best'],
  ['alt', 'bg-alt', 'The other option'],
  ['bad', 'bg-bad', 'Too heavy'],
  ['idle', 'bg-line-strong', 'Not reached yet'],
]
export function Legend({ only }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-soft">
      {STATES.filter(([k]) => !only || only.includes(k)).map(([k, bg, text]) => (
        <li key={k} className="flex items-center gap-2">
          <span aria-hidden className={`size-3 rounded-sm ${bg}`} />
          {text}
        </li>
      ))}
    </ul>
  )
}
