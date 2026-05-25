"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import type { CategoryData } from "@/data/skills";

interface SkillsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  category: CategoryData | null;
}

export default function SkillsDrawer({
  isOpen,
  onClose,
  category,
}: SkillsDrawerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const initRef = useRef(false);

  useEffect(() => {
    if (!panelRef.current || !overlayRef.current) return;
    if (!initRef.current) {
      gsap.set(panelRef.current, { y: "100%" });
      gsap.set(overlayRef.current, { autoAlpha: 0 });
      initRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!panelRef.current || !overlayRef.current || !initRef.current) return;
    if (isOpen) {
      gsap.to(panelRef.current, {
        y: "0%",
        duration: 0.58,
        ease: "power4.out",
        overwrite: true,
      });
      gsap.to(overlayRef.current, {
        autoAlpha: 1,
        duration: 0.3,
        overwrite: true,
      });
    } else {
      gsap.to(panelRef.current, {
        y: "100%",
        duration: 0.4,
        ease: "power3.in",
        overwrite: true,
      });
      gsap.to(overlayRef.current, {
        autoAlpha: 0,
        duration: 0.25,
        overwrite: true,
      });
    }
  }, [isOpen]);

  return (
    <div ref={rootRef} className="drawer-root" aria-hidden={!isOpen}>
      <div ref={overlayRef} className="drawer-overlay" onClick={onClose} />

      <div
        ref={panelRef}
        className="drawer-panel"
        data-category={category?.id}
        role="dialog"
        aria-modal="true"
        aria-label={category ? `${category.label} skills` : "Skills"}
      >
        {/* Drag handle + close */}
        <div className="drawer-handle-row">
          <div className="drawer-handle" />
          <button
            className="drawer-close-btn"
            onClick={onClose}
            aria-label="Close drawer"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 3L15 15M15 3L3 15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {category && (
          <div className="drawer-content">
            {/* Header */}
            <div className="drawer-header">
              <span className="drawer-tag">{category.tag}</span>
              <h2 className="drawer-title">{category.label}</h2>
              <p className="drawer-desc">{category.description}</p>
            </div>

            {/* Skills list */}
            <ul className="drawer-skills-list" role="list">
              {category.skills.map((skill) => (
                <li key={skill.name} className="drawer-skill-row">
                  <span className="drawer-skill-name">{skill.name}</span>
                  <span className="drawer-skill-badge" data-level={skill.level}>
                    {skill.level}
                  </span>
                </li>
              ))}
            </ul>

            <p className="drawer-footer-note">
              {category.skills.length} skills in this category
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
