"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const CELL_SIZE = 40;
const GIF_DEFAULT = "/assets/Season 5 Nbc GIF by The Office.gif";
const GIF_HOVER   = "/assets/Season 4 Yes GIF by The Office.gif";

type Contact = { label: string; tag: string; copy?: string; href?: string };

const CONTACTS: Contact[] = [
  { label: "m.khaled201774@gmail.com", tag: "EMAIL",     copy: "m.khaled201774@gmail.com" },
  { label: "+20 1234 567 890",          tag: "PHONE",     copy: "+201234567890" },
  { label: "linkedin.com/in/mostafa",   tag: "LINKEDIN",  href: "https://www.linkedin.com/in/" },
  { label: "github.com/mostafa",        tag: "GITHUB",    href: "https://github.com/" },
  { label: "@mostafa.khaled",           tag: "INSTAGRAM", href: "https://www.instagram.com/" },
];

/* ── single contact row ────────────────────────────────────────── */
function ContactRow({ item }: { item: Contact }) {
  const fbRef = useRef<HTMLSpanElement | null>(null);

  const showCopied = () => {
    const fb = fbRef.current;
    if (!fb) return;
    gsap.killTweensOf(fb);
    gsap.fromTo(fb,
      { autoAlpha: 0, x: -8 },
      { autoAlpha: 1, x: 0, duration: 0.2, ease: "power2.out",
        onComplete: () => gsap.to(fb, { autoAlpha: 0, x: -8, duration: 0.25, ease: "power2.in", delay: 1.2 }) }
    );
  };

  const rowInner = (
    <>
      <span className="fc-row-tag">{item.tag}</span>
      <span className="fc-row-value">{item.label}</span>
      {item.copy && <span ref={fbRef} className="fc-row-copied">copied</span>}
    </>
  );

  if (item.copy) {
    const val = item.copy;
    return (
      <button type="button" className="fc-row" onClick={() => navigator.clipboard.writeText(val).then(showCopied)}>
        {rowInner}
      </button>
    );
  }
  return (
    <a className="fc-row" href={item.href} target="_blank" rel="noopener noreferrer">
      {rowInner}
    </a>
  );
}

