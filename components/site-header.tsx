import Image from "next/image";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";

export function SiteHeader() {
  return (
    <header className="border-b border-border/60">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-6 sm:h-20 sm:px-8">
        <a
          href="#inicio"
          className="group flex h-11 items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className="flex size-10 shrink-0 items-center justify-center transition-transform group-hover:scale-[1.03] sm:size-11">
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
