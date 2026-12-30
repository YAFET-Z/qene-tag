import { memo, useCallback, useEffect, useId, useRef, useState, type RefObject } from 'react'
import ThemeToggle, { useTheme } from '../theme'
import ArtifactModel from './ArtifactModel'
import etteLogo from './ette-logo.png'
import etteLogoDark from './ette-logo-dark.png'
import makerPortrait from './maker-portrait.jpg'
import { getLabels, getMakers, itemCode, languages, type Language } from './catalog'
import './artifact.css'

const localeFontHref: Partial<Record<Language, string>> = {
  ar: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;500;600&family=Noto+Serif+Arabic&display=swap',
  zh: 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600&family=Noto+Serif+SC&display=swap',
}

function ensureLocaleFontStylesheet(lang: Language) {
  const href = localeFontHref[lang]
  if (!href || typeof document === 'undefined') return
  if (document.querySelector(`link[data-qine-locale-font="${lang}"]`)) return
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = href
  link.dataset.qineLocaleFont = lang
  document.head.appendChild(link)
}

const small = 'text-xs font-medium uppercase tracking-[.08em]'
const display = 'font-display leading-[1.04] tracking-[-.02em]'
const ease = 'ease-[cubic-bezier(.22,1,.36,1)]'
const action = `inline-flex min-h-11 items-center gap-2 text-sm font-medium transition-colors duration-300 ${ease} hover:opacity-75`
const mobileQuery = '(max-width: 767px)'
type Panel = 'menu' | null
type EntrySource = 'nfc' | 'qr' | 'direct'
type TipChannel = 'telebirr' | 'cbe'
type TipEntry = { maker: number; channel: TipChannel; amount: number }

function readArtifactRoute() {
  const [path, hashQuery = ''] = window.location.hash.split('?', 2)
  const item = /^#artifact\/QT-(\d{3})$/.exec(path)
  const index = item ? Number(item[1]) - 14 : -1
  const slot = index >= 0 && index < 15 ? index : 0
  const tagged = new URLSearchParams(hashQuery).get('src')
  const query = new URLSearchParams(window.location.search).get('src')
  const entry: EntrySource = tagged === 'nfc' || tagged === 'qr' ? tagged : query === 'nfc' || query === 'qr' ? query : 'direct'
  return { active: { maker: Math.floor(slot / 3), work: slot % 3 }, entry }
}

function replaceArtifactItem(code: string) {
  const url = new URL(window.location.href)
  const queryAt = url.hash.indexOf('?')
  url.hash = `artifact/QT-${code}${queryAt < 0 ? '' : url.hash.slice(queryAt)}`
  window.history.replaceState(window.history.state, '', url)
}
const wrap = (n: number) => (n % 360 + 360) % 360
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

function Portrait({
  index,
  alt = '',
  lazy = false,
  priority,
}: {
  index: number
  alt?: string
  lazy?: boolean
  priority?: 'high' | 'low'
}) {
  if (index === 0) {
    return (
      <img
        src={makerPortrait}
        width={684}
        height={1024}
        alt={alt}
        loading={lazy ? 'lazy' : undefined}
        fetchPriority={priority}
        decoding="async"
        className="artifact-portrait"
      />
    )
  }
  const shoulders = ['M4 100V87q2-14 20-18l12-6h28l12 6q18 4 20 18v13Z','M1 100v-9q3-15 22-22l15-5h24l13 6q20 6 24 21v9Z','M3 100v-8q6-22 32-29h30q27 7 32 29v8Z','M3 100v-9l10-13 26-12h22l26 12 10 13v9Z','M4 100v-12q6-18 31-23h30q24 5 31 23v12Z']
  return <svg aria-hidden="true" viewBox="0 0 100 100" className="artifact-portrait">
    <path d="M16 0v100M84 0v100M0 20h100M0 80h100" stroke="var(--stage-line)" fill="none" />
    <path d={shoulders[index]} fill="var(--stage-card)" stroke="var(--stage-muted)" />
    <path d="M41 56v11l9 8 9-8V56M35 40q0-20 15-20t15 20v10q-4 14-15 14T35 50Z" fill="var(--stage-edge)" stroke="var(--stage-muted)" />
    <path d={['M35 39q-3-21 15-22 17 2 15 21-8-5-10-11-8 10-20 12Z','M35 42q-5-20 7-23 15-8 24 11l-1 11q-14-4-22-12Z','M34 40q-3-16 16-23 17 4 17 21l-7-9-20 4Z','M35 42q-4-13 3-22l13-4 13 5 2 19-6-11-20 1Z','M31 61q-6-31 5-39 14-12 28 0 10 10 5 39l-5-9q4-17-8-25-15 12-20 10-3 13 3 23Z'][index]} fill="var(--stage-muted)" />
    <path d="M42 46h3m10 0h3m-11 8h6" stroke="var(--stage-muted)" strokeWidth=".8" />
  </svg>
}

function ShopperNote({ labels, saved, onSave }: {
  labels: ReturnType<typeof getLabels>; saved: boolean; onSave: (note: string) => void
}) {
  const [draft, setDraft] = useState('')
  return <form onSubmit={event => {
    event.preventDefault()
    const note = draft.trim()
    if (!note) return
    onSave(note)
    setDraft('')
  }}>
    <label htmlFor="artifact-shopper-note" className="mb-2 block text-sm font-medium">{labels.leaveNote}</label>
    <div className="flex">
      <input
        id="artifact-shopper-note"
        type="text"
        value={draft}
        onChange={event => setDraft(event.target.value)}
        required
        maxLength={180}
        className="min-h-11 min-w-0 flex-1 rounded-none border px-3 text-sm placeholder:opacity-70"
        style={{ background: 'rgba(0, 0, 0, .22)', color: 'var(--stage-ink)', borderColor: 'var(--stage-line)' }}
      />
      <button
        type="submit"
        disabled={!draft.trim()}
        className="min-h-11 shrink-0 rounded-none border px-4 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-45"
        style={{ background: 'var(--stage-pill-bg)', color: 'var(--stage-pill-ink)', borderColor: 'var(--stage-pill-bg)' }}
      >
        {labels.saveNote}
      </button>
    </div>
    <p role="status" className={saved ? 'mt-2 text-sm' : 'sr-only'} style={saved ? { color: 'var(--stage-muted)' } : undefined}>{saved ? labels.noteSaved : ''}</p>
  </form>
}

let lastCopyAnnouncement = ''

function legacyCopyText(text: string) {
  const previousFocus = document.activeElement as HTMLElement | null
  const field = Object.assign(document.createElement('textarea'), { value: text })
  field.setAttribute('readonly', '')
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0'
  document.body.append(field)
  field.select()
  try {
    return document.execCommand('copy')
  } finally {
    field.remove()
    previousFocus?.focus({ preventScroll: true })
  }
}

