"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Observer } from "gsap/Observer";
import { CATEGORIES } from "@/data/skills";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, Observer);
}

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* ─── skill data ──────────────────────────────────────────────────── */

const CAT_STYLE: Record<string, { accent: string; bg: string }> = {
  Languages:  { accent: "#93c5fd", bg: "linear-gradient(145deg,#0d1729 0%,#111f3a 100%)" },
  Frameworks: { accent: "#38bdf8", bg: "linear-gradient(145deg,#071926 0%,#0a2540 100%)" },
  Styling:    { accent: "#34d399", bg: "linear-gradient(145deg,#071a14 0%,#0a2a1e 100%)" },
  Tools:      { accent: "#a78bfa", bg: "linear-gradient(145deg,#130f29 0%,#1e1540 100%)" },
  Testing:    { accent: "#818cf8", bg: "linear-gradient(145deg,#0d0f2e 0%,#131640 100%)" },
};

const ALL_SKILLS = CATEGORIES.flatMap((cat) =>
  cat.skills.map((sk) => ({
    ...sk,
    category: cat.label,
    tag:      cat.tag,
    accent:   CAT_STYLE[cat.label]?.accent ?? "#fff",
    cardBg:   CAT_STYLE[cat.label]?.bg     ?? "#111",
  })),
);

const N    = ALL_SKILLS.length; // 19
const HALF = Math.floor(N / 2); // 9

/* ─── wheel geometry ──────────────────────────────────────────────── */

/*
  Full-circle distribution: 360° / N ≈ 18.95° per card.
  After exactly N steps the wheel returns to its starting position → infinite loop.
*/
const ANGLE_PER = 360 / N;

/*
  BASE_ANGLES: each card's resting angle at wheelAngle = 0.
  Middle card (index 9) lives at 0°; others spread evenly around the circle.
  The gap between card 0 (leftmost) and card 18 (rightmost) equals ANGLE_PER,
  making the distribution perfectly seamless.
*/
const BASE_ANGLES = Array.from({ length: N }, (_, i) => (i - HALF) * ANGLE_PER);

/* normalise any angle to (−180 °, +180 °] */
const wrap180 = gsap.utils.wrap(-180, 180);

/* visibility window — cards beyond ±FADE_DEG are hidden */
const SHOW_DEG = 28;
const FADE_DEG = 46;

/* ─── layout config ───────────────────────────────────────────────── */

interface ArcCfg {
  radius:   number;  // arc radius (px)
  stageH:   number;  // visible stage height (px)
  cardY:    number;  // desired card-CENTER y from stage top (px)
  cardHalf: number;  // half the card's CSS height — must match stylesheet
}

/*
  Card CSS sizes (must match .ag-card and the mobile override):
    desktop → 240 × 300 px  → cardHalf = 150
    mobile  → 165 × 210 px  → cardHalf = 105
*/
const DESK: ArcCfg = { radius: 1800, stageH: 700, cardY: 340, cardHalf: 150 };
const MOB:  ArcCfg = { radius:  950, stageH: 460, cardY: 190, cardHalf: 105 };

/* ─── component ───────────────────────────────────────────────────── */

