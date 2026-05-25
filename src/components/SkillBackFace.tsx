"use client"

import { useRef, useState, useEffect, useCallback } from "react"
import { gsap } from "gsap"
import type { CategoryData } from "@/data/skills"

interface Props {
  category: CategoryData
  onFlipBack: () => void
}

export default function SkillBackFace({ category, onFlipBack }: Props) {
  const [skillIdx, setSkillIdx] = useState(0)
  const trackRef   = useRef<HTMLDivElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const skillIdxRef = useRef(0)

  // liquid dot refs
  const blobRef = useRef<HTMLSpanElement>(null)
  const pipRefs = useRef<(HTMLButtonElement | null)[]>([])

  // ── skill track positioning ────────────────────────────────────────────

  const moveTo = useCallback((idx: number, offset: number, animate: boolean) => {
    const track = trackRef.current
    if (!track) return
    const x = -idx * track.parentElement!.offsetWidth + offset
    if (animate) {
      gsap.to(track, { x, duration: 0.48, ease: "power3.out", overwrite: true })
    } else {
      gsap.set(track, { x })
    }
  }, [])

  // ── liquid blob ────────────────────────────────────────────────────────

  const moveBlob = useCallback((fromIdx: number, toIdx: number) => {
    const blob    = blobRef.current
    const fromPip = pipRefs.current[fromIdx]
    const toPip   = pipRefs.current[toIdx]
    if (!blob || !fromPip || !toPip) return

    const fromLeft = fromPip.offsetLeft
    const toLeft   = toPip.offsetLeft
    const pipW     = fromPip.offsetWidth
    const goRight  = toLeft > fromLeft
    const stretch  = Math.abs(toLeft - fromLeft) + pipW

    const tl = gsap.timeline()

    // Phase 1 — blob elongates to span both positions (water being pulled)
    tl.to(blob, {
      left: goRight ? fromLeft : toLeft,
      width: stretch,
      duration: 0.2,
      ease: "power3.out",
    })

    // Phase 2 — blob recoils to target with elastic bounce
    tl.to(blob, {
      left: toLeft,
      width: pipW,
      duration: 0.45,
      ease: "elastic.out(1.05, 0.38)",
    })
  }, [])

  // ── reset when category changes (card flipped to a different category) ─

  useEffect(() => {
    skillIdxRef.current = 0
    setSkillIdx(0)
    if (trackRef.current) gsap.set(trackRef.current, { x: 0 })

    // Pop blob into position on first render of this category
    requestAnimationFrame(() => {
      const pip  = pipRefs.current[0]
      const blob = blobRef.current
      if (!pip || !blob) return
      gsap.fromTo(
        blob,
        { left: pip.offsetLeft, width: pip.offsetWidth, scale: 0 },
        { scale: 1, duration: 0.55, ease: "elastic.out(1.3, 0.45)", delay: 0.05 }
      )
    })
  }, [category.id])

  // ── pointer drag on the skill track ───────────────────────────────────

  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return

    let startX    = 0
    let totalDrag = 0
    let dragging  = false

    const onMove = (e: PointerEvent) => {
      totalDrag = e.clientX - startX
      if (Math.abs(totalDrag) > 5) dragging = true
      if (dragging) moveTo(skillIdxRef.current, totalDrag, false)
    }

    const onUp = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      if (!dragging) return

      const wrapperW = wrapper.offsetWidth
      const delta    = Math.round(-totalDrag / wrapperW)
      const from     = skillIdxRef.current
      const newIdx   = Math.max(0, Math.min(category.skills.length - 1, from + delta))
      skillIdxRef.current = newIdx
      setSkillIdx(newIdx)
      moveTo(newIdx, 0, true)
      if (newIdx !== from) moveBlob(from, newIdx)
    }

    const onDown = (e: PointerEvent) => {
      e.stopPropagation() // prevent parent carousel drag
      if (e.button !== 0) return
      startX    = e.clientX
      totalDrag = 0
      dragging  = false
      window.addEventListener("pointermove", onMove)
      window.addEventListener("pointerup", onUp)
      window.addEventListener("pointercancel", onUp)
    }

    wrapper.addEventListener("pointerdown", onDown)
    return () => {
      wrapper.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
    }
  }, [category, moveTo, moveBlob])

  const jumpTo = (idx: number) => {
    const from = skillIdxRef.current
    skillIdxRef.current = idx
    setSkillIdx(idx)
    moveTo(idx, 0, true)
    if (idx !== from) moveBlob(from, idx)
  }

  // ── render ─────────────────────────────────────────────────────────────

  return (
    <>
      {/* Top row: back + tag */}
      <div className="back-header">
        <button className="detail-back-btn" onClick={onFlipBack} aria-label="Flip back">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M9 2.5L4.5 7L9 11.5" stroke="currentColor" strokeWidth="1.5"
              strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </button>
        <span className="skills-card-tag">{category.tag}</span>
      </div>

      {/* Sliding skill track */}
      <div ref={wrapperRef} className="back-skill-wrapper">
        <div ref={trackRef} className="back-skill-track">
          {category.skills.map((skill) => (
            <div key={skill.name} className="back-skill-card">
              <div className="back-skill-img" aria-hidden="true">
                {skill.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={skill.image} alt={skill.name} />
                ) : (
                  <span className="back-skill-symbol">{category.symbol}</span>
                )}
              </div>
              <div className="back-skill-info">
                <span className="back-skill-name">{skill.name}</span>
                <span className="back-skill-badge" data-level={skill.level}>
                  {skill.level}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Liquid dot nav */}
      <div className="back-dots-wrap">
        <span className="back-dots-counter" aria-live="polite">
          {String(skillIdx + 1).padStart(2, "0")}&thinsp;/&thinsp;{String(category.skills.length).padStart(2, "0")}
        </span>

        <div className="back-dots-track" role="tablist" aria-label="Skill navigation">
          {/* Liquid orange blob — GSAP drives left + width */}
          <span ref={blobRef} className="back-dot-blob" aria-hidden="true" />

          {/* Pip buttons — sitting on top of the blob */}
          {category.skills.map((skill, si) => (
            <button
              key={si}
              ref={(el) => { pipRefs.current[si] = el }}
              className="back-dot-pip"
              data-active={si === skillIdx}
              onClick={() => jumpTo(si)}
              role="tab"
              aria-selected={si === skillIdx}
              aria-label={skill.name}
            />
          ))}
        </div>
      </div>
    </>
  )
}