function ArtistTipCard({
  labels,
  makerName,
  telebirr,
  cbe,
  onTip,
  makerTips,
}: {
  labels: ReturnType<typeof getLabels>
  makerName: string
  telebirr: string
  cbe: string
  onTip: (channel: TipChannel, amount: number) => void
  makerTips: TipEntry[]
}) {
  const [channel, setChannel] = useState<TipChannel>('telebirr')
  const [amount, setAmount] = useState('250')
  const [amountError, setAmountError] = useState('')
  const [confirmed, setConfirmed] = useState('')
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const [copyAnnouncement, setCopyAnnouncement] = useState('')
  const headingId = useId()
  const amountId = useId()
  const errorId = useId()
  const accountId = useId()
  const amountInputRef = useRef<HTMLInputElement>(null)
  const copyButtonRef = useRef<HTMLButtonElement>(null)
  const copyTimer = useRef<number>(0)
  const accountValue = channel === 'telebirr' ? telebirr : cbe
  const presets = [100, 250, 500, 1000]
  const totalTipped = makerTips.reduce((sum, entry) => sum + entry.amount, 0)

  const performCopy = useCallback(async (target: HTMLElement) => {
    const text = target.innerText.trim()
    if (!text) return
    let ok = false
    try {
      await navigator.clipboard.writeText(text)
      ok = true
    } catch {
      try {
        ok = legacyCopyText(text)
      } catch {
        ok = false
      }
    }
    window.clearTimeout(copyTimer.current)
    let msg = ok ? labels.tipCopied : labels.tipCopyFailed
    if (msg === lastCopyAnnouncement) msg += '\u00A0'
    lastCopyAnnouncement = msg
    setCopyState(ok ? 'copied' : 'failed')
    setCopyAnnouncement('')
    requestAnimationFrame(() => setCopyAnnouncement(msg))
    copyTimer.current = window.setTimeout(() => {
      setCopyState('idle')
      setCopyAnnouncement('')
    }, 2000)
  }, [labels.tipCopied, labels.tipCopyFailed])

  useEffect(() => () => window.clearTimeout(copyTimer.current), [])

  useEffect(() => {
    if ('CommandEvent' in window) {
      const onCommand = (event: Event) => {
        const cmdEvent = event as Event & { command?: string; source?: EventTarget | null }
        if (cmdEvent.command !== '--copy' || cmdEvent.source !== copyButtonRef.current) return
        const target = document.getElementById(accountId)
        if (target) void performCopy(target)
      }
      document.addEventListener('command', onCommand, true)
      return () => document.removeEventListener('command', onCommand, true)
    }
    const onFallbackClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return
      const btn = (event.target as HTMLElement | null)?.closest(`button[command="--copy"][commandfor="${accountId}"]`)
      if (!btn) return
      const target = document.getElementById(accountId)
      if (target) void performCopy(target)
    }
    document.addEventListener('click', onFallbackClick)
    return () => document.removeEventListener('click', onFallbackClick)
  }, [accountId, performCopy])

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const clean = amount.trim()
    const num = Number(clean)
    if (!/^[0-9]+$/.test(clean) || !Number.isSafeInteger(num) || num < 1) {
      setAmountError('Enter a whole ETB amount of at least 1.')
      setConfirmed('')
      amountInputRef.current?.focus()
      return
    }
    onTip(channel, num)
    setAmountError('')
    setConfirmed(`${num.toLocaleString('en-US')} ETB · ${channel === 'telebirr' ? labels.telebirr : labels.cbe} — ${labels.tipConfirmed}`)
  }

  return (
    <form aria-labelledby={headingId} noValidate onSubmit={handleSubmit} className="space-y-5">
      <div>
        <p className={small} style={{ color: 'var(--stage-accent)' }}>{labels.tipEyebrow}</p>
        <h3 id={headingId} className={`${display} mt-1.5 text-3xl`}>{labels.tipHeading}</h3>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--stage-muted)' }}>{labels.tipLead}</p>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">{labels.tipChannelLabel}</legend>
        <div className="grid grid-cols-2 gap-2">
          {([
            ['telebirr', labels.telebirr],
            ['cbe', labels.cbe],
          ] as const).map(([key, text]) => {
            const active = channel === key
            return (
              <label
                key={key}
                className="relative flex min-h-11 cursor-pointer items-center justify-center border px-3 py-2 text-center text-sm font-semibold transition-colors focus-within:outline-2 focus-within:outline-offset-2"
                style={{
                  borderColor: active ? 'var(--stage-pill-bg)' : 'var(--stage-line)',
                  background: active ? 'var(--stage-pill-bg)' : 'var(--stage-card)',
                  color: active ? 'var(--stage-pill-ink)' : 'var(--stage-ink)',
                }}
              >
                <input
                  type="radio"
                  name="tip-channel"
                  value={key}
                  checked={active}
                  onChange={() => { setChannel(key); setConfirmed('') }}
                  className="sr-only"
                />
                <span>{text}</span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor={amountId} className="mb-2 block text-sm font-medium">{labels.tipAmountLabel}</label>
        <div className="mb-2.5 flex flex-wrap gap-2">
          {presets.map(preset => {
            const selected = amount === String(preset)
            return (
              <button
                key={preset}
                type="button"
                aria-pressed={selected}
                onClick={() => { setAmount(String(preset)); setAmountError(''); setConfirmed('') }}
                className="min-h-10 border px-3 text-xs font-semibold tabular-nums transition-colors"
                style={{
                  borderColor: selected ? 'var(--stage-accent)' : 'var(--stage-line)',
                  background: selected ? 'var(--stage-card-hover)' : 'transparent',
                  color: selected ? 'var(--stage-accent)' : 'var(--stage-ink)',
                }}
              >
                {preset} ETB
              </button>
            )
          })}
        </div>
        <div className="relative">
          <input
            ref={amountInputRef}
            id={amountId}
            name="tip-amount"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            required
            value={amount}
            aria-invalid={!!amountError}
            aria-describedby={amountError ? errorId : undefined}
            onChange={event => { setAmount(event.target.value); setAmountError(''); setConfirmed('') }}
            className="min-h-11 w-full rounded-none border px-3 pe-14 text-sm font-medium tabular-nums"
            style={{ background: 'rgba(0, 0, 0, .22)', color: 'var(--stage-ink)', borderColor: amountError ? 'var(--stage-accent)' : 'var(--stage-line)' }}
          />
          <span aria-hidden="true" className="pointer-events-none absolute top-1/2 end-3 -translate-y-1/2 text-xs font-medium uppercase tracking-[.08em]" style={{ color: 'var(--stage-muted)' }}>ETB</span>
        </div>
        {amountError && <p id={errorId} className="mt-1.5 text-sm" style={{ color: 'var(--stage-accent)' }}>{amountError}</p>}
      </div>

      <div className="border p-4" style={{ borderColor: 'var(--stage-line)', background: 'rgba(0, 0, 0, .16)' }}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--stage-muted)' }}>
          <span>{labels.tipRecipientLabel}</span>
          <span>{labels.tipDemoBadge}</span>
        </div>
        <p className="mt-1 text-sm font-medium">{makerName}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3" style={{ borderColor: 'var(--stage-line)' }}>
          <div>
            <span className="block text-xs" style={{ color: 'var(--stage-muted)' }}>{labels.tipAccountLabel}</span>
            <bdi id={accountId} dir="ltr" className="mt-0.5 block font-mono text-base font-semibold tracking-wide tabular-nums">{accountValue}</bdi>
          </div>
          <span className="inline-flex items-center gap-2">
            <button
              ref={copyButtonRef}
              type="button"
              {...({ command: '--copy', commandfor: accountId } as Record<string, string>)}
              data-copied={copyState === 'copied' ? '' : undefined}
              data-failed={copyState === 'failed' ? '' : undefined}
              className="inline-flex min-h-10 items-center gap-1.5 border px-3 text-xs font-semibold uppercase tracking-[.08em] transition-colors hover:bg-white/10"
              style={{ borderColor: 'var(--stage-line)', color: copyState === 'copied' ? 'var(--stage-accent)' : 'var(--stage-ink)' }}
            >
              <span aria-hidden="true">{copyState === 'copied' ? '✓' : '⧉'}</span>
              <span>{labels.tipCopy}</span>
            </button>
            <span
              role="status"
              className="text-xs font-medium transition-opacity duration-200"
              style={{ opacity: copyAnnouncement ? 1 : 0, color: 'var(--stage-accent)' }}
            >
              {copyAnnouncement}
            </span>
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="min-h-11 flex-1 rounded-full border px-5 text-sm font-semibold transition-transform hover:scale-[1.01]"
          style={{ background: 'var(--stage-pill-bg)', color: 'var(--stage-pill-ink)', borderColor: 'var(--stage-pill-bg)' }}
        >
          {labels.tipSubmit} ({amount.trim() || '0'} ETB)
        </button>
        {channel === 'telebirr' && (
          <a
            href="tel:*127%23"
            className="inline-flex min-h-11 items-center border px-4 text-xs font-semibold uppercase tracking-[.08em] transition-colors hover:bg-white/10"
            style={{ borderColor: 'var(--stage-line)', color: 'var(--stage-ink)' }}
          >
            {labels.tipDial}
          </a>
        )}
      </div>

      <p role="status" className={confirmed ? 'text-sm' : 'sr-only'} style={confirmed ? { color: 'var(--stage-accent)' } : undefined}>
        {confirmed}
      </p>

      {makerTips.length > 0 && (
        <p className="border-t pt-3 text-xs tabular-nums" style={{ borderColor: 'var(--stage-line)', color: 'var(--stage-muted)' }}>
          {labels.tipsLogged}: <strong style={{ color: 'var(--stage-ink)' }}>{makerTips.length}</strong> ({totalTipped.toLocaleString('en-US')} ETB)
        </p>
      )}
    </form>
  )
}

function LazyArtifactThumb({ maker, work }: { maker: number; work: number }) {
  const hostRef = useRef<HTMLSpanElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (visible || !hostRef.current) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '140px' }
    )
    observer.observe(hostRef.current)
    return () => observer.disconnect()
  }, [visible])

  return (
    <span ref={hostRef} className="relative block size-10 shrink-0">
      {visible && <ArtifactModel maker={maker} work={work} angle={26} tilt={8} trackContact={false} />}
    </span>
  )
}

/**
 * Gently ping-pong auto-scrolls the mobile works rail to signal interactivity,
 * pausing briefly on touch, drag, wheel, hover, or focus before resuming.
 */
