import type { Metadata } from "next";
import { BookingProvider } from "@/components/booking-context";
import { Attendance } from "@/components/sections/attendance";
import { Booking } from "@/components/sections/booking-section";
import { Hero } from "@/components/sections/hero";
import { Portfolio } from "@/components/sections/portfolio";
import { Services } from "@/components/sections/services";
import { ScrollReveal } from "@/components/scroll-reveal";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { siteConfig } from "@/lib/site-config";

const pageTitle = `${siteConfig.seoTitle} | ${siteConfig.shortName}`;

export const metadata: Metadata = {
  title: {
    absolute: pageTitle,
  },
  description: siteConfig.description,
  keywords: [
    "maquiagem para noivas",
    "penteado para noivas",
    "maquiagem e penteado",
    "maquiagem para formatura",
    "maquiagem para festa",
    "Coreaú",
    "Ceará",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: siteConfig.name,
    title: pageTitle,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: siteConfig.description,
  },
};

export default function Home() {
  return (
    <BookingProvider>
      <SiteHeader />
      <ScrollReveal />
      <main id="conteudo" className="scroll-mt-24 flex-1">
        <Hero />
        <Services />
        <Portfolio />
        <Attendance />
        <Booking />
      </main>
      <WhatsAppButton />
    </BookingProvider>
  );
}
