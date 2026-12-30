import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { COURSE } from '../data/course.js'
import { useProgress } from '../lib/progress.jsx'

function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'light')
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('knapsack.theme', next)
    } catch {
      // The theme still changes for this visit.
    }
    setTheme(next)
  }
  return [theme, toggle]
}

const LINKS = [{ path: '/', nav: 'Home' }, ...COURSE]

export function Header() {
  const [open, setOpen] = useState(false)
  const [theme, toggleTheme] = useTheme()
  const { pathname } = useLocation()
  const { count, total } = useProgress()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const icon = 'grid size-11 place-items-center rounded-lg hover:bg-sunk'
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-page">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          KnapSack
        </Link>
        <nav
          id="main-nav"
          aria-label="Main"
          className={`${open ? 'block' : 'hidden'} absolute inset-x-0 top-16 border-b border-line bg-page p-4 lg:static lg:ml-4 lg:block lg:border-0 lg:p-0`}
        >
          <ul className="flex flex-col lg:flex-row">
            {LINKS.map((l) => (
              <li key={l.path}>
                <NavLink
                  to={l.path}
                  end={l.path === '/'}
                  className={({ isActive }) =>
                    `block rounded-md px-3 py-3 font-medium whitespace-nowrap lg:py-2 lg:text-[0.95rem] ${
                      isActive ? 'text-ink underline decoration-plum decoration-3 underline-offset-8' : 'text-soft hover:text-ink'
                    }`
                  }
                >
                  {l.nav}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <div className="mr-2 hidden items-center gap-2 text-sm text-soft sm:flex">
            <div
              role="progressbar"
              aria-label="Course progress"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={count}
              className="h-2 w-16 overflow-hidden rounded-full bg-line"
            >
              <div className="h-full bg-good transition-[width] duration-500" style={{ width: `${(count / total) * 100}%` }} />
            </div>
            <span className="tabular-nums">
              {count}/{total}
            </span>
          </div>
          <button type="button" className={icon} onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Sun aria-hidden className="size-5" /> : <Moon aria-hidden className="size-5" />}
          </button>
          <button
            type="button"
            className={`${icon} lg:hidden`}
            aria-expanded={open}
            aria-controls="main-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
          >
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </div>
      </div>
    </header>
  )
}