function useWorksRailAutoScroll(
  railRef: RefObject<HTMLDivElement | null>,
  enabled: boolean,
  resetTrigger: string,
) {
  useEffect(() => {
    const rail = railRef.current
    if (!rail || !enabled) {
      if (rail) rail.dataset.autoScrolling = 'false'
      return
    }

    let frame = 0
    let resumeTimer = 0
    let direction = 1
    let offset = Math.abs(rail.scrollLeft)
    let expectedLeft = rail.scrollLeft
    let autoDriving = false
    let pointerDown = false
    let pointerHovered = false
    let focusInside = rail.contains(document.activeElement)
    let pausedByInteraction = focusInside
    let lastTime = performance.now()
    let holdUntil = lastTime + 550

    const speedPxPerMs = 0.028
    const endHoldMs = 1200
    const userIdleResumeMs = 500

    const dirSign = getComputedStyle(rail).direction === 'rtl' ? -1 : 1
    let maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth)
    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth)
        })
      : null
    resizeObserver?.observe(rail)

    const stopLoop = () => {
      autoDriving = false
      rail.dataset.autoScrolling = 'false'
      if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }

    const step = (now: number) => {
      frame = 0
      if (pausedByInteraction || document.hidden) {
        stopLoop()
        return
      }
      if (maxScroll <= 4) {
        stopLoop()
        return
      }

      const dt = Math.min(64, Math.max(0, now - lastTime))
      lastTime = now

      if (now >= holdUntil) {
        offset += direction * dt * speedPxPerMs
        if (offset >= maxScroll) {
          offset = maxScroll
          direction = -1
          holdUntil = now + endHoldMs
        } else if (offset <= 0) {
          offset = 0
          direction = 1
          holdUntil = now + endHoldMs
        }
        rail.scrollLeft = offset * dirSign
        expectedLeft = rail.scrollLeft
      }

      frame = requestAnimationFrame(step)
    }

    const startLoop = () => {
      if (frame || pausedByInteraction || document.hidden) return
      maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth)
      if (maxScroll <= 4) {
        stopLoop()
        return
      }
      offset = Math.abs(rail.scrollLeft)
      expectedLeft = rail.scrollLeft
      lastTime = performance.now()
      autoDriving = true
      rail.dataset.autoScrolling = 'true'
      frame = requestAnimationFrame(step)
    }

    const scheduleResume = (delay = userIdleResumeMs) => {
      window.clearTimeout(resumeTimer)
      if (pointerDown || pointerHovered || focusInside || document.hidden) return
      resumeTimer = window.setTimeout(() => {
        if (pointerDown || pointerHovered || focusInside || document.hidden) return
        maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth)
        offset = Math.min(maxScroll, Math.abs(rail.scrollLeft))
        if (offset >= maxScroll - 1) direction = -1
        else if (offset <= 1) direction = 1
        pausedByInteraction = false
        holdUntil = performance.now()
        startLoop()
      }, delay)
    }

    const pauseForInteraction = (shouldSchedule = true) => {
      pausedByInteraction = true
      stopLoop()
      window.clearTimeout(resumeTimer)
      if (shouldSchedule) scheduleResume()
    }

    const onPointerDown = () => {
      pointerDown = true
      pauseForInteraction(false)
    }
    const onPointerEnd = () => {
      if (!pointerDown) return
      pointerDown = false
      scheduleResume()
    }
    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pointerHovered = true
      pauseForInteraction(false)
    }
    const onPointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pointerHovered = false
      scheduleResume()
    }
    const onWheel = () => pauseForInteraction(true)
    const onFocusIn = () => {
      focusInside = true
      pauseForInteraction(false)
    }
    const onFocusOut = (event: FocusEvent) => {
      if (rail.contains(event.relatedTarget as Node | null)) return
      focusInside = false
      scheduleResume()
    }
    const onScroll = () => {
      if (autoDriving && Math.abs(rail.scrollLeft - expectedLeft) <= 3) return
      offset = Math.abs(rail.scrollLeft)
      pauseForInteraction(true)
    }
    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop()
        window.clearTimeout(resumeTimer)
      } else if (!pausedByInteraction) {
        startLoop()
      }
    }

    rail.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerEnd, { passive: true })
    window.addEventListener('pointercancel', onPointerEnd, { passive: true })
    rail.addEventListener('pointerenter', onPointerEnter)
    rail.addEventListener('pointerleave', onPointerLeave)
    rail.addEventListener('wheel', onWheel, { passive: true })
    rail.addEventListener('focusin', onFocusIn)
    rail.addEventListener('focusout', onFocusOut)
    rail.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)

    if (!pausedByInteraction) startLoop()

    return () => {
      stopLoop()
      resizeObserver?.disconnect()
      window.clearTimeout(resumeTimer)
      rail.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerEnd)
      window.removeEventListener('pointercancel', onPointerEnd)
      rail.removeEventListener('pointerenter', onPointerEnter)
      rail.removeEventListener('pointerleave', onPointerLeave)
      rail.removeEventListener('wheel', onWheel)
      rail.removeEventListener('focusin', onFocusIn)
      rail.removeEventListener('focusout', onFocusOut)
      rail.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [enabled, railRef, resetTrigger])
}

const ArtifactStageViewport = memo(function ArtifactStageViewport({
  maker,
  work,
  workTitle,
  dragAxesLabel,
  mottoLabel,
  ready,
  stageMounted,
  reducedMotion,
  panelOpen,
  resetToken,
  onStageReady,
  onFirstInteract,
  onDraggingChange,
}: {
  maker: number
  work: number
  workTitle: string
  dragAxesLabel: string
  mottoLabel: string
  ready: boolean
  stageMounted: boolean
  reducedMotion: boolean
  panelOpen: boolean
  resetToken: number
  onStageReady: () => void
  onFirstInteract: () => void
  onDraggingChange: (dragging: boolean) => void
}) {
  const [angle, setAngle] = useState(0)
  const [tilt, setTilt] = useState(0)
  const [yOffset, setYOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [inView, setInView] = useState(true)
  const [docHidden, setDocHidden] = useState(() => typeof document !== 'undefined' && document.hidden)
  const drag = useRef<{ id: number; startX: number; startY: number; angle: number; tilt: number; yOffset: number } | null>(null)
  const animation = useRef<number>(0)
  const stageRef = useRef<HTMLButtonElement>(null)
  const productTiltRef = useRef<HTMLDivElement>(null)

  const resetLocalPose = useCallback(() => {
    cancelAnimationFrame(animation.current)
    setAngle(0)
    setTilt(0)
    setYOffset(0)
  }, [])

  useEffect(() => {
    resetLocalPose()
  }, [resetLocalPose, resetToken])

  useEffect(() => () => cancelAnimationFrame(animation.current), [])

  useEffect(() => {
    onDraggingChange(dragging)
  }, [dragging, onDraggingChange])

  useEffect(() => {
    const onVisibility = () => setDocHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  useEffect(() => {
    const node = stageRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      entries => setInView(entries.some(entry => entry.isIntersecting)),
      { rootMargin: '80px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!ready || dragging || reducedMotion || panelOpen || !inView || docHidden) return
    let frame = 0
    let last = performance.now()
    const spin = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      setAngle(prev => (prev + dt * 0.018) % 360)
      frame = requestAnimationFrame(spin)
    }
    frame = requestAnimationFrame(spin)
    return () => cancelAnimationFrame(frame)
  }, [docHidden, dragging, inView, panelOpen, ready, reducedMotion])

  return (
    <div className="artifact-stage-center">
      <button
        ref={stageRef}
        type="button"
        data-dragging={dragging ? 'true' : 'false'}
        aria-label={`${workTitle} · ${dragAxesLabel}`}
        aria-describedby="artifact-stage-hint"
        className={`artifact-product block max-w-full touch-none select-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'} focus-visible:-outline-offset-2`}
        onKeyDown={event => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(event.key)) return
          event.preventDefault()
          onFirstInteract()
          if (event.key === 'Home') {
            resetLocalPose()
            return
          }
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            const delta = event.key === 'ArrowRight' ? 15 : -15
            setAngle(value => wrap(value + delta))
            return
          }
          const stepY = event.key === 'ArrowDown' ? 1 : -1
          setTilt(value => clamp(value + stepY * 8, -40, 54))
          setYOffset(value => clamp(value + stepY * 6, -30, 30))
        }}
        onClick={event => {
          if (event.detail === 0) {
            onFirstInteract()
            setAngle(value => wrap(value + 15))
          }
        }}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return
          onFirstInteract()
          event.currentTarget.setPointerCapture(event.pointerId)
          drag.current = { id: event.pointerId, startX: event.clientX, startY: event.clientY, angle, tilt, yOffset }
          setDragging(true)
          if (productTiltRef.current) {
            productTiltRef.current.style.setProperty('--hover-rx', '0deg')
            productTiltRef.current.style.setProperty('--hover-ry', '0deg')
          }
        }}
        onPointerMove={event => {
          const held = drag.current
          if (held && held.id === event.pointerId) {
            const span = Math.max(220, Math.min(680, event.currentTarget.clientWidth * .8))
            const nextAngle = wrap(held.angle + (event.clientX - held.startX) * 360 / span)
            const dy = event.clientY - held.startY
            const nextTilt = clamp(held.tilt + (dy * 95) / span, -40, 54)
            const nextY = clamp(held.yOffset + dy * 0.28, -30, 30)
            cancelAnimationFrame(animation.current)
            animation.current = requestAnimationFrame(() => {
              setAngle(nextAngle)
              setTilt(nextTilt)
              setYOffset(nextY)
            })
            return
          }
          if (event.pointerType === 'mouse' && productTiltRef.current && !reducedMotion) {
            const rect = event.currentTarget.getBoundingClientRect()
            const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
            const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2
            productTiltRef.current.style.setProperty('--hover-rx', `${(-ny * 6).toFixed(2)}deg`)
            productTiltRef.current.style.setProperty('--hover-ry', `${(nx * 6).toFixed(2)}deg`)
          }
        }}
        onPointerLeave={() => {
          if (productTiltRef.current) {
            productTiltRef.current.style.setProperty('--hover-rx', '0deg')
            productTiltRef.current.style.setProperty('--hover-ry', '0deg')
          }
        }}
        onLostPointerCapture={() => { drag.current = null; setDragging(false) }}
      >
        {(ready || stageMounted) && (
          <div key={`${maker}-${work}`} className="artifact-product-swap">
            <span className="artifact-product-frame" aria-hidden="true" />
            <span className="artifact-contact" aria-hidden="true" style={{ transform: `translateX(${Math.sin(angle * Math.PI / 180) * 5}px)` }} />
            <div className="artifact-product-float">
              <div ref={productTiltRef} className="artifact-product-bob">
                <ArtifactModel maker={maker} work={work} angle={angle} tilt={tilt} yOffset={yOffset} onStageReady={onStageReady} />
              </div>
            </div>
          </div>
        )}
      </button>

      <div className="artifact-stage-meta">
        <p className="text-sm font-medium" style={{ color: 'var(--stage-ink)' }}>{mottoLabel}</p>
        <p id="artifact-stage-hint" className={small} style={{ color: 'var(--stage-muted)' }}>{dragAxesLabel}</p>
      </div>
    </div>
  )
})

