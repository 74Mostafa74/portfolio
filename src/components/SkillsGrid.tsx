"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CATEGORIES } from "@/data/skills";

gsap.registerPlugin(ScrollTrigger);

const CAT_STYLE: Record<string, string> = {
  Languages:  "#93c5fd",
  Frameworks: "#38bdf8",
  Styling:    "#34d399",
  Tools:      "#a78bfa",
  Testing:    "#818cf8",
};

interface SkillItem {
  name: string;
  level: string;
  image?: string;
  category: string;
  accent: string;
}

const ALL_SKILLS: SkillItem[] = CATEGORIES.flatMap((cat) =>
  cat.skills.map((s) => ({
    name:     s.name,
    level:    s.level,
    image:    s.image,
    category: cat.label,
    accent:   CAT_STYLE[cat.label] ?? "#ffffff",
  })),
);

// Two roughly equal rows
const half  = Math.ceil(ALL_SKILLS.length / 2);
const ROW_1 = ALL_SKILLS.slice(0, half);
const ROW_2 = ALL_SKILLS.slice(half);

// Each track renders its skills twice so the loop is seamless
const ROW_1_DOUBLED = [...ROW_1, ...ROW_1];
const ROW_2_DOUBLED = [...ROW_2, ...ROW_2];

export default function SkillsGrid() {
  const sectionRef = useRef<HTMLElement>(null);
  const track1Ref  = useRef<HTMLDivElement>(null);
  const track2Ref  = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Heading clip-up reveal
      gsap.from(".sg-heading-clip .sg-heading", {
        yPercent: 105,
        duration: 0.9,
        ease    : "power3.out",
        scrollTrigger: { trigger: ".sg-heading-clip", start: "top 88%" },
      });

      // Build a marquee for one track
      // travels: number of pixels the track needs to move for one full cycle
      // direction: 1 (left) or -1 (right)
      const buildMarquee = (
        track: HTMLElement | null,
        durationSec: number,
        direction: 1 | -1,
      ) => {
        if (!track) return null;

        // Half the total scrollWidth = one full set's width (track is doubled)
        const cycleWidth = track.scrollWidth / 2;

        // x starts at 0; tween it by ±cycleWidth, and use modifiers + wrap
        // to fold the value back so the loop is seamless and infinite
        const tween = gsap.to(track, {
          x       : direction === 1 ? `-=${cycleWidth}` : `+=${cycleWidth}`,
          duration: durationSec,
          ease    : "none",
          repeat  : -1,
          modifiers: {
            x: gsap.utils.unitize(
              direction === 1
                ? gsap.utils.wrap(-cycleWidth, 0)   // wraps -cycleWidth → 0
                : gsap.utils.wrap(0, cycleWidth),   // wraps 0 → +cycleWidth
            ),
          },
        });

        // Pause when section is offscreen, resume when visible (perf)
        ScrollTrigger.create({
          trigger      : sectionRef.current!,
          start        : "top bottom",
          end          : "bottom top",
          onToggle: (self) => {
            if (self.isActive) tween.play();
            else tween.pause();
          },
        });

        return tween;
      };

      const t1 = buildMarquee(track1Ref.current, 40, 1);   // row 1 → left
      const t2 = buildMarquee(track2Ref.current, 50, -1);  // row 2 → right (slower)

      // Hover slows each row to a crawl (timeScale)
      const wireHover = (
        row: HTMLElement | null,
        tween: gsap.core.Tween | null,
      ) => {
        if (!row || !tween) return;
        const slow = () => gsap.to(tween, { timeScale: 0.15, duration: 0.6 });
        const fast = () => gsap.to(tween, { timeScale: 1,    duration: 0.6 });
        row.addEventListener("mouseenter", slow);
        row.addEventListener("mouseleave", fast);
      };

      wireHover(track1Ref.current?.parentElement ?? null, t1);
      wireHover(track2Ref.current?.parentElement ?? null, t2);
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="sg-section" id="tech">
      {/* Header */}
      <div className="sg-header maxw page-pad">
        <span className="t-micro">TECH STACK</span>
        <div className="sg-heading-clip">
          <h2 className="sg-heading">Skills &amp; Tools</h2>
        </div>
        <p className="sg-subhead">
          The kit I reach for — drag-free, minimal, always evolving.
        </p>
      </div>

      {/* Marquee row 1 — flows leftward */}
      <div className="sg-row">
        <div ref={track1Ref} className="sg-track">
          {ROW_1_DOUBLED.map((sk, i) => (
            <SkillPill key={`r1-${sk.name}-${i}`} skill={sk} />
          ))}
        </div>
      </div>

      {/* Marquee row 2 — flows rightward, slightly slower */}
      <div className="sg-row">
        <div ref={track2Ref} className="sg-track">
          {ROW_2_DOUBLED.map((sk, i) => (
            <SkillPill key={`r2-${sk.name}-${i}`} skill={sk} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────── */

function SkillPill({ skill }: { skill: SkillItem }) {
  return (
    <div
      className="sg-pill"
      style={{ "--c-accent": skill.accent } as React.CSSProperties}
    >
      <span className="sg-pill-img" aria-hidden="true">
        {skill.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={skill.image} alt="" draggable="false" />
        )}
      </span>
      <span className="sg-pill-name">{skill.name}</span>
      <span className="sg-pill-dot" aria-hidden="true" />
      <span className="sg-pill-level">{skill.level}</span>
    </div>
  );
}
