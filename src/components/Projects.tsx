"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects } from "@/data/projects";

gsap.registerPlugin(ScrollTrigger);

function ExploreLink({ href, className }: { href: string; className?: string }) {
  const clipRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (clipRef.current) {
      gsap.set(clipRef.current.querySelector(".pl-b"), { y: "100%" });
    }
  }, []);

  function enter() {
    if (!clipRef.current) return;
    gsap.killTweensOf(clipRef.current.children);
    gsap.to(clipRef.current.querySelector(".pl-a"), { y: "-100%", duration: 0.3, ease: "power3.inOut" });
    gsap.to(clipRef.current.querySelector(".pl-b"), { y: "0%", duration: 0.3, ease: "power3.inOut" });
  }

  function leave() {
    if (!clipRef.current) return;
    gsap.killTweensOf(clipRef.current.children);
    gsap.to(clipRef.current.querySelector(".pl-a"), { y: "0%", duration: 0.28, ease: "power3.inOut" });
    gsap.to(clipRef.current.querySelector(".pl-b"), { y: "100%", duration: 0.28, ease: "power3.inOut" });
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onMouseEnter={enter}
      onMouseLeave={leave}
    >
      <span ref={clipRef} className="pl-clip">
        <span className="pl-a">Explore the case →</span>
        <span className="pl-b" aria-hidden>Explore the case →</span>
      </span>
    </a>
  );
}

