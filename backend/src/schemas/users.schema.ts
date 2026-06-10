import { z } from "zod";

export const WEEK_DAYS = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
] as const;

const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Horário deve estar no formato HH:mm.");

const availabilitySchema = z.object({
  weekDay: z.enum(WEEK_DAYS),
  startTime: timeSchema,
  endTime: timeSchema,
});

const userFields = {
  name: z.string().trim().min(2, "Nome deve ter pelo menos 2 caracteres."),
  email: z.string().trim().toLowerCase().email("E-mail inválido."),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres."),
};

function timeToMinute(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

function validateAvailabilities(
  availabilities: z.infer<typeof availabilitySchema>[],
  context: z.RefinementCtx,
) {
  const groupedByDay = new Map<
    (typeof WEEK_DAYS)[number],
    typeof availabilities
  >();

  for (const availability of availabilities) {
    const dayAvailabilities = groupedByDay.get(availability.weekDay) ?? [];
    dayAvailabilities.push(availability);
    groupedByDay.set(availability.weekDay, dayAvailabilities);
  }

  for (const dayAvailabilities of groupedByDay.values()) {
    const orderedAvailabilities = dayAvailabilities
      .map((availability) => ({
        ...availability,
        startMinute: timeToMinute(availability.startTime),
        endMinute: timeToMinute(availability.endTime),
      }))
      .sort((first, second) => first.startMinute - second.startMinute);

    for (let index = 0; index < orderedAvailabilities.length; index += 1) {
      const current = orderedAvailabilities[index];
      const previous = orderedAvailabilities[index - 1];

      if (current.startMinute >= current.endMinute) {
        context.addIssue({
          code: "custom",
          message: "O horário inicial deve ser anterior ao horário final.",
          path: ["availabilities", index],
        });
      }

      if (previous && current.startMinute < previous.endMinute) {
        context.addIssue({
          code: "custom",
          message: "Existem horários de atendimento sobrepostos.",
          path: ["availabilities", index],
        });
      }
    }
  }
}

export const createTechnicalSchema = z
  .object({
    ...userFields,
    availabilities: z.array(availabilitySchema).min(
      1,
      "Selecione pelo menos um horário de atendimento.",
    ),
  })
  .superRefine((data, context) => {
    validateAvailabilities(data.availabilities, context);
  });

export const updateTechnicalSchema = z
  .object({
    name: userFields.name.optional(),
    email: userFields.email.optional(),
    password: userFields.password.optional(),
    availabilities: z
      .array(availabilitySchema)
      .min(1, "Selecione pelo menos um horário de atendimento.")
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Informe pelo menos um campo para atualização.",
  })
  .superRefine((data, context) => {
    if (data.availabilities) {
      validateAvailabilities(data.availabilities, context);
    }
  });

export const createCustomerSchema = z.object(userFields);

export const updateCustomerSchema = z
  .object({
    name: userFields.name.optional(),
    email: userFields.email.optional(),
    password: userFields.password.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Informe pelo menos um campo para atualização.",
  });

export type AvailabilityInput = z.infer<typeof availabilitySchema>;

export function availabilityToMinutes(availability: AvailabilityInput) {
  return {
    weekDay: availability.weekDay,
    startMinute: timeToMinute(availability.startTime),
    endMinute: timeToMinute(availability.endTime),
  };
}