export default function ArcGallery() {
  const sectionRef  = useRef<HTMLElement>(null);
  const stageRef    = useRef<HTMLDivElement>(null);
  const anchorRef   = useRef<HTMLDivElement>(null);
  const trackRef    = useRef<HTMLDivElement>(null);
  const wrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs    = useRef<(HTMLDivElement | null)[]>([]);

  /* wheelAngle grows without bound — drives infinite rotation */
  const stateRef  = useRef({ angle: 0 });
  const idxRef    = useRef(HALF);                     // which skill is at centre
  const [currentIdx, setCurrentIdx] = useState(HALF);
  const prevRef   = useRef<() => void>(() => {});
  const nextRef   = useRef<() => void>(() => {});

  useIsoLayoutEffect(() => {
    const wrappers = wrapperRefs.current.filter(Boolean) as HTMLDivElement[];
    const cards    = cardRefs.current.filter(Boolean) as HTMLDivElement[];
    const state    = stateRef.current;

    /* ── quickSetters ─────────────────────────────────────────────── */
    const rotSet   = wrappers.map((w) => gsap.quickSetter(w, "rotation", "deg"));
    const alphaSet = wrappers.map((w) => gsap.quickSetter(w, "autoAlpha"));
    const zSet     = wrappers.map((w) => gsap.quickSetter(w, "zIndex"));
    /* card y is updated every frame to keep all cards at the same height */
    const cardYSet = cards.map((c)  => gsap.quickSetter(c, "y", "px"));

    /* ── updateWheel ──────────────────────────────────────────────── */
    /*
      Y-levelling:
        In wrapper-space the card centre is at (0, cardY_value + cardHalf).
        After the wrapper rotates by θ, its y coordinate in anchor-space becomes:
            (cardY_value + cardHalf) · cos θ
        We want this to always equal  −radius  (fixed height above anchor), so:
            cardY_value = −radius / cos θ  −  cardHalf
        This eliminates the vertical drop at the arc edges, placing every
        visible card at the same height on screen.
    */
    let activeCfg = DESK;
    const updateWheel = () => {
      const cfg = activeCfg;
      wrappers.forEach((_, i) => {
        const normRot = wrap180(BASE_ANGLES[i] + state.angle);
        const absRot  = Math.abs(normRot);
        const alpha   =
          absRot > FADE_DEG ? 0 :
          absRot > SHOW_DEG ? 1 - (absRot - SHOW_DEG) / (FADE_DEG - SHOW_DEG) : 1;

        rotSet[i](normRot);
        zSet[i](Math.round(100 - absRot));
        alphaSet[i](alpha);

        /* Y-levelling — skip cards that are essentially hidden */
        if (alpha > 0) {
          const cosθ = Math.cos(normRot * (Math.PI / 180));
          /* clamp away from zero to avoid extreme values near ±90° */
          const safeCos = cosθ > 0 ? Math.max(cosθ, 0.1) : Math.min(cosθ, -0.1);
          cardYSet[i](-cfg.radius / safeCos - cfg.cardHalf);
        }
      });
    };

    /* ── step navigation (always exactly one card, infinite loop) ─── */
    const step = (dir: 1 | -1) => {
      const newIdx = ((idxRef.current + dir + N) % N);
      idxRef.current = newIdx;
      setCurrentIdx(newIdx);

      const newAngle = state.angle - dir * ANGLE_PER;
      gsap.killTweensOf(state);
      gsap.to(state, {
        angle:    newAngle,
        duration: 0.75,
        ease:     "power3.inOut",
        onUpdate: updateWheel,
      });
    };

    prevRef.current = () => step(-1);
    nextRef.current = () => step(1);

    /* ── apply breakpoint layout ─────────────────────────────────── */
    const applyLayout = (cfg: ArcCfg) => {
      activeCfg = cfg;

      if (stageRef.current) stageRef.current.style.height = `${cfg.stageH}px`;

      /*
        Anchor: placed at (cardY + radius) from stage top so that
        card centres, when Y-levelled, land exactly at cardY.
      */
      if (anchorRef.current) {
        anchorRef.current.style.top = `${cfg.cardY + cfg.radius}px`;
      }

      /* Horizontal track line — sits at card-centre height */
      if (trackRef.current) {
        trackRef.current.style.top = `${cfg.cardY}px`;
      }

      /*
        Set each card's initial y to the Y-levelled position for its base angle.
        xPercent: −50 centres the card horizontally on the wrapper origin.
      */
      cards.forEach((card, i) => {
        const cosθ = Math.cos(BASE_ANGLES[i] * (Math.PI / 180));
        const safeCos = cosθ > 0 ? Math.max(cosθ, 0.1) : Math.min(cosθ, -0.1);
        gsap.set(card, {
          xPercent: -50,
          y: -cfg.radius / safeCos - cfg.cardHalf,
        });
      });
    };

    /* ── responsive matchMedia ────────────────────────────────────── */
    const mm = gsap.matchMedia();

    mm.add(
      { desktop: "(min-width: 640px)", mobile: "(max-width: 639px)" },
      (ctx) => {
        const { desktop } = ctx.conditions!;
        const cfg = desktop ? DESK : MOB;

        applyLayout(cfg);

        /* Initial render at the levelled positions */
        updateWheel();
        gsap.set(wrappers, { autoAlpha: 0 });

        /* ── Entrance fan-in ──────────────────────────────────────── */
        const entranceTl = gsap.timeline({
          scrollTrigger: { trigger: sectionRef.current, start: "top 70%", once: true },
        });

        wrappers.forEach((wrapper, i) => {
          const absBase = Math.abs(BASE_ANGLES[i]);
          if (absBase > FADE_DEG) return; // skip cards that start hidden
          entranceTl.to(
            wrapper,
            { autoAlpha: absBase > SHOW_DEG ? 0 : 1, duration: 1.4, ease: "power4.out" },
            i * 0.04,
          );
        });

        /* ── Touch swipe — one card per swipe ────────────────────── */
        const obs = Observer.create({
          target:      stageRef.current!,
          type:        "touch",
          dragMinimum: 50,
          onDragEnd:   (self) => {
            if      (self.deltaX < -50) step(1);
            else if (self.deltaX >  50) step(-1);
          },
        });

        return () => {
          obs.kill();
          gsap.killTweensOf(state);
          if (stageRef.current)  stageRef.current.style.height = "";
          if (anchorRef.current) anchorRef.current.style.top   = "";
          if (trackRef.current)  trackRef.current.style.top    = "";
        };
      },
    );

    /* ── Heading reveal ───────────────────────────────────────────── */
    const headCtx = gsap.context(() => {
      gsap.from(".ag-heading", {
        yPercent: 105,
        duration: 0.9,
        ease:     "power3.out",
        scrollTrigger: { trigger: ".ag-heading-clip", start: "top 88%" },
      });
    }, sectionRef);

    /* ── Keyboard navigation ──────────────────────────────────────── */
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft")  step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      headCtx.revert();
      mm.revert();
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const skill = ALL_SKILLS[currentIdx];

  return (
    <section ref={sectionRef} className="ag-section" id="tech">

      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="ag-header maxw page-pad">
        <span className="t-micro">TECH STACK</span>
        <div className="ag-heading-clip">
          <h2 className="ag-heading">Skills &amp; Tools</h2>
        </div>
        <p className="ag-subhead">{N} technologies.</p>
      </div>

      {/* ── Stage ───────────────────────────────────────────────── */}
      <div ref={stageRef} className="ag-stage" role="region" aria-label="Skills carousel">

        {/* Horizontal dashed track line — sits at card-centre height */}
        <div ref={trackRef} className="ag-track-line" aria-hidden="true" />

        {/*
          Anchor: zero-size div deep below stage top.
          All wrappers live here; GSAP rotates each one.
        */}
        <div ref={anchorRef} className="ag-anchor">
          {ALL_SKILLS.map((sk, i) => (
            <div
              key={`${sk.name}-${i}`}
              ref={(el) => { wrapperRefs.current[i] = el; }}
              className="ag-wrapper"
            >
              <div
                ref={(el) => { cardRefs.current[i] = el; }}
                className="ag-card"
                style={{ background: sk.cardBg, "--c-accent": sk.accent } as React.CSSProperties}
                aria-label={sk.name}
              >
                <div className="ag-card-top">
                  <span className="ag-cat-tag">{sk.tag}</span>
                  <span className="ag-card-star" aria-hidden="true">✦</span>
                </div>

                <div className="ag-logo-wrap">
                  {sk.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={sk.image} alt="" aria-hidden="true" className="ag-logo" draggable="false" />
                  ) : (
                    <span className="ag-logo-fallback" aria-hidden="true" />
                  )}
                </div>

                <div className="ag-card-footer">
                  <h3 className="ag-name">{sk.name}</h3>
                  <span className="ag-level" data-level={sk.level}>{sk.level}</span>
                </div>

                <span className="stc-glow" aria-hidden="true" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Carousel nav ────────────────────────────────────────── */}
      <div className="ag-nav maxw page-pad">
        <button
          className="ag-nav-btn"
          onClick={() => prevRef.current()}
          aria-label="Previous skill"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        <div className="ag-nav-info" aria-live="polite">
          <span className="ag-nav-count t-micro">
            {String(currentIdx + 1).padStart(2, "0")}&thinsp;/&thinsp;{String(N).padStart(2, "0")}
          </span>
          <span className="ag-nav-name">{skill.name}</span>
          <span className="ag-nav-cat t-micro">{skill.category}</span>
        </div>

        <button
          className="ag-nav-btn"
          onClick={() => nextRef.current()}
          aria-label="Next skill"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M7.5 5L12.5 10L7.5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

    </section>
  );
}