export default function Projects() {
  const [activeIdx, setActiveIdx] = useState(0);

  const listRef       = useRef<HTMLDivElement>(null);
  const mobileWrapRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const stickyImgRef  = useRef<HTMLDivElement>(null);

  // Header animation refs
  const headerTextRef = useRef<HTMLSpanElement>(null);
  const headerLineRef = useRef<HTMLDivElement>(null);

  // Desktop panel pin ref
  const leftPanelRef  = useRef<HTMLDivElement>(null);

  // ── Header reveal (same pattern as TechScroller) ─────────────────
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: headerTextRef.current,
          start: "top bottom",
          once: true,
        },
        defaults: { ease: "power3.out" },
      });

      tl.from(headerTextRef.current, { yPercent: 105, duration: 0.7 })
        .from(headerLineRef.current,  { scaleX: 0, transformOrigin: "left center", duration: 0.65, ease: "power2.out" }, "<0.15");

      return () => { tl.scrollTrigger?.kill(); tl.kill(); };
    });
    return () => mm.revert();
  }, []);

  // ── Desktop: GSAP pin on left panel until last project ───────────
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const panel = leftPanelRef.current;
      const list  = listRef.current;
      if (!panel || !list) return;

      const rows = list.querySelectorAll<HTMLElement>(".proj-row");
      const lastRow = rows[rows.length - 1];
      if (!lastRow) return;

      const st = ScrollTrigger.create({
        trigger:    panel,
        start:      "top 80px",   // matches the old sticky top-20
        endTrigger: lastRow,
        end:        "center center",
        pin:        true,
        pinSpacing: false,
      });

      return () => st.kill();
    });
    return () => mm.revert();
  }, []);

  // Image swap is now instant — no clip-path tween, no fade.

  // ── Parallax drift on sticky image panel ─────────────────────────
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      if (!stickyImgRef.current) return;
      gsap.to(stickyImgRef.current, {
        yPercent: -8,
        ease: "none",
        scrollTrigger: {
          trigger: stickyImgRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    });
    return () => mm.revert();
  }, []);

  // ── Mobile: pinned horizontal slider ─────────────────────────────
  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia();

    mm.add("(max-width: 767px)", () => {
      const wrap  = mobileWrapRef.current;
      const track = mobileTrackRef.current;
      if (!wrap || !track) return;
      const count = projects.length;

      // wrap.offsetWidth = actual 100vw card width — avoids iOS Safari drift
      const cardW = () => wrap.offsetWidth;

      // Explicit array avoids floating-point accumulation at high indices
      const snapValues = Array.from({ length: count }, (_, i) =>
        i === 0 ? 0 : i === count - 1 ? 1 : i / (count - 1)
      );

      gsap.to(track, {
        x: () => -(count - 1) * cardW(),
        ease: "none",
        scrollTrigger: {
          trigger: wrap,
          start: "top top",
          end: () => `+=${(count - 1) * cardW()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          snap: {
            snapTo: snapValues,
            duration: { min: 0.2, max: 0.4 },
            ease: "power2.out",
          },
          onUpdate(self) {
            const idx = Math.min(count - 1, Math.max(0, Math.round(self.progress * (count - 1))));
            setActiveIdx(idx);
          },
        },
      });
    });

    return () => mm.revert();
  }, []);

  // ── Desktop: scroll-synced active index ──────────────────────────
  useEffect(() => {
    const handleScroll = () => {
      if (!listRef.current) return;
      const rows = Array.from(
        listRef.current.querySelectorAll<HTMLElement>(".proj-row"),
      );
      const center = window.innerHeight / 2;
      let bestI = 0, bestD = Infinity;
      rows.forEach((row, i) => {
        const rect = row.getBoundingClientRect();
        const d = Math.abs(rect.top + rect.height / 2 - center);
        if (d < bestD) { bestD = d; bestI = i; }
      });
      setActiveIdx(bestI);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const handleRowClick = (i: number) => {
    if (!listRef.current) return;
    const rows = listRef.current.querySelectorAll<HTMLElement>(".proj-row");
    const row = rows[i];
    if (!row) return;
    const rect = row.getBoundingClientRect();
    window.scrollTo({
      top: window.scrollY + rect.top - window.innerHeight / 2 + rect.height / 2,
      behavior: "smooth",
    });
  };

  const active = projects[activeIdx] || projects[0];

  return (
    <section id="projects" className="proj-section">

      {/* ── MOBILE ──────────────────────────────────────────────────── */}
      <div
        ref={mobileWrapRef}
        className="block md:hidden h-svh w-screen max-w-[100vw] overflow-hidden relative"
      >
        <div
          ref={mobileTrackRef}
          className="flex h-full"
          style={{ width: `${projects.length * 100}vw` }}
        >
          {projects.map((p, i) => (
            <div
              key={`mob-${i}`}
              className="flex flex-col gap-4 shrink-0 w-screen px-(--pad-page) pt-18 pb-8"
            >
              <div className="relative w-full aspect-video">
                <div className="absolute inset-0 rounded-xl overflow-hidden">
                  <Image src={p.img} alt={p.title} fill className="object-cover" sizes="100vw" />
                  <div className="absolute inset-0 proj-img-vignette" />
                </div>
                <span className="proj-idx-chip">{String(i + 1).padStart(2, "0")}</span>
                <span className="proj-cat-chip">{p.category}</span>
              </div>

              <span className="proj-title">{p.title}</span>

              <div>
                <div className="grid grid-cols-[80px_1fr] gap-3 py-2 items-start proj-rule-top">
                  <span className="proj-label">Year</span>
                  <span className="proj-detail-text">{p.year}</span>
                </div>
                <div className="grid grid-cols-[80px_1fr] gap-3 py-2 items-start proj-rule-top">
                  <span className="proj-label">Overview</span>
                  <span className="proj-detail-text">{p.des}</span>
                </div>
                <div className="grid grid-cols-[80px_1fr] gap-3 py-2 items-start proj-rule-top">
                  <span className="proj-label">Stack</span>
                  <div className="flex flex-wrap gap-2 items-center">
                    {p.iconLists.map((ic) => (
                      <div key={ic.name} className="proj-icon-chip" title={ic.name}>
                        <Image src={ic.image} alt={ic.name} width={14} height={14} className="object-contain" />
                        <span>{ic.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-[80px_1fr] gap-3 py-2 items-start proj-rule-both">
                  <span className="proj-label">Link</span>
                  {p.link ? (
                    <ExploreLink href={p.link} className="proj-link" />
                  ) : (
                    <span className="proj-label--faint">Not available</span>
                  )}
                </div>
              </div>

              <span className="proj-label--faint">
                {`${String(i + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── DESKTOP ─────────────────────────────────────────────────── */}
      <div className="hidden md:block max-w-(--max-w) mx-auto px-(--pad-page)">

        {/* Section header — exactly matches TechScroller */}
        <div className="mb-10 flex items-center gap-5">
          <div className="overflow-hidden">
            <span
              ref={headerTextRef}
              className="hero-line--accent text-[32px]! tracking-[0.18em] uppercase text-(--color-ink-muted) block"
            >
              Selected Work
            </span>
          </div>
          <div ref={headerLineRef} className="flex-1 h-px bg-(--color-line)" />
        </div>

        {/* Two-column layout: left pins via GSAP, right scrolls naturally */}
        <div className="flex gap-12 items-start pb-24">

          {/* Left panel — GSAP-pinned (no CSS sticky) */}
          <div ref={leftPanelRef} className="w-[calc(50%-24px)] shrink-0 flex flex-col gap-6">

            {/* Browser-window chrome around the active image. Top bar
                carries the macOS-style traffic-light dots + a tab pill;
                the bottom rail names the project and trails into a
                hairline so it reads like a status bar. */}
            <div ref={stickyImgRef} className="proj-window w-full">
              <div className="proj-window-bar">
                <span className="proj-dot proj-dot-r" aria-hidden />
                <span className="proj-dot proj-dot-y" aria-hidden />
                <span className="proj-dot proj-dot-g" aria-hidden />
                <span className="proj-window-tab">
                  {active.title.toLowerCase().replace(/\s+/g, "-")}.case
                </span>
              </div>

              <div className="proj-window-body">
                <Image
                  key={active.img}
                  src={active.img}
                  alt={active.title}
                  fill
                  className="object-cover"
                  sizes="50vw"
                  priority={activeIdx === 0}
                />
                <div className="absolute inset-0 proj-img-vignette" />
              </div>

              <div className="proj-window-foot">
                <span>{`${String(activeIdx + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`}</span>
                <span className="proj-window-foot-rule" aria-hidden />
                <span>{active.category}</span>
              </div>
            </div>

            <div className="grid gap-0">
              <div className="grid grid-cols-[110px_1fr] gap-4 py-3.5 items-start proj-rule-top">
                <span className="proj-label">Year</span>
                <span className="proj-detail-text--lg">{active.year}</span>
              </div>
              <div className="grid grid-cols-[110px_1fr] gap-4 py-3.5 items-start proj-rule-top">
                <span className="proj-label">Category</span>
                <span className="proj-detail-text--lg">{active.category}</span>
              </div>
              <div className="grid grid-cols-[110px_1fr] gap-4 py-3.5 items-start proj-rule-top">
                <span className="proj-label">Overview</span>
                <span className="proj-detail-text--lg">{active.des}</span>
              </div>
              <div className="grid grid-cols-[110px_1fr] gap-4 py-3.5 items-start proj-rule-top">
                <span className="proj-label">Stack</span>
                <div className="flex flex-wrap gap-2 items-center">
                  {active.iconLists.map((ic) => (
                    <div key={ic.name} className="proj-icon-chip" title={ic.name}>
                      <Image src={ic.image} alt={ic.name} width={14} height={14} className="object-contain" />
                      <span>{ic.name}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-[110px_1fr] gap-4 py-3.5 items-center proj-rule-both">
                <span className="proj-label">Link</span>
                {active.link ? (
                  <ExploreLink href={active.link} className="proj-link--desktop" />
                ) : (
                  <span className="proj-label--faint">Not available</span>
                )}
              </div>
            </div>
          </div>

          {/* Right column — scrolls naturally, provides scroll distance */}
          <div className="flex-1 min-w-0 py-[30vh]">
            <div ref={listRef} className="flex flex-col gap-[clamp(8px,1.4vw,18px)]">
              {projects.map((p, i) => (
                <div
                  key={`row-${i}`}
                  data-active={activeIdx === i}
                  onClick={() => handleRowClick(i)}
                  className="proj-row flex items-center gap-4 cursor-pointer"
                >
                  <span
                    data-active={activeIdx === i}
                    className="proj-row-idx shrink-0"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="proj-title--list">{p.title}</span>
                  <span
                    data-active={activeIdx === i}
                    className="proj-row-arrow ml-auto shrink-0"
                    aria-hidden
                  >
                    →
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
