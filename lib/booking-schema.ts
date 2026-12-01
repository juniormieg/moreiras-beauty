import { z } from "zod";

// TODO: definir o schema do formulário de agendamento na tarefa de Agendamento,
// com mensagens de erro em pt-BR e bloqueio de datas passadas.
export const bookingSchema = z.object({});

export type BookingFormValues = z.infer<typeof bookingSchema>;
