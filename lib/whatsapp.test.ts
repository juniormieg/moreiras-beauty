import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { BookingFormValues } from "@/lib/booking-schema";
import {
  buildBookingMessage,
  buildWhatsAppChatUrl,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";

const booking: BookingFormValues = {
  services: [
    { slug: "make-penteado-social", quantity: 2 },
    { slug: "make-penteado-infantil", quantity: 1 },
  ],
  name: "Maria Silva",
  phone: "88988490721",
  eventType: "noiva",
  date: "2026-12-20",
  time: "18:30",
  location: "home",
  address: "Rua das Flores, 123, Centro",
  notes: "Levar referência de penteado.",
};

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", "5588988490721");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("buildBookingMessage", () => {
  it("monta a mensagem completa na ordem esperada", () => {
    expect(buildBookingMessage(booking)).toBe(
      [
        "*Novo pedido de agendamento*",
        "Nome: Maria Silva",
        "WhatsApp: (88) 98849-0721",
        "Evento: Noiva",
        "Data: 20/12/2026 (domingo)",
        "Horário: 18:30",
        "Local: Domicílio — Rua das Flores, 123, Centro",
        "Serviços:",
        "- 2x Make + penteado social (R$ 130,00 cada)",
        "- 1x Make + penteado infantil (R$ 70,00)",
        "Taxa de domicílio: R$ 8,00",
        "*Total estimado: R$ 338,00*",
        "Observações: Levar referência de penteado.",
        "_Pedido enviado pelo site._",
      ].join("\n"),
    );
  });

  it("omite horário, observações e taxa quando não se aplicam", () => {
    const message = buildBookingMessage({
      ...booking,
      time: "",
      notes: "",
      location: "studio",
      address: "",
    });

    expect(message).not.toContain("Horário:");
    expect(message).not.toContain("Observações:");
    expect(message).not.toContain("Taxa de domicílio:");
    expect(message).toContain("Local: Estúdio");
  });

  it("indica serviços com preço a partir de", () => {
    const message = buildBookingMessage({
      ...booking,
      services: [{ slug: "madrinhas", quantity: 2 }],
      time: "",
      notes: "",
      location: "studio",
    });

    expect(message).toContain(
      "- 2x Madrinhas (a partir de R$ 70,00 cada)",
    );
    expect(message).toContain("*Total estimado: R$ 140,00*");
  });

  it("detalha o combo noiva e madrinhas com a fórmula do valor", () => {
    const message = buildBookingMessage({
      ...booking,
      services: [{ slug: "pacote-noiva-madrinhas", quantity: 2 }],
      time: "",
      notes: "",
      location: "studio",
      address: "",
    });

    expect(message).toContain(
      "- Pacote noiva e madrinhas (1 noiva + 2 madrinhas) — R$ 510,00",
    );
    expect(message).toContain("*Total estimado: R$ 510,00*");
    expect(message).not.toContain("Taxa de domicílio:");
  });
});

describe("buildWhatsAppUrl", () => {
  it("codifica a mensagem no link do WhatsApp", () => {
    const result = buildWhatsAppUrl(booking);

    expect(result.ok).toBe(true);

    if (result.ok) {
      const url = new URL(result.url);

      expect(url.origin + url.pathname).toBe(
        "https://wa.me/5588988490721",
      );
      expect(url.searchParams.get("text")).toBe(
        buildBookingMessage(booking),
      );
    }
  });

  it("devolve erro amigável quando o número não está configurado", () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", "");

    const result = buildWhatsAppUrl(booking);

    expect(result.ok).toBe(false);

    if (!result.ok) {
      expect(result.error).toContain("WhatsApp");
      expect(result.error).toContain("Instagram");
    }

    expect(buildWhatsAppChatUrl("Olá")).toBeNull();
  });
});
