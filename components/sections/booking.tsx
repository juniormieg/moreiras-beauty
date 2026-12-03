"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, parseISO, startOfToday } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowLeft,
  ArrowRight,
  CalendarIcon,
  CheckCircle2,
  ChevronUp,
  Info,
  MessageCircle,
  Minus,
  Plus,
} from "lucide-react";
import { cn } from "cn";
import {
  Controller,
  useForm,
  useWatch,
  type Resolver,
} from "react-hook-form";

import { useBooking } from "@/components/booking-context";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  HOME_VISIT_FEE_CENTS,
  calculateBookingTotal,
  getLineLabel,
  type BookingSummaryLine,
  type BookingTotal,
} from "@/lib/booking-total";
import {
  bookingDetailsStepSchema,
  bookingSchema,
  bookingServicesStepSchema,
  eventTypeOptions,
  locationOptions,
  type BookingFormValues,
  type BookingServiceSelection,
} from "@/lib/booking-schema";
import { formatPhone, formatPrice, maskPhoneInput } from "@/lib/format";
import { services } from "@/lib/services";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

type Step = 1 | 2 | 3;

const steps: { value: Step; label: string }[] = [
  { value: 1, label: "Serviços" },
  { value: 2, label: "Detalhes" },
  { value: 3, label: "Revisão" },
];

const emptyValues = {
  services: [] as BookingServiceSelection[],
  name: "",
  phone: "",
  date: "",
  time: "",
  location: "studio" as const,
  address: "",
  notes: "",
};

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function FieldErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 text-sm font-medium text-destructive"
    >
      {message}
    </p>
  );
}

function ServiceLineItem({ line }: { line: BookingSummaryLine }) {
  return (
    <li className="flex items-start justify-between gap-3 text-sm">
      <span className="min-w-0">
        <span className="block text-foreground">{getLineLabel(line)}</span>
        {line.service.pricing ? (
          <span className="block text-xs leading-relaxed text-muted-foreground">
            {formatPrice(line.service.pricing.baseCents)} da noiva +{" "}
            {line.quantity} ×{" "}
            {formatPrice(line.service.pricing.perUnitCents)} das madrinhas
          </span>
        ) : line.service.priceFrom ? (
          <span className="block text-xs leading-relaxed text-muted-foreground">
            a partir de {formatPrice(line.service.priceCents)} cada
          </span>
        ) : null}
      </span>
      <span className="shrink-0 tabular-nums text-foreground">
        {formatPrice(line.lineTotalCents)}
      </span>
    </li>
  );
}

function OrderSummary({
  total,
  className,
  showTitle = true,
}: {
  total: BookingTotal;
  className?: string;
  showTitle?: boolean;
}) {
  return (
    <div className={className}>
      {showTitle ? (
        <h3 className="font-heading text-xl font-medium text-foreground">
          Resumo do pedido
        </h3>
      ) : null}

      {total.lines.length === 0 ? (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Nenhum serviço selecionado ainda.
        </p>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {total.lines.map((line) => (
            <ServiceLineItem key={line.service.slug} line={line} />
          ))}
        </ul>
      )}

      <dl className="mt-4 space-y-1.5 border-t border-border/70 pt-3 text-sm">
        {total.homeFeeCents > 0 ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(total.servicesCents)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Taxa de domicílio</dt>
              <dd className="tabular-nums">{formatPrice(total.homeFeeCents)}</dd>
            </div>
          </>
        ) : null}

        <div className="flex items-baseline justify-between gap-3 pt-1 text-base">
          <dt className="font-medium text-foreground">Total estimado</dt>
          <dd className="font-medium tabular-nums text-foreground">
            {formatPrice(total.totalCents)}
          </dd>
        </div>
      </dl>

      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Taxa de {formatPrice(HOME_VISIT_FEE_CENTS)} uma vez por atendimento a
        domicílio.
      </p>
    </div>
  );
}

