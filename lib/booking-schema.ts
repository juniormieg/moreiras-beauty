import { isBefore, parseISO, startOfDay, startOfToday } from "date-fns";
import { z } from "zod";

export const eventTypeValues = [
  "noiva",
  "madrinha",
  "formatura",
  "festa",
  "aniversario",
  "outro",
] as const;

export type EventType = (typeof eventTypeValues)[number];

export const eventTypeOptions: { value: EventType; label: string }[] = [
  { value: "noiva", label: "Noiva" },
  { value: "madrinha", label: "Madrinha" },
  { value: "formatura", label: "Formatura" },
  { value: "festa", label: "Festa" },
  { value: "aniversario", label: "Aniversário" },
  { value: "outro", label: "Outro" },
];

export const locationValues = ["studio", "home"] as const;

export type BookingLocation = (typeof locationValues)[number];

export const locationOptions: { value: BookingLocation; label: string }[] = [
  { value: "studio", label: "Estúdio" },
  { value: "home", label: "Domicílio" },
];

export const bookingServiceSelectionSchema = z.object({
  slug: z.string().min(1),
  quantity: z
    .number()
    .int()
    .min(1, "A quantidade mínima é 1.")
    .max(10, "A quantidade máxima é 10."),
});

export type BookingServiceSelection = z.infer<
  typeof bookingServiceSelectionSchema
>;

const servicesField = z
  .array(bookingServiceSelectionSchema)
  .min(1, "Escolha pelo menos um serviço.");

const dateField = z
  .string()
  .min(1, "Escolha a data do evento.")
  .refine(
    (value) => !Number.isNaN(parseISO(value).getTime()),
    "Informe uma data válida.",
  )
  .refine(
    (value) => !isBefore(startOfDay(parseISO(value)), startOfToday()),
    "A data não pode estar no passado.",
  );

const detailsFields = {
  name: z
    .string()
    .trim()
    .min(2, "Informe seu nome.")
    .max(120, "Use no máximo 120 caracteres."),
  phone: z
    .string()
    .refine(
      (value) => /^\d{10,11}$/.test(value),
      "Informe o WhatsApp com DDD, só números.",
    ),
  eventType: z.enum(eventTypeValues, {
    error: "Escolha o tipo de evento.",
  }),
  date: dateField,
  time: z
    .string()
    .refine(
      (value) => value === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(value),
      "Informe um horário válido.",
    ),
  location: z.enum(locationValues),
  address: z.string(),
  notes: z.string().max(500, "Use no máximo 500 caracteres."),
};

function requireAddressWhenAtHome(
  data: { location: BookingLocation; address: string },
  context: z.RefinementCtx,
) {
  if (data.location === "home" && data.address.trim().length < 5) {
    context.addIssue({
      code: "custom",
      path: ["address"],
      message: "Informe o endereço e o bairro.",
    });
  }
}

export const bookingServicesStepSchema = z.object({
  services: servicesField,
});

export const bookingDetailsStepSchema = z
  .object(detailsFields)
  .superRefine(requireAddressWhenAtHome);

export const bookingSchema = z
  .object({
    services: servicesField,
    ...detailsFields,
  })
  .superRefine(requireAddressWhenAtHome);

export type BookingFormValues = z.infer<typeof bookingSchema>;
export type BookingDetailsValues = z.infer<typeof bookingDetailsStepSchema>;
export type BookingServicesValues = z.infer<typeof bookingServicesStepSchema>;
