import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <main
      id="conteudo"
      className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center sm:py-32"
    >
      <div
        aria-hidden="true"
        className="flex size-20 items-center justify-center rounded-2xl border border-copper/40 bg-card p-3 sm:size-24"
      >
        <Image
          src={siteConfig.brand.mark.src}
          alt=""
          width={siteConfig.brand.mark.width}
          height={siteConfig.brand.mark.height}
          className="size-full object-contain"
        />
      </div>

      <p className="mt-8 text-xs font-medium tracking-[0.22em] text-copper-deep uppercase">
        Erro 404
      </p>

      <h1 className="mt-4 max-w-xl font-heading text-[clamp(2rem,6vw,3.5rem)] leading-[1.08] font-light text-balance text-foreground">
        Página não encontrada
      </h1>

      <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
        O endereço que você tentou acessar não existe ou foi movido. Que tal
        voltar ao início e conhecer nossos trabalhos?
      </p>

      <Button asChild size="lg" className="mt-8">
        <Link href="/">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar ao início
        </Link>
      </Button>

      <p translate="no" className="mt-12 text-sm text-muted-foreground">
        {siteConfig.shortName} · {siteConfig.location.label}
      </p>
    </main>
  );
}
