import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/** Page heading. Sets the tab title and takes focus after in-app navigation, so screen readers announce the new page. */
export function PageTitle({ children, documentTitle, className = 'text-3xl sm:text-4xl' }) {
  const heading = useRef(null)
  const { key } = useLocation()
  const name = documentTitle ?? children
  useEffect(() => {
    document.title = `${name} | KnapSack`
  }, [name])
  useEffect(() => {
    // The very first page of a visit has the key "default".
    if (key !== 'default') heading.current.focus({ preventScroll: true })
  }, [key])
  return (
    <h1 ref={heading} tabIndex={-1} className={`mb-6 ${className}`}>
      {children}
    </h1>
  )
}
