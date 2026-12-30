import { useCallback, useEffect, useState } from 'react'

/** Step-by-step playback over `length` moments. Playing stops by itself at the end. */
export function usePlayer(length, { interval = 1400 } = {}) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const last = length - 1
  const at = Math.min(index, last)

  useEffect(() => {
    if (!playing) return undefined
    if (at >= last) {
      setPlaying(false)
      return undefined
    }
    const timer = setTimeout(() => setIndex(at + 1), interval / speed)
    return () => clearTimeout(timer)
  }, [playing, at, last, interval, speed])

  const go = useCallback(
    (to) => {
      setPlaying(false)
      setIndex(Math.max(0, Math.min(last, to)))
    },
    [last],
  )
  const toggle = () => {
    if (!playing && at >= last) setIndex(0)
    setPlaying(!playing)
  }

  return {
    index: at,
    last,
    playing,
    speed,
    setSpeed,
    go,
    toggle,
    next: () => go(at + 1),
    prev: () => go(at - 1),
    reset: () => go(0),
    atStart: at === 0,
    atEnd: at >= last,
  }
}
