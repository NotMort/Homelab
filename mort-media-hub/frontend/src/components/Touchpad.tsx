import { useEffect, useRef } from 'react'
import type { PointerEvent } from 'react'
import { remote } from '../services/remote'

type Point = {
  x: number
  y: number
}

type Props = {
  sensitivity: number
  onError: (message: string) => void
}

export default function Touchpad({
  sensitivity,
  onError,
}: Props) {
  const pointers = useRef(new Map<number, Point>())
  const pending = useRef({ x: 0, y: 0, scroll: 0 })
  const gesture = useRef({
    distance: 0,
    started: 0,
    multi: false,
  })

  const busy = useRef(false)
  const clickPending = useRef(false)

  useEffect(() => {
    const timer = window.setInterval(async () => {
      if (busy.current) return

      const clamp = (n: number, max: number) =>
        Math.max(-max, Math.min(max, Math.trunc(n)))

      const dx = clamp(pending.current.x, 500)
      const dy = clamp(pending.current.y, 500)
      const scroll = clamp(pending.current.scroll, 10)

      if (!dx && !dy && !scroll && !clickPending.current)
        return

      pending.current.x -= dx
      pending.current.y -= dy
      pending.current.scroll -= scroll

      busy.current = true

      try {
        if (dx || dy) {
          await remote.move(dx, dy)
        }

        if (scroll) {
          await remote.scroll(scroll)
        }

        if (
          clickPending.current &&
          Math.abs(pending.current.x) < 1 &&
          Math.abs(pending.current.y) < 1
        ) {
          clickPending.current = false
          await remote.click()
        }
      } catch {
        pending.current = { x: 0, y: 0, scroll: 0 }
        clickPending.current = false
        onError('Touchpad connection failed')
      } finally {
        busy.current = false
      }
    }, 40)

    return () => window.clearInterval(timer)
  }, [onError])

  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'mouse' && e.button !== 0)
      return

    e.preventDefault()

    if (pointers.current.size === 0) {
      gesture.current = {
        distance: 0,
        started: performance.now(),
        multi: false,
      }
    }

    pointers.current.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
    })

    e.currentTarget.setPointerCapture(e.pointerId)

    if (pointers.current.size > 1) {
      gesture.current.multi = true
    }
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const previous = pointers.current.get(e.pointerId)

    if (!previous) return

    const dx = e.clientX - previous.x
    const dy = e.clientY - previous.y

    pointers.current.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
    })

    gesture.current.distance += Math.hypot(dx, dy)

    if (pointers.current.size === 1) {
      if (!gesture.current.multi) {
        pending.current.x += dx * sensitivity
        pending.current.y += dy * sensitivity
      }
    } else if (pointers.current.size === 2) {
      pending.current.scroll -= dy / 55
    }
  }

  function up(e: PointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(e.pointerId)) return

    pointers.current.delete(e.pointerId)

    if (
      pointers.current.size === 0 &&
      !gesture.current.multi &&
      gesture.current.distance < 10 &&
      performance.now() - gesture.current.started < 300
    ) {
      clickPending.current = true
    }
  }

  function cancel(e: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(e.pointerId)
    gesture.current.multi = true
  }

  return (
    <div
      className="touchpad"
      aria-label="Remote mouse touchpad"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
      onContextMenu={e => e.preventDefault()}
    >
      <div className="touchpad-hint">
        <svg
          width="35"
          height="35"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M4 3l15 10-7 1-3 7z" />
        </svg>

        <strong>Touchpad</strong>

        <span>Swipe to move · Tap to click</span>

        <span>Two fingers to scroll</span>
      </div>
    </div>
  )
}
