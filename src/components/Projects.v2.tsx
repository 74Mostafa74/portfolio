"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects } from "@/data/projects";

gsap.registerPlugin(ScrollTrigger);

export default function Projects_v2() {
  const sectionRef    = useRef<HTMLElement>(null);
  const wrapRef       = useRef<HTMLDivElement>(null);
  const stackRef      = useRef<HTMLDivElement>(null);
  const eyebrowRef    = useRef<HTMLSpanElement>(null);
  const headlineRef   = useRef<HTMLHeadingElement>(null);
  const headlineCover = useRef<HTMLSpanElement>(null);
  const lineRef       = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const headerCtx = gsap.context(() => {
      const section = sectionRef.current;
      if (!section) return;
      gsap.set(headlineCover.current, { xPercent: 0 });
      gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          endTrigger: headlineRef.current,
          end: "top 15%",
          toggleActions: "play reverse play reverse",
        },
      })
        .from(eyebrowRef.current, { yPercent: 105, duration: 0.65, ease: "power3.out" })
        .to(headlineCover.current, {
          xPercent: 101,
          duration: 1.1,
          ease: "power4.inOut",
        }, "-=0.35")
        .from(lineRef.current, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.65,
          ease: "power2.out",
        }, "-=0.6");
    }, sectionRef);

    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia();

    mm.add("(max-width: 767px)", () => {
      const wrap = wrapRef.current;
      const stack = stackRef.current;
      if (!wrap || !stack) return;

      const count = stack.children.length;
      if (count <= 1) return;

      const cardW = () => wrap.offsetWidth;

      const snapValues = Array.from({ length: count }, (_, i) =>
        i === 0 ? 0 : i === count - 1 ? 1 : i / (count - 1)
      );

      gsap.to(stack, {
        x: () => -(count - 1) * cardW(),
        ease: "none",
        scrollTrigger: {
          trigger: wrap,
          pin: wrap,
          start: "top top",
          end: () => `+=${(count - 1) * cardW()}`,
          scrub: 1,
          invalidateOnRefresh: true,
          refreshPriority: 1,
          snap: {
            snapTo: snapValues,
            duration: { min: 0.2, max: 0.4 },
            ease: "power2.out",
          },
        },
      });

      ScrollTrigger.refresh();
    });

    return () => {
      mm.revert();
      headerCtx.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="pv2-section">
      <div className="pv2-header">
        <div className="overflow-hidden">
          <span ref={eyebrowRef} className="tg-eyebrow block">(02) — SELECTED PROJECTS</span>
        </div>
        <div className="tg-headline-row">
          <span className="tg-headline-wrap">
            <h2 ref={headlineRef} className="tg-headline">Work I&rsquo;m proud of.</h2>
            <span ref={headlineCover} className="tg-headline-cover" aria-hidden />
          </span>
        </div>
        <div ref={lineRef} className="tg-divider" />
      </div>
      <div ref={wrapRef} className="pv2-stack-wrap">
      <div ref={stackRef} className="pv2-stack">
        {projects.map((p, i) => (
          <div
            key={p.id}
            className="pv2-card"
            style={{ top: `calc(var(--header-h) + ${i} * var(--pv2-strip-h))` }}
          >
            {/* Three-column grid */}
            <div className="pv2-grid">

              {/* Col 1 — index */}
              <div className="pv2-col pv2-col-num">
                <span className="pv2-num">{String(i + 1).padStart(2, "0")} /</span>
              </div>

              {/* Col 2 — image */}
              <div className="pv2-col pv2-col-img">
                <div className="pv2-img-wrap">
                  <div className="pv2-img-inner">
                    <Image
                      src={p.img}
                      alt={p.title}
                      width={1600}
                      height={1000}
                      className="pv2-img"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <span className="pv2-mark pv2-mark--tl" aria-hidden />
                  <span className="pv2-mark pv2-mark--tr" aria-hidden />
                  <span className="pv2-mark pv2-mark--bl" aria-hidden />
                  <span className="pv2-mark pv2-mark--br" aria-hidden />
                </div>
              </div>

              {/* Col 3 — content */}
              <div className="pv2-col pv2-col-content">
                <h3 className="pv2-title">{p.title}</h3>
                <span className="pv2-category">{p.category}</span>
                <p className="pv2-des">{p.des}</p>

                <div className="pv2-tech">
                  {p.iconLists.map((ic) => (
                    <span key={ic.name} className="pv2-tech-name">{ic.name}</span>
                  ))}
                </div>

                {p.link ? (
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pv2-btn"
                  >
                    <span>Learn more</span>
                    <span aria-hidden>→</span>
                  </a>
                ) : (
                  <span className="pv2-btn pv2-btn--disabled">
                    <span>Not available</span>
                  </span>
                )}
              </div>

            </div>
          </div>
        ))}
      </div>
      </div>
    </section>
  );
}
