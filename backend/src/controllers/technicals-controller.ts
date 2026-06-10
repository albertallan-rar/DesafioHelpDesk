import { NextFunction, Request, Response } from "express";
import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/connectPrisma";
import {
  availabilityToMinutes,
  createTechnicalSchema,
  updateTechnicalSchema,
} from "../schemas/users.schema";
import { hashPassword } from "../utils/password";

function minuteToTime(value: number) {
  const hours = Math.floor(value / 60)
    .toString()
    .padStart(2, "0");
  const minutes = (value % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

function getRouteId(request: Request) {
  const id = request.params.id;
  return Array.isArray(id) ? id[0] : id;
}

function serializeTechnical<
  T extends {
    technicalAvailabilities: Array<{
      id: string;
      weekDay: string;
      startMinute: number;
      endMinute: number;
    }>;
  },
>(technical: T) {
  const { technicalAvailabilities, ...user } = technical;

  return {
    ...user,
    availabilities: technicalAvailabilities.map((availability) => ({
      id: availability.id,
      weekDay: availability.weekDay,
      startTime: minuteToTime(availability.startMinute),
      endTime: minuteToTime(availability.endMinute),
    })),
  };
}

const technicalSelection = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
  technicalAvailabilities: {
    select: {
      id: true,
      weekDay: true,
      startMinute: true,
      endMinute: true,
    },
    orderBy: [{ weekDay: "asc" as const }, { startMinute: "asc" as const }],
  },
} satisfies Prisma.UserSelect;

class TechnicalsController {
  async index(_request: Request, response: Response, next: NextFunction) {
    try {
      const technicals = await prisma.user.findMany({
        where: { role: "TECHNICAL" },
        select: technicalSelection,
        orderBy: { name: "asc" },
      });

      return response.status(200).json({
        status: "success",
        data: technicals.map(serializeTechnical),
        count: technicals.length,
      });
    } catch (error) {
      return next(error);
    }
  }

  async show(request: Request, response: Response, next: NextFunction) {
    try {
      const technical = await prisma.user.findFirst({
        where: {
          id: getRouteId(request),
          role: "TECHNICAL",
        },
        select: technicalSelection,
      });

      if (!technical) {
        return response.status(404).json({
          message: "Técnico não encontrado.",
        });
      }

      return response.status(200).json({
        status: "success",
        data: serializeTechnical(technical),
      });
    } catch (error) {
      return next(error);
    }
  }

  async create(request: Request, response: Response, next: NextFunction) {
    const parsedBody = createTechnicalSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return response.status(400).json({
        message: parsedBody.error.issues[0]?.message,
        errors: parsedBody.error.flatten().fieldErrors,
      });
    }

    try {
      const data = parsedBody.data;
      const emailAlreadyExists = await prisma.user.findUnique({
        where: { email: data.email },
        select: { id: true },
      });

      if (emailAlreadyExists) {
        return response.status(409).json({
          message: "Já existe um usuário cadastrado com este e-mail.",
        });
      }

      const technical = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: await hashPassword(data.password),
          role: "TECHNICAL",
          technicalAvailabilities: {
            create: data.availabilities.map(availabilityToMinutes),
          },
        },
        select: technicalSelection,
      });

      return response.status(201).json({
        status: "success",
        data: serializeTechnical(technical),
      });
    } catch (error) {
      return next(error);
    }
  }

  async update(request: Request, response: Response, next: NextFunction) {
    const parsedBody = updateTechnicalSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return response.status(400).json({
        message: parsedBody.error.issues[0]?.message,
        errors: parsedBody.error.flatten().fieldErrors,
      });
    }

    try {
      const data = parsedBody.data;
      const technical = await prisma.user.findFirst({
        where: {
          id: getRouteId(request),
          role: "TECHNICAL",
        },
        select: { id: true },
      });

      if (!technical) {
        return response.status(404).json({
          message: "Técnico não encontrado.",
        });
      }

      if (data.email) {
        const emailAlreadyExists = await prisma.user.findFirst({
          where: {
            email: data.email,
            id: { not: technical.id },
          },
          select: { id: true },
        });

        if (emailAlreadyExists) {
          return response.status(409).json({
            message: "Já existe um usuário cadastrado com este e-mail.",
          });
        }
      }

      const password = data.password
        ? await hashPassword(data.password)
        : undefined;

      const updatedTechnical = await prisma.$transaction(async (transaction) => {
        if (data.availabilities) {
          await transaction.technicalAvailability.deleteMany({
            where: { technicalId: technical.id },
          });
        }

        return transaction.user.update({
          where: { id: technical.id },
          data: {
            name: data.name,
            email: data.email,
            password,
            ...(data.availabilities && {
              technicalAvailabilities: {
                create: data.availabilities.map(availabilityToMinutes),
              },
            }),
          },
          select: technicalSelection,
        });
      });

      return response.status(200).json({
        status: "success",
        data: serializeTechnical(updatedTechnical),
      });
    } catch (error) {
      return next(error);
    }
  }

  async delete(request: Request, response: Response, next: NextFunction) {
    try {
      const technical = await prisma.user.findFirst({
        where: {
          id: getRouteId(request),
          role: "TECHNICAL",
        },
        select: { id: true },
      });

      if (!technical) {
        return response.status(404).json({
          message: "Técnico não encontrado.",
        });
      }

      await prisma.user.delete({
        where: { id: technical.id },
      });

      return response.status(204).send();
    } catch (error) {
      return next(error);
    }
  }
}

export { TechnicalsController };
