"use client"

import { useRef, useLayoutEffect } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { EXPERIENCE, EDUCATION } from "@/data/resume"

gsap.registerPlugin(ScrollTrigger)

const TOTAL = EXPERIENCE.length + EDUCATION.length

export default function Resume() {
  const sectionRef     = useRef<HTMLElement>(null)
  const eyebrowRef     = useRef<HTMLSpanElement>(null)
  const headerTextRef  = useRef<HTMLHeadingElement>(null)
  const headerCoverRef = useRef<HTMLSpanElement>(null)
  const headerLineRef  = useRef<HTMLDivElement>(null)

  const outerRef    = useRef<HTMLDivElement>(null)
  const stackRef    = useRef<HTMLDivElement>(null)
  const cardsRef    = useRef<(HTMLDivElement | null)[]>([])
  const railFillRef = useRef<HTMLSpanElement>(null)
  const yearsRef    = useRef<(HTMLSpanElement | null)[]>([])

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {

      gsap.set(headerCoverRef.current, { xPercent: 0 })
      gsap.timeline({
        scrollTrigger: {
          trigger: headerTextRef.current,
          start: "top 75%",
          end: "top 15%",
          toggleActions: "play reverse play reverse",
        },
      })
        .from(eyebrowRef.current, { yPercent: 105, duration: 0.65, ease: "power3.out" })
        .to(headerCoverRef.current, {
          xPercent: 101,
          duration: 1.1,
          ease: "power4.inOut",
        }, "-=0.35")
        .from(headerLineRef.current, {
          scaleX: 0, transformOrigin: "left center",
          duration: 0.65, ease: "power2.out",
        }, "-=0.6")

      setupStack(outerRef.current, stackRef.current, cardsRef.current)

      // Straight rail line grows on scroll — synced with full outer scroll range
      if (railFillRef.current && outerRef.current) {
        gsap.fromTo(
          railFillRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            transformOrigin: "top center",
            scrollTrigger: {
              trigger:             outerRef.current,
              start:               "top top",
              end:                 "bottom bottom",
              scrub:               1.6,
              invalidateOnRefresh: true,
            },
          }
        )
      }

      // Highlight the active year as scroll passes each card's segment
      const totalSteps = Math.max(1, TOTAL - 1)
      yearsRef.current.forEach((year, i) => {
        if (!year || !outerRef.current) return
        const start = i === 0 ? 0 : (i - 0.5) / totalSteps
        const end   = i === totalSteps ? 1 : (i + 0.5) / totalSteps
        ScrollTrigger.create({
          trigger: outerRef.current,
          start: `top+=${start * 100}% top`,
          end:   `top+=${end * 100}% top`,
          onToggle: (self) => {
            year.classList.toggle("is-active", self.isActive)
          },
        })

        // Slide the active year down toward the next slot during its segment
        if (i < totalSteps) {
          const segStart = (i / totalSteps) * 100
          const segEnd   = ((i + 1) / totalSteps) * 100
          gsap.fromTo(
            year,
            { y: 0 },
            {
              y: () => (window.innerHeight / totalSteps) * 0.82,
              ease: "none",
              scrollTrigger: {
                trigger:             outerRef.current,
                start:               `top+=${segStart}% top`,
                end:                 `top+=${segEnd}% top`,
                scrub:               true,
                invalidateOnRefresh: true,
              },
            }
          )
        }
      })
      // Mark the first one active on initial load (top of section)
      if (yearsRef.current[0]) yearsRef.current[0].classList.add("is-active")

    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} className="resume-section" id="resume">

      <div className="maxw page-pad mb-14 tg-header">
        <div className="overflow-hidden">
          <span ref={eyebrowRef} className="tg-eyebrow block">(03) — EXPERIENCE &amp; EDUCATION</span>
        </div>
        <div className="tg-headline-row">
          <span className="tg-headline-wrap">
            <h2 ref={headerTextRef} className="tg-headline">The road that built me.</h2>
            <span ref={headerCoverRef} className="tg-headline-cover" aria-hidden />
          </span>
        </div>
        <div ref={headerLineRef} className="tg-divider" />
      </div>

      <div ref={outerRef} style={{ height: `${TOTAL * 100}svh` }}>
        <div ref={stackRef} className="exp-stack">

          {/* Ranomi-style timeline rail — sits above cards, line grows on scroll */}
          <div className="exp-timeline" aria-hidden>
            <span className="exp-timeline-track" />
            <span ref={railFillRef} className="exp-timeline-fill" />
            {[...EXPERIENCE, ...EDUCATION].map((item, i) => {
              const totalSteps = Math.max(1, TOTAL - 1)
              const pct = (i / totalSteps) * 100
              const isCurrent = "current" in item && (item as { current?: boolean }).current
              // Current entry shows the live year; others show their start year
              const startYear = isCurrent
                ? String(new Date().getFullYear())
                : item.period.match(/\d{4}/)?.[0] ?? item.period
              return (
                <div
                  key={`year-${i}`}
                  className="exp-timeline-year-row"
                  style={{ top: `${pct}%` }}
                >
                  <span className="exp-timeline-year-dot" />
                  <span
                    ref={(el) => { yearsRef.current[i] = el }}
                    className="exp-timeline-year"
                  >
                    {startYear}
                  </span>
                </div>
              )
            })}
          </div>

          {EXPERIENCE.map((item, i) => (
            <div
              key={`exp-${i}`}
              className="exp-card"
              ref={el => { cardsRef.current[i] = el }}
              data-card-index={i}
              style={{ zIndex: i + 1 }}
            >
              {/* Accent stripe */}
              <div className="exp-card-stripe" aria-hidden="true" />

              {/* Oversized outlined index numeral — decorative */}
              <span className="exp-card-bignum" aria-hidden="true">
                0{i + 1}
              </span>

              <div className="exp-card-inner">
                {/* Zone 1 — meta row */}
                <div className="exp-meta-row">
                  <span className="exp-card-idx">0{i + 1}</span>
                  <div className="exp-period">
                    {item.current && <span className="exp-live-dot" aria-hidden="true" />}
                    <span className="exp-period-text">{item.period}</span>
                  </div>
                  <span className="exp-company-badge">
                    {item.company}
                    <span className="exp-location">{item.location}</span>
                  </span>
                </div>

                {/* Zone 2 — hero role name + company sub-line */}
                <div className="exp-hero-zone">
                  <h3 className="exp-role">{item.role}</h3>
                  <span className="exp-role-company">
                    {item.company} — {item.location}
                  </span>
                </div>

                {/* Zone 3 — description + tags */}
                <div className="exp-footer-zone">
                  <div className="exp-footer-rule" />
                  <p className="exp-desc">{item.description}</p>
                  <div className="exp-tags">
                    {item.tags.map(tag => (
                      <span key={tag} className="exp-tag">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {EDUCATION.map((item, i) => {
            const idx = EXPERIENCE.length + i
            return (
              <div
                key={`edu-${i}`}
                className="edu-card"
                ref={el => { cardsRef.current[idx] = el }}
                data-card-index={idx}
                style={{ zIndex: idx + 1 }}
              >
                <div className="exp-card-stripe" aria-hidden="true" />
                <span className="exp-card-bignum" aria-hidden="true">
                  0{idx + 1}
                </span>
                <div className="edu-card-inner">
                  <div className="exp-meta-row">
                    <span className="exp-card-idx">0{idx + 1}</span>
                    <span className="exp-period-text">{item.period}</span>
                  </div>
                  <div className="exp-hero-zone">
                    <h3 className="edu-degree">{item.degree}</h3>
                    <span className="exp-role-company">
                      {item.institution} — {item.location}
                    </span>
                  </div>
                  <div className="exp-footer-zone">
                    <div className="exp-footer-rule" />
                    <p className="edu-inst">{item.institution} — {item.location}</p>
                  </div>
                </div>
              </div>
            )
          })}

        </div>
      </div>

    </section>
  )
}

function setupStack(
  outer: HTMLDivElement | null,
  stack: HTMLDivElement | null,
  rawCards: (HTMLDivElement | null)[],
) {
  const cards = rawCards.filter(Boolean) as HTMLDivElement[]
  const n = cards.length
  if (n < 2 || !outer || !stack) return

  cards.slice(1).forEach(card =>
    gsap.set(card, { yPercent: 100 })
  )

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger:             outer,
      start:               "top top",
      end:                 "bottom bottom",
      scrub:               1.6,
      invalidateOnRefresh: true,
    },
  })

  cards.slice(1).forEach((card, i) => {
    tl.to(card, { yPercent: 0, ease: "power2.inOut", duration: 1 }, i)
  })
}
