import { z } from "zod";

const priceSchema = z.coerce
  .number()
  .finite()
  .nonnegative("O valor do serviço não pode ser negativo.")
  .max(99999999.99, "O valor informado é muito alto.");

export const createServiceSchema = z.object({
  title: z.string().trim().min(2, "Título deve ter pelo menos 2 caracteres."),
  price: priceSchema,
  active: z.boolean().optional(),
});

export const updateServiceSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Título deve ter pelo menos 2 caracteres.")
      .optional(),
    price: priceSchema.optional(),
    active: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Informe pelo menos um campo para atualização.",
  });

export const updateServiceStatusSchema = z.object({
  active: z.boolean(),
});
