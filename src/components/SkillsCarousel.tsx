"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import { gsap } from "gsap";
import { Observer } from "gsap/Observer";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { CATEGORIES } from "@/data/skills";

if (typeof window !== "undefined") {
  gsap.registerPlugin(Observer, InertiaPlugin);
}

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const CAT_STYLE: Record<string, { accent: string; bg: string }> = {
  Languages:  { accent: "#93c5fd", bg: "linear-gradient(145deg,#0d1729 0%,#111f3a 100%)" },
  Frameworks: { accent: "#38bdf8", bg: "linear-gradient(145deg,#071926 0%,#0a2540 100%)" },
  Styling:    { accent: "#34d399", bg: "linear-gradient(145deg,#071a14 0%,#0a2a1e 100%)" },
  Tools:      { accent: "#a78bfa", bg: "linear-gradient(145deg,#130f29 0%,#1e1540 100%)" },
  Testing:    { accent: "#818cf8", bg: "linear-gradient(145deg,#0d0f2e 0%,#131640 100%)" },
};

const ALL_SKILLS = CATEGORIES.flatMap((cat) =>
  cat.skills.map((skill) => ({
    ...skill,
    category: cat.label,
    tag:      cat.tag,
    accent:   CAT_STYLE[cat.label]?.accent ?? "#ffffff",
    cardBg:   CAT_STYLE[cat.label]?.bg     ?? "linear-gradient(145deg,#111 0%,#1a1a1a 100%)",
  })),
);

const N            = ALL_SKILLS.length;
const ANGLE_PER    = 360 / N;
const RADIUS       = 2100;             // bigger circle = wider gap between cards (no overlap)
const Y_FACTOR     = 0.88;
const Y_OFFSET     = -200;             // shift fan up so it sits centered in the stage
const ROT_MULT     = 0.6;
const VISIBLE_DEG  = 2.5 * ANGLE_PER;
const DRAG_FACTOR  = 0.3;              // px → deg during drag (kept for when we re-enable)
const WHEEL_FACTOR = 0.3;
const AUTO_SPIN_SECONDS = 80;          // seconds for one full auto-rotation

