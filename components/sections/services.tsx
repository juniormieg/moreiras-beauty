import {
  Baby,
  Brush,
  Church,
  Crown,
  Gem,
  PartyPopper,
  Sparkles,
  Waves,
  type LucideIcon,
} from "lucide-react";

import { ServiceBookButton } from "@/components/service-book-button";
import { formatPrice } from "@/lib/format";
import { services, type ServiceIconName } from "@/lib/services";

const serviceIcons: Record<ServiceIconName, LucideIcon> = {
  gem: Gem,
  sparkles: Sparkles,
  crown: Crown,
  church: Church,
  waves: Waves,
  brush: Brush,
  party: PartyPopper,
  baby: Baby,
};

export function Services() {
  return (
    <section
      id="servicos"
      aria-labelledby="services-title"
      className="scroll-mt-24 border-t border-border/60"
    >
      <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-8 sm:py-20 lg:py-24">
        <div className="max-w-2xl" data-reveal>
          <h2
            id="services-title"
            className="font-heading text-[clamp(2rem,5vw,3.25rem)] leading-[1.08] font-light text-balance text-foreground"
          >
            Serviços
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Maquiagem e penteado para noivas, madrinhas, formaturas e festas.
            Escolha o serviço e já comece o seu agendamento.
          </p>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {services.map((service, index) => {
            const Icon = serviceIcons[service.icon];

            return (
              <li
                key={service.slug}
                data-reveal
                style={{ animationDelay: `${Math.min(index * 55, 330)}ms` }}
              >
                <div className="group flex h-full flex-col rounded-2xl border border-border/80 bg-card p-6 transition-[translate] duration-300 hover:-translate-y-0.5 hover:border-copper/40 hover:shadow-[0_14px_32px_-24px_rgba(43,43,43,0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                  <span className="flex size-11 items-center justify-center rounded-t-arch bg-muted text-copper transition-colors duration-300 group-hover:bg-copper/10 group-hover:text-copper-deep motion-reduce:transition-none">
                    <Icon
                      className="size-5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </span>

                  <h3 className="mt-5 font-heading text-2xl font-medium tracking-tight text-foreground transition-colors duration-300 group-hover:text-copper-deep motion-reduce:transition-none">
                    {service.title}
                  </h3>

                  <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                    {service.shortDescription}
                  </p>

                  <p className="mt-4 text-base font-medium text-foreground">
                    {service.priceFrom ? (
                      <>
                        <span className="text-sm font-normal text-muted-foreground">
                          a partir de{" "}
                        </span>
                        {formatPrice(service.priceCents)}
                      </>
                    ) : (
                      formatPrice(service.priceCents)
                    )}
                  </p>

                  <ServiceBookButton
                    slug={service.slug}
                    serviceTitle={service.title}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
