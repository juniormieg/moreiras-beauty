import type { ReactNode } from "react";
import {
  ArrowRight,
  Home,
  MessageCircle,
  Sparkles,
  Store,
} from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import {
  HOME_VISIT_FEE_CENTS,
  getLineLabel,
  type BookingSummaryLine,
  type BookingTotal,
} from "@/lib/booking-total";
import { formatPrice } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";

/** Joins the payment methods into natural pt-BR copy, e.g. `Pix, dinheiro ou cartão`. */
function formatPaymentMethods(methods: readonly string[]): string {
  const labels = methods.map((method) => method.toLowerCase());
  const [first, ...rest] = labels;

  if (!first) {
    return "";
  }

  const last = rest.pop();
  const middle = rest.length > 0 ? `, ${rest.join(", ")}` : "";

  return `${first.charAt(0).toUpperCase()}${first.slice(1)}${middle}${
    last ? ` ou ${last}` : ""
  }`;
}

export function ServiceLineItem({ line }: { line: BookingSummaryLine }) {
  return (
    <li className="flex items-start justify-between gap-3 text-sm">
      <span className="min-w-0">
        <span className="block text-foreground">{getLineLabel(line)}</span>
        {line.service.pricing ? (
          <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
            {formatPrice(line.service.pricing.baseCents)} da noiva +{" "}
            {line.quantity} ×{" "}
            {formatPrice(line.service.pricing.perUnitCents)} por madrinha
          </span>
        ) : line.service.priceFrom ? (
          <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
            a partir de {formatPrice(line.service.priceCents)} cada
          </span>
        ) : line.quantity > 1 ? (
          <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
            {formatPrice(line.service.priceCents)} cada
          </span>
        ) : null}
      </span>
      <span className="shrink-0 tabular-nums text-foreground">
        {formatPrice(line.lineTotalCents)}
      </span>
    </li>
  );
}

interface OrderSummaryProps {
  total: BookingTotal;
  location?: "studio" | "home";
  showHeader?: boolean;
  footer?: ReactNode;
  className?: string;
}

export function OrderSummary({
  total,
  location,
  showHeader = true,
  footer,
  className,
}: OrderSummaryProps) {
  const isEmpty = total.lines.length === 0;

  return (
    <div className={cn("flex flex-col", className)}>
      {showHeader ? (
        <div className="border-b border-border/70 px-5 py-4">
          <p className="text-[0.7rem] font-medium tracking-[0.2em] text-copper-deep uppercase">
            Seu pedido
          </p>
          <h3 className="mt-1 font-heading text-2xl font-medium text-foreground">
            Comanda
          </h3>
        </div>
      ) : null}

      <div className="flex-1 px-5 py-5">
        {isEmpty ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border/90 bg-muted/20 px-4 py-7 text-center">
            <span className="flex size-12 items-center justify-center rounded-t-arch bg-muted text-copper">
              <Sparkles
                className="size-5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </span>
            <p className="mt-4 font-heading text-lg font-medium text-foreground">
              Sua comanda está vazia
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Escolha um serviço para ver o total aqui.
            </p>
          </div>
        ) : (
          <>
            <ul className="space-y-3">
              {total.lines.map((line) => (
                <ServiceLineItem key={line.service.slug} line={line} />
              ))}
            </ul>

            {location ? (
              <p className="mt-4 flex items-center gap-2 rounded-xl bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                {location === "home" ? (
                  <Home
                    className="size-3.5 shrink-0 text-copper"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                ) : (
                  <Store
                    className="size-3.5 shrink-0 text-copper"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                )}
                {location === "home"
                  ? "Atendimento a domicílio"
                  : "Atendimento no estúdio"}
              </p>
            ) : null}

            <dl className="mt-4 space-y-2 border-t border-dashed border-border pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums text-foreground">
                  {formatPrice(total.servicesCents)}
                </dd>
              </div>

              {total.homeFeeCents > 0 ? (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Taxa de domicílio</dt>
                  <dd className="tabular-nums text-foreground">
                    {formatPrice(total.homeFeeCents)}
                  </dd>
                </div>
              ) : null}

              <div className="flex items-baseline justify-between gap-3 border-t border-border pt-3">
                <dt className="font-heading text-lg font-medium text-foreground">
                  Total estimado
                </dt>
                <dd
                  aria-live="polite"
                  className="font-sans text-xl font-semibold tabular-nums text-foreground"
                >
                  {formatPrice(total.totalCents)}
                </dd>
              </div>
            </dl>

            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Taxa de {formatPrice(HOME_VISIT_FEE_CENTS)} uma vez por atendimento
              a domicílio.
            </p>
          </>
        )}
      </div>

      {footer ? (
        <div className="border-t border-border/70 bg-muted/20 px-5 py-4">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

interface SummaryActionsProps {
  step: 1 | 2 | 3;
  formId?: string;
  whatsappUrl?: string | null;
  errorMessage?: string;
  hasServices?: boolean;
  compact?: boolean;
  onAction?: () => void;
  onWhatsAppClick?: () => void;
}

export function SummaryActions({
  step,
  formId,
  whatsappUrl,
  errorMessage,
  hasServices = true,
  compact = false,
  onAction,
  onWhatsAppClick,
}: SummaryActionsProps) {
  const isReview = step === 3;

  return (
    <div className={cn("flex flex-col", compact ? "gap-0" : "gap-2.5")}>
      {!compact && !isReview && !hasServices ? (
        <p className="text-sm leading-relaxed text-muted-foreground">
          Escolha um serviço para continuar.
        </p>
      ) : null}

      {!compact && errorMessage ? (
        <p className="text-sm font-medium text-destructive">{errorMessage}</p>
      ) : null}

      {isReview ? (
        whatsappUrl ? (
          <Button asChild size="lg" className={cn(!compact && "w-full")}>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onWhatsAppClick}
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              {compact ? "Enviar" : "Enviar pelo WhatsApp"}
            </a>
          </Button>
        ) : (
          <Button
            type="button"
            size="lg"
            disabled
            className={cn(!compact && "w-full")}
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            {compact ? "Enviar" : "Enviar pelo WhatsApp"}
          </Button>
        )
      ) : (
        <Button
          type="submit"
          form={formId}
          size="lg"
          className={cn(!compact && "w-full")}
          onClick={onAction}
        >
          Continuar
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      )}

      {!compact ? (
        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          {formatPaymentMethods(siteConfig.paymentMethods)} · Estúdio ou
          domicílio
        </p>
      ) : null}
    </div>
  );
}