export default function SkillsCarousel() {
  const stageRef    = useRef<HTMLDivElement>(null);
  const zoneRef     = useRef<HTMLDivElement>(null);
  const cardsRef    = useRef<(HTMLDivElement | null)[]>([]);
  const stateRef    = useRef({ wheelAngle: 0 });
  const draggingRef = useRef(false);
  const layoutFnRef = useRef<() => void>(() => {});

  const [active, setActive]         = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  useIsoLayoutEffect(() => {
    const state      = stateRef.current;
    const snapToSlot = gsap.utils.snap(ANGLE_PER);

    const ctx = gsap.context(() => {
      // ── render ───────────────────────────────────────────────────────
      const layout = () => {
        const wheelAngle = state.wheelAngle;
        cardsRef.current.forEach((card, i) => {
          if (!card) return;
          const angle    = gsap.utils.wrap(-180, 180, i * ANGLE_PER + wheelAngle);
          const absAngle = Math.abs(angle);

          if (absAngle > VISIBLE_DEG) {
            gsap.set(card, { autoAlpha: 0, zIndex: 0 });
            return;
          }

          const rad = angle * (Math.PI / 180);

          gsap.set(card, {
            xPercent : -50,
            yPercent : -50,
            x        : Math.sin(rad) * RADIUS,
            y        : (1 - Math.cos(rad)) * RADIUS * Y_FACTOR + Y_OFFSET,
            rotation : angle * ROT_MULT,
            scale    : 1,                 // uniform scale — no center pop
            autoAlpha: 1,                 // uniform opacity — every visible card fully opaque
            zIndex   : Math.round(100 - absAngle),
          });
        });

        const idx = ((Math.round(-wheelAngle / ANGLE_PER) % N) + N) % N;
        setActive(idx);
      };
      layoutFnRef.current = layout;

      // ── one tween, retargeted on every drag/wheel event ──────────────
      const angleTo = gsap.quickTo(state, "wheelAngle", {
        duration: 0.5,
        ease    : "power3.out",
        onUpdate: layout,
      });

      // ── unified drag + wheel + touch input ───────────────────────────
      let pressAngle = 0;

      Observer.create({
        target        : zoneRef.current!,
        type          : "wheel,touch,pointer",
        dragMinimum   : 4,
        preventDefault: false,

        onPress: () => {
          gsap.killTweensOf(state);
          pressAngle          = state.wheelAngle;
          draggingRef.current = false;
        },

        onDrag: (self) => {
          draggingRef.current = true;
          setIsDragging(true);
          angleTo(pressAngle + self.deltaX * DRAG_FACTOR);
        },

        onWheel: (self) => {
          if (Math.abs(self.deltaX) > Math.abs(self.deltaY)) {
            angleTo(state.wheelAngle - self.deltaX * WHEEL_FACTOR);
          }
        },

        onDragEnd: (self) => {
          gsap.to(state, {
            inertia: {
              wheelAngle: {
                velocity: self.velocityX * DRAG_FACTOR,
                end     : (raw: number) => snapToSlot(raw),
              },
            },
            onUpdate : layout,
            onComplete: () => setIsDragging(false),
          });

          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              draggingRef.current = false;
            }),
          );
        },
      });

      layout(); // initial paint
    }, stageRef);

    return () => ctx.revert();
  }, []);

  // click-to-jump
  const goTo = useCallback((targetIdx: number) => {
    if (draggingRef.current) return;
    const state      = stateRef.current;
    const targetBase = -targetIdx * ANGLE_PER;
    const target =
      targetBase + Math.round((state.wheelAngle - targetBase) / 360) * 360;

    gsap.killTweensOf(state);
    gsap.to(state, {
      wheelAngle: target,
      duration  : 0.7,
      ease      : "power3.out",
      onUpdate  : () => layoutFnRef.current(),
    });
  }, []);

  const skill = ALL_SKILLS[active];

  return (
    <section className="skills-section" id="tech">

      <div ref={zoneRef} className="skills-zone">

        {/* ── Stage with cards ──────────────────────────────────────── */}
        <div
          ref={stageRef}
          className="skills-arc-stage"
          role="region"
          aria-label="Skills carousel"
        >
          {ALL_SKILLS.map((sk, i) => (
            <div
              key={sk.name}
              ref={(el) => { cardsRef.current[i] = el; }}
              className="stc-card"
              data-active={i === active}
              style={
                {
                  "--c-accent": sk.accent,
                  "--c-bg":     sk.cardBg,
                } as React.CSSProperties
              }
              onClick={() => goTo(i)}
              role="button"
              tabIndex={i === active ? 0 : -1}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  goTo(i);
                }
              }}
              aria-label={sk.name}
              aria-current={i === active ? "true" : undefined}
            >
              <div className="stc-top">
                <span className="stc-tag">{sk.tag}</span>
                <span className="stc-star" aria-hidden="true">✦</span>
              </div>

              <div className="stc-logo-wrap">
                {sk.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={sk.image}
                    alt=""
                    aria-hidden="true"
                    className="stc-logo"
                    draggable="false"
                  />
                ) : (
                  <span className="stc-logo-fallback" aria-hidden="true" />
                )}
              </div>

              <div className="stc-footer">
                <h3 className="stc-name">{sk.name}</h3>
                <span className="stc-level" data-level={sk.level}>
                  {sk.level}
                </span>
              </div>

              <span className="stc-glow" aria-hidden="true" />
            </div>
          ))}
        </div>

        {/* ── Arc track: ruler line + dots + Drag pill ─────────────── */}
        <div className="skills-arc-track maxw page-pad">
          <span className="arc-track-ruler" />
          <span className="arc-track-dot" />
          <span className="arc-track-pill">Drag</span>
          <span className="arc-track-dot" />
          <span className="arc-track-ruler" />
        </div>
      </div>

      {/* ── Title revealed during drag, positioned UNDER the cards ── */}
      <div
        className="skills-title-reveal maxw page-pad"
        data-active={isDragging}
        aria-hidden={!isDragging}
      >
        <span className="t-micro">TECH STACK</span>
        <h2 className="skills-heading">Skills &amp; Tools</h2>
      </div>

      {/* Counter + active card name */}
      <div className="skills-counter maxw page-pad" aria-live="polite">
        <span className="skills-counter-num t-micro">
          {String(active + 1).padStart(2, "0")}&thinsp;/&thinsp;
          {String(N).padStart(2, "0")}
        </span>
        <span className="skills-counter-name">{skill.name}</span>
      </div>
    </section>
  );
}
