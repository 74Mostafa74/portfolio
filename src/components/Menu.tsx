"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useMenu } from "./MenuContext";

const LEFT_ITEMS = [
  {
    label: "Who Am I",
    index: "01",
    href: "#about",
    img: "/assets/Thinking%20Think.gif",
  },
  {
    label: "Tech Stack",
    index: "02",
    href: "#tech",
    img: "/assets/techstack.gif",
  },
  {
    label: "Experiences",
    index: "03",
    href: "#exp",
    img: "/assets/experience.gif",
  },
];
const RIGHT_ITEMS = [
  {
    label: "Projects",
    index: "04",
    href: "#projects",
    img: "/assets/projects.gif",
  },
  {
    label: "Contact",
    index: "05",
    href: "#contact",
    img: "/assets/contact.gif",
  },
];
const ALL_ITEMS = [...LEFT_ITEMS, ...RIGHT_ITEMS];
// a helper funcion to get whet is the active section when open the menu to  apply the pull animation on it
//TODO:maybe do a tracker in each section and save it in shared store or local storage
function pickActiveSection(): Element | null {
  const candidates = document.querySelectorAll<HTMLElement>("main > *");
  if (!candidates.length) return null;
  const vh = window.innerHeight;
  let best: HTMLElement | null = null;
  let bestVisible = -1;
  candidates.forEach((el) => {
    const r = el.getBoundingClientRect();
    const visible = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
    if (visible > bestVisible) {
      bestVisible = visible;
      best = el;
    }
  });
  return best;
}

export default function Menu() {
  const { isOpen, close, setVisible } = useMenu();
  const visibilityCallRef = useRef<gsap.core.Tween | null>(null);
  const rootRef = useRef<HTMLDivElement>(null); //the whole menu section
  const paperRef = useRef<HTMLDivElement>(null); // the menu  wrapper in the second level in the menu it still contain all the content
  const imgRefs = useRef<(HTMLDivElement | null)[]>([]); // meme images beside menu items
  const tlRef = useRef<gsap.core.Timeline | null>(null); //timeline refrence
  const sectionTweenRef = useRef<gsap.core.Tween | null>(null); // tween refrence (it capture an animation)

  useEffect(() => {
    if (!rootRef.current || !paperRef.current) return;
    const ctx = gsap.context(() => {
      gsap.set(paperRef.current, {
        xPercent: 110,
        yPercent: -110,
        rotation: 15,
        transformOrigin: "top right",
      });
      paperRef.current!.classList.add("gsap-ready");
      gsap.set(".mi-text", { yPercent: 115 });
      gsap.set(".mi-rule", { scaleX: 0, transformOrigin: "left center" });

      const tl = gsap.timeline({ paused: true });

      tl.to(
        paperRef.current,
        {
          xPercent: 0,
          yPercent: 0,
          rotation: 0,
          duration: 1,
          ease: "power3.inOut",
        },
        0,
      )
        .to(
          ".mi-text",
          {
            yPercent: 0,
            duration: 1.05,
            ease: "power4.out",
            stagger: 0.075,
          },
          ">-0.05",
        )
        .to(
          ".mi-rule",
          {
            scaleX: 1,
            duration: 0.6,
            ease: "power3.out",
            stagger: 0.06,
          },
          "<0.1",
        );

      tlRef.current = tl;
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;

    if (isOpen) {
      const target = pickActiveSection();
      sectionTweenRef.current?.kill();
      if (target) {
        gsap.set(target, { transformOrigin: "100% 0%" });
        sectionTweenRef.current = gsap.to(target, {
          scale: 0.6,
          xPercent: 25,
          yPercent: -15,
          rotation: 8,
          duration: 1,
          ease: "power3.inOut",
        });
      }
      visibilityCallRef.current?.kill();
      tl.play();
    } else {
      tl.reverse();
      sectionTweenRef.current?.reverse();
      // Flip label back when the paper has visually left the screen,
      // before the full timeline (text/rules) finishes reversing.
      visibilityCallRef.current?.kill();
      visibilityCallRef.current = gsap.delayedCall(0.75, () => setVisible(false));
    }
  }, [isOpen]);

  // Lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  function onEnter(i: number) {
    const el = imgRefs.current[i];
    if (!el) return;
    const capPx = el.getBoundingClientRect().height || el.offsetHeight;
    const targetW = capPx > 0 ? capPx * (12 / 7) : 160;
    gsap.killTweensOf(el);
    gsap.to(el, {
      width: targetW,
      marginRight: "0.1em",
      duration: 0.85,
      ease: "power2.inOut",
    });
  }

  function onLeave(i: number) {
    const el = imgRefs.current[i];
    if (!el) return;
    gsap.killTweensOf(el);
    gsap.to(el, {
      width: 0,
      marginRight: 0,
      duration: 0.65,
      ease: "power2.inOut",
    });
  }

  function renderItem(item: (typeof ALL_ITEMS)[number], globalIdx: number) {
    return (
      <li key={globalIdx} className="mi-item mi-size leading-none">
        <div className="mi-rule" />
        <div className="mi-clip">
          <a
            href={item.href}
            onClick={close}
            className="mi-text mi-font flex items-center"
            onMouseEnter={() => onEnter(globalIdx)}
            onMouseLeave={() => onLeave(globalIdx)}
          >
            <div
              ref={(el) => {
                if (el) imgRefs.current[globalIdx] = el;
              }}
              className="mi-img mt-3"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.img}
                alt={item.label}
                className="w-full h-full object-cover block"
              />
            </div>
            <span className="flex-1 whitespace-nowrap">{item.label}</span>
            <span className="mi-idx">{item.index}</span>
          </a>
        </div>
      </li>
    );
  }

  return (
    <div
      ref={rootRef}
      className="menu-root"
      data-open={isOpen}
      aria-hidden={!isOpen}
    >
      <div ref={paperRef} className="menu-paper">
        <nav className="min-h-dvh flex flex-col justify-center pt-24 pb-16 page-pad  text-(--ink)">
          <div className="menu-grid">
            <ul className="list-none m-0 p-0">
              {LEFT_ITEMS.map((item, i) => renderItem(item, i))}
              <li className="mi-rule" aria-hidden="true" />
            </ul>
            <ul className="list-none m-0 p-0">
              {RIGHT_ITEMS.map((item, i) =>
                renderItem(item, LEFT_ITEMS.length + i),
              )}
              <li className="mi-rule" aria-hidden="true" />
            </ul>
          </div>
        </nav>
      </div>
    </div>
  );
}
