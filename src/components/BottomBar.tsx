'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useHeroReady } from './HeroReadyContext'

const ZONES = [
  { label: 'CAIRO, EG',     tz: 'Africa/Cairo'  },
  { label: 'GREENWICH, UK', tz: 'Europe/London' },
]

function useClock(tz: string) {
  const [time, setTime] = useState('--:--:--')
  useEffect(() => {
    function tick() {
      setTime(new Date().toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        hour12: false, timeZone: tz,
      }))
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [tz])
  return time
}

export default function BottomBar() {
  const [idx, setIdx]   = useState(0)
  const trackRef        = useRef<HTMLDivElement>(null)
  const footerRef       = useRef<HTMLElement>(null)
  const isAnimating     = useRef(false)
  const { ready }       = useHeroReady()

  useEffect(() => {
    if (!ready || !footerRef.current) return
    gsap.fromTo(
      footerRef.current,
      { autoAlpha: 0, y: 10 },
      { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' },
    )
  }, [ready])

  const time0 = useClock(ZONES[0].tz)
  const time1 = useClock(ZONES[1].tz)
  const times  = [time0, time1]

  useEffect(() => {
    const id = setInterval(() => {
      if (isAnimating.current || !trackRef.current) return
      isAnimating.current = true

      const next = (idx + 1) % ZONES.length

      const slotH = trackRef.current.scrollHeight / ZONES.length
      gsap.to(trackRef.current, {
        y: -(idx + 1) * slotH,
        duration: 0.4,
        ease: 'power3.inOut',
        onComplete: () => {
          gsap.set(trackRef.current, { y: 0 })
          setIdx(next)
          isAnimating.current = false
        },
      })
    }, 3000)

    return () => clearInterval(id)
  }, [idx])

  const next     = (idx + 1) % ZONES.length
  const current  = { label: ZONES[idx].label,  time: times[idx]  }
  const incoming = { label: ZONES[next].label, time: times[next] }

  return (
    <footer ref={footerRef} className="bottombar-footer absolute inset-x-0 bottom-0 p-3 sm:p-5 mix-blend-difference pointer-events-none">
      <div className="flex items-end justify-between w-full">

        {/* ── Left ── */}
        <div className="flex flex-col gap-0.5 sm:gap-1">
          {/* tagline — hidden on mobile, too long to fit */}
          <span className="ui-mono hidden sm:block">
            Building bold interfaces, one pixel at a time.
          </span>
          <span className="ui-mono flex items-center gap-1.5 sm:gap-2">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-white shrink-0" />
            Open to opportunities
          </span>
        </div>

        {/* ── Right: sliding timezone — hidden below 480px ── */}
        <div className="overflow-hidden h-4 hidden min-[480px]:block">
          <div ref={trackRef} className="flex flex-col">
            <span className="ui-mono block leading-4">
              {current.label}&nbsp;&nbsp;&nbsp;{current.time}
            </span>
            <span className="ui-mono block leading-4">
              {incoming.label}&nbsp;&nbsp;&nbsp;{incoming.time}
            </span>
          </div>
        </div>

      </div>
    </footer>
  )
}
