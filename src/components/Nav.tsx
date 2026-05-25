"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useMenu } from "./MenuContext";
import { useHeroReady } from "./HeroReadyContext";
//single nav link item
function NavLink({
  label,
  href,
  onClick,
}: {
  label: string;
  href?: string | null;
  onClick?: () => void;
}) {
  const clipRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (clipRef.current) {
      gsap.set(clipRef.current.querySelector(".nl-b"), { y: "100%" });
    }
  }, []);

  function enter() {
    if (!clipRef.current) return;
    gsap.killTweensOf(clipRef.current.children);
    gsap.to(clipRef.current.querySelector(".nl-a"), {
      y: "-100%",
      duration: 0.3,
      ease: "power3.inOut",
    });
    gsap.to(clipRef.current.querySelector(".nl-b"), {
      y: "0%",
      duration: 0.3,
      ease: "power3.inOut",
    });
  }

  function leave() {
    if (!clipRef.current) return;
    gsap.killTweensOf(clipRef.current.children);
    gsap.to(clipRef.current.querySelector(".nl-a"), {
      y: "0%",
      duration: 0.28,
      ease: "power3.inOut",
    });
    gsap.to(clipRef.current.querySelector(".nl-b"), {
      y: "100%",
      duration: 0.28,
      ease: "power3.inOut",
    });
  }

  const inner = (
    <span ref={clipRef} className="nl-clip">
      <span className="nl-a">{label}</span>
      <span className="nl-b" aria-hidden>
        {label}
      </span>
    </span>
  );

  if (href) {
    return (
      <a
        href={href}
        className="nav-link"
        onMouseEnter={enter}
        onMouseLeave={leave}
      >
        {inner}
      </a>
    );
  }
  return (
    <button
      type="button"
      className="nav-link"
      onClick={onClick}
      onMouseEnter={enter}
      onMouseLeave={leave}
    >
      {inner}
    </button>
  );
}
//actuall nav bar
export default function Nav() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const { toggle: toggleMenu, isVisible: isMenuVisible } = useMenu();
  const { ready } = useHeroReady();
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (!ready || !headerRef.current) return;
    gsap.fromTo(
      headerRef.current,
      { autoAlpha: 0, y: -10 },
      { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" },
    );
  }, [ready]);

  function toggleTheme() {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }

  return (
    <header ref={headerRef} className="nav-header fixed inset-x-0 top-0 z-10000 p-3 sm:p-5 mix-blend-difference pointer-events-none">
      <div className="flex items-start justify-between w-full">
        {/* ── Left: brand always visible, dark-mode toggle hidden on mobile ── */}
        <div className="flex items-start gap-[clamp(0.75rem,3.5vw,3rem)] pointer-events-auto">
          <NavLink label="MSTF_" href="/" />
          <span className="hidden sm:contents">
            <NavLink
              label={theme === "light" ? "DARK MODE" : "LIGHT MODE"}
              onClick={toggleTheme}
            />
          </span>
        </div>

        {/* ── Right: MENU always visible, LET'S TALK hidden on mobile ── */}
        <div className="flex items-start gap-[clamp(0.75rem,3.5vw,3rem)] pointer-events-auto">
          <span className="hidden sm:contents">
            <NavLink label="LET'S TALK!" href="#contact" />
          </span>
          <NavLink label={isMenuVisible ? "CLOSE" : "MENU"} onClick={toggleMenu} />
        </div>
      </div>
    </header>
  );
}