export default function ArtifactView() {
  const { isDark, toggle: toggleDarkMode } = useTheme()
  const [lang, setLang] = useState<Language>('en')
  const [intro, setIntro] = useState(0)
  const [progress, setProgress] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [curtain, setCurtain] = useState(false)
  const [stageMounted, setStageMounted] = useState(false)
  const stageRenderedRef = useRef(false)
  const handleStageReady = useCallback(() => {
    stageRenderedRef.current = true
  }, [])
  const [applauded, setApplauded] = useState<number[]>([])
  const [notes, setNotes] = useState<{ maker: number; text: string }[]>([])
  const [tips, setTips] = useState<TipEntry[]>([])
  const [inquiries, setInquiries] = useState<string[]>([])
  const [panel, setPanel] = useState<Panel>(null)
  const [{ active, entry }, setRoute] = useState(readArtifactRoute)
  const langPopoverId = useId()
  const langPopoverRef = useRef<HTMLDivElement>(null)
  const [poseResetToken, setPoseResetToken] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia(mobileQuery).matches)
  const [scrolledToArtist, setScrolledToArtist] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)
  const [interactionElapsed, setInteractionElapsed] = useState(false)
  const [mobileDescShown, setMobileDescShown] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const viewRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const worksRailRef = useRef<HTMLDivElement>(null)
  const railStartSentinelRef = useRef<HTMLSpanElement>(null)
  const railEndSentinelRef = useRef<HTMLSpanElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const menu = useRef<HTMLButtonElement>(null)
  const restore = useRef<HTMLElement | null>(null)
  const close = useRef<HTMLButtonElement>(null)
  const t = getLabels(lang)
  const makers = getMakers(lang)
  const current = makers[active.maker]
  const code = itemCode(active.maker, active.work)
  const activeSlot = active.maker * 3 + active.work
  const nextSlot = (activeSlot + 1) % 15
  const nextMaker = Math.floor(nextSlot / 3)
  const nextWork = nextSlot % 3
  const inquiryDrafted = inquiries.includes(code)
  const mailDraft = `mailto:?subject=${encodeURIComponent(`${t.requestPiece} · QT-${code}`)}&body=${encodeURIComponent(`${t.item}: QT-${code} · ${current.works[active.work]}\n${t.region}: ${current.region}`)}`
  const rtl = lang === 'ar'
  const makerLabel = current.name ?? `${t.maker} / 0${active.maker + 1}`
  const noted = applauded.includes(active.maker)
  const ready = !isLoading
  const makerNotes = notes.filter(note => note.maker === active.maker)
  const makerTips = tips.filter(tip => tip.maker === active.maker)

  const scrollToSection = useCallback((id: string) => {
    const container = viewRef.current
    const target = document.getElementById(id)
    if (!container || !target) return
    const behavior: ScrollBehavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    if (id === 'artifact-stage-top') {
      container.scrollTo({ top: 0, behavior })
      return
    }
    const containerRect = container.getBoundingClientRect()
    const targetRect = target.getBoundingClientRect()
    const offset = isMobile ? 64 : 72
    const top = Math.max(0, container.scrollTop + (targetRect.top - containerRect.top) - offset)
    container.scrollTo({ top, behavior })
  }, [isMobile])

  useEffect(() => {
    ensureLocaleFontStylesheet(lang)
  }, [lang])

  useEffect(() => {
    if (ready && active.maker === 0 && active.work === 0) {
      void import('./DebreDamoChairCanvas').then(mod => mod.preloadDebreDamoChair()).catch(() => {})
    }
  }, [active.maker, active.work, ready])

  useEffect(() => {
    const mq = window.matchMedia(mobileQuery)
    const sync = () => {
      setIsMobile(mq.matches)
      if (!mq.matches) {
        setScrolledToArtist(false)
        try { langPopoverRef.current?.hidePopover?.() } catch {}
      }
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const container = viewRef.current
    if (!container || !isMobile || !ready) {
      setScrolledToArtist(false)
      return
    }
    const syncScroll = () => {
      const threshold = Math.max(120, container.clientHeight * 0.42)
      setScrolledToArtist(container.scrollTop > threshold)
    }
    syncScroll()
    container.addEventListener('scroll', syncScroll, { passive: true })
    return () => container.removeEventListener('scroll', syncScroll)
  }, [isMobile, ready])

  useEffect(() => {
    if (!isMobile || !ready || !hasInteracted || interactionElapsed) return
    const timer = window.setTimeout(() => setInteractionElapsed(true), 1000)
    return () => window.clearTimeout(timer)
  }, [hasInteracted, interactionElapsed, isMobile, ready])

  useEffect(() => {
    if (!isMobile || !ready || !interactionElapsed || dragging || mobileDescShown) return
    setMobileDescShown(true)
  }, [dragging, interactionElapsed, isMobile, mobileDescShown, ready])

  const registerArtifactInteraction = useCallback(() => {
    if (!ready) return
    setHasInteracted(true)
  }, [ready])

  useEffect(() => {
    let frame = 0, hold = 0, fallback = 0
    let cancelled = false
    let finished = false
    let target = 0
    let displayed = 0
    let moduleLoaded = false
    let lastTime = performance.now()
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const loadingGlb = readArtifactRoute().active.maker === 0 && readArtifactRoute().active.work === 0

    const finish = () => {
      if (finished || cancelled) return
      finished = true
      cancelAnimationFrame(frame)
      setProgress(100)
      hold = window.setTimeout(() => {
        if (cancelled) return
        setCurtain(true)
        if (reduced) setIsLoading(false)
        else fallback = window.setTimeout(() => setIsLoading(false), 780)
      }, reduced ? 0 : 140)
    }

    if (loadingGlb) {
      import('./DebreDamoChairCanvas')
        .then(mod => {
          if (cancelled) return
          moduleLoaded = true
          target = Math.max(target, 15)
          return mod.preloadDebreDamoChair(pct => {
            if (!cancelled) target = Math.max(target, Math.min(96, pct))
          })
        })
        .then(() => {
          if (cancelled) return
          target = Math.max(target, 96)
          setStageMounted(true)
          // Fallback safety in case first stage paint callback does not fire (e.g., hidden tab)
          window.setTimeout(() => {
            if (!cancelled) stageRenderedRef.current = true
          }, 1200)
        })
        .catch(() => {
          if (cancelled) return
          setStageMounted(true)
          stageRenderedRef.current = true
          target = 100
        })
    } else {
      setStageMounted(true)
      const fontsReady = document.fonts?.ready ?? Promise.resolve()
      Promise.race([fontsReady, new Promise<void>(resolve => window.setTimeout(resolve, 120))]).then(() => {
        if (!cancelled) {
          stageRenderedRef.current = true
          target = 100
        }
      })
    }

    const tick = (now: number) => {
      if (finished || cancelled) return
      const dt = Math.min(64, Math.max(0, now - lastTime))
      lastTime = now

      if (loadingGlb && !moduleLoaded && target < 12) {
        target = Math.min(12, target + dt * 0.03)
      }
      if (stageRenderedRef.current && target >= 96) {
        target = 100
      }

      if (target >= 100 && stageRenderedRef.current) {
        if (reduced) {
          finish()
          return
        }
        const step = Math.max(dt * 0.34, (100 - displayed) * Math.min(1, dt * 0.028))
        displayed = Math.min(100, displayed + step)
        if (displayed >= 99.6) {
          finish()
          return
        }
      } else {
        displayed = Math.min(target, displayed + (target - displayed) * Math.min(1, dt * 0.024))
      }

      setProgress(displayed)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      clearTimeout(hold)
      clearTimeout(fallback)
    }
  }, [intro])

  useEffect(() => {
    if (!ready) return
    if (window.matchMedia(mobileQuery).matches) mainRef.current?.focus({ preventScroll: true })
    else menu.current?.focus({ preventScroll: true })
  }, [ready])

  useEffect(() => {
    const rail = worksRailRef.current
    if (!rail || !isMobile || !ready) return
    if (CSS.supports('animation-timeline', 'scroll()')) return
    const startEl = railStartSentinelRef.current
    const endEl = railEndSentinelRef.current
    if (!startEl || !endEl) return
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.target === startEl) rail.classList.toggle('more-start', !entry.isIntersecting)
          if (entry.target === endEl) rail.classList.toggle('more-end', !entry.isIntersecting)
        }
      },
      { root: rail, threshold: 0.9 }
    )
    observer.observe(startEl)
    observer.observe(endEl)
    return () => {
      observer.disconnect()
      rail.classList.remove('more-start', 'more-end')
    }
  }, [active.maker, active.work, isMobile, ready])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    worksRailRef.current?.scrollTo({ left: 0, behavior: 'auto' })
  }, [active.maker, active.work])

  useWorksRailAutoScroll(
    worksRailRef,
    isMobile && ready && !reducedMotion && !scrolledToArtist && panel === null,
    `${active.maker}-${active.work}-${lang}`,
  )

  useEffect(() => {
    if (!panel) {
      if (dialog.current?.open) dialog.current.close()
      return
    }
    if (!dialog.current?.open) dialog.current?.showModal()
    close.current?.focus({ preventScroll: true })
  }, [panel])

  useEffect(() => {
    const previousTitle = document.title
    document.title = `${current.works[active.work]} — ቅኔ Tag`
    return () => { document.title = previousTitle }
  }, [active.work, current.works])

  // Fallback for browsers without native CSS Scroll-Driven Animations
  useEffect(() => {
    const container = viewRef.current
    if (!container || !ready) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const supportsViewTimeline = CSS.supports('(animation-timeline: view()) and (animation-range: entry)')
    const supportsScrollTimeline = CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)')

    if (!supportsViewTimeline || !supportsScrollTimeline) {
      container.classList.add('is-scroll-fallback')
    }

    let observer: IntersectionObserver | null = null
    if (!supportsViewTimeline) {
      observer = new IntersectionObserver(
        entries => {
          for (const item of entries) {
            const el = item.target as HTMLElement
            const aboveRoot = item.boundingClientRect.top < (item.rootBounds?.top ?? 0)
            const reveal = aboveRoot ? 1 : Math.min(1, item.intersectionRatio * 2.4)
            el.style.setProperty('--reveal', reveal.toFixed(3))
          }
        },
        {
          root: container,
          threshold: Array.from({ length: 21 }, (_, i) => i / 20),
        }
      )
      container.querySelectorAll('[data-scroll-reveal]').forEach(el => observer?.observe(el))
    }

    const onScroll = () => {
      const maxScroll = container.scrollHeight - container.clientHeight
      const ratio = maxScroll > 0 ? clamp(container.scrollTop / maxScroll, 0, 1) : 0
      container.style.setProperty('--scroll-progress', ratio.toFixed(4))
    }
    if (!supportsScrollTimeline) {
      onScroll()
      container.addEventListener('scroll', onScroll, { passive: true })
    }

    return () => {
      observer?.disconnect()
      if (!supportsScrollTimeline) container.removeEventListener('scroll', onScroll)
      container.classList.remove('is-scroll-fallback')
    }
  }, [ready, active])

  function openPanel(value: NonNullable<Panel>) {
    if (!panel) restore.current = document.activeElement as HTMLElement
    setPanel(value)
  }

  const resetPose = useCallback(() => {
    setPoseResetToken(n => n + 1)
  }, [])

  const resetMobileReveal = useCallback(() => {
    setHasInteracted(false)
    setInteractionElapsed(false)
    setMobileDescShown(false)
  }, [])

  useEffect(() => {
    const sync = () => {
      if (window.location.hash === '#maker') return
      const route = readArtifactRoute()
      if (route.active.maker === active.maker && route.active.work === active.work) {
        setRoute(previous => previous.entry === route.entry ? previous : { ...previous, entry: route.entry })
        return
      }
      setRoute(route)
      resetPose()
      resetMobileReveal()
    }
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [active.maker, active.work, resetMobileReveal, resetPose])

  function replay() {
    setPanel(null)
    stageRenderedRef.current = false
    setStageMounted(false)
    setIsLoading(true)
    setCurtain(false)
    setProgress(0)
    setIntro(n => n + 1)
    setScrolledToArtist(false)
    resetMobileReveal()
    resetPose()
    viewRef.current?.scrollTo({ top: 0, behavior: 'instant' })
  }

  function loadArtifact(makerIndex: number, workIndex: number, scrollTarget?: string) {
    replaceArtifactItem(itemCode(makerIndex, workIndex))
    setRoute(readArtifactRoute())
    resetMobileReveal()
    resetPose()
    setPanel(null)
    if (scrollTarget) requestAnimationFrame(() => scrollToSection(scrollTarget))
  }

  function stepSlot(delta: number) {
    const slot = (activeSlot + delta + 15) % 15
    loadArtifact(Math.floor(slot / 3), slot % 3)
  }

  const activeLogo = isDark ? etteLogoDark : etteLogo
  const showMobileTopbar = !isMobile || ready
  const showMobileMakerBar = isMobile && !scrolledToArtist
  const sameMakerWorks = current.works
    .map((workName, workIdx) => ({ makerIdx: active.maker, workIdx, workName }))
    .filter(({ workIdx }) => workIdx !== active.work)
  const otherMakersWorks = makers.flatMap((worker, makerIdx) =>
    makerIdx === active.maker
      ? []
      : worker.works.map((workName, workIdx) => ({ makerIdx, workIdx, workName, worker }))
  )

  return <div ref={viewRef} data-maker={active.maker} data-mobile-landing={isMobile && !scrolledToArtist ? 'true' : 'false'} lang={lang} dir={rtl ? 'rtl' : 'ltr'} className="artifact-view">
    <h1 className="sr-only">{t.title}</h1>
    <div aria-hidden="true" className="artifact-scroll-progress" />

    <header data-mobile-hidden={showMobileTopbar ? 'false' : 'true'} inert={!showMobileTopbar} aria-hidden={!showMobileTopbar} className="artifact-topbar">
      <div className="artifact-topbar-row">
        <div className="artifact-controls">
          <button id="artifact-menu-trigger" ref={menu} type="button" aria-label={t.menu} aria-haspopup="dialog" onClick={() => openPanel('menu')} className="relative flex h-11 w-[22px] shrink-0 items-center before:absolute before:inset-y-0 before:-inset-x-[11px] before:content-[''] hover:opacity-75">
            <svg aria-hidden="true" width="22" height="16" viewBox="0 0 22 16" fill="none" className="shrink-0"><path d="M0 2.5h22m-22 5h22m-22 5h22" stroke="currentColor" /></svg>
          </button>
          <span aria-hidden="true" className="artifact-divider hidden md:block" />
          <div className={`artifact-avatar-wrap ${!scrolledToArtist ? 'hidden md:block' : ''}`}>
            {ready && <span aria-hidden="true" className="artifact-avatar-ring border animate-[artifact-invite_1.1s_ease-out_2]" style={{ borderColor: 'var(--stage-accent)' }} />}
            <button type="button" aria-label={t.portrait} onClick={() => scrollToSection('artifact-artist')} className="artifact-avatar relative block shrink-0 overflow-hidden rounded-full border transition-transform duration-300 hover:scale-105" style={{ borderColor: 'var(--stage-ink)' }}>
              <Portrait index={active.maker} priority="low" />
            </button>
          </div>
          <span className="hidden text-xs font-semibold uppercase tracking-[.08em] md:inline"><span style={{ color: 'var(--stage-accent)' }}>ቅኔ TAG</span> · ETTE</span>
        </div>

        <nav aria-label={t.title} className="hidden items-center gap-1 lg:flex">
          <button type="button" onClick={() => scrollToSection('artifact-stage-top')} className="min-h-10 rounded-full px-4 text-xs font-semibold uppercase tracking-[.08em]" style={{ background: 'var(--stage-pill-bg)', color: 'var(--stage-pill-ink)' }}>{t.title}</button>
          <button type="button" onClick={() => scrollToSection('artifact-artist')} className="min-h-10 rounded-full px-3 text-xs font-medium uppercase tracking-[.08em] transition-opacity hover:opacity-75" style={{ color: 'var(--stage-muted)' }}>{t.portrait}</button>
          <button type="button" onClick={() => scrollToSection('artifact-certificate')} className="min-h-10 rounded-full px-3 text-xs font-medium uppercase tracking-[.08em] transition-opacity hover:opacity-75" style={{ color: 'var(--stage-muted)' }}>{t.certificate}</button>
          <a href="#maker" lang="en" className="inline-flex min-h-10 items-center rounded-full px-3 text-xs font-medium uppercase tracking-[.08em] transition-opacity hover:opacity-75" style={{ color: 'var(--stage-muted)' }}>{t.back}</a>
        </nav>

        <div className="artifact-mobile-top-actions md:hidden">
          <button
            type="button"
            onClick={() => scrollToSection('artifact-certificate')}
            className="artifact-mobile-top-pill min-w-0"
            title={t.certificate}
          >
            <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" className="shrink-0" style={{ color: 'var(--stage-accent)' }}>
              <path d="M8 1.5 13 3.5v4.2c0 3.2-2.1 5.6-5 6.8-2.9-1.2-5-3.6-5-6.8V3.5L8 1.5Z" stroke="currentColor" strokeWidth="1.25" />
              <path d="m5.8 8.1 1.5 1.5 3-3.1" stroke="currentColor" strokeWidth="1.25" />
            </svg>
            <span className="truncate">{t.certificate}</span>
          </button>

          <button
            type="button"
            popoverTarget={langPopoverId}
            aria-controls={langPopoverId}
            aria-label={t.language}
            onClick={() => {
              if (!Object.hasOwn(HTMLElement.prototype, 'popover')) openPanel('menu')
            }}
            className="artifact-mobile-top-pill artifact-lang-trigger shrink-0"
          >
            <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" className="shrink-0" style={{ color: 'var(--stage-accent)' }}>
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
              <path d="M2 8h12M8 2c1.8 1.7 2.7 3.7 2.7 6S9.8 12.3 8 14M8 2C6.2 3.7 5.3 5.7 5.3 8s.9 4.3 2.7 6" stroke="currentColor" strokeWidth="1.1" />
            </svg>
            <span lang={lang} className="uppercase">{lang}</span>
            <span aria-hidden="true" className="text-[10px] opacity-75">▾</span>
          </button>
          <div ref={langPopoverRef} id={langPopoverId} popover="auto" className="artifact-lang-popover" aria-label={t.language}>
            {(Object.entries(languages) as [Language, string][]).map(([key, label]) => (
              <button
                key={key}
                type="button"
                lang={key}
                dir={key === 'ar' ? 'rtl' : 'ltr'}
                aria-pressed={lang === key}
                onClick={() => {
                  setLang(key)
                  langPopoverRef.current?.hidePopover?.()
                }}
                className="artifact-lang-option"
              >
                <span>{label}</span>
                <span aria-hidden="true" className="text-xs" style={{ color: lang === key ? 'var(--stage-accent)' : 'var(--stage-muted)' }}>
                  {lang === key ? '✓' : key.toUpperCase()}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div dir="ltr" className={`${small} artifact-readout`} style={{ color: 'var(--stage-muted)' }}>
          <span className="hidden sm:inline">QT-{code}</span>
          <ThemeToggle isDark={isDark} onToggle={toggleDarkMode} showLabel={false} className="min-w-9 border-s ps-1.5 sm:min-w-11 sm:ps-2 !text-[var(--stage-ink)] hover:!opacity-75" style={{ borderColor: 'var(--stage-line)' }} />
        </div>
      </div>

      {isMobile && (
        <div
          data-hidden={showMobileMakerBar ? 'false' : 'true'}
          inert={!showMobileMakerBar}
          aria-hidden={!showMobileMakerBar}
          className="artifact-mobile-top-maker-bar"
        >
          <button
            type="button"
            onClick={() => scrollToSection('artifact-artist')}
            className="artifact-mobile-maker-btn"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="relative size-8 shrink-0 overflow-hidden rounded-full border" style={{ borderColor: 'var(--stage-line)' }}>
                <Portrait index={active.maker} priority="low" />
              </span>
              <span className="min-w-0 text-start">
                <span className="block text-[13px] font-semibold leading-tight" style={{ color: 'var(--stage-ink)' }}>
                  {t.scrollArtist}
                </span>
                <span className="block truncate text-[11px]" style={{ color: 'var(--stage-muted)' }}>
                  {makerLabel}
                </span>
              </span>
            </span>
            <span aria-hidden="true" className="artifact-mobile-maker-arrow">
              ↓
            </span>
          </button>
        </div>
      )}
    </header>

    <main ref={mainRef} id="artifact-stage-top" tabIndex={-1} inert={!ready} aria-hidden={!ready} className="artifact-main outline-none">
      <section data-desc-visible={isMobile && mobileDescShown ? 'true' : 'false'} className="artifact-stage">
        <div className="artifact-studio-floor" aria-hidden="true" />
        <div className="artifact-stage-inner">
          <div className="artifact-stage-grid">
            {/* Left Column: Prev/Next Carousel Controls, Artifact Name & Small Description */}
            <div className="artifact-stage-left">
              <div className="mb-5 flex items-center gap-2.5">
                <button type="button" aria-label={t.prevPiece} onClick={() => stepSlot(-1)} className="artifact-carousel-btn">
                  <span aria-hidden="true">{rtl ? '›' : '‹'}</span>
                </button>
                <button type="button" aria-label={t.nextPiece} onClick={() => stepSlot(1)} className="artifact-carousel-btn">
                  <span aria-hidden="true">{rtl ? '‹' : '›'}</span>
                </button>
                <span className={`${small} ms-1`} style={{ color: 'var(--stage-muted)' }}>{makerLabel}</span>
              </div>

              <h2 className={`${display} text-[clamp(2.25rem,1.4rem+2.6vw,4rem)] font-semibold`} style={{ color: 'var(--stage-ink)' }}>
                {current.works[active.work]}
              </h2>
              <p className="mt-4 max-w-[36ch] text-base leading-relaxed" style={{ color: 'var(--stage-muted)' }}>
                {current.descriptions[active.work]}
              </p>

              <div className="mt-7">
                <button type="button" onClick={() => scrollToSection('artifact-artist')} className="artifact-pill-cta">
                  <span>{t.scrollArtist}</span>
                  <span aria-hidden="true">↓</span>
                </button>
              </div>
            </div>

            {/* Center Column: Bigger Non-Clipping 3D Product Canvas (Rotating + Hovering by Default) */}
            <ArtifactStageViewport
              maker={active.maker}
              work={active.work}
              workTitle={current.works[active.work]}
              dragAxesLabel={t.dragAxes}
              mottoLabel={t.stageMotto}
              ready={ready}
              stageMounted={stageMounted}
              reducedMotion={reducedMotion}
              panelOpen={panel !== null}
              resetToken={poseResetToken}
              onStageReady={handleStageReady}
              onFirstInteract={registerArtifactInteraction}
              onDraggingChange={setDragging}
            />

            {/* Right Column: Price / Specimen Code, Variant Selector (01/02/03), Next Piece Thumbnail */}
            <div className="artifact-stage-right">
              <div>
                {current.price ? (
                  <>
                    <p dir="ltr" className={`${display} text-[clamp(2rem,1.25rem+2vw,3.1rem)] font-semibold tabular-nums`} style={{ color: 'var(--stage-ink)' }}>
                      {current.price.finalPrice}
                    </p>
                    <p className="mt-1 text-[11px] font-medium uppercase tracking-[.08em]" style={{ color: 'var(--stage-accent)' }}>
                      QT-{code}
                    </p>
                  </>
                ) : (
                  <p dir="ltr" className={`${display} text-[clamp(2rem,1.25rem+2vw,3.1rem)] font-semibold tabular-nums`} style={{ color: 'var(--stage-ink)' }}>
                    QT-{code}
                  </p>
                )}
                <p className="mt-2 text-sm" style={{ color: 'var(--stage-muted)' }}>{current.discipline}</p>
                <p className="mt-0.5 text-xs uppercase tracking-[.08em]" style={{ color: 'var(--stage-muted)' }}>{current.material}</p>
              </div>

              <div>
                <p className={`${small} mb-3`} style={{ color: 'var(--stage-muted)' }}>{t.choosePiece}</p>
                <div className="flex flex-wrap gap-2.5 lg:justify-end" role="group" aria-label={t.choosePiece}>
                  {current.works.map((workName, idx) => (
                    <button
                      key={workName}
                      type="button"
                      title={workName}
                      aria-label={workName}
                      aria-pressed={active.work === idx}
                      onClick={() => loadArtifact(active.maker, idx)}
                      className="artifact-variant-btn tabular-nums"
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <button type="button" onClick={() => loadArtifact(nextMaker, nextWork)} aria-label={`${t.nextUp}: ${makers[nextMaker].works[nextWork]}`} className="artifact-next-thumb">
                <span className="relative block size-16 shrink-0">
                  <ArtifactModel maker={nextMaker} work={nextWork} angle={26} tilt={8} trackContact={false} />
                </span>
                <span className="min-w-0 text-start">
                  <span className="block text-[11px] uppercase tracking-[.08em]" style={{ color: 'var(--stage-muted)' }}>{t.nextUp}</span>
                  <span className="block truncate text-sm font-medium">{makers[nextMaker].works[nextWork]}</span>
                  <span className="block text-[11px] tabular-nums" style={{ color: 'var(--stage-muted)' }}>QT-{itemCode(nextMaker, nextWork)}</span>
                </span>
              </button>
            </div>
          </div>

          {isMobile && (
            <div className="artifact-mobile-desc-slot">
              <aside
                aria-label={current.works[active.work]}
                hidden={!mobileDescShown}
                className="artifact-mobile-desc-panel"
              >
                <div className="artifact-mobile-desc-float">
                  <div className="artifact-mobile-desc-card">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <h2 className={`${display} text-[clamp(1.25rem,5vw,1.55rem)] font-semibold`} style={{ color: 'var(--stage-ink)' }}>
                        {current.works[active.work]}
                      </h2>
                      <p dir="ltr" className="text-[10px] font-semibold uppercase tracking-[.1em] tabular-nums" style={{ color: 'var(--stage-accent)' }}>
                        QT-{code}{current.price ? ` · ${current.price.finalPrice}` : ''}
                      </p>
                    </div>
                    <p className="mt-1.5 text-[12.5px] leading-snug" style={{ color: 'rgba(250, 247, 242, .92)' }}>
                      {current.descriptions[active.work]}
                    </p>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>

        {isMobile && (
          <section aria-label={t.exploreWorks} className="artifact-mobile-works-section">
            <div ref={worksRailRef} className="artifact-mobile-works-track">
              <span ref={railStartSentinelRef} aria-hidden="true" className="artifact-mobile-rail-sentinel" />
              {sameMakerWorks.map(({ makerIdx, workIdx, workName }) => (
                <button
                  key={`${makerIdx}-${workIdx}`}
                  type="button"
                  onClick={() => loadArtifact(makerIdx, workIdx)}
                  aria-label={`${workName} · ${t.sameArtisan} · QT-${itemCode(makerIdx, workIdx)}`}
                  className="artifact-mobile-work-chip artifact-mobile-work-chip--same"
                >
                  <LazyArtifactThumb maker={makerIdx} work={workIdx} />
                  <span className="min-w-0 text-start">
                    <span className="block truncate text-[10px] font-semibold uppercase tracking-[.08em]" style={{ color: 'var(--stage-accent)' }}>
                      QT-{itemCode(makerIdx, workIdx)} · {t.sameArtisan}
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] font-medium" style={{ color: 'var(--stage-ink)' }}>
                      {workName}
                    </span>
                  </span>
                </button>
              ))}
              <span aria-hidden="true" className="artifact-mobile-works-divider" />
              {otherMakersWorks.map(({ makerIdx, workIdx, workName, worker }) => (
                <button
                  key={`${makerIdx}-${workIdx}`}
                  type="button"
                  onClick={() => loadArtifact(makerIdx, workIdx)}
                  aria-label={`${workName} · ${worker.discipline} · QT-${itemCode(makerIdx, workIdx)}`}
                  className="artifact-mobile-work-chip"
                >
                  <LazyArtifactThumb maker={makerIdx} work={workIdx} />
                  <span className="min-w-0 text-start">
                    <span className="block truncate text-[10px] font-medium uppercase tracking-[.08em]" style={{ color: 'var(--stage-muted)' }}>
                      QT-{itemCode(makerIdx, workIdx)} · {worker.discipline}
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] font-medium" style={{ color: 'var(--stage-ink)' }}>
                      {workName}
                    </span>
                  </span>
                </button>
              ))}
              <span ref={railEndSentinelRef} aria-hidden="true" className="artifact-mobile-rail-sentinel" />
            </div>
          </section>
        )}
      </section>

      {/* Blended Scrollable Artist & Provenance Showcase Below the Product */}
      <article id="artifact-artist" className="artifact-dossier">
        {/* Band 1: Artist Identity, Bio, Voice & Craft Specs */}
        <section className="artifact-dossier-section mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-22">
          <div data-scroll-reveal className="artifact-scroll-reveal grid gap-10 md:grid-cols-[260px_minmax(0,1fr)] md:items-start md:gap-12">
            <div className="artifact-parallax-frame space-y-5">
              <div className="artifact-portrait-frame">
                <Portrait index={active.maker} alt={`${makerLabel} · ${current.discipline}`} lazy />
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-4 text-sm" style={{ borderColor: 'var(--stage-line)' }}>
                {current.age && <div><dt className={small} style={{ color: 'var(--stage-muted)' }}>{t.ageLabel}</dt><dd className="mt-0.5 font-medium">{current.age}</dd></div>}
                {current.experience && <div><dt className={small} style={{ color: 'var(--stage-muted)' }}>{t.experienceLabel}</dt><dd className="mt-0.5 font-medium">{current.experience}</dd></div>}
                <div><dt className={small} style={{ color: 'var(--stage-muted)' }}>{t.material}</dt><dd className="mt-0.5 font-medium">{current.material}</dd></div>
                <div><dt className={small} style={{ color: 'var(--stage-muted)' }}>{current.craftTime ? t.craftTimeLabel : t.technique}</dt><dd className="mt-0.5 font-medium">{current.craftTime ?? current.technique}</dd></div>
                <div className="col-span-2"><dt className={small} style={{ color: 'var(--stage-muted)' }}>{t.region}</dt><dd className="mt-0.5 font-medium">{current.region}</dd></div>
              </dl>
            </div>

            <div className="min-w-0">
              <p className={small} style={{ color: 'var(--stage-accent)' }}>{current.discipline} · QT-{code}</p>
              <h2 className={`${display} mt-3 text-[clamp(2.2rem,1.4rem+2.5vw,3.8rem)]`}>{makerLabel}</h2>
              <p className="mt-2 text-lg font-medium">{current.region}</p>
              <div className="mt-5">
                <h3 className={`${small} mb-2`} style={{ color: 'var(--stage-accent)' }}>{t.storyHeading}</h3>
                <p className="max-w-[60ch] text-base leading-relaxed" style={{ color: 'var(--stage-muted)' }}>{current.bio ?? t.bio}</p>
              </div>

              <div className="artifact-dossier-card mt-6 px-5 py-4">
                <p className={small} style={{ color: 'var(--stage-muted)' }}>{t.portrait}</p>
                <p className="mt-1.5 text-sm">{current.voice ?? t.voice}</p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  aria-disabled={noted}
                  onClick={() => { if (!noted) setApplauded(prev => [...prev, active.maker]) }}
                  className={`min-h-11 rounded-full border px-6 text-sm font-semibold transition-all duration-300 ${noted ? 'artifact-applauded' : 'hover:scale-[1.02]'}`}
                  style={noted ? undefined : { background: 'var(--stage-pill-bg)', color: 'var(--stage-pill-ink)', borderColor: 'var(--stage-pill-bg)' }}
                >
                  <span aria-live="polite">{noted ? t.noted : t.applause}</span>
                </button>
                <button type="button" onClick={() => scrollToSection('artifact-tip')} className="artifact-pill-ghost">
                  <span>{t.tipButton}</span>
                  <span aria-hidden="true">↓</span>
                </button>
                <button type="button" onClick={() => scrollToSection('artifact-certificate')} className={action}>{t.viewPayout} <span aria-hidden="true">↓</span></button>
                <button type="button" onClick={() => scrollToSection('artifact-stage-top')} className={action}>{t.backToStage} <span aria-hidden="true">↑</span></button>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: Cultural Pattern & Certificate of Authenticity / Payout */}
        <section id="artifact-certificate" className="artifact-dossier-section mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-22">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
            <div data-scroll-reveal className="artifact-scroll-reveal artifact-dossier-card flex flex-col justify-between p-6 sm:p-8">
              <div>
                <p className={small} style={{ color: 'var(--stage-accent)' }}>{t.discipline}</p>
                <h3 className={`${display} mt-2 text-3xl`}>{t.pattern}</h3>
                <p className="mt-4 text-base leading-relaxed" style={{ color: 'var(--stage-muted)' }}>{current.culturalStory ?? t.patternPending}</p>
              </div>
              <dl className="mt-8 grid grid-cols-2 gap-4 border-t pt-5 text-sm" style={{ borderColor: 'var(--stage-line)' }}>
                <div><dt className={small} style={{ color: 'var(--stage-muted)' }}>{t.material}</dt><dd className="mt-1 font-medium">{current.material}</dd></div>
                <div><dt className={small} style={{ color: 'var(--stage-muted)' }}>{t.technique}</dt><dd className="mt-1 font-medium">{current.technique}</dd></div>
              </dl>
            </div>

            <div data-scroll-reveal className="artifact-scroll-reveal artifact-dossier-card-strong p-6 sm:p-8">
              <p className={small} style={{ color: 'var(--stage-accent)' }}>{t.notIssued}</p>
              <h3 className={`${display} mt-2 text-[clamp(2rem,1.4rem+1.8vw,3rem)]`}>{t.certificate}</h3>
              <dl className="mt-6 border-t text-sm" style={{ borderColor: 'var(--stage-line)' }}>{[
                [t.item, <>{current.works[active.work]} · <bdi>QT-{code}</bdi></>],
                [t.region, current.region],
                [t.serial, <bdi>ETTE-AUTH-2026-{code}</bdi>],
                [t.payout, current.price ? (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold" style={{ color: 'var(--stage-ink)' }}>{current.price.finalPrice}</span>
                    </div>
                    <p className="text-xs leading-snug" style={{ color: 'var(--stage-muted)' }}>{t.priceTagLift}</p>
                    <div aria-hidden="true" className="flex h-2.5 w-full overflow-hidden border" style={{ borderColor: 'var(--stage-line)' }}>
                      <span className="block h-full" style={{ width: `${current.price.artisanPct}%`, background: 'var(--stage-accent)' }} />
                      <span className="block h-full" style={{ width: `${current.price.materialsPct}%`, background: 'var(--stage-muted)' }} />
                      <span className="block h-full" style={{ width: `${current.price.ettePct}%`, background: 'var(--stage-card-hover)' }} />
                    </div>
                    <ul className="space-y-1 text-xs">
                      <li className="flex justify-between gap-2"><span style={{ color: 'var(--stage-accent)' }}>{t.directArtisanLabel}</span><span className="font-medium tabular-nums">{current.price.artisanAmount} ({current.price.artisanPct}%)</span></li>
                      <li className="flex justify-between gap-2"><span>{t.materialsLabel}</span><span className="tabular-nums">{current.price.materialsAmount} ({current.price.materialsPct}%)</span></li>
                      <li className="flex justify-between gap-2"><span>{t.etteOpsLabel}</span><span className="tabular-nums">{current.price.etteAmount} ({current.price.ettePct}%)</span></li>
                    </ul>
                  </div>
                ) : (
                  <>
                    <span aria-hidden="true" className="block h-[8px] w-full overflow-hidden border" style={{ borderColor: 'var(--stage-line)' }} />
                    <span className="mt-2 block">{t.payoutPending}</span>
                  </>
                )],
                [t.entrySource, t[entry]],
              ].map(([label, value], i) => <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3 border-b py-3" style={{ borderColor: 'var(--stage-line)' }}><dt className="font-medium">{label}</dt><dd className="break-words" style={{ color: 'var(--stage-muted)' }}>{value}</dd></div>)}</dl>
              <details className="mt-2 border-b" style={{ borderColor: 'var(--stage-line)' }}>
                <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium">{t.telemetry}</summary>
                <dl className="mb-2 border-t text-sm" style={{ borderColor: 'var(--stage-line)' }}>
                  {([[t.makerApplause, applauded.length], [t.tipsLogged, tips.length], [t.shopperNotes, notes.length], [t.customInquiries, inquiries.length]] as const).map(([label, count]) =>
                    <div key={label} className="flex justify-between gap-3 border-b py-2 last:border-b-0" style={{ borderColor: 'var(--stage-line)' }}><dt style={{ color: 'var(--stage-muted)' }}>{label}</dt><dd className="tabular-nums">{count}</dd></div>
                  )}
                </dl>
              </details>
            </div>
          </div>
        </section>

        {/* Band 3: Works by This Artisan */}
        <section id="artifact-works" className="artifact-dossier-section mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-22">
          <div data-scroll-reveal className="artifact-scroll-reveal mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={small} style={{ color: 'var(--stage-accent)' }}>{makerLabel}</p>
              <h3 className={`${display} mt-1 text-3xl sm:text-4xl`}>{t.works}</h3>
              {current.moreWorksNote && <p className="mt-2 max-w-[60ch] text-sm leading-relaxed" style={{ color: 'var(--stage-muted)' }}>{current.moreWorksNote}</p>}
            </div>
            <p className={small} style={{ color: 'var(--stage-muted)' }}>{current.discipline}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {current.works.map((work, i) => {
              const isCurrent = i === active.work
              return <button
                key={work}
                type="button"
                data-scroll-reveal
                aria-label={`${work} · QT-${itemCode(active.maker, i)}`}
                onClick={() => loadArtifact(active.maker, i, 'artifact-stage-top')}
                className="artifact-scroll-card group flex min-h-36 flex-col justify-between border p-5 text-start transition-colors duration-300"
                style={{
                  borderColor: isCurrent ? 'var(--stage-accent)' : 'var(--stage-line)',
                  background: isCurrent ? 'var(--stage-card-hover)' : 'var(--stage-card)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <bdi className={small} style={{ color: 'var(--stage-accent)' }}>QT-{itemCode(active.maker, i)}</bdi>
                  {isCurrent && <span className={`${small} border px-2 py-0.5 text-[10px]`} style={{ borderColor: 'var(--stage-accent)', color: 'var(--stage-accent)' }}>{t.activeOnStage}</span>}
                </div>
                <div className="mt-4 flex items-end justify-between gap-3">
                  <span className="font-display text-2xl leading-tight">{work}</span>
                  <span aria-hidden="true" className="text-sm transition-transform duration-300 group-hover:-translate-y-0.5" style={{ color: 'var(--stage-muted)' }}>↑</span>
                </div>
              </button>
            })}
          </div>
        </section>

        {/* Band 4: Direct Artist Tipping (Telebirr / CBE), Shopper Note & Custom Piece Inquiry */}
        <section id="artifact-connect" className="artifact-dossier-section mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-22">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            <div id="artifact-tip" data-scroll-reveal className="artifact-scroll-reveal artifact-dossier-card-strong p-6 sm:p-8">
              <ArtistTipCard
                key={active.maker}
                labels={t}
                makerName={makerLabel}
                telebirr={current.telebirr}
                cbe={current.cbe}
                makerTips={makerTips}
                onTip={(channel, amount) => setTips(previous => [...previous, { maker: active.maker, channel, amount }])}
              />
            </div>

            <div className="space-y-8">
              <div data-scroll-reveal className="artifact-scroll-reveal artifact-dossier-card p-6 sm:p-8">
                <ShopperNote key={active.maker} labels={t} saved={makerNotes.length > 0} onSave={text => setNotes(previous => [...previous, { maker: active.maker, text }])} />
                {makerNotes.length > 0 && <ul className="mt-4 space-y-2 border-t pt-3 text-sm" style={{ borderColor: 'var(--stage-line)' }}>
                  {makerNotes.map((item, idx) => <li key={idx} className="border-s ps-3" style={{ borderColor: 'var(--stage-accent)', color: 'var(--stage-muted)' }}>{item.text}</li>)}
                </ul>}
              </div>

              <div data-scroll-reveal className="artifact-scroll-reveal artifact-dossier-card-strong flex flex-col justify-between p-6 sm:p-8">
                <div>
                  <p className={small} style={{ color: 'var(--stage-accent)' }}>QT-{code}</p>
                  <h3 className={`${display} mt-2 text-3xl`}>{t.requestPiece}</h3>
                  <p className="mt-2 text-sm" style={{ color: 'var(--stage-muted)' }}>{current.works[active.work]} · {current.region}</p>
                </div>
                <div className="mt-6">
                  <button
                    type="button"
                    disabled={inquiryDrafted}
                    onClick={() => setInquiries(previous => previous.includes(code) ? previous : [...previous, code])}
                    className={`${action} w-full justify-between rounded-none border px-4 text-start`}
                    style={{ borderColor: 'var(--stage-line)' }}
                  >
                    <span>{t.requestPiece} <span aria-hidden="true">{rtl ? '←' : '→'}</span></span>
                    <bdi className={`${small} shrink-0`} style={{ color: 'var(--stage-muted)' }}>QT-{code}</bdi>
                  </button>
                  {inquiryDrafted && <div className="mt-3 space-y-1">
                    <p role="status" className="text-sm" style={{ color: 'var(--stage-muted)' }}>{t.inquiryDrafted}</p>
                    <a href={mailDraft} className={`${action} underline underline-offset-4`} style={{ color: 'var(--stage-accent)' }}>{t.openDraft} <span aria-hidden="true">{rtl ? '←' : '→'}</span></a>
                  </div>}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 5: Other ETTE Artisans Directory */}
        <section id="artifact-artisans" className="artifact-dossier-section mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-22">
          <div data-scroll-reveal className="artifact-scroll-reveal mb-6">
            <p className={small} style={{ color: 'var(--stage-accent)' }}>ETTE × ቅኔ TAG</p>
            <h3 className={`${display} mt-1 text-3xl sm:text-4xl`}>{t.others}</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {makers.map((worker, i) => ({ worker, i })).filter(({ i }) => i !== active.maker).map(({ worker, i }) => <button
              key={i}
              type="button"
              data-scroll-reveal
              onClick={() => loadArtifact(i, 0, 'artifact-stage-top')}
              className="artifact-scroll-card artifact-dossier-card flex min-h-20 w-full items-center gap-4 p-4 text-start transition-colors duration-300 hover:bg-white/10"
            >
              <span className="artifact-directory-avatar border" style={{ borderColor: 'var(--stage-ink)' }}><Portrait index={i} lazy /></span>
              <span className="min-w-0 flex-1 text-sm">
                <span className="block font-medium">{worker.name ?? `${t.maker} / 0${i + 1}`} · {worker.discipline}</span>
                <span className="block" style={{ color: 'var(--stage-muted)' }}>{worker.region} · {worker.material}</span>
              </span>
              <span aria-hidden="true" className="text-sm">{rtl ? '←' : '→'}</span>
            </button>)}
          </div>
        </section>

        {/* Footer Controls */}
        <footer className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-8 sm:px-8">
          <button type="button" onClick={() => scrollToSection('artifact-stage-top')} className={action}><span aria-hidden="true">↑</span> {t.backToStage}</button>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <button type="button" onClick={replay} className={action}>{t.replay}</button>
            <a href="#maker" lang="en" className={action}>Maker Studio (Upload Work)</a>
          </div>
        </footer>
      </article>
    </main>

    {isLoading && <div key={intro} onAnimationEnd={event => { if (event.animationName === 'artifact-curtain') setIsLoading(false) }} className={`artifact-intro${curtain ? ' is-exiting' : ''}`}>
      <div className="artifact-intro-plaque">
        <div className="artifact-intro-stack">
          <img src={activeLogo} width="170" height="170" fetchPriority="high" decoding="sync" alt="ETTE · Every visit an adventure · Since 1965" className="artifact-intro-logo artifact-logo-ghost" />
          <img src={activeLogo} width="170" height="170" fetchPriority="high" decoding="sync" alt="" aria-hidden="true" className="artifact-intro-logo artifact-logo-fill" style={{ clipPath: `inset(${100 - progress}% 0 0 0)` }} />
        </div>
      </div>
      <p key={Math.floor(progress) < 20 ? 0 : Math.floor(progress) < 88 ? 1 : 2} className="artifact-intro-status">{t.statuses[Math.floor(progress) < 20 ? 0 : Math.floor(progress) < 88 ? 1 : 2]}</p>
      <div lang="en" dir="ltr" aria-hidden="true" className="artifact-intro-percentage">{String(Math.floor(progress)).padStart(2, '0')}%</div>
      <div dir="ltr" role="progressbar" aria-valuenow={Math.floor(progress)} aria-label={t.loading} className="artifact-intro-bar"><span style={{ width: `${progress}%` }} /></div>
    </div>}

    <dialog ref={dialog} aria-labelledby="artifact-panel-title" onClose={() => { setPanel(null); requestAnimationFrame(() => restore.current?.focus({ preventScroll: true })) }} onClick={event => {
      if (event.target !== event.currentTarget) return
      const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect()
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) setPanel(null)
    }} className="fixed inset-y-0 start-0 m-0 h-dvh max-h-none max-w-none w-[min(88vw,24rem)] animate-[artifact-drawer_320ms_cubic-bezier(.22,1,.36,1)_both] overflow-hidden border-e border-line bg-paper p-0 text-ink backdrop:bg-scrim">
      {panel === 'menu' && <div className="flex h-full max-h-full flex-col">
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-2 sm:px-8">
          <span className={`${small} text-clay`}>ETTE × ቅኔ TAG</span>
          <button ref={close} type="button" onClick={() => setPanel(null)} className={action}><span aria-hidden="true" className="text-xl">×</span>{t.close}</button>
        </header>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className="p-5 sm:p-8">
            <h2 id="artifact-panel-title" className={`${display} text-4xl`}>{t.title}</h2>
            <p className={`${small} mt-6 border-b border-line pb-2 text-muted`}>{t.language}</p>
            <div aria-label={t.language} role="group">{(Object.entries(languages) as [Language, string][]).map(([key, label], i) => <button key={key} lang={key} dir={key === 'ar' ? 'rtl' : 'ltr'} aria-pressed={lang === key} type="button" onClick={() => setLang(key)} className={`flex min-h-11 w-full items-center justify-between gap-3 border-b border-line text-start text-base hover:text-clay ${lang === key ? 'text-clay' : ''}`}><span>{label}</span><span className={small}>{lang === key ? '✓' : `0${i + 1}`}</span></button>)}</div>
          </div>
          <nav aria-label={t.menu} className="mt-auto grid border-t border-line px-5 py-3 sm:px-8">
            <button type="button" onClick={() => { setPanel(null); requestAnimationFrame(() => scrollToSection('artifact-artist')) }} className={`${action} text-start`}>{t.portrait}</button>
            <button type="button" onClick={() => { setPanel(null); requestAnimationFrame(() => scrollToSection('artifact-certificate')) }} className={`${action} text-start`}>{t.certificate}</button>
            <button type="button" onClick={replay} className={`${action} text-start`}>{t.replay}</button>
            <a href="#maker" lang="en" className={action}>Maker Studio (Upload Work)</a>
          </nav>
        </div>
      </div>}
    </dialog>
  </div>
}
