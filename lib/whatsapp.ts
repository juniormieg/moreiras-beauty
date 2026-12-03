import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

import type { BookingFormValues } from "@/lib/booking-schema";
import { eventTypeOptions } from "@/lib/booking-schema";
import {
  calculateBookingTotal,
  getLineLabel,
} from "@/lib/booking-total";
import { formatPhone, formatPrice } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";

export const defaultWhatsAppMessage = `Olá! Vim pelo site do ${siteConfig.name} e gostaria de agendar um horário.`;

export type WhatsAppUrlResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

function getWhatsAppNumber(): string {
  return (
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? siteConfig.whatsapp.number
  ).replace(/\D/g, "");
}

/** Builds a simple `wa.me` chat link, or `null` when no number is configured. */
export function buildWhatsAppChatUrl(message: string): string | null {
  const number = getWhatsAppNumber();

  if (!number) {
    return null;
  }

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Formats the whole booking into the message sent to the professional. */
export function buildBookingMessage(data: BookingFormValues): string {
  const eventLabel =
    eventTypeOptions.find((option) => option.value === data.eventType)?.label ??
    data.eventType;
  const total = calculateBookingTotal(data.services, data.location);
  const lines = [
    "*Novo pedido de agendamento*",
    `Nome: ${data.name.trim()}`,
    `WhatsApp: ${formatPhone(data.phone)}`,
    `Evento: ${eventLabel}`,
    data.date
      ? `Data: ${format(parseISO(data.date), "dd/MM/yyyy (EEEE)", { locale: ptBR })}`
      : null,
    data.time ? `Horário: ${data.time}` : null,
    data.location === "home"
      ? `Local: Domicílio — ${data.address.trim()}`
      : "Local: Estúdio",
    "Serviços:",
    ...total.lines.map((line) => {
      if (line.service.pricing) {
        return `- ${getLineLabel(line)} — ${formatPrice(line.lineTotalCents)}`;
      }

      const unitPrice = formatPrice(line.service.priceCents);
      const priceLabel = line.service.priceFrom
        ? `a partir de ${unitPrice}`
        : unitPrice;
      const each = line.quantity > 1 ? " cada" : "";

      return `- ${line.quantity}x ${line.service.title} (${priceLabel}${each})`;
    }),
    total.homeFeeCents > 0
      ? `Taxa de domicílio: ${formatPrice(total.homeFeeCents)}`
      : null,
    `*Total estimado: ${formatPrice(total.totalCents)}*`,
    data.notes.trim() ? `Observações: ${data.notes.trim()}` : null,
    "_Pedido enviado pelo site._",
  ].filter((line): line is string => line !== null);

  return lines.join("\n");
}

/** Builds the booking WhatsApp URL, with a friendly error when unconfigured. */
export function buildWhatsAppUrl(data: BookingFormValues): WhatsAppUrlResult {
  const number = getWhatsAppNumber();

  if (!number) {
    return {
      ok: false,
      error: `O WhatsApp do estúdio ainda não foi configurado. Fale com a profissional pelo Instagram ${siteConfig.instagram.handle}.`,
    };
  }

  return {
    ok: true,
    url: `https://wa.me/${number}?text=${encodeURIComponent(buildBookingMessage(data))}`,
  };
}
