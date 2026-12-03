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
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-t-arch border border-copper/30 bg-card transition-colors group-hover:border-copper/60 sm:size-10"
          >
            <span className="pl-[0.12em] font-heading text-sm tracking-[0.18em] text-copper-deep sm:text-base">
              {siteConfig.monogram}
            </span>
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
