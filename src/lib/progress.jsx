import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { LESSONS } from '../data/course.js'

const KEY = 'knapsack.progress'
const ProgressContext = createContext(null)
const known = new Set(LESSONS.map((l) => l.href))

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(saved) ? saved.filter((href) => known.has(href)) : []
  } catch {
    return []
  }
}
function save(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // Private browsing can refuse storage. Progress then lasts for this visit only.
  }
}

export function ProgressProvider({ children }) {
  const [done, setDone] = useState(load)
  const markDone = useCallback((href) => {
    setDone((list) => {
      if (list.includes(href)) return list
      const next = [...list, href]
      save(next)
      return next
    })
  }, [])
  const reset = useCallback(() => {
    save([])
    setDone([])
  }, [])
  const value = useMemo(
    () => ({
      isDone: (href) => done.includes(href),
      count: done.length,
      total: LESSONS.length,
      next: LESSONS.find((l) => !done.includes(l.href)) ?? null,
      markDone,
      reset,
    }),
    [done, markDone, reset],
  )
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export const useProgress = () => useContext(ProgressContext)
