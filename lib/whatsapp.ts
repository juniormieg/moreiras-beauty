import { siteConfig } from "@/lib/site-config";

/**
 * Builds a `wa.me` link with a pre-filled message.
 * The message is built by the booking form; see `lib/booking-schema.ts`.
 */
export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${siteConfig.whatsapp.number}?text=${encodeURIComponent(message)}`;
}
