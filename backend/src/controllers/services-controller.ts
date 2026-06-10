import { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/connectPrisma";
import {
  createServiceSchema,
  updateServiceSchema,
  updateServiceStatusSchema,
} from "../schemas/services.schema";

function getRouteId(request: Request) {
  const id = request.params.id;
  return Array.isArray(id) ? id[0] : id;
}

const serviceSelection = {
  id: true,
  title: true,
  price: true,
  active: true,
  createdAt: true,
  updatedAt: true,
} as const;

class ServicesController {
  async available(_request: Request, response: Response, next: NextFunction) {
    try {
      const services = await prisma.service.findMany({
        where: { active: true },
        select: serviceSelection,
        orderBy: { title: "asc" },
      });

      return response.status(200).json({
        status: "success",
        data: services,
        count: services.length,
      });
    } catch (error) {
      return next(error);
    }
  }

  async index(_request: Request, response: Response, next: NextFunction) {
    try {
      const services = await prisma.service.findMany({
        select: serviceSelection,
        orderBy: { title: "asc" },
      });

      return response.status(200).json({
        status: "success",
        data: services,
        count: services.length,
      });
    } catch (error) {
      return next(error);
    }
  }

  async show(request: Request, response: Response, next: NextFunction) {
    try {
      const service = await prisma.service.findUnique({
        where: { id: getRouteId(request) },
        select: serviceSelection,
      });

      if (!service) {
        return response.status(404).json({
          message: "Serviço não encontrado.",
        });
      }

      return response.status(200).json({
        status: "success",
        data: service,
      });
    } catch (error) {
      return next(error);
    }
  }

  async create(request: Request, response: Response, next: NextFunction) {
    const parsedBody = createServiceSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return response.status(400).json({
        message: parsedBody.error.issues[0]?.message,
        errors: parsedBody.error.flatten().fieldErrors,
      });
    }

    try {
      const service = await prisma.service.create({
        data: parsedBody.data,
        select: serviceSelection,
      });

      return response.status(201).json({
        status: "success",
        data: service,
      });
    } catch (error) {
      return next(error);
    }
  }

  async update(request: Request, response: Response, next: NextFunction) {
    const parsedBody = updateServiceSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return response.status(400).json({
        message: parsedBody.error.issues[0]?.message,
        errors: parsedBody.error.flatten().fieldErrors,
      });
    }

    try {
      const serviceExists = await prisma.service.findUnique({
        where: { id: getRouteId(request) },
        select: { id: true },
      });

      if (!serviceExists) {
        return response.status(404).json({
          message: "Serviço não encontrado.",
        });
      }

      const service = await prisma.service.update({
        where: { id: serviceExists.id },
        data: parsedBody.data,
        select: serviceSelection,
      });

      return response.status(200).json({
        status: "success",
        data: service,
      });
    } catch (error) {
      return next(error);
    }
  }

  async updateStatus(request: Request, response: Response, next: NextFunction) {
    const parsedBody = updateServiceStatusSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return response.status(400).json({
        message: parsedBody.error.issues[0]?.message,
      });
    }

    try {
      const service = await prisma.service.update({
        where: { id: getRouteId(request) },
        data: { active: parsedBody.data.active },
        select: serviceSelection,
      });

      return response.status(200).json({
        status: "success",
        data: service,
      });
    } catch (error) {
      return next(error);
    }
  }

  async delete(request: Request, response: Response, next: NextFunction) {
    try {
      const serviceExists = await prisma.service.findUnique({
        where: { id: getRouteId(request) },
        select: { id: true },
      });

      if (!serviceExists) {
        return response.status(404).json({
          message: "Serviço não encontrado.",
        });
      }

      await prisma.service.delete({
        where: { id: serviceExists.id },
      });

      return response.status(204).send();
    } catch (error) {
      return next(error);
    }
  }
}

export { ServicesController };
