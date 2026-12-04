"use client";

import { ChevronDown, Minus, Plus } from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { BookingServiceSelection } from "@/lib/booking-schema";
import { formatPrice } from "@/lib/format";
import {
  getServiceBySlug,
  getServicesByGroup,
  serviceGroups,
  type ServiceGroup,
} from "@/lib/services";

interface ServicePickerProps {
  group: ServiceGroup;
  onGroupChange: (group: ServiceGroup) => void;
  selected: BookingServiceSelection[];
  onToggle: (slug: string) => void;
  onQuantityChange: (slug: string, quantity: number) => void;
  errorMessage?: string;
}

export function ServicePicker({
  group,
  onGroupChange,
  selected,
  onToggle,
  onQuantityChange,
  errorMessage,
}: ServicePickerProps) {
  const activeGroup =
    serviceGroups.find((item) => item.value === group) ?? serviceGroups[0];
  const visibleServices = getServicesByGroup(group);

  const counts = serviceGroups.reduce<Record<ServiceGroup, number>>(
    (accumulator, item) => {
      accumulator[item.value] = selected.filter(
        (selection) =>
          getServiceBySlug(selection.slug)?.group === item.value,
      ).length;

      return accumulator;
    },
    { noivas: 0, sociais: 0, infantil: 0 },
  );

  return (
    <div>
      <div
        role="group"
        aria-label="Categorias de serviços"
        className="flex gap-1 rounded-full border border-border/80 bg-muted/50 p-1"
      >
        {serviceGroups.map((item) => {
          const isActive = item.value === group;
          const count = counts[item.value];

          return (
            <button
              key={item.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onGroupChange(item.value)}
              className={cn(
                "inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-medium transition-[background-color,color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isActive
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
              {count > 0 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full text-xs tabular-nums",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-primary/10 text-primary",
                  )}
                >
                  {count}
                </span>
              ) : null}
              {count > 0 ? (
                <span className="sr-only">
                  {count} {count === 1 ? "selecionado" : "selecionados"}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-base leading-relaxed text-muted-foreground">
        {activeGroup.description}
      </p>

      {errorMessage ? (
        <p
          id="services-error"
          role="alert"
          tabIndex={-1}
          className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm font-medium text-destructive outline-none"
        >
          {errorMessage}
        </p>
      ) : null}

      <ul className="mt-4 space-y-3">
        {visibleServices.map((service) => {
          const selection = selected.find(
            (item) => item.slug === service.slug,
          );
          const isSelected = selection !== undefined;
          const checkboxId = `service-${service.slug}`;
          const titleId = `service-${service.slug}-title`;
          const shortId = `service-${service.slug}-short`;
          const priceId = `service-${service.slug}-price`;

          return (
            <li
              key={service.slug}
              className={cn(
                "overflow-hidden rounded-2xl border transition-[border-color,background-color,box-shadow] duration-200",
                isSelected
                  ? "border-copper bg-copper/[0.04] shadow-[0_12px_30px_-28px_rgba(43,43,43,0.6)]"
                  : "border-border/80 bg-card hover:border-copper/40",
              )}
            >
              <div className="flex items-start gap-3 p-4 sm:p-5">
                <Checkbox
                  id={checkboxId}
                  checked={isSelected}
                  onCheckedChange={() => onToggle(service.slug)}
                  aria-labelledby={titleId}
                  aria-describedby={`${shortId} ${priceId}`}
                  className="mt-1 size-5"
                />

                <div className="min-w-0 flex-1">
                  <Label
                    htmlFor={checkboxId}
                    className="block cursor-pointer p-0 font-normal"
                  >
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <span
                        id={titleId}
                        className="font-heading text-lg leading-snug font-medium text-foreground sm:text-xl"
                      >
                        {service.title}
                      </span>

                      <span
                        id={priceId}
                        className="text-sm font-medium tabular-nums text-foreground"
                      >
                        {service.priceFrom ? (
                          <>
                            <span className="font-normal text-muted-foreground">
                              a partir de{" "}
                            </span>
                            {formatPrice(service.priceCents)}
                          </>
                        ) : (
                          formatPrice(service.priceCents)
                        )}
                      </span>
                    </span>

                    <span
                      id={shortId}
                      className="mt-1 block text-base leading-relaxed text-muted-foreground"
                    >
                      {service.shortDescription}
                    </span>
                  </Label>

                  <details className="group/details mt-1">
                    <summary
                      aria-label={`Ver detalhes de ${service.title}`}
                      className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1 rounded-md text-sm font-medium text-copper-deep transition-colors hover:text-copper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden"
                    >
                      Ver detalhes
                      <ChevronDown
                        className="size-4 transition-transform duration-200 group-open/details:rotate-180 motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="mt-1 pb-1 text-base leading-relaxed text-muted-foreground">
                      {service.description}
                    </p>
                  </details>
                </div>
              </div>

              {selection ? (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-copper/20 bg-card/60 px-4 py-3 sm:px-5">
                  <span className="text-sm text-muted-foreground">
                    {service.quantityLabel
                      ? `Nº de ${service.quantityLabel}`
                      : "Quantidade"}
                  </span>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        onQuantityChange(service.slug, selection.quantity - 1)
                      }
                      disabled={selection.quantity <= 1}
                      aria-label={`Diminuir quantidade de ${service.title}`}
                      className="size-11"
                    >
                      <Minus className="size-4" aria-hidden="true" />
                    </Button>
                    <span
                      aria-live="polite"
                      className="min-w-8 text-center text-base tabular-nums"
                    >
                      {selection.quantity}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        onQuantityChange(service.slug, selection.quantity + 1)
                      }
                      disabled={selection.quantity >= 10}
                      aria-label={`Aumentar quantidade de ${service.title}`}
                      className="size-11"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