export function Booking() {
  const { pendingRequest, consumeService } = useBooking();
  const [step, setStep] = useState<Step>(1);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [sectionInView, setSectionInView] = useState(false);

  const sectionRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const successTitleRef = useRef<HTMLHeadingElement>(null);
  const previousStepRef = useRef<Step>(1);
  const [handledRequestId, setHandledRequestId] = useState<number | null>(
    null,
  );
  const [resetRequestId, setResetRequestId] = useState<number | null>(null);

  const resolver = useMemo<Resolver<BookingFormValues>>(() => {
    const schema =
      step === 1
        ? bookingServicesStepSchema
        : step === 2
          ? bookingDetailsStepSchema
          : bookingSchema;

    // Each step validates only its own fields; the final step validates all.
    return zodResolver(schema) as unknown as Resolver<BookingFormValues>;
  }, [step]);

  const form = useForm<BookingFormValues>({
    resolver,
    mode: "onTouched",
    defaultValues: emptyValues,
  });

  const {
    clearErrors,
    control,
    formState: { errors },
    getValues,
    handleSubmit,
    register,
    reset,
    setValue,
  } = form;

  const selectedServices = useWatch({ control, name: "services" }) ?? [];
  const location = useWatch({ control, name: "location" }) ?? "studio";
  const notes = useWatch({ control, name: "notes" }) ?? "";
  const eventType = useWatch({ control, name: "eventType" });
  const date = useWatch({ control, name: "date" }) ?? "";
  const time = useWatch({ control, name: "time" }) ?? "";
  const name = useWatch({ control, name: "name" }) ?? "";
  const phone = useWatch({ control, name: "phone" }) ?? "";
  const address = useWatch({ control, name: "address" }) ?? "";

  const total = calculateBookingTotal(selectedServices, location);
  const serviceCount = selectedServices.length;
  const peopleCount = selectedServices.reduce(
    (sum, selection) => sum + selection.quantity,
    0,
  );
  const servicesError = errors.services;
  const servicesErrorMessage =
    servicesError &&
    "message" in servicesError &&
    typeof servicesError.message === "string"
      ? servicesError.message
      : undefined;
  const bookingResult = step === 3 ? buildWhatsAppUrl(getValues()) : null;

  // A service requested from a card always restarts the flow at step 1.
  // Adjusting state during render is React's pattern for reacting to a new prop.
  if (pendingRequest && pendingRequest.id !== handledRequestId) {
    setHandledRequestId(pendingRequest.id);

    if (step !== 1) {
      setStep(1);
    }

    if (summaryOpen) {
      setSummaryOpen(false);
    }

    if (submitted) {
      setResetRequestId(pendingRequest.id);
      setSubmitted(false);
      setSubmittedUrl(null);
    }
  }

  useEffect(() => {
    if (!pendingRequest) {
      return;
    }

    const shouldReset = resetRequestId === pendingRequest.id;
    const current = shouldReset ? [] : getValues("services");

    if (shouldReset) {
      reset(emptyValues);
    }

    if (!current.some((selection) => selection.slug === pendingRequest.slug)) {
      setValue(
        "services",
        [...current, { slug: pendingRequest.slug, quantity: 1 }],
        { shouldDirty: true },
      );
    }

    clearErrors("services");
    consumeService();
  }, [
    pendingRequest,
    resetRequestId,
    consumeService,
    clearErrors,
    getValues,
    reset,
    setValue,
  ]);

  useEffect(() => {
    if (previousStepRef.current === step) {
      return;
    }

    previousStepRef.current = step;
    titleRef.current?.focus({ preventScroll: true });
    sectionRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }, [step]);

  useEffect(() => {
    if (!submitted) {
      return;
    }

    successTitleRef.current?.focus({ preventScroll: true });
    sectionRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }, [submitted]);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      setSectionInView(entries[0]?.isIntersecting ?? false);
    });

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  function toggleService(slug: string) {
    const current = getValues("services");
    const isSelected = current.some((selection) => selection.slug === slug);
    const next = isSelected
      ? current.filter((selection) => selection.slug !== slug)
      : [...current, { slug, quantity: 1 }];

    setValue("services", next, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  }

  function updateQuantity(slug: string, quantity: number) {
    const nextQuantity = Math.min(10, Math.max(1, quantity));

    setValue(
      "services",
      getValues("services").map((selection) =>
        selection.slug === slug
          ? { ...selection, quantity: nextQuantity }
          : selection,
      ),
      { shouldValidate: true, shouldDirty: true },
    );
  }

  function handleSend(url: string) {
    setSubmittedUrl(url);
    setSubmitted(true);
  }

  function goToStep(next: Step) {
    setSummaryOpen(false);
    setStep(next);
  }

  function handleNewBooking() {
    reset(emptyValues);
    goToStep(1);
    setSubmitted(false);
    setSubmittedUrl(null);
    consumeService();
  }

  const eventLabel =
    eventTypeOptions.find((option) => option.value === eventType)?.label ?? "—";
  const dateLabel = date
    ? format(parseISO(date), "dd/MM/yyyy (EEEE)", { locale: ptBR })
    : "—";

  return (
    <div ref={sectionRef}>
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12 lg:py-24">
        <div className="min-w-0">
          <div className="max-w-2xl">
            <h2
              id="booking-title"
              className="font-heading text-[clamp(2rem,5vw,3.25rem)] leading-[1.08] font-light text-balance text-foreground"
            >
              Agendamento
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Monte o seu pedido em três passos. No fim, tudo é enviado
              organizado para o WhatsApp do estúdio — o horário é confirmado
              pela profissional.
            </p>
          </div>

          {submitted ? (
            <div className="mt-8 rounded-2xl border border-border/80 bg-card p-6 sm:p-8">
              <span className="flex size-11 items-center justify-center rounded-t-arch bg-muted text-copper">
                <CheckCircle2
                  className="size-5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </span>
              <h3
                ref={successTitleRef}
                tabIndex={-1}
                className="mt-5 font-heading text-2xl font-medium tracking-tight text-foreground outline-none"
              >
                Pedido enviado para o WhatsApp
              </h3>
              <p className="mt-3 max-w-lg text-base leading-relaxed text-muted-foreground">
                Confirme o envio no WhatsApp. A profissional vai responder com a
                confirmação do horário e do valor final.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                {submittedUrl ? (
                  <Button asChild size="lg" className="w-full sm:w-auto">
                    <a
                      href={submittedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle
                        className="size-4"
                        aria-hidden="true"
                      />
                      Abrir WhatsApp novamente
                    </a>
                  </Button>
                ) : null}

                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={handleNewBooking}
                  className="w-full sm:w-auto"
                >
                  Fazer outro pedido
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-8">
                <p className="text-sm font-medium text-muted-foreground">
                  Passo {step} de 3
                </p>
                <ol
                  aria-label="Etapas do agendamento"
                  className="mt-3 grid grid-cols-3 gap-2"
                >
                  {steps.map((item) => {
                    const isCurrent = step === item.value;
                    const isDone = step > item.value;

                    return (
                      <li
                        key={item.value}
                        aria-current={isCurrent ? "step" : undefined}
                        className="min-w-0"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "block h-1 rounded-full transition-colors",
                            isCurrent || isDone ? "bg-primary" : "bg-border",
                          )}
                        />
                        <span
                          className={cn(
                            "mt-2 block truncate text-xs sm:text-sm",
                            isCurrent
                              ? "font-medium text-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          {item.label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <h3
                ref={titleRef}
                tabIndex={-1}
                className="mt-8 font-heading text-2xl font-medium tracking-tight text-foreground outline-none sm:text-3xl"
              >
                {steps.find((item) => item.value === step)?.label}
              </h3>

              {step === 1 ? (
                <form
                  noValidate
                  onSubmit={handleSubmit(() => goToStep(2))}
                  className="mt-6"
                >
                  <div className="grid gap-3 lg:grid-cols-2">
                    {services.map((service) => {
                      const selection = selectedServices.find(
                        (item) => item.slug === service.slug,
                      );
                      const isSelected = selection !== undefined;
                      const titleId = `service-${service.slug}-title`;
                      const descriptionId = `service-${service.slug}-description`;

                      return (
                        <div
                          key={service.slug}
                          className={cn(
                            "rounded-2xl border bg-card p-4 transition-colors",
                            isSelected
                              ? "border-copper ring-1 ring-copper/30"
                              : "border-border/80",
                          )}
                        >
                          <div className="flex items-start gap-3">
                            <Checkbox
                              id={`service-${service.slug}`}
                              checked={isSelected}
                              onCheckedChange={() =>
                                toggleService(service.slug)
                              }
                              aria-labelledby={titleId}
                              aria-describedby={descriptionId}
                              className="mt-1 size-5"
                            />
                            <div className="min-w-0 flex-1">
                              <Label
                                htmlFor={`service-${service.slug}`}
                                className="block cursor-pointer font-normal"
                              >
                                <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                  <span
                                    id={titleId}
                                    className="font-heading text-xl leading-snug font-medium text-foreground"
                                  >
                                    {service.title}
                                  </span>
                                  <span className="text-sm font-medium text-foreground">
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
                                  id={descriptionId}
                                  className="mt-2 block text-sm leading-relaxed text-muted-foreground"
                                >
                                  {service.description}
                                </span>
                              </Label>

                              {selection ? (
                                <div className="mt-4 flex items-center gap-3">
                                  <span className="text-sm text-muted-foreground">
                                    {service.quantityLabel
                                      ? `Nº de ${service.quantityLabel}`
                                      : "Quantidade"}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="icon"
                                      onClick={() =>
                                        updateQuantity(
                                          service.slug,
                                          selection.quantity - 1,
                                        )
                                      }
                                      disabled={selection.quantity <= 1}
                                      aria-label={`Diminuir quantidade de ${service.title}`}
                                      className="size-11"
                                    >
                                      <Minus
                                        className="size-4"
                                        aria-hidden="true"
                                      />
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
                                        updateQuantity(
                                          service.slug,
                                          selection.quantity + 1,
                                        )
                                      }
                                      disabled={selection.quantity >= 10}
                                      aria-label={`Aumentar quantidade de ${service.title}`}
                                      className="size-11"
                                    >
                                      <Plus
                                        className="size-4"
                                        aria-hidden="true"
                                      />
                                    </Button>
                                  </div>
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <FieldErrorText
                    id="services-error"
                    message={servicesErrorMessage}
                  />

                  <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full sm:w-auto"
                    >
                      Continuar
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </form>
              ) : null}

              {step === 2 ? (
                <form
                  noValidate
                  onSubmit={handleSubmit(() => goToStep(3))}
                  className="mt-6 space-y-5"
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="name" className="text-base">
                        Nome
                      </Label>
                      <Input
                        id="name"
                        autoComplete="name"
                        placeholder="Maria Silva"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={
                          errors.name ? "name-error" : undefined
                        }
                        className="mt-1.5 h-11"
                        {...register("name")}
                      />
                      <FieldErrorText
                        id="name-error"
                        message={errors.name?.message}
                      />
                    </div>

                    <div>
                      <Label htmlFor="phone" className="text-base">
                        WhatsApp com DDD
                      </Label>
                      <Controller
                        control={control}
                        name="phone"
                        render={({ field }) => (
                          <Input
                            id="phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel-national"
                            placeholder="(88) 98849-0721"
                            value={maskPhoneInput(field.value)}
                            onChange={(event) =>
                              field.onChange(
                                event.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 11),
                              )
                            }
                            onBlur={field.onBlur}
                            name={field.name}
                            ref={field.ref}
                            aria-invalid={Boolean(errors.phone)}
                            aria-describedby={
                              errors.phone ? "phone-error" : undefined
                            }
                            className="mt-1.5 h-11"
                          />
                        )}
                      />
                      <FieldErrorText
                        id="phone-error"
                        message={errors.phone?.message}
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="eventType" className="text-base">
                        Tipo de evento
                      </Label>
                      <Controller
                        control={control}
                        name="eventType"
                        render={({ field }) => (
                          <Select
                            value={field.value ?? ""}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger
                              id="eventType"
                              ref={field.ref}
                              onBlur={field.onBlur}
                              aria-invalid={Boolean(errors.eventType)}
                              aria-describedby={
                                errors.eventType
                                  ? "eventType-error"
                                  : undefined
                              }
                              className="mt-1.5 h-11 w-full"
                            >
                              <SelectValue placeholder="Selecione o tipo de evento" />
                            </SelectTrigger>
                            <SelectContent>
                              {eventTypeOptions.map((option) => (
                                <SelectItem
                                  key={option.value}
                                  value={option.value}
                                  className="min-h-11"
                                >
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      <FieldErrorText
                        id="eventType-error"
                        message={errors.eventType?.message}
                      />
                    </div>

                    <div>
                      <Label htmlFor="date" className="text-base">
                        Data do evento
                      </Label>
                      <Controller
                        control={control}
                        name="date"
                        render={({ field }) => (
                          <Popover
                            open={dateOpen}
                            onOpenChange={setDateOpen}
                          >
                            <PopoverTrigger asChild>
                              <Button
                                id="date"
                                type="button"
                                variant="outline"
                                aria-invalid={Boolean(errors.date)}
                                aria-describedby={
                                  errors.date ? "date-error" : undefined
                                }
                                className={cn(
                                  "mt-1.5 h-11 w-full justify-start gap-2 font-normal",
                                  !field.value && "text-muted-foreground",
                                )}
                              >
                                <CalendarIcon
                                  className="size-4"
                                  aria-hidden="true"
                                />
                                {field.value
                                  ? format(
                                      parseISO(field.value),
                                      "dd/MM/yyyy",
                                    )
                                  : "Escolha a data"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              align="start"
                              className="w-auto p-0"
                            >
                              <Calendar
                                mode="single"
                                autoFocus
                                locale={ptBR}
                                selected={
                                  field.value
                                    ? parseISO(field.value)
                                    : undefined
                                }
                                onSelect={(selectedDate) => {
                                  field.onChange(
                                    selectedDate
                                      ? format(selectedDate, "yyyy-MM-dd")
                                      : "",
                                  );
                                  setDateOpen(false);
                                }}
                                disabled={{ before: startOfToday() }}
                                className="[--cell-size:--spacing(11)]"
                              />
                            </PopoverContent>
                          </Popover>
                        )}
                      />
                      <FieldErrorText
                        id="date-error"
                        message={errors.date?.message}
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="time" className="text-base">
                        Horário desejado{" "}
                        <span className="font-normal text-muted-foreground">
                          (opcional)
                        </span>
                      </Label>
                      <Input
                        id="time"
                        type="time"
                        aria-describedby="time-hint"
                        className="mt-1.5 h-11"
                        {...register("time")}
                      />
                      <p
                        id="time-hint"
                        className="mt-1.5 text-sm text-muted-foreground"
                      >
                        Sujeito à disponibilidade da profissional.
                      </p>
                      <FieldErrorText
                        id="time-error"
                        message={errors.time?.message}
                      />
                    </div>

                    <div className="sm:col-span-1">
                      <span
                        id="location-label"
                        className="text-base font-medium text-foreground"
                      >
                        Local do atendimento
                      </span>
                      <Controller
                        control={control}
                        name="location"
                        render={({ field }) => (
                          <RadioGroup
                            aria-labelledby="location-label"
                            value={field.value}
                            onValueChange={field.onChange}
                            className="mt-1.5 grid gap-2"
                          >
                            {locationOptions.map((option) => {
                              const isChecked =
                                field.value === option.value;

                              return (
                                <Label
                                  key={option.value}
                                  htmlFor={`location-${option.value}`}
                                  className={cn(
                                    "flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border p-3 font-normal transition-colors",
                                    isChecked
                                      ? "border-copper bg-card"
                                      : "border-border bg-transparent hover:border-copper/40",
                                  )}
                                >
                                  <RadioGroupItem
                                    id={`location-${option.value}`}
                                    value={option.value}
                                    className="mt-0.5"
                                  />
                                  <span>
                                    <span className="block text-base font-medium text-foreground">
                                      {option.label}
                                    </span>
                                    <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">
                                      {option.value === "home"
                                        ? `A profissional vai até você. Taxa de ${formatPrice(HOME_VISIT_FEE_CENTS)}.`
                                        : `No estúdio, em ${siteConfig.location.label}.`}
                                    </span>
                                  </span>
                                </Label>
                              );
                            })}
                          </RadioGroup>
                        )}
                      />
                    </div>
                  </div>

                  {location === "home" ? (
                    <div>
                      <Label htmlFor="address" className="text-base">
                        Endereço e bairro
                      </Label>
                      <Input
                        id="address"
                        autoComplete="street-address"
                        placeholder="Rua das Flores, 123, Centro"
                        aria-invalid={Boolean(errors.address)}
                        aria-describedby={
                          errors.address ? "address-error" : undefined
                        }
                        className="mt-1.5 h-11"
                        {...register("address")}
                      />
                      <FieldErrorText
                        id="address-error"
                        message={errors.address?.message}
                      />
                    </div>
                  ) : null}

                  <div>
                    <Label htmlFor="notes" className="text-base">
                      Observações{" "}
                      <span className="font-normal text-muted-foreground">
                        (opcional)
                      </span>
                    </Label>
                    <Textarea
                      id="notes"
                      rows={4}
                      maxLength={500}
                      placeholder="Quantidade de madrinhas, preferências, referências…"
                      aria-describedby="notes-hint"
                      className="mt-1.5 min-h-28 text-base"
                      {...register("notes")}
                    />
                    <div className="mt-1.5 flex items-start justify-between gap-3">
                      <p
                        id="notes-hint"
                        className="text-sm text-muted-foreground"
                      >
                        Máximo de 500 caracteres.
                      </p>
                      <span className="text-sm tabular-nums text-muted-foreground">
                        {notes?.length ?? 0}/500
                      </span>
                    </div>
                    <FieldErrorText
                      id="notes-error"
                      message={errors.notes?.message}
                    />
                  </div>

                  <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={() => goToStep(1)}
                      className="w-full sm:w-auto"
                    >
                      <ArrowLeft className="size-4" aria-hidden="true" />
                      Voltar
                    </Button>
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full sm:w-auto"
                    >
                      Continuar
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </form>
              ) : null}

              {step === 3 ? (
                <div className="mt-6 space-y-5">
                  <div className="rounded-2xl border border-border/80 bg-card p-5">
                    <h4 className="font-heading text-xl font-medium text-foreground">
                      Serviços
                    </h4>
                    <ul className="mt-3 space-y-2.5">
                      {total.lines.map((line) => (
                        <ServiceLineItem
                          key={line.service.slug}
                          line={line}
                        />
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-border/80 bg-card p-5">
                    <h4 className="font-heading text-xl font-medium text-foreground">
                      Seus dados
                    </h4>
                    <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-muted-foreground">Nome</dt>
                        <dd className="text-foreground">{name}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">WhatsApp</dt>
                        <dd className="text-foreground">
                          {formatPhone(phone)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Evento</dt>
                        <dd className="text-foreground">{eventLabel}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Data</dt>
                        <dd className="text-foreground">{dateLabel}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Horário</dt>
                        <dd className="text-foreground">
                          {time || "A combinar"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Local</dt>
                        <dd className="text-foreground">
                          {location === "home" ? "Domicílio" : "Estúdio"}
                        </dd>
                      </div>
                      {location === "home" ? (
                        <div className="sm:col-span-2">
                          <dt className="text-muted-foreground">
                            Endereço e bairro
                          </dt>
                          <dd className="break-words text-foreground">
                            {address}
                          </dd>
                        </div>
                      ) : null}
                      {notes.trim() ? (
                        <div className="sm:col-span-2">
                          <dt className="text-muted-foreground">
                            Observações
                          </dt>
                          <dd className="break-words whitespace-pre-line text-foreground">
                            {notes}
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>

                  <div className="rounded-2xl border border-border/80 bg-card p-5">
                    <dl className="space-y-1.5 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-muted-foreground">
                          Serviços
                        </dt>
                        <dd className="tabular-nums">
                          {formatPrice(total.servicesCents)}
                        </dd>
                      </div>
                      {total.homeFeeCents > 0 ? (
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-muted-foreground">
                            Taxa de domicílio
                          </dt>
                          <dd className="tabular-nums">
                            {formatPrice(total.homeFeeCents)}
                          </dd>
                        </div>
                      ) : null}
                      <div className="flex items-baseline justify-between gap-3 border-t border-border/70 pt-3 text-base">
                        <dt className="font-medium text-foreground">
                          Total estimado
                        </dt>
                        <dd className="font-medium tabular-nums text-foreground">
                          {formatPrice(total.totalCents)}
                        </dd>
                      </div>
                    </dl>

                    <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
                      <Info
                        className="mt-0.5 size-4 shrink-0 text-copper"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>
                        O valor é uma estimativa e o horário será confirmado
                        pela profissional no WhatsApp. Serviços marcados como
                        &ldquo;a partir de&rdquo; podem variar.
                      </span>
                    </p>
                  </div>

                  {bookingResult?.ok ? (
                    <Button asChild size="lg" className="w-full sm:w-auto">
                      <a
                        href={bookingResult.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleSend(bookingResult.url)}
                      >
                        <MessageCircle
                          className="size-4"
                          aria-hidden="true"
                        />
                        Enviar pelo WhatsApp
                      </a>
                    </Button>
                  ) : null}

                  {bookingResult && !bookingResult.ok ? (
                    <p
                      role="alert"
                      className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm leading-relaxed text-destructive"
                    >
                      {bookingResult.error}
                    </p>
                  ) : null}

                  <div className="pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={() => goToStep(2)}
                      className="w-full sm:w-auto"
                    >
                      <ArrowLeft className="size-4" aria-hidden="true" />
                      Voltar
                    </Button>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <OrderSummary
              total={total}
              className="rounded-2xl border border-border/80 bg-card p-5"
            />
          </div>
        </aside>
      </div>

      <div
        aria-hidden="true"
        className={cn(
          step === 1 && !submitted && sectionInView ? "h-28 lg:h-0" : "h-0",
        )}
      />

      {step === 1 && !submitted && sectionInView ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(43,43,43,0.06)] backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setSummaryOpen((open) => !open)}
            aria-expanded={summaryOpen}
            aria-controls="booking-mobile-summary"
            className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="text-sm">
              <span className="font-medium text-foreground">
                {serviceCount} {serviceCount === 1 ? "serviço" : "serviços"}
              </span>
              <span className="text-muted-foreground">
                {" · "}
                {peopleCount} {peopleCount === 1 ? "pessoa" : "pessoas"}
              </span>
            </span>
            <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
              <span aria-live="polite" className="tabular-nums">
                {formatPrice(total.totalCents)}
              </span>
              <ChevronUp
                className={cn(
                  "size-4 text-muted-foreground transition-transform",
                  summaryOpen ? "rotate-0" : "rotate-180",
                )}
                aria-hidden="true"
              />
            </span>
          </button>

          {summaryOpen ? (
            <div
              id="booking-mobile-summary"
              className="max-h-[45vh] overflow-y-auto overscroll-contain pt-2 pb-1"
            >
              <OrderSummary
                total={total}
                showTitle={false}
                className="border-t border-border/70 pt-3"
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
