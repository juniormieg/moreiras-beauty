import type { BookingServiceSelection } from "@/lib/booking-schema";
import { getServiceBySlug, type Service } from "@/lib/services";

export const HOME_VISIT_FEE_CENTS = 800;

export interface BookingSummaryLine {
  service: Service;
  quantity: number;
  lineTotalCents: number;
}

export interface BookingTotal {
  lines: BookingSummaryLine[];
  servicesCents: number;
  homeFeeCents: number;
  totalCents: number;
}

/** Human-readable label for a selected service line. */
export function getLineLabel(line: BookingSummaryLine): string {
  if (line.service.pricing) {
    return `${line.service.title} (1 noiva + ${line.quantity} ${
      line.quantity === 1 ? "madrinha" : "madrinhas"
    })`;
  }

  return `${line.quantity}x ${line.service.title}`;
}

/**
 * Sums the selected services and adds the home visit fee once per booking.
 * Prices are based on the starting value when `service.priceFrom` is true.
 */
export function calculateBookingTotal(
  selections: BookingServiceSelection[],
  location: "studio" | "home",
): BookingTotal {
  const lines = selections.flatMap(({ slug, quantity }) => {
    const service = getServiceBySlug(slug);

    if (!service) {
      return [];
    }

    const lineTotalCents = service.pricing
      ? service.pricing.baseCents + service.pricing.perUnitCents * quantity
      : service.priceCents * quantity;

    return [
      {
        service,
        quantity,
        lineTotalCents,
      },
    ];
  });

  const servicesCents = lines.reduce(
    (total, line) => total + line.lineTotalCents,
    0,
  );
  const homeFeeCents = location === "home" ? HOME_VISIT_FEE_CENTS : 0;

  return {
    lines,
    servicesCents,
    homeFeeCents,
    totalCents: servicesCents + homeFeeCents,
  };
}
