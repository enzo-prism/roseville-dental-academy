"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CircleDollarSign,
  Stethoscope,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Pause,
  Play,
  Star,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { SeasonalHeroGarland } from "@/components/site/seasonal-hero-garland";
import { SeasonalHeroSky } from "@/components/site/seasonal-hero-sky";

export type HeroSlide = {
  alt: string;
  caption: string;
  src: string;
};

type HomeHeroProps = {
  instructorFaces: ReadonlyArray<{ name: string; src: string }>;
  nextClassLabel: string;
  tuition: string;
  rating: string;
  reviewCount: number;
  /** Render the seasonal layer's hero pieces (CSS still gates them by date and scope). */
  seasonal?: boolean;
  slides: readonly HeroSlide[];
};

const AUTOPLAY_MS = 6500;

export function HomeHero({ instructorFaces, nextClassLabel, rating, reviewCount, seasonal = false, slides, tuition }: HomeHeroProps) {
  const [active, setActive] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const media = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const running = inView && !userPaused && !hovered;

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      if (reduced.matches) setUserPaused(true);
    };
    let visible = false;
    const syncVisibility = () => setInView(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncVisibility();
    });
    if (media.current) observer.observe(media.current);
    syncMotion();
    reduced.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  const go = useCallback(
    (index: number) => setActive((index + slides.length) % slides.length),
    [slides.length],
  );

  useEffect(() => {
    if (!running) {
      return;
    }

    const timer = window.setTimeout(() => go(active + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [active, go, running]);

  function select(index: number) {
    setUserPaused(true);
    go(index);
  }

  return (
    <section
      aria-label="Welcome to Roseville Dental Academy"
      className="ac-hero rda-home-hero"
      data-rda-home-hero="true"
    >
      <div aria-hidden="true" className="ac-hero-glow" />
      {seasonal ? <SeasonalHeroSky /> : null}
      <div className="ac-container ac-hero-grid">
        <div className="ac-hero-copy rda-home-hero-copy">
          <Link className="ac-chip ac-hero-chip" href="#schedule">
            <CalendarDays aria-hidden="true" />
            {nextClassLabel}
            <ArrowRight aria-hidden="true" />
          </Link>
          <h1 className="ac-display ac-hero-title">
            Begin Your Career in <em>Dental Assisting</em>
          </h1>
          <p className="ac-lede ac-hero-lede">
            Train hands-on inside a working dental office. Learn in small classes and get help
            with your resume and job applications.
          </p>
          <dl className="ac-program-facts">
            <div><dt><CalendarDays aria-hidden="true" />Program</dt><dd>9 weeks</dd></div>
            <div><dt><Stethoscope aria-hidden="true" />Internship</dt><dd>64 hours</dd></div>
            <div><dt><CircleDollarSign aria-hidden="true" />Tuition</dt><dd>{tuition}</dd></div>
          </dl>
          <div className="ac-hero-actions">
            <a
              className="ac-btn ac-btn-primary ac-btn-lg"
              data-rda-home-hero-signup="true"
              href="#quick-sign-up"
            >
              Ask About Classes
              <ArrowRight aria-hidden="true" data-ac-arrow="" />
            </a>
            <Link className="ac-btn ac-btn-secondary ac-btn-lg" href="/dental-assisting-program">
              <GraduationCap aria-hidden="true" />
              Explore the program
            </Link>
          </div>
          <div className="ac-hero-proof">
            <Link className="ac-hero-proof-item" href="/reviews">
              <span className="ac-hero-rating" aria-hidden="true">
                {rating}
              </span>
              <span className="ac-hero-proof-copy">
                <span aria-hidden="true" className="ac-stars">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star key={index} />
                  ))}
                </span>
                <span>
                  <span className="sr-only">Rated {rating} out of 5 from </span>
                  {reviewCount} Google reviews
                </span>
              </span>
            </Link>
            <Link className="ac-hero-proof-item" href="/meet-the-instructors">
              <span aria-hidden="true" className="ac-avatar-stack">
                {instructorFaces.map((face) => (
                  <Image alt="" height={80} key={face.name} src={face.src} width={80} />
                ))}
              </span>
              <span className="ac-hero-proof-copy">
                <strong>Taught by experienced RDAs</strong>
                <span>Meet the instructors</span>
              </span>
            </Link>
          </div>
        </div>

        <div
          className="ac-hero-media"
          ref={media}
          data-playing={running}
          onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
          onPointerLeave={() => setHovered(false)}
          onFocus={(event) => {
            if (event.target.matches(":focus-visible")) setUserPaused(true);
          }}
          onKeyDown={(event) => {
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
            event.preventDefault();
            select(active + (event.key === "ArrowRight" ? 1 : -1));
          }}
        >
          <div
            aria-label="Academy photos"
            aria-roledescription="carousel"
            className="ac-hero-stage is-interactive"
            data-rda-active-slide={active}
            role="region"
            onTouchStart={({ touches }) => {
              touch.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
            }}
            onTouchCancel={() => { touch.current = null; }}
            onTouchEnd={({ changedTouches }) => {
              if (!touch.current) return;
              const dx = changedTouches[0].clientX - touch.current.x;
              const dy = changedTouches[0].clientY - touch.current.y;
              touch.current = null;
              if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5)) select(active + (dx < 0 ? 1 : -1));
            }}
          >
            {slides.map((slide, index) => {
              const offset = (index - active + slides.length) % slides.length;

              return (
                <figure
                  aria-hidden={offset !== 0}
                  aria-label={`${index + 1} of ${slides.length}`}
                  aria-roledescription="slide"
                  className="ac-hero-slide rda-home-hero-slide"
                  data-offset={offset}
                  key={slide.src}
                >
                  <Image
                    alt={slide.alt}
                    fill
                    priority={index === 0}
                    sizes="(max-width: 760px) 92vw, (max-width: 1216px) 48vw, 564px"
                    src={slide.src}
                  />
                </figure>
              );
            })}
          </div>

          {seasonal ? <SeasonalHeroGarland /> : null}

          <div className="ac-hero-controls">
            <span className="ac-slide-caption" aria-live={userPaused ? "polite" : "off"} aria-atomic="true">
              <span>{String(active + 1).padStart(2, "0")}</span>
              {slides[active].caption}
            </span>
            <button
              aria-label="Previous photo"
              className="ac-round-button"
              data-rda-home-hero-previous="true"
              onClick={() => select(active - 1)}
              type="button"
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <div className="ac-hero-dots">
              {slides.map((slide, index) => (
                <button
                  aria-current={index === active ? "true" : undefined}
                  aria-label={`Show photo ${index + 1}: ${slide.caption}`}
                  className="ac-hero-dot"
                  data-rda-home-hero-control={index}
                  key={slide.src}
                  onClick={() => select(index)}
                  type="button"
                >
                  <span
                    className="ac-hero-dot-fill"
                    data-running={index === active && running ? "true" : undefined}
                    style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                  />
                </button>
              ))}
            </div>
            <button
              aria-label="Next photo"
              className="ac-round-button"
              data-rda-home-hero-next="true"
              onClick={() => select(active + 1)}
              type="button"
            >
              <ChevronRight aria-hidden="true" />
            </button>
            <button
              aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
              className="ac-round-button ac-round-button-quiet"
              onClick={() => setUserPaused((value) => !value)}
              type="button"
            >
              {userPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
