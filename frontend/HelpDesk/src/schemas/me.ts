import { z } from "zod";
import { Roles } from "../enum/roles";

export const meSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(Roles),
  createdAt: z.string(),
  updatedAt: z.string(),
  technicalAvailabilities: z
    .array(
      z.object({
        id: z.string(),
        weekDay: z.string(),
        startMinute: z.number(),
        endMinute: z.number(),
      }),
    )
    .optional(),
});

export const meResponseSchema = z.object({
  status: z.literal("success"),
  data: z.object({
    user: meSchema,
  }),
});

export type MeData = z.infer<typeof meSchema>;
export type MeResponse = z.infer<typeof meResponseSchema>;
