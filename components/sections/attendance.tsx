import Image from "next/image";
import { Snowflake, Sparkles } from "lucide-react";

import { siteConfig } from "@/lib/site-config";

export function Attendance() {
  return (
    <section
      id="atendimento"
      aria-labelledby="attendance-title"
      className="scroll-mt-24 border-t border-border/60"
    >
      <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-8 sm:py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* TODO: trocar a composição pelo foto real do estúdio quando estiver disponível. */}
          <div
            data-reveal
            className="relative mx-auto w-full max-w-[22rem] lg:mx-0 lg:max-w-none"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-4 -top-4 bottom-10 rounded-t-arch border border-copper/20 sm:-inset-x-5 sm:-top-5"
            />

            <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-t-arch bg-muted sm:aspect-[4/5]">
              <div
                aria-hidden="true"
                className="absolute inset-x-8 top-8 bottom-0 rounded-t-arch border border-copper/15"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-16 top-16 bottom-0 rounded-t-arch bg-background/60"
              />

              <Image
                src={siteConfig.brand.mark.src}
                alt=""
                width={siteConfig.brand.mark.width}
                height={siteConfig.brand.mark.height}
                className="relative size-24 object-contain sm:size-28"
              />

              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-border bg-background/95 p-4 backdrop-blur sm:inset-x-5 sm:bottom-5">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-copper">
                    <Snowflake
                      className="size-5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">
                      Ambiente climatizado
                    </p>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Conforto em cada etapa da produção.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div data-reveal>
            <h2
              id="attendance-title"
              className="font-heading text-[clamp(2rem,5vw,3.25rem)] leading-[1.08] font-light text-balance text-foreground"
            >
              Atendimento
            </h2>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              O estúdio fica em {siteConfig.location.label}, em um ambiente
              climatizado, pensado para o seu conforto do início ao fim. Se
              preferir, também atendemos a domicílio, com todo o material
              levado até você.
            </p>

            <div className="mt-8 border-t border-border/60 pt-8">
              <h3 className="font-heading text-2xl font-medium text-foreground sm:text-3xl">
                Produtos que usamos
              </h3>
              <p className="mt-2 max-w-xl text-base leading-relaxed text-muted-foreground">
                Trabalhamos apenas com linhas profissionais, escolhidas pela
                fixação, pelo conforto na pele e pelo resultado nas fotos.
              </p>

              <ul className="mt-5 grid gap-x-6 gap-y-3 rounded-2xl border border-border/80 bg-card p-5 sm:grid-cols-2 sm:p-6">
                {siteConfig.products.map((product) => (
                  <li
                    key={product}
                    className="flex items-center gap-3 text-foreground"
                  >
                    <span
                      aria-hidden="true"
                      className="size-1.5 shrink-0 rounded-full bg-copper"
                    />
                    <span className="font-heading text-lg leading-snug sm:text-xl">
                      {product}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
                <Sparkles
                  className="mt-0.5 size-4 shrink-0 text-copper"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                Uma escolha pensada para durar a noite inteira e aparecer bem em
                cada foto.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border/60 pt-6">
              <span className="text-sm font-medium text-foreground">
                Formas de pagamento
              </span>
              <ul className="flex flex-wrap gap-2">
                {siteConfig.paymentMethods.map((method) => (
                  <li
                    key={method}
                    className="rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground"
                  >
                    {method}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
