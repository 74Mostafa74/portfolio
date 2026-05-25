"use client";

import React, { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* ── SVG icons ─────────────────────────────────────────────────── */
const icons: Record<string, React.ReactNode> = {
  LinkedIn: (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  ),
  GitHub: (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  ),
  Instagram: (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  ),
};

const COLS = [
  {
    heading: "Social",
    links: [
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/",
        icon: "LinkedIn",
      },
      { label: "GitHub", href: "https://github.com/", icon: "GitHub" },
      {
        label: "Instagram",
        href: "https://www.instagram.com/",
        icon: "Instagram",
      },
    ],
  },
  {
    heading: "Pages",
    links: [
      { label: "Work", href: "#projects", icon: "" },
      { label: "Experience", href: "#resume", icon: "" },
      { label: "Stack", href: "#stack", icon: "" },
    ],
  },
  {
    heading: "Contact",
    links: [
      {
        label: "m.khaled201774@gmail.com",
        href: "mailto:m.khaled201774@gmail.com",
        icon: "",
      },
      { label: "+20 1234 567 890", href: "tel:+201234567890", icon: "" },
    ],
  },
];

/* ── link with GSAP slide-swap hover ───────────────────────────── */
function FooterLink({
  label,
  href,
  icon,
}: {
  label: string;
  href: string;
  icon: string;
}) {
  const clipRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (clipRef.current)
      gsap.set(clipRef.current.querySelector(".fb-lb"), { y: "100%" });
  }, []);

  function enter() {
    if (!clipRef.current) return;
    gsap.killTweensOf(clipRef.current.children);
    gsap.to(clipRef.current.querySelector(".fb-la"), {
      y: "-100%",
      duration: 0.3,
      ease: "power3.inOut",
    });
    gsap.to(clipRef.current.querySelector(".fb-lb"), {
      y: "0%",
      duration: 0.3,
      ease: "power3.inOut",
    });
  }

  function leave() {
    if (!clipRef.current) return;
    gsap.killTweensOf(clipRef.current.children);
    gsap.to(clipRef.current.querySelector(".fb-la"), {
      y: "0%",
      duration: 0.28,
      ease: "power3.inOut",
    });
    gsap.to(clipRef.current.querySelector(".fb-lb"), {
      y: "100%",
      duration: 0.28,
      ease: "power3.inOut",
    });
  }

  const isExternal = href.startsWith("http");

  return (
    <a
      href={href}
      className="fb-link"
      onMouseEnter={enter}
      onMouseLeave={leave}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
    >
      {icon && <span className="fb-link-icon">{icons[icon]}</span>}
      <span ref={clipRef} className="fb-lclip">
        <span className="fb-la">{label}</span>
        <span className="fb-lb" aria-hidden>
          {label}
        </span>
      </span>
    </a>
  );
}

/* ── main banner ────────────────────────────────────────────────── */
export default function FooterBanner() {
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const nameTxtRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cta = ctaRef.current;
    const fill = fillRef.current;
    if (!cta || !fill) return;

    gsap.set(fill, { scaleY: 0, transformOrigin: "bottom center" });

    const tween = gsap.to(fill, {
      scaleY: 1,
      duration: 0.6,
      ease: "power3.inOut",
      paused: true,
    });

    const onEnter = () => tween.play();
    const onLeave = () => tween.reverse();
    cta.addEventListener("mouseenter", onEnter);
    cta.addEventListener("mouseleave", onLeave);

    return () => {
      cta.removeEventListener("mouseenter", onEnter);
      cta.removeEventListener("mouseleave", onLeave);
      tween.kill();
    };
  }, []);

  // Giant name expands on scroll-in
  useLayoutEffect(() => {
    const wrap = nameRef.current;
    const txt = nameTxtRef.current;
    if (!wrap || !txt) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        txt,
        { scaleY: 0.35, opacity: 0.4 },
        {
          scaleY: 1,
          opacity: 1,
          ease: "none",
          transformOrigin: "center bottom",
          scrollTrigger: {
            trigger: wrap,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        },
      );
    }, wrap);
    return () => ctx.revert();
  }, []);

  return (
    <footer className="fb-root">
      <div className="fb-wrap">
        {/* ── CTA card — accent fill sweeps on hover ── */}
        <a
          ref={ctaRef}
          href="mailto:m.khaled201774@gmail.com"
          className="fb-cta"
        >
          <div ref={fillRef} className="fb-cta-fill" aria-hidden="true" />
          <p className="fb-headline">
            <span className="fb-headline-plain">LET&rsquo;S BUILD</span>
            <span className="fb-headline-plain">SOMETHING</span>
            <span className="fb-headline-accent">THAT MATTERS</span>
          </p>
        </a>

        {/* ── Link columns ── */}
        <div className="fb-bottom">
          {COLS.map((col) => (
            <div key={col.heading} className="fb-col">
              <span className="fb-col-heading">{col.heading}</span>
              <ul className="fb-link-list">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <FooterLink
                      label={link.label}
                      href={link.href}
                      icon={link.icon}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="fb-copy-col">
            <p className="fb-copy">
              &copy; {new Date().getFullYear()} Mostafa Khaled
            </p>
          </div>
        </div>
      </div>

      {/* Giant condensed name — expands on scroll */}
      {/* <div ref={nameRef} className="fb-bigname" aria-hidden>
        <span ref={nameTxtRef} className="fb-bigname-txt">MOUSTAFA</span>
      </div> */}
    </footer>
  );
}
