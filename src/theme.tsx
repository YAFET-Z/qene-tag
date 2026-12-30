import { useCallback, useEffect, useState, type CSSProperties } from 'react'

type Scheme = 'light' | 'dark'
const STORAGE_KEY = 'color-scheme'

function readStoredScheme(): Scheme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

function applyScheme(scheme: Scheme | null) {
  const meta = document.querySelector('meta[name="color-scheme"]')
  if (meta) meta.setAttribute('content', scheme ?? 'light dark')
  if (scheme) document.documentElement.dataset.theme = scheme
  else delete document.documentElement.dataset.theme
}

/** Syncs light/dark theme override with system preference and cross-tab storage. */
export function useTheme() {
  const [stored, setStored] = useState<Scheme | null>(readStoredScheme)
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onMedia = () => setSystemDark(mq.matches)
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return
      const next = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null
      setStored(next)
      applyScheme(next)
    }
    mq.addEventListener('change', onMedia)
    window.addEventListener('storage', onStorage)
    applyScheme(stored)
    return () => {
      mq.removeEventListener('change', onMedia)
      window.removeEventListener('storage', onStorage)
    }
  }, [stored])

  const isDark = stored ? stored === 'dark' : systemDark

  const toggle = useCallback(() => {
    const target: Scheme = isDark ? 'light' : 'dark'
    const systemScheme: Scheme = systemDark ? 'dark' : 'light'
    const nextStored = target === systemScheme ? null : target
    try {
      if (nextStored) localStorage.setItem(STORAGE_KEY, nextStored)
      else localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Proceed even if storage is blocked
    }
    setStored(nextStored)
    applyScheme(nextStored)
  }, [isDark, systemDark])

  return { isDark, toggle }
}

/** Accessible two-state theme toggle button shared across all views. */
export default function ThemeToggle({
  isDark,
  onToggle,
  className = '',
  showLabel = true,
  style,
}: {
  isDark: boolean
  onToggle: () => void
  className?: string
  showLabel?: boolean
  style?: CSSProperties
}) {
  return (
    <button
      type="button"
      aria-label="Dark mode"
      aria-pressed={isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={onToggle}
      style={style}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 transition-colors duration-300 ease-[cubic-bezier(.22,1,.36,1)] hover:text-clay ${isDark ? 'text-clay' : 'text-ink'} ${className}`}
    >
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.25">
        {isDark ? (
          <>
            <circle cx="10" cy="10" r="3.5" />
            <path d="M10 1.5v2m0 13v2M1.5 10h2m13 0h2M4 4l1.4 1.4m9.2 9.2L16 16M4 16l1.4-1.4m9.2-9.2L16 4" />
          </>
        ) : (
          <path d="M17.5 12.2A7.7 7.7 0 0 1 7.8 2.5a7.7 7.7 0 1 0 9.7 9.7Z" />
        )}
      </svg>
      {showLabel && (
        <span aria-hidden="true" className="hidden text-xs font-medium uppercase tracking-[.08em] xl:inline">
          {isDark ? 'Light' : 'Dark'}
        </span>
      )}
    </button>
  )
}
