import Image from "next/image";
import { ArrowDown, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { heroImage } from "@/lib/portfolio";
import { siteConfig } from "@/lib/site-config";

export function Hero() {
  return (
    <section id="inicio" aria-labelledby="hero-title" className="scroll-mt-8">
      <div className="mx-auto grid w-full max-w-6xl gap-14 px-6 pt-10 pb-20 sm:px-8 sm:pt-14 sm:pb-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:pt-16 lg:pb-28">
        <div className="max-w-xl">
          <h1
            id="hero-title"
            className="font-heading text-[clamp(2.5rem,7vw,4.25rem)] leading-[1.04] font-light text-balance text-foreground lg:text-[3.5rem] xl:text-[4.25rem]"
          >
            {siteConfig.tagline}
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
            Noivas, madrinhas, formaturas e festas — beleza pensada para durar
            a noite inteira e aparecer bem em cada foto.
          </p>

          <p className="mt-5 text-base leading-relaxed text-foreground">
            <span className="block sm:inline">{siteConfig.attendance.studio}</span>
            <span className="hidden text-muted-foreground sm:inline" aria-hidden="true">
              {" · "}
            </span>
            <span className="block sm:inline">{siteConfig.attendance.home}</span>
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <a href="#agendamento">
                <MessageCircle className="size-4" aria-hidden="true" />
                Agendar pelo WhatsApp
              </a>
            </Button>

            <Button
              asChild
              size="lg"
              variant="outline"
              className="w-full sm:w-auto"
            >
              <a href="#portfolio">
                Ver trabalhos
                <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[26rem] lg:mx-0 lg:justify-self-end">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-4 -top-4 bottom-12 rounded-t-arch border border-copper/20 sm:-inset-x-5 sm:-top-5"
          />

          <div className="relative aspect-[4/5] overflow-hidden rounded-t-arch bg-muted">
            <Image
              src={heroImage.src}
              alt={heroImage.alt}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 640px) 416px, 90vw"
              className="object-cover"
            />
          </div>

          <div
            aria-hidden="true"
            className="absolute -bottom-5 -left-4 flex size-20 items-center justify-center rounded-2xl border border-border bg-background p-3 sm:-bottom-6 sm:-left-6 sm:size-24"
          >
            <Image
              src={siteConfig.brand.mark.src}
              alt=""
              width={siteConfig.brand.mark.width}
              height={siteConfig.brand.mark.height}
              className="size-full object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
