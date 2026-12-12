"use client";

import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/** Keep native touch scrolling. Buttons also work with keyboards and switch controls. */
export function CardRail({ children, className, label }: { children: ReactNode; className: string; label: string }) {
  const rail = useRef<HTMLDivElement>(null);
  const id = useId();
  const [position, setPosition] = useState({ index: 0, count: 0 });

  useEffect(() => {
    const element = rail.current!;
    const update = () => {
      const cards = element.children;
      if (cards.length < 2 || element.scrollWidth <= element.clientWidth) {
        setPosition({ index: 0, count: 0 });
        return;
      }
      const step = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
      const index = element.scrollLeft + element.clientWidth >= element.scrollWidth - 1
        ? cards.length - 1
        : Math.round(element.scrollLeft / step);
      setPosition({ index, count: cards.length });
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      element.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  function move(delta: number) {
    const element = rail.current!;
    const target = element.children[position.index + delta];
    if (!target) return;
    element.scrollTo({
      left: target.getBoundingClientRect().left - element.children[0].getBoundingClientRect().left,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <>
      <div className={className} id={id} ref={rail} role="region" aria-label={label}>{children}</div>
      {position.count > 1 && (
        <div className="ac-rail-tools">
          <button type="button" className="ac-round-button" aria-controls={id} aria-label={`Previous ${label}`}
            disabled={!position.index} onClick={() => move(-1)}><ArrowLeft aria-hidden="true" /></button>
          <span aria-live="polite" aria-atomic="true">{position.index + 1} / {position.count}</span>
          <button type="button" className="ac-round-button" aria-controls={id} aria-label={`Next ${label}`}
            disabled={position.index === position.count - 1} onClick={() => move(1)}><ArrowRight aria-hidden="true" /></button>
        </div>
      )}
    </>
  );
}

export function MotionStrip({ label, children }: { label: string; children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className="ac-strip" data-paused={paused}>
      {children}
      <button className="ac-round-button" aria-label={`${paused ? "Play" : "Pause"} ${label}`}
        type="button" onClick={() => setPaused(!paused)}>
        {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      </button>
    </div>
  );
}
