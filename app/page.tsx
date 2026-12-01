import { siteConfig } from "@/lib/site-config";

export default function Home() {
  return (
    <main
      id="conteudo"
      className="flex flex-1 items-center justify-center px-6 py-16 sm:py-24"
    >
      <div className="flex w-full max-w-2xl flex-col items-center text-center">
        <div className="flex size-24 items-center justify-center rounded-t-arch border border-copper/25 bg-card sm:size-28">
          <span className="pl-2 font-heading text-4xl font-light tracking-[0.2em] text-copper sm:text-5xl">
            {siteConfig.monogram}
          </span>
        </div>

        <p className="mt-10 text-[0.7rem] font-medium tracking-[0.4em] text-muted-foreground uppercase">
          <span className="block sm:inline">Estúdio de beleza</span>
          <span className="mx-3 hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="block sm:inline">{siteConfig.location.label}</span>
        </p>

        <h1
          translate="no"
          className="mt-4 font-heading text-[clamp(2.5rem,9vw,4.5rem)] leading-[1.05] font-light text-balance text-foreground"
        >
          {siteConfig.name}
        </h1>

        <div className="mt-6 h-px w-16 bg-gold/70" aria-hidden="true" />

        <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
          {siteConfig.tagline}
        </p>
      </div>
    </main>
  );
}
