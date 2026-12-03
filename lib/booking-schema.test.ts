import { describe, expect, it } from "vitest";

import { bookingSchema } from "@/lib/booking-schema";

const validBooking = {
  services: [{ slug: "make-penteado-social", quantity: 1 }],
  name: "Maria Silva",
  phone: "88988490721",
  eventType: "noiva",
  date: "2026-12-20",
  time: "18:00",
  location: "home",
  address: "Rua das Flores, 123, Centro",
  notes: "",
};

function issuePaths(data: unknown): string[] {
  const result = bookingSchema.safeParse(data);

  if (result.success) {
    return [];
  }

  return result.error.issues.map((issue) => issue.path.join("."));
}

describe("bookingSchema", () => {
  it("aceita um pedido completo e válido", () => {
    expect(bookingSchema.safeParse(validBooking).success).toBe(true);
  });

  it("bloqueia data no passado", () => {
    expect(
      issuePaths({ ...validBooking, date: "2020-01-01" }),
    ).toContain("date");
  });

  it("exige endereço quando o atendimento é a domicílio", () => {
    expect(
      issuePaths({ ...validBooking, location: "home", address: "" }),
    ).toContain("address");
  });

  it("não exige endereço no estúdio", () => {
    expect(
      bookingSchema.safeParse({
        ...validBooking,
        location: "studio",
        address: "",
      }).success,
    ).toBe(true);
  });

  it("exige pelo menos um serviço", () => {
    expect(issuePaths({ ...validBooking, services: [] })).toContain(
      "services",
    );
  });

  it("valida o WhatsApp com DDD", () => {
    expect(
      issuePaths({ ...validBooking, phone: "8899" }),
    ).toContain("phone");
  });

  it("limita as observações a 500 caracteres", () => {
    expect(
      issuePaths({ ...validBooking, notes: "a".repeat(501) }),
    ).toContain("notes");
  });
});
