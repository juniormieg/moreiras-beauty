"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "cn";

import { portfolio } from "@/lib/portfolio";

const SLIDE_INTERVAL_MS = 5000;
const TRANSITION_MS = 900;

export function HeroCarousel() {
  const total = portfolio.length;
  const [current, setCurrent] = useState(0);
  const [next, setNext] = useState(total > 1 ? 1 : 0);
  const [nextLoaded, setNextLoaded] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);

    update();
    query.addEventListener("change", update);

    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (
      total < 2 ||
      paused ||
      reducedMotion ||
      !nextLoaded ||
      isTransitioning
    ) {
      return;
    }

    const timeout = window.setTimeout(
      () => setIsTransitioning(true),
      SLIDE_INTERVAL_MS,
    );

    return () => window.clearTimeout(timeout);
  }, [total, paused, reducedMotion, nextLoaded, isTransitioning]);

  useEffect(() => {
    if (!isTransitioning) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setCurrent(next);
      setNext((next + 1) % total);
      setNextLoaded(false);
      setIsTransitioning(false);
    }, TRANSITION_MS);

    return () => window.clearTimeout(timeout);
  }, [isTransitioning, next, total]);

  if (total === 0) {
    return null;
  }

  const currentSlide = portfolio[current];
  const nextSlide = portfolio[next];
  const hasMultipleSlides = total > 1;

  return (
    <div
      role="region"
      aria-roledescription="carrossel"
      aria-label="Fotos do portfólio"
      className="absolute inset-0"
    >
      <Image
        src={currentSlide.src}
        alt={currentSlide.alt}
        fill
        loading="eager"
        fetchPriority="high"
        sizes="(min-width: 640px) 416px, 90vw"
        className="pointer-events-none object-cover"
      />

      {hasMultipleSlides ? (
        <Image
          key={`next-${next}`}
          src={nextSlide.src}
          alt=""
          aria-hidden="true"
          fill
          loading="eager"
          sizes="(min-width: 640px) 416px, 90vw"
          onLoad={() => setNextLoaded(true)}
          className={cn(
            "pointer-events-none object-cover transition-[opacity,transform] duration-[900ms] ease-out motion-reduce:transition-none",
            isTransitioning
              ? "scale-100 opacity-100"
              : "scale-[1.015] opacity-0",
          )}
        />
      ) : null}

      {hasMultipleSlides && !reducedMotion ? (
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-label={
            paused
              ? "Retomar carrossel de fotos"
              : "Pausar carrossel de fotos"
          }
          aria-pressed={paused}
          className="absolute right-3 bottom-3 z-10 inline-flex size-11 items-center justify-center rounded-full border border-border/70 bg-background/85 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {paused ? (
            <Play className="size-4" aria-hidden="true" />
          ) : (
            <Pause className="size-4" aria-hidden="true" />
          )}
        </button>
      ) : null}
    </div>
  );
}
