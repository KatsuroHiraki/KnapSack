import { useEffect, useState } from 'react'
import { bruteForce, createBruteForce, timeRun } from './algorithms.js'

export const AUTO_LIMIT = 16
export const HARD_LIMIT = 22
const BATCH = 2 ** 17

/**
 * Runs brute force without freezing the page. Up to AUTO_LIMIT items it runs at
 * once; up to HARD_LIMIT it waits for `start` and works in short batches; past
 * that it refuses.
 */
export function useBruteForce(items, capacity, key) {
  const auto = items.length <= AUTO_LIMIT
  const [job, setJob] = useState({ key: null })
  const running = job.key === key && job.status === 'running'

  useEffect(() => {
    if (!running) return undefined
    const search = createBruteForce(items, capacity)
    let busy = 0
    let timer
    const tick = () => {
      const start = performance.now()
      const finished = search.run(BATCH)
      busy += performance.now() - start
      if (finished) setJob({ key, status: 'done', result: search.result(), ms: busy })
      else {
        setJob((j) => (j.key === key ? { ...j, progress: search.checked / search.count } : j))
        timer = setTimeout(tick, 0)
      }
    }
    timer = setTimeout(tick, 0)
    return () => clearTimeout(timer)
    // `key` identifies items and capacity, so they do not need to be listed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, key])

  // The result for small inputs, recomputed only when the inputs change.
  const [small, setSmall] = useState({ key: null })
  useEffect(() => {
    if (!auto) return
    setSmall({ key, status: 'done', result: bruteForce(items, capacity), ms: timeRun(() => bruteForce(items, capacity)) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, key])

  if (items.length > HARD_LIMIT) return { status: 'refused' }
  if (auto) return small.key === key ? small : { status: 'pending' }
  return {
    ...(job.key === key ? job : { status: 'waiting' }),
    start: () => setJob({ key, status: 'running', progress: 0 }),
    cancel: () => setJob({ key: null }),
  }
}
