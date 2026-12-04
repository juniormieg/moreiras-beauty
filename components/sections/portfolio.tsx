"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { AtSign, Maximize2 } from "lucide-react";
import { cn } from "cn";

import { PortfolioLightbox } from "@/components/portfolio-lightbox";
import { Button } from "@/components/ui/button";
import {
  portfolio,
  portfolioCategories,
  type PortfolioCategory,
} from "@/lib/portfolio";
import { siteConfig } from "@/lib/site-config";

type FilterValue = "all" | PortfolioCategory;

const filters: { value: FilterValue; label: string }[] = [
  { value: "all", label: "Todos" },
  ...portfolioCategories,
];

function getCategoryLabel(category: PortfolioCategory): string {
  return (
    portfolioCategories.find((option) => option.value === category)?.label ??
    category
  );
}

export function Portfolio() {
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const visibleItems = useMemo(
    () =>
      activeFilter === "all"
        ? portfolio
        : portfolio.filter((item) => item.category === activeFilter),
    [activeFilter],
  );

  function handleFilterChange(value: FilterValue) {
    setActiveFilter(value);
    setActiveIndex(null);
  }

  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-title"
      className="scroll-mt-24 border-t border-border/60"
    >
      <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-8 sm:py-20 lg:py-24">
        <div className="max-w-2xl" data-reveal>
          <h2
            id="portfolio-title"
            className="font-heading text-[clamp(2rem,5vw,3.25rem)] leading-[1.08] font-light text-balance text-foreground"
          >
            Portfólio
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Um pouco do que já saiu do estúdio: maquiagem e penteado para
            noivas, madrinhas, formaturas, waves e festas.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filtrar trabalhos por categoria"
          data-reveal
          className="mt-8 flex flex-wrap gap-2 sm:mt-10 sm:gap-1.5"
        >
          {filters.map((filter) => {
            const isActive = activeFilter === filter.value;

            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => handleFilterChange(filter.value)}
                aria-pressed={isActive}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm font-medium transition-[scale] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] motion-reduce:active:scale-100 sm:px-3.5 sm:text-base",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:border-copper/50 hover:text-copper-deep",
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <p role="status" aria-live="polite" className="sr-only">
          {visibleItems.length}{" "}
          {visibleItems.length === 1 ? "trabalho" : "trabalhos"}
          {activeFilter === "all"
            ? " no portfólio"
            : ` em ${getCategoryLabel(activeFilter)}`}
        </p>

        {visibleItems.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-border/80 bg-card p-6 text-base text-muted-foreground">
            Nenhum trabalho nesta categoria por enquanto.
          </p>
        ) : (
          <ul
            key={activeFilter}
            className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"
          >
            {visibleItems.map((item, index) => (
              <li
                key={item.src}
                data-reveal
                style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
              >
                <button
                  type="button"
                  onClick={(event) => {
                    triggerRef.current = event.currentTarget;
                    setActiveIndex(index);
                  }}
                  aria-haspopup="dialog"
                  aria-label={`Ampliar foto: ${item.alt}`}
                  className="group relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-t-3xl rounded-b-lg bg-muted ring-1 ring-foreground/5 hover:ring-2 hover:ring-copper/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-2 bottom-2 flex size-8 items-center justify-center rounded-full bg-background/85 text-foreground transition-colors group-hover:bg-background"
                  >
                    <Maximize2 className="size-3.5" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-12 flex justify-center sm:mt-14">
          <Button asChild variant="outline" size="lg">
            <a
              href={siteConfig.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <AtSign className="size-4" aria-hidden="true" />
              Ver mais no Instagram
            </a>
          </Button>
        </div>
      </div>

      <PortfolioLightbox
        items={visibleItems}
        index={activeIndex}
        onClose={() => setActiveIndex(null)}
        onIndexChange={setActiveIndex}
        onRestoreFocus={() => triggerRef.current?.focus()}
      />
    </section>
  );
}
