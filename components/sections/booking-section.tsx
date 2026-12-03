"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const BookingContent = dynamic(
  () => import("@/components/sections/booking").then((mod) => mod.Booking),
  {
    ssr: false,
  },
);

/**
 * The booking form carries the heaviest client bundle (form, calendar and
 * validation libraries). It sits below the fold, so we only load it when the
 * section gets close to the viewport. The heading, intro and anchor stay in the
 * initial HTML for SEO and navigation.
 */
export function Booking() {
  const [shouldLoad, setShouldLoad] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (shouldLoad) {
      return;
    }

    const target = sectionRef.current;

    if (!target) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      const timeout = window.setTimeout(() => setShouldLoad(true), 0);
      return () => window.clearTimeout(timeout);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <section
      ref={sectionRef}
      id="agendamento"
      aria-labelledby="booking-title"
      aria-busy={shouldLoad ? undefined : true}
      className="scroll-mt-20 border-t border-border/60 bg-muted/35"
    >
      {shouldLoad ? <BookingContent /> : <BookingPlaceholder />}
    </section>
  );
}

function BookingPlaceholder() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-8 sm:py-20 lg:py-24">
      <div className="max-w-2xl">
        <h2
          id="booking-title"
          className="font-heading text-[clamp(2rem,5vw,3.25rem)] leading-[1.08] font-light text-balance text-foreground"
        >
          Agendamento
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Monte o seu pedido em três passos. No fim, tudo é enviado organizado
          para o WhatsApp do estúdio — o horário é confirmado pela profissional.
        </p>
      </div>

      <p role="status" className="sr-only">
        Carregando formulário de agendamento…
      </p>

      <div aria-hidden="true" className="mt-8 space-y-4">
        <div className="h-2 w-40 rounded-full bg-border" />
        <div className="h-64 rounded-2xl border border-border/70 bg-card" />
      </div>
    </div>
  );
}
