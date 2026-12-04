"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, parseISO, startOfToday } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowLeft,
  CalendarIcon,
  Check,
  CheckCircle2,
  ChevronUp,
  Info,
  MessageCircle,
  X,
} from "lucide-react";
import { cn } from "cn";
import {
  Controller,
  useForm,
  useWatch,
  type Resolver,
} from "react-hook-form";

import {
  OrderSummary,
  ServiceLineItem,
  SummaryActions,
} from "@/components/booking/order-summary";
import { ServicePicker } from "@/components/booking/service-picker";
import { useBooking } from "@/components/booking-context";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { getServiceBySlug, type ServiceGroup } from "@/lib/services";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

type Step = 1 | 2 | 3;

interface StepDefinition {
  value: Step;
  label: string;
  title: string;
  hint: string;
}

const steps: StepDefinition[] = [
  {
    value: 1,
    label: "Serviços",
    title: "Escolha os serviços",
    hint: "Selecione um ou mais serviços. A quantidade pode ser ajustada em cada item.",
  },
  {
    value: 2,
    label: "Detalhes",
    title: "Detalhes do evento",
    hint: "Conte quando e onde será o atendimento. O horário é confirmado pela profissional.",
  },
  {
    value: 3,
    label: "Revisão",
    title: "Revise e envie",
    hint: "Confira o pedido e envie tudo organizado para o WhatsApp do estúdio.",
  },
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

function StepIndicator({
  step,
  className,
}: {
  step: Step;
  className?: string;
}) {
  return (
    <ol
      aria-label="Etapas do agendamento"
      className={cn("relative grid grid-cols-3 gap-2", className)}
    >
      <span
        aria-hidden="true"
        className="absolute top-4 right-[16.666%] left-[16.666%] h-px bg-border sm:top-[1.125rem]"
      />
      <span
        aria-hidden="true"
        className="absolute top-4 left-[16.666%] h-px bg-primary transition-[width] duration-500 motion-reduce:transition-none sm:top-[1.125rem]"
        style={{ width: `${((step - 1) / 2) * 66.666}%` }}
      />

      {steps.map((item) => {
        const isCurrent = step === item.value;
        const isDone = step > item.value;

        return (
          <li
            key={item.value}
            aria-current={isCurrent ? "step" : undefined}
            className="relative z-10 flex flex-col items-center gap-2 text-center"
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex size-8 items-center justify-center rounded-t-arch border text-sm font-medium tabular-nums transition-colors sm:size-9",
                isCurrent
                  ? "border-primary bg-primary text-primary-foreground"
                  : isDone
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground",
              )}
            >
              {isDone ? (
                <Check className="size-4" strokeWidth={2} />
              ) : (
                item.value
              )}
            </span>
            <span
              className={cn(
                "max-w-full truncate text-sm",
                isCurrent
                  ? "font-medium text-foreground"
                  : isDone
                    ? "text-foreground"
                    : "text-muted-foreground",
              )}
            >
              <span className="sr-only">
                {isCurrent
                  ? "Etapa atual: "
                  : isDone
                    ? "Etapa concluída: "
                    : "Próxima etapa: "}
              </span>
              {item.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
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

export function Booking() {
  const { pendingRequest, consumeService } = useBooking();
  const [step, setStep] = useState<Step>(1);
  const [activeGroup, setActiveGroup] = useState<ServiceGroup>("noivas");
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [sectionInView, setSectionInView] = useState(
    () =>
      typeof window !== "undefined" &&
      typeof IntersectionObserver === "undefined",
  );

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
  const whatsappUrl = bookingResult?.ok ? bookingResult.url : null;
  const summaryErrorMessage =
    step === 3
      ? bookingResult && !bookingResult.ok
        ? bookingResult.error
        : undefined
      : servicesErrorMessage;
  const formId =
    step === 1
      ? "booking-services-form"
      : step === 2
        ? "booking-details-form"
        : undefined;
  const activeStep =
    steps.find((item) => item.value === step) ?? steps[0];

  // A service requested from a card always restarts the flow at step 1.
  // Adjusting state during render is React's pattern for reacting to a new prop.
  if (pendingRequest && pendingRequest.id !== handledRequestId) {
    setHandledRequestId(pendingRequest.id);

    const requestedService = getServiceBySlug(pendingRequest.slug);
    if (requestedService) {
      setActiveGroup(requestedService.group);
    }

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

    if (typeof IntersectionObserver === "undefined") {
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
    setSummaryOpen(false);
  }

  function goToStep(next: Step) {
    setSummaryOpen(false);
    setStep(next);
  }

  function handleNewBooking() {
    reset(emptyValues);
    setActiveGroup("noivas");
    goToStep(1);
    setSubmitted(false);
    setSubmittedUrl(null);
    consumeService();
  }

  function handleServicesInvalid() {
    window.requestAnimationFrame(() => {
      const error = document.getElementById("services-error");

      if (!error) {
        return;
      }

      error.focus({ preventScroll: true });
      error.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "center",
      });
    });
  }

  const eventLabel =
    eventTypeOptions.find((option) => option.value === eventType)?.label ?? "—";
  const dateLabel = date
    ? format(parseISO(date), "dd/MM/yyyy (EEEE)", { locale: ptBR })
    : "—";

  return (
    <div ref={sectionRef} className="scroll-mt-24">
      <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-8 sm:py-20 lg:py-24">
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
          <div className="mt-10 overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_24px_60px_-45px_rgba(43,43,43,0.5)]">
            <div className="flex flex-col items-center px-6 py-12 text-center sm:px-10 sm:py-14">
              <span className="flex size-14 items-center justify-center rounded-t-arch bg-muted text-copper">
                <CheckCircle2
                  className="size-6"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </span>
              <h3
                ref={successTitleRef}
                tabIndex={-1}
                className="mt-6 font-heading text-3xl font-medium tracking-tight text-foreground outline-none"
              >
                Pedido enviado para o WhatsApp
              </h3>
              <p className="mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
                Confirme o envio no WhatsApp. A profissional vai responder com
                a confirmação do horário e do valor final.
              </p>

              <div className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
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
          </div>
        ) : (
          <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_24rem]">
            <div className="min-w-0">
              <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_24px_60px_-45px_rgba(43,43,43,0.5)]">
                <div className="border-b border-border/70 bg-muted/20 px-5 py-5 sm:px-8 sm:py-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[0.7rem] font-semibold tracking-[0.2em] text-copper-deep uppercase">
                      Reserve seu horário
                    </p>
                    <p className="text-xs font-medium text-muted-foreground">
                      Passo {step} de 3
                    </p>
                  </div>
                  <StepIndicator step={step} className="mt-5" />
                </div>

                <div className="px-5 py-6 sm:px-8 sm:py-8">
                  <div
                    key={step}
                    className="animate-in fade-in-0 slide-in-from-bottom-1 duration-300 motion-reduce:animate-none"
                  >
                    <h3
                      ref={titleRef}
                      tabIndex={-1}
                      className="font-heading text-2xl font-medium tracking-tight text-foreground outline-none sm:text-3xl"
                    >
                      {activeStep.title}
                    </h3>
                    <p className="mt-2 max-w-xl text-base leading-relaxed text-muted-foreground">
                      {activeStep.hint}
                    </p>

                    {step === 1 ? (
                      <form
                        id="booking-services-form"
                        noValidate
                        onSubmit={handleSubmit(
                          () => goToStep(2),
                          handleServicesInvalid,
                        )}
                        className="mt-6"
                      >
                        <ServicePicker
                          group={activeGroup}
                          onGroupChange={setActiveGroup}
                          selected={selectedServices}
                          onToggle={toggleService}
                          onQuantityChange={updateQuantity}
                          errorMessage={servicesErrorMessage}
                        />
                      </form>
                    ) : null}

                    {step === 2 ? (
                      <form
                        id="booking-details-form"
                        noValidate
                        onSubmit={handleSubmit(() => goToStep(3))}
                        className="mt-6 space-y-7"
                      >
                        <section
                          aria-labelledby="details-contact"
                          className="space-y-5"
                        >
                          <h4
                            id="details-contact"
                            className="font-sans text-xs font-semibold tracking-[0.16em] text-copper-deep uppercase"
                          >
                            Contato
                          </h4>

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
                        </section>

                        <section
                          aria-labelledby="details-event"
                          className="space-y-5 border-t border-border/60 pt-6"
                        >
                          <h4
                            id="details-event"
                            className="font-sans text-xs font-semibold tracking-[0.16em] text-copper-deep uppercase"
                          >
                            Evento
                          </h4>

                          <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                              <Label
                                htmlFor="eventType"
                                className="text-base"
                              >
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
                                      aria-invalid={Boolean(
                                        errors.eventType,
                                      )}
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
                                          errors.date
                                            ? "date-error"
                                            : undefined
                                        }
                                        className={cn(
                                          "mt-1.5 h-11 w-full justify-start gap-2 font-normal",
                                          !field.value &&
                                            "text-muted-foreground",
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
                                              ? format(
                                                  selectedDate,
                                                  "yyyy-MM-dd",
                                                )
                                              : "",
                                          );
                                          setDateOpen(false);
                                        }}
                                        disabled={{
                                          before: startOfToday(),
                                        }}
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

                            <div>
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
                        </section>

                        <section
                          aria-labelledby="details-notes"
                          className="space-y-5 border-t border-border/60 pt-6"
                        >
                          <h4
                            id="details-notes"
                            className="font-sans text-xs font-semibold tracking-[0.16em] text-copper-deep uppercase"
                          >
                            Observações
                          </h4>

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
                        </section>
                      </form>
                    ) : null}

                    {step === 3 ? (
                      <div className="mt-6">
                        <div className="overflow-hidden rounded-2xl border border-border/80 bg-background/40">
                          <section
                            aria-labelledby="review-services"
                            className="p-4 sm:p-5"
                          >
                            <h4
                              id="review-services"
                              className="font-heading text-xl font-medium text-foreground"
                            >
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
                          </section>

                          <section
                            aria-labelledby="review-details"
                            className="border-t border-border/70 p-4 sm:p-5"
                          >
                            <h4
                              id="review-details"
                              className="font-heading text-xl font-medium text-foreground"
                            >
                              Seus dados
                            </h4>
                            <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                              <div>
                                <dt className="text-muted-foreground">Nome</dt>
                                <dd className="text-foreground">{name}</dd>
                              </div>
                              <div>
                                <dt className="text-muted-foreground">
                                  WhatsApp
                                </dt>
                                <dd className="text-foreground">
                                  {formatPhone(phone)}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-muted-foreground">
                                  Evento
                                </dt>
                                <dd className="text-foreground">
                                  {eventLabel}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-muted-foreground">Data</dt>
                                <dd className="text-foreground">
                                  {dateLabel}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-muted-foreground">
                                  Horário
                                </dt>
                                <dd className="text-foreground">
                                  {time || "A combinar"}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-muted-foreground">
                                  Local
                                </dt>
                                <dd className="text-foreground">
                                  {location === "home"
                                    ? "Domicílio"
                                    : "Estúdio"}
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
                          </section>

                          <section
                            aria-labelledby="review-total"
                            className="border-t border-border/70 p-4 sm:p-5"
                          >
                            <h4
                              id="review-total"
                              className="font-heading text-xl font-medium text-foreground"
                            >
                              Valores
                            </h4>
                            <dl className="mt-3 space-y-2 text-sm">
                              <div className="flex items-center justify-between gap-3">
                                <dt className="text-muted-foreground">
                                  Serviços
                                </dt>
                                <dd className="tabular-nums text-foreground">
                                  {formatPrice(total.servicesCents)}
                                </dd>
                              </div>
                              {total.homeFeeCents > 0 ? (
                                <div className="flex items-center justify-between gap-3">
                                  <dt className="text-muted-foreground">
                                    Taxa de domicílio
                                  </dt>
                                  <dd className="tabular-nums text-foreground">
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
                                O valor é uma estimativa e o horário será
                                confirmado pela profissional no WhatsApp.
                                Serviços marcados como &ldquo;a partir de&rdquo;
                                podem variar.
                              </span>
                            </p>
                          </section>
                        </div>

                        {bookingResult && !bookingResult.ok ? (
                          <p
                            role="alert"
                            className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm leading-relaxed text-destructive"
                          >
                            {bookingResult.error}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>

                {step > 1 ? (
                  <div className="flex items-center justify-between gap-3 border-t border-border/70 bg-muted/20 px-5 py-4 sm:px-8">
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={() => goToStep(step === 3 ? 2 : 1)}
                      className="w-full sm:w-auto"
                    >
                      <ArrowLeft className="size-4" aria-hidden="true" />
                      Voltar
                    </Button>
                    <p className="hidden text-sm text-muted-foreground sm:block">
                      Total estimado{" "}
                      <span className="font-medium tabular-nums text-foreground">
                        {formatPrice(total.totalCents)}
                      </span>
                    </p>
                  </div>
                ) : null}
              </div>
            </div>

            <aside className="hidden lg:block">
              <div className="sticky top-24">
                <OrderSummary
                  total={total}
                  location={location}
                  className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_20px_50px_-40px_rgba(43,43,43,0.45)]"
                  footer={
                    <SummaryActions
                      step={step}
                      formId={formId}
                      whatsappUrl={whatsappUrl}
                      errorMessage={summaryErrorMessage}
                      hasServices={total.lines.length > 0}
                      onAction={() => setSummaryOpen(false)}
                      onWhatsAppClick={
                        bookingResult?.ok
                          ? () => handleSend(bookingResult.url)
                          : undefined
                      }
                    />
                  }
                />
              </div>
            </aside>
          </div>
        )}
      </div>

      <div
        aria-hidden="true"
        className={cn(
          !submitted && sectionInView ? "h-28 lg:h-0" : "h-0",
        )}
      />

      {!submitted && sectionInView ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(43,43,43,0.06)] backdrop-blur lg:hidden">
          <div className="mx-auto flex w-full max-w-6xl items-center gap-3">
            <button
              type="button"
              onClick={() => setSummaryOpen(true)}
              aria-haspopup="dialog"
              aria-controls="booking-summary-dialog"
              aria-expanded={summaryOpen}
              className="flex min-h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-xl px-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="min-w-0">
                <span className="block truncate text-xs text-muted-foreground">
                  {serviceCount === 0
                    ? "Nenhum serviço"
                    : `${serviceCount} ${
                        serviceCount === 1 ? "serviço" : "serviços"
                      } · ${peopleCount} ${
                        peopleCount === 1 ? "pessoa" : "pessoas"
                      }`}
                </span>
                <span
                  aria-live="polite"
                  className="block text-base font-medium tabular-nums text-foreground"
                >
                  {formatPrice(total.totalCents)}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-copper-deep">
                <span className="hidden sm:inline">Ver resumo</span>
                <ChevronUp className="size-4" aria-hidden="true" />
              </span>
            </button>

            <div className="shrink-0">
              <SummaryActions
                step={step}
                formId={formId}
                whatsappUrl={whatsappUrl}
                compact
                onAction={() => setSummaryOpen(false)}
                onWhatsAppClick={
                  bookingResult?.ok
                    ? () => handleSend(bookingResult.url)
                    : undefined
                }
              />
            </div>
          </div>
        </div>
      ) : null}

      <Dialog open={summaryOpen} onOpenChange={setSummaryOpen}>
        <DialogContent
          id="booking-summary-dialog"
          showCloseButton={false}
          className="top-auto bottom-0 left-0 flex max-h-[85dvh] w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-t-3xl rounded-b-none border-t border-border bg-background p-0 text-foreground ring-0 duration-300 data-open:slide-in-from-bottom data-closed:slide-out-to-bottom sm:max-w-none"
        >
          <div className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-border" />

          <div className="flex items-start justify-between gap-4 px-5 pt-3 pb-2">
            <div>
              <p className="text-[0.7rem] font-semibold tracking-[0.2em] text-copper-deep uppercase">
                Seu pedido
              </p>
              <DialogTitle className="mt-1 font-heading text-2xl font-medium text-foreground">
                Comanda
              </DialogTitle>
            </div>
            <DialogClose asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Fechar resumo"
                className="size-11 shrink-0"
              >
                <X className="size-5" aria-hidden="true" />
              </Button>
            </DialogClose>
          </div>

          <DialogDescription className="sr-only">
            Serviços escolhidos, taxa de deslocamento e total estimado.
          </DialogDescription>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <OrderSummary total={total} location={location} showHeader={false} />
          </div>

          <div className="border-t border-border/70 bg-card px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <SummaryActions
              step={step}
              formId={formId}
              whatsappUrl={whatsappUrl}
              errorMessage={summaryErrorMessage}
              hasServices={total.lines.length > 0}
              onAction={() => setSummaryOpen(false)}
              onWhatsAppClick={
                bookingResult?.ok
                  ? () => handleSend(bookingResult.url)
                  : undefined
              }
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
