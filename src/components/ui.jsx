import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, CircleCheck, CircleX, Minus, Plus } from 'lucide-react'

const BUTTON = {
  primary: 'bg-plum text-on-plum hover:bg-plum-deep',
  secondary: 'bg-surface text-ink border border-line-strong hover:border-ink',
  quiet: 'text-ink hover:bg-sunk',
}
const SIZE = { md: 'min-h-11 px-4 text-base', sm: 'min-h-9 px-3 text-sm' }
const buttonClass = (variant, size, className) =>
  `inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors active:translate-y-px disabled:opacity-45 disabled:active:translate-y-0 ${SIZE[size]} ${BUTTON[variant]} ${className}`

export function Button({ variant = 'primary', size = 'md', className = '', ...props }) {
  return <button type="button" className={buttonClass(variant, size, className)} {...props} />
}
export function ButtonLink({ variant = 'primary', size = 'md', className = '', ...props }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />
}

/** Inline code or notation. */
export function C({ children }) {
  return <code className="rounded bg-sunk px-1.5 py-0.5 font-mono text-[0.88em] text-ink whitespace-nowrap">{children}</code>
}

export function Prose({ children, className = '' }) {
  return <div className={`prose-block ${className}`}>{children}</div>
}

export function Section({ title, children, className = '' }) {
  return (
    <section className={`mt-14 ${className}`}>
      {title && <h2 className="mb-4 text-2xl sm:text-[1.75rem]">{title}</h2>}
      {children}
    </section>
  )
}

/** The working surface that holds an interactive figure. */
export function Stage({ children, className = '', label }) {
  return (
    <div role="group" aria-label={label} className={`my-6 rounded-xl border border-line bg-surface p-3 sm:p-6 ${className}`}>
      {children}
    </div>
  )
}

const TONES = {
  now: 'bg-now-tint border-now',
  good: 'bg-good-tint border-good',
  alt: 'bg-alt-tint border-alt',
  bad: 'bg-bad-tint border-bad',
  idle: 'bg-idle-tint border-line-strong',
}
export function Note({ tone = 'idle', title, children, className = '', ...props }) {
  return (
    <div className={`rounded-lg border-l-4 px-4 py-3 text-ink ${TONES[tone]} ${className}`} {...props}>
      {title && <p className="font-semibold">{title}</p>}
      <div className="[&>p+p]:mt-2">{children}</div>
    </div>
  )
}

/** Right or wrong feedback, always with an icon and words as well as colour. */
export function Feedback({ correct, title, children }) {
  const Icon = correct ? CircleCheck : CircleX
  return (
    <div className={`flex gap-3 rounded-lg px-4 py-3 ${correct ? 'bg-good-tint' : 'bg-bad-tint'}`}>
      <Icon aria-hidden className={`mt-0.5 size-5 shrink-0 ${correct ? 'text-good' : 'text-bad'}`} />
      <div>
        <p className="font-semibold">{title ?? (correct ? 'Correct' : 'Not quite')}</p>
        <div className="text-ink">{children}</div>
      </div>
    </div>
  )
}

/** A small set of choices where one is always on. Native radios give arrow-key support. */
export function Segmented({ label, value, onChange, options, hideLabel = false }) {
  const name = useId()
  return (
    <fieldset className="min-w-0">
      <legend className={hideLabel ? 'sr-only' : 'mb-1.5 text-sm font-semibold'}>{label}</legend>
      <div className="inline-flex max-w-full flex-wrap gap-1 rounded-lg bg-sunk p-1">
        {options.map((o) => (
          <label
            key={String(o.value)}
            className="cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium text-soft transition-colors hover:text-ink has-checked:bg-surface has-checked:text-ink has-checked:shadow-sm has-focus-visible:outline-3 has-focus-visible:outline-now"
          >
            <input type="radio" name={name} className="sr-only" checked={value === o.value} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function Slider({ label, value, onChange, min, max, suffix = '', className = '' }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="flex justify-between gap-4 text-sm font-semibold">
        <span>{label}</span>
        <span className="tabular-nums">
          {value}
          {suffix}
        </span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 h-8 w-full"
      />
    </div>
  )
}

export function Stepper({ label, value, onChange, min, max, suffix = '' }) {
  const button = 'grid size-10 place-items-center rounded-md border border-line-strong bg-surface hover:border-ink disabled:opacity-40'
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-sm font-semibold">{label}</p>
      <div className="flex items-center gap-2">
        <button type="button" className={button} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`Decrease ${label}`}>
          <Minus aria-hidden className="size-4" />
        </button>
        <output className="min-w-14 text-center font-display text-xl font-semibold tabular-nums">
          {value}
          {suffix}
        </output>
        <button type="button" className={button} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`Increase ${label}`}>
          <Plus aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  )
}

/** Progressive disclosure: a question that opens to its answer. */
export function Disclosure({ title, children, defaultOpen = false, heading: Heading = 'h3' }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <div className="border-b border-line">
      <Heading className="font-sans text-base tracking-normal">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="flex w-full items-center justify-between gap-4 py-4 text-left text-lg font-semibold hover:text-plum"
        >
          {title}
          <ChevronDown aria-hidden className={`size-5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </Heading>
      <div id={id} hidden={!open} className="pb-6">
        {children}
      </div>
    </div>
  )
}
