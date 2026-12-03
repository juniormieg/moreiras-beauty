import { describe, expect, it } from "vitest";

import {
  HOME_VISIT_FEE_CENTS,
  calculateBookingTotal,
} from "@/lib/booking-total";

describe("calculateBookingTotal", () => {
  it("soma os serviços de acordo com as quantidades", () => {
    const total = calculateBookingTotal(
      [
        { slug: "make-penteado-social", quantity: 2 },
        { slug: "make-penteado-infantil", quantity: 1 },
      ],
      "studio",
    );

    expect(total.servicesCents).toBe(33000);
    expect(total.homeFeeCents).toBe(0);
    expect(total.totalCents).toBe(33000);
    expect(total.lines).toHaveLength(2);
  });

  it("aplica a taxa de domicílio uma única vez por atendimento", () => {
    const total = calculateBookingTotal(
      [
        { slug: "make-penteado-social", quantity: 2 },
        { slug: "make-penteado-infantil", quantity: 1 },
      ],
      "home",
    );

    expect(total.homeFeeCents).toBe(HOME_VISIT_FEE_CENTS);
    expect(total.totalCents).toBe(33800);
  });

  it("usa o valor base dos serviços marcados como a partir de", () => {
    const total = calculateBookingTotal(
      [{ slug: "madrinhas", quantity: 2 }],
      "home",
    );

    expect(total.servicesCents).toBe(14000);
    expect(total.totalCents).toBe(14800);
  });

  it("calcula o combo noiva e madrinhas: 250 da noiva + 130 por madrinha", () => {
    const oneMadrinha = calculateBookingTotal(
      [{ slug: "pacote-noiva-madrinhas", quantity: 1 }],
      "studio",
    );
    const twoMadrinhas = calculateBookingTotal(
      [{ slug: "pacote-noiva-madrinhas", quantity: 2 }],
      "studio",
    );
    const twoAtHome = calculateBookingTotal(
      [{ slug: "pacote-noiva-madrinhas", quantity: 2 }],
      "home",
    );

    expect(oneMadrinha.servicesCents).toBe(38000);
    expect(twoMadrinhas.servicesCents).toBe(51000);
    expect(twoAtHome.totalCents).toBe(51800);
  });

  it("ignora serviços desconhecidos", () => {
    const total = calculateBookingTotal(
      [{ slug: "servico-inexistente", quantity: 3 }],
      "studio",
    );

    expect(total.lines).toHaveLength(0);
    expect(total.totalCents).toBe(0);
  });
});
