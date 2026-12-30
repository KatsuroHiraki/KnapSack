import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { Button, Segmented } from './ui.jsx'

const SPEEDS = [
  { value: 0.5, label: 'Slow' },
  { value: 1, label: 'Normal' },
  { value: 2.5, label: 'Fast' },
]

/** Transport controls shared by every step-by-step figure. */
export function PlayerControls({ player, label = 'Step' }) {
  const { index, last, playing, atStart, atEnd } = player
  const playText = playing ? 'Pause' : atStart ? 'Start' : atEnd ? 'Replay' : 'Play'
  return (
    <div className="mt-4 border-t border-line pt-4">
      <input
        type="range"
        min={0}
        max={last}
        value={index}
        onChange={(e) => player.go(Number(e.target.value))}
        aria-label={`${label} position`}
        aria-valuetext={`${label} ${index} of ${last}`}
        className="h-6 w-full"
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={player.toggle} className="min-w-24">
          {playing ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
          {playText}
        </Button>
        <Button size="sm" variant="secondary" onClick={player.prev} disabled={atStart}>
          <ChevronLeft aria-hidden className="size-4" />
          Back
        </Button>
        <Button size="sm" variant="secondary" onClick={player.next} disabled={atEnd}>
          Next
          <ChevronRight aria-hidden className="size-4" />
        </Button>
        <Button size="sm" variant="quiet" onClick={player.reset} disabled={atStart && !playing}>
          <RotateCcw aria-hidden className="size-4" />
          Reset
        </Button>
        <span className="text-sm text-soft tabular-nums">
          {label} {index} of {last}
        </span>
        <div className="sm:ml-auto">
          <Segmented hideLabel label="Animation speed" value={player.speed} onChange={player.setSpeed} options={SPEEDS} />
        </div>
      </div>
    </div>
  )
}
