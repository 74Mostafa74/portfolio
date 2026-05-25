"use client";

import React, { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ReactLogo from "./svg/React";
import NextLogo from "./svg/next";
import TypescriptLogo from "./svg/Typescript";
import NodeLogo from "./svg/node";
import GsapLogo from "./svg/Gsap";
import ThreejsLogo from "./svg/Threejs";
import TailwindLogo from "./svg/Tailwind";
import PostgresqlLogo from "./svg/PostgressSql";
import DockerLogo from "./svg/Docker";
import GraphqlLogo from "./svg/Graphql";
import PixelTrail from "./PixelTrail";

gsap.registerPlugin(Draggable, InertiaPlugin, ScrollTrigger);

/* ---- data ---- */
const TECHS = [
  { id: "react",      name: "React" },
  { id: "nextjs",     name: "Next.js" },
  { id: "typescript", name: "TypeScript" },
  { id: "nodejs",     name: "Node.js" },
  { id: "gsap",       name: "GSAP" },
  { id: "threejs",    name: "Three.js" },
  { id: "tailwind",   name: "Tailwind CSS" },
  { id: "postgresql", name: "PostgreSQL" },
  { id: "docker",     name: "Docker" },
  { id: "graphql",    name: "GraphQL" },
] as const;

type TechId = (typeof TECHS)[number]["id"];

const GRAY = "#8C8C8C";

const BRAND: Record<TechId, string> = {
  react:      "#61DAFB",
  nextjs:     "#000000",
  typescript: "#007ACC",
  nodejs:     "#83CD29",
  gsap:       "#0AE448",
  threejs:    "#000000",
  tailwind:   "#38BDF8",
  postgresql: "#336791",
  docker:     "#3A4D54",
  graphql:    "#E434AA",
};

const LOGOS: Record<TechId, React.ComponentType<{ color?: string }>> = {
  react:      ReactLogo,
  nextjs:     NextLogo,
  typescript: TypescriptLogo,
  nodejs:     NodeLogo,
  gsap:       GsapLogo,
  threejs:    ThreejsLogo,
  tailwind:   TailwindLogo,
  postgresql: PostgresqlLogo,
  docker:     DockerLogo,
  graphql:    GraphqlLogo,
};

const ITEM_W = 200;
const GAP = 24;
const STRIDE = ITEM_W + GAP;
const UNIT = TECHS.length * STRIDE;
const COPIES = 5;

const ALL_ITEMS = Array.from({ length: COPIES }, (_, c) =>
  TECHS.map((t, i) => ({ ...t, uid: `${c}:${i}`, idx: i })),
).flat();

function fmt(n: number) {
  return `(${String(n + 1).padStart(2, "0")})`;
}

/* ---- component ---- */
export default function TechScroller() {
  const sectionRef  = useRef<HTMLElement>(null);
  const textRef     = useRef<HTMLSpanElement>(null);
  const lineRef     = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const draggableRef = useRef<Draggable | null>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const [hoveredId, setHoveredId] = useState<TechId | null>(null);

  const hoveredName = hoveredId
    ? TECHS.find((t) => t.id === hoveredId)?.name ?? null
    : null;

  const onSectionMouseMove = (e: React.MouseEvent) => {
    if (!labelRef.current) return;
    labelRef.current.style.transform = `translate(${e.clientX + 12}px, ${e.clientY - 8}px)`;
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    gsap.set(track, { x: -UNIT * 2 });

    function wrapX() {
      let x = gsap.getProperty(track!, "x") as number;
      let changed = false;
      while (x > -UNIT) { x -= UNIT; changed = true; }
      while (x < -UNIT * (COPIES - 2)) { x += UNIT; changed = true; }
      if (changed) {
        gsap.set(track!, { x });
        draggableRef.current?.update();
      }
    }

    const [d] = Draggable.create(track, {
      type: "x",
      inertia: true,
      cursor: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Cline x1='16' y1='2' x2='16' y2='30' stroke='%23e2502b' stroke-width='2.5' stroke-linecap='round'/%3E%3Cline x1='2' y1='16' x2='30' y2='16' stroke='%23e2502b' stroke-width='2.5' stroke-linecap='round'/%3E%3C/svg%3E\") 16 16, crosshair",
      activeCursor: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Cline x1='16' y1='2' x2='16' y2='30' stroke='%23e2502b' stroke-width='2.5' stroke-linecap='round'/%3E%3Cline x1='2' y1='16' x2='30' y2='16' stroke='%23e2502b' stroke-width='2.5' stroke-linecap='round'/%3E%3C/svg%3E\") 16 16, crosshair",
      onDragStart() { isDragging.current = true; setHoveredId(null); },
      onDrag: wrapX,
      onThrowUpdate: wrapX,
      onDragEnd() { setTimeout(() => { isDragging.current = false; }, 350); },
      onThrowComplete() { isDragging.current = false; },
    });

    draggableRef.current = d;
    return () => { d.kill(); };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const allCards = gsap.utils.toArray<HTMLElement>(".tech-item-outer", section);
    const cards = allCards.slice(TECHS.length * 2, TECHS.length * 3);
    if (!cards.length) return;

    gsap.set(cards, { autoAlpha: 0 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top bottom",
        once: true,
      },
      defaults: { ease: "power3.out" },
    });

    tl.from(textRef.current, { yPercent: 105, duration: 0.7 })
      .from(lineRef.current, { scaleX: 0, transformOrigin: "left center", duration: 0.65, ease: "power2.out" }, "<0.15")
      .set(cards, { autoAlpha: 1 });

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, []);

  useEffect(() => {
    if (!trackRef.current) return;
    trackRef.current.style.cursor = hoveredId
      ? "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Cline x1='16' y1='2' x2='16' y2='30' stroke='%23e2502b' stroke-width='2.5' stroke-linecap='round'/%3E%3Cline x1='2' y1='16' x2='30' y2='16' stroke='%23e2502b' stroke-width='2.5' stroke-linecap='round'/%3E%3C/svg%3E\") 16 16, crosshair"
      : "";
  }, [hoveredId]);

  return (
    <section
      ref={sectionRef}
      className="tech-scroller-section"
      aria-label="Technologies"
      data-hovering={hoveredId !== null ? "true" : "false"}
      onMouseMove={onSectionMouseMove}
    >
      <div className="px-(--pad-page) mb-10 flex items-center gap-5">
        <div className="overflow-hidden">
          <span ref={textRef} className="hero-line--accent text-[32px]! tracking-[0.18em] uppercase text-(--color-ink-muted)">
            Technologies
          </span>
        </div>
        <div ref={lineRef} className="flex-1 h-px bg-(--color-line)" />
      </div>

      <div className="tech-scroller-viewport select-none">
        <div
          ref={trackRef}
          className="flex items-start will-change-transform"
          style={{ width: ALL_ITEMS.length * STRIDE + GAP, paddingLeft: GAP }}
        >
          {ALL_ITEMS.map((item) => {
            const id = item.id as TechId;
            const isHovered = hoveredId === id;
            const dimmed = hoveredId !== null && !isHovered;
            const Logo = LOGOS[id];
            const color = isHovered ? BRAND[id] : GRAY;

            return (
              <div
                key={item.uid}
                className="tech-item-outer"
                data-dimmed={dimmed ? "true" : "false"}
                style={{ width: ITEM_W, marginRight: GAP }}
                onMouseEnter={() => { if (!isDragging.current) setHoveredId(id); }}
                onMouseLeave={() => { if (!isDragging.current) setHoveredId(null); }}
              >
                <p className="tech-item-index">{fmt(item.idx)}</p>
                <div className="tech-item-card">
                  <PixelTrail />
                  <div className="tech-item-logo">
                    <Logo color={color} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div
        ref={labelRef}
        className="tech-cursor-label"
        data-visible={hoveredName !== null ? "true" : "false"}
      >
        {hoveredName}
      </div>
    </section>
  );
}
