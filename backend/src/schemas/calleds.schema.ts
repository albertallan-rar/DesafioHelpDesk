import { z } from "zod";

export const createCalledSchema = z.object({
  title: z.string().trim().min(3, "Título deve ter pelo menos 3 caracteres."),
  description: z
    .string()
    .trim()
    .min(10, "Descrição deve ter pelo menos 10 caracteres."),
  serviceId: z.string().uuid("Serviço inválido."),
});

export const createAdditionalServiceSchema = z.object({
  title: z.string().trim().min(2, "Título deve ter pelo menos 2 caracteres."),
  description: z.string().trim().optional(),
  price: z.coerce.number().finite().nonnegative("Valor não pode ser negativo."),
});