/* ── main footer ───────────────────────────────────────────────── */
export default function Footer() {
  const sectionRef  = useRef<HTMLElement | null>(null);
  const gridRef     = useRef<HTMLDivElement | null>(null);
  const clipRef     = useRef<HTMLSpanElement | null>(null);
  const namesRef    = useRef<HTMLSpanElement | null>(null);
  const imgRef      = useRef<HTMLImageElement | null>(null);
  const badgeRef    = useRef<HTMLSpanElement | null>(null);
  const overlayRef  = useRef<HTMLDivElement | null>(null);
  const overlayTl   = useRef<gsap.core.Timeline | null>(null);
  const openRef     = useRef(false);

  /* ── grid ripple ─────────────────────────────────────────────── */
  useEffect(() => {
    const section = sectionRef.current;
    const grid    = gridRef.current;
    if (!section || !grid) return;
    let cols = 0, rows = 0, cells: HTMLDivElement[] = [];
    const build = () => {
      const rect = section.getBoundingClientRect();
      cols = Math.ceil(rect.width  / CELL_SIZE);
      rows = Math.ceil(rect.height / CELL_SIZE);
      grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
      grid.style.gridTemplateRows    = `repeat(${rows}, 1fr)`;
      grid.innerHTML = "";
      cells = [];
      for (let i = 0; i < cols * rows; i++) {
        const cell = document.createElement("div");
        cell.className = "footer-cell";
        grid.appendChild(cell);
        cells.push(cell);
      }
    };
    build();
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = section.getBoundingClientRect();
      const col = Math.floor((e.clientX - rect.left) / CELL_SIZE);
      const row = Math.floor((e.clientY - rect.top)  / CELL_SIZE);
      if (col < 0 || col >= cols || row < 0 || row >= rows) return;
      const cell = cells[row * cols + col];
      if (!cell) return;
      gsap.killTweensOf(cell);
      gsap.fromTo(cell, { autoAlpha: 1 }, { autoAlpha: 0, duration: 1.2, ease: "power2.out" });
    };
    let resizeTimer: number | undefined;
    const onResize = () => { window.clearTimeout(resizeTimer); resizeTimer = window.setTimeout(build, 150); };
    section.addEventListener("pointermove", onMove);
    window.addEventListener("resize", onResize);
    return () => {
      section.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(resizeTimer);
      gsap.killTweensOf(cells);
    };
  }, []);

  /* ── overlay timeline ────────────────────────────────────────── */
  useEffect(() => {
    const ov = overlayRef.current;
    if (!ov) return;
    const rows  = ov.querySelectorAll<HTMLElement>(".fc-row");
    const headline = ov.querySelectorAll<HTMLElement>(".fc-headline-word");
    const close = ov.querySelector<HTMLElement>(".fc-close");
    const photo = ov.querySelector<HTMLElement>(".fc-photo");
    const rule  = ov.querySelector<HTMLElement>(".fc-rule");

    gsap.set(ov,       { autoAlpha: 0 });
    gsap.set(headline, { yPercent: 110 });
    gsap.set(rows,     { yPercent: 60, autoAlpha: 0 });
    gsap.set(close,    { autoAlpha: 0, y: -10 });
    gsap.set(photo,    { autoAlpha: 0, scale: 0.88 });
    gsap.set(rule,     { scaleX: 0, transformOrigin: "left center" });

    const tl = gsap.timeline({ paused: true })
      .to(ov,       { autoAlpha: 1, duration: 0.35, ease: "power2.out" })
      .to(headline, { yPercent: 0,  duration: 0.7,  ease: "power3.out", stagger: 0.08 }, 0.1)
      .to(photo,    { autoAlpha: 1, scale: 1, duration: 0.55, ease: "back.out(1.4)" }, 0.25)
      .to(rule,     { scaleX: 1,   duration: 0.5,  ease: "power3.inOut" }, 0.45)
      .to(rows,     { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out", stagger: 0.07 }, 0.5)
      .to(close,    { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" }, 0.3);

    overlayTl.current = tl;
    return () => { tl.kill(); };
  }, []);

  /* ── quote swap + badge + click ──────────────────────────────── */
  useEffect(() => {
    const clip  = clipRef.current;
    const names = namesRef.current;
    const img   = imgRef.current;
    const badge = badgeRef.current;
    const gif   = sectionRef.current?.querySelector<HTMLElement>(".footer-quote-gif");
    if (!clip || !img || !gif || !badge) return;
    const a = clip.querySelector<HTMLElement>(".fq-a");
    const b = clip.querySelector<HTMLElement>(".fq-b");
    if (!a || !b) return;

    gsap.set(b, { yPercent: 105 });
    gsap.set(badge, { autoAlpha: 0, y: 8, scale: 0.85 });

    const swapIn  = () => {
      gsap.killTweensOf([a, b, names]);
      gsap.to(a, { yPercent: -105, duration: 0.55, ease: "power3.inOut" });
      gsap.to(b, { yPercent: 0,   duration: 0.55, ease: "power3.inOut" });
      gsap.to(names, { autoAlpha: 0, duration: 0.25, ease: "power2.out" });
      img.src = GIF_HOVER;
    };
    const swapOut = () => {
      if (openRef.current) return;
      gsap.killTweensOf([a, b, names]);
      gsap.to(a, { yPercent: 0,   duration: 0.5,  ease: "power3.inOut" });
      gsap.to(b, { yPercent: 105, duration: 0.5,  ease: "power3.inOut" });
      gsap.to(names, { autoAlpha: 1, duration: 0.35, ease: "power2.out", delay: 0.25 });
      img.src = GIF_DEFAULT;
    };
    const showBadge = () => {
      gsap.killTweensOf(badge);
      gsap.to(badge, { autoAlpha: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(1.7)" });
    };
    const hideBadge = () => {
      if (openRef.current) return;
      gsap.killTweensOf(badge);
      gsap.to(badge, { autoAlpha: 0, y: 8, scale: 0.85, duration: 0.2, ease: "power2.in" });
    };

    const nav = document.querySelector<HTMLElement>(".nav-header");

    const section = sectionRef.current;

    const openOverlay  = () => {
      openRef.current = true;
      overlayRef.current?.setAttribute("data-active", "true");
      section?.setAttribute("data-overlay-open", "");
      overlayTl.current?.play();
      if (nav) gsap.to(nav, { autoAlpha: 0, y: -12, duration: 0.25, ease: "power2.in" });
    };
    const closeOverlay = () => {
      openRef.current = false;
      overlayTl.current?.reverse().then(() => {
        overlayRef.current?.removeAttribute("data-active");
        // scroll overlay back to top so next open starts fresh
        if (overlayRef.current) overlayRef.current.scrollTop = 0;
      });
      section?.removeAttribute("data-overlay-open");
      if (nav) gsap.to(nav, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" });
      swapOut();
      hideBadge();
    };

    const mm = gsap.matchMedia();

    mm.add("(hover: hover) and (min-width: 768px)", () => {
      const onEnter = () => { swapIn(); showBadge(); };
      const onLeave = () => { swapOut(); hideBadge(); };
      const onClick = () => openOverlay();

      gif.addEventListener("mouseenter", onEnter);
      gif.addEventListener("mouseleave", onLeave);
      gif.addEventListener("click", onClick);

      // close button inside overlay
      const closeBtn = overlayRef.current?.querySelector<HTMLElement>(".fc-close");
      closeBtn?.addEventListener("click", closeOverlay);

      // ESC key
      const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && openRef.current) closeOverlay(); };
      window.addEventListener("keydown", onKey);

      return () => {
        gif.removeEventListener("mouseenter", onEnter);
        gif.removeEventListener("mouseleave", onLeave);
        gif.removeEventListener("click", onClick);
        closeBtn?.removeEventListener("click", closeOverlay);
        window.removeEventListener("keydown", onKey);
      };
    });

    mm.add("(hover: none), (max-width: 767px)", () => {
      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "+=100%",
        pin: true,
        pinSpacing: true,
        onEnter:     () => { swapIn(); openRef.current = true; overlayTl.current?.play(); },
        onLeaveBack: () => { openRef.current = false; swapOut(); overlayTl.current?.reverse(); },
      });
      return () => st.kill();
    });

    return () => { mm.revert(); sectionRef.current?.removeAttribute("data-overlay-open"); };
  }, []);

  return (
    <footer ref={sectionRef} className="footer-section">
      <div ref={gridRef} className="footer-grid" aria-hidden="true" />

      {/* ── base footer content ─────────────────────────────────── */}
      <div className="footer-content">
        <span className="footer-quote-gif">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={imgRef} className="gif-img" src={GIF_DEFAULT} alt="The Office" />
          <span ref={badgeRef} className="fq-gif-badge" aria-hidden="true">
            <span className="fq-gif-badge-dot" />
            <span className="fq-gif-badge-text">Click to connect</span>
          </span>
        </span>

        <p className="footer-quote-text">
          <span ref={clipRef} className="fq-clip">
            <span className="fq-a">&ldquo;You miss 100% of the shots you don&rsquo;t take.&rdquo;</span>
            <span className="fq-b" aria-hidden="true">so wanna get connect<span className="fq-accent">?</span></span>
          </span>
        </p>

        <span ref={namesRef} className="footer-quote-names">
          <span className="footer-quote-name footer-quote-name--1">— Wayne Gretzky</span>
          <span className="footer-quote-name footer-quote-name--2">— Michael Scott</span>
          <span className="footer-quote-name footer-quote-name--3">— Mostafa Khaled</span>
        </span>
      </div>

      {/* ── fullscreen contact overlay ──────────────────────────── */}
      <div ref={overlayRef} className="fc-overlay" aria-modal="true" role="dialog">
        <button type="button" className="fc-close" aria-label="Close">×</button>

        <div className="fc-overlay-inner">
          {/* big headline with photo inset */}
          <div className="fc-headline" aria-hidden="true">
            <div className="fc-headline-line">
              <span className="fc-headline-clip"><span className="fc-headline-word">LET&rsquo;S WORK</span></span>
            </div>
            <div className="fc-headline-line fc-headline-line--photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="fc-photo" src={GIF_HOVER} alt="" aria-hidden="true" />
              <span className="fc-headline-clip"><span className="fc-headline-word">TOGETHER</span></span>
            </div>
          </div>

          {/* contact rows */}
          <div className="fc-rows">
            <div className="fc-rule" aria-hidden="true" />
            {CONTACTS.map((item) => (
              <ContactRow key={item.tag} item={item} />
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
