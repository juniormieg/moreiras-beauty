"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300",
        scrolled
          ? "border-border/70 bg-background/95 shadow-sm backdrop-blur-md supports-[backdrop-filter]:bg-background/80"
          : "border-border/60 bg-background",
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 transition-[height] duration-300 sm:px-8",
          scrolled ? "h-14 sm:h-16" : "h-16 sm:h-20",
        )}
      >
        <a
          href="#inicio"
          className="group flex h-11 items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-[1.03] sm:size-11",
              scrolled && "scale-[0.94]",
            )}
          >
            <Image
              src={siteConfig.brand.mark.src}
              alt=""
              width={siteConfig.brand.mark.width}
              height={siteConfig.brand.mark.height}
              loading="eager"
              className="size-full object-contain"
            />
          </span>
          <span
            translate="no"
            className="font-heading text-lg font-medium tracking-tight text-foreground transition-colors group-hover:text-copper-deep sm:text-xl"
          >
            {siteConfig.shortName}
          </span>
        </a>

        <Button asChild>
          <a href="#agendamento">Agendar</a>
        </Button>
      </div>
    </header>
  );
}
