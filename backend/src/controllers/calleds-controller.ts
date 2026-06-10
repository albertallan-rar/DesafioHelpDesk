import { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/connectPrisma";
import {
  createAdditionalServiceSchema,
  createCalledSchema,
} from "../schemas/calleds.schema";

function getRouteId(request: Request) {
  const id = request.params.id;
  return Array.isArray(id) ? id[0] : id;
}

const calledSelection = {
  id: true,
  title: true,
  description: true,
  serviceCategory: true,
  status: true,
  basePrice: true,
  createdAt: true,
  updatedAt: true,
  service: {
    select: {
      id: true,
      title: true,
      price: true,
    },
  },
  technical: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  user: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  additionalServices: {
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" as const },
  },
} as const;

function findTechnicalCalled(id: string, technicalId: string) {
  return prisma.called.findFirst({
    where: {
      id,
      OR: [
        { technicalId },
        {
          status: "OPEN",
          technicalId: null,
        },
      ],
    },
    select: calledSelection,
  });
}

async function updateTechnicalCalledStatus(
  request: Request,
  response: Response,
  next: NextFunction,
  currentStatus: "OPEN" | "IN_SERVICE",
  newStatus: "IN_SERVICE" | "CLOSED",
  invalidStatusMessage: string,
) {
  try {
    const called = await prisma.called.findFirst({
      where: {
        id: getRouteId(request),
        technicalId: response.locals.auth.sub,
      },
      select: { id: true, status: true },
    });

    if (!called) {
      return response.status(404).json({
        message: "Chamado não encontrado.",
      });
    }

    if (called.status !== currentStatus) {
      return response.status(409).json({
        message: invalidStatusMessage,
      });
    }

    const updatedCalled = await prisma.called.update({
      where: { id: called.id },
      data: { status: newStatus },
      select: calledSelection,
    });

    return response.status(200).json({
      status: "success",
      data: updatedCalled,
    });
  } catch (error) {
    return next(error);
  }
}

class CalledsController {
  async adminIndex(
    _request: Request,
    response: Response,
    next: NextFunction,
  ) {
    try {
      const calleds = await prisma.called.findMany({
        select: calledSelection,
        orderBy: { updatedAt: "desc" },
      });

      return response.status(200).json({
        status: "success",
        data: calleds,
        count: calleds.length,
      });
    } catch (error) {
      return next(error);
    }
  }

  async adminShow(request: Request, response: Response, next: NextFunction) {
    try {
      const called = await prisma.called.findUnique({
        where: { id: getRouteId(request) },
        select: calledSelection,
      });

      if (!called) {
        return response.status(404).json({
          message: "Chamado não encontrado.",
        });
      }

      return response.status(200).json({
        status: "success",
        data: called,
      });
    } catch (error) {
      return next(error);
    }
  }

  async index(_request: Request, response: Response, next: NextFunction) {
    try {
      const calleds = await prisma.called.findMany({
        where: { userId: response.locals.auth.sub },
        select: calledSelection,
        orderBy: { updatedAt: "desc" },
      });

      return response.status(200).json({
        status: "success",
        data: calleds,
        count: calleds.length,
      });
    } catch (error) {
      return next(error);
    }
  }

  async show(request: Request, response: Response, next: NextFunction) {
    try {
      const called = await prisma.called.findFirst({
        where: {
          id: getRouteId(request),
          userId: response.locals.auth.sub,
        },
        select: calledSelection,
      });

      if (!called) {
        return response.status(404).json({
          message: "Chamado não encontrado.",
        });
      }

      return response.status(200).json({
        status: "success",
        data: called,
      });
    } catch (error) {
      return next(error);
    }
  }

  async create(request: Request, response: Response, next: NextFunction) {
    const parsedBody = createCalledSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return response.status(400).json({
        message: parsedBody.error.issues[0]?.message,
        errors: parsedBody.error.flatten().fieldErrors,
      });
    }

    try {
      const service = await prisma.service.findFirst({
        where: {
          id: parsedBody.data.serviceId,
          active: true,
        },
        select: {
          id: true,
          title: true,
          price: true,
        },
      });

      if (!service) {
        return response.status(404).json({
          message: "Serviço não encontrado ou indisponível.",
        });
      }

      const called = await prisma.called.create({
        data: {
          title: parsedBody.data.title,
          description: parsedBody.data.description,
          serviceCategory: service.title,
          serviceId: service.id,
          basePrice: service.price,
          userId: response.locals.auth.sub,
        },
        select: calledSelection,
      });

      return response.status(201).json({
        status: "success",
        data: called,
      });
    } catch (error) {
      return next(error);
    }
  }

  async technicalIndex(
    _request: Request,
    response: Response,
    next: NextFunction,
  ) {
    try {
      const calleds = await prisma.called.findMany({
        where: {
          OR: [
            { technicalId: response.locals.auth.sub },
            {
              status: "OPEN",
              technicalId: null,
            },
          ],
        },
        select: calledSelection,
        orderBy: { updatedAt: "desc" },
      });

      return response.status(200).json({
        status: "success",
        data: calleds,
        count: calleds.length,
      });
    } catch (error) {
      return next(error);
    }
  }

  async technicalShow(
    request: Request,
    response: Response,
    next: NextFunction,
  ) {
    try {
      const called = await findTechnicalCalled(
        getRouteId(request),
        response.locals.auth.sub,
      );

      if (!called) {
        return response.status(404).json({
          message: "Chamado não encontrado.",
        });
      }

      return response.status(200).json({
        status: "success",
        data: called,
      });
    } catch (error) {
      return next(error);
    }
  }

  async startService(request: Request, response: Response, next: NextFunction) {
    try {
      const result = await prisma.called.updateMany({
        where: {
          id: getRouteId(request),
          status: "OPEN",
          technicalId: null,
        },
        data: {
          status: "IN_SERVICE",
          technicalId: response.locals.auth.sub,
        },
      });

      if (result.count === 0) {
        return response.status(409).json({
          message:
            "Este chamado já foi iniciado por outro técnico ou não está mais aberto.",
        });
      }

      const called = await findTechnicalCalled(
        getRouteId(request),
        response.locals.auth.sub,
      );

      return response.status(200).json({
        status: "success",
        data: called,
      });
    } catch (error) {
      return next(error);
    }
  }

  async closeService(request: Request, response: Response, next: NextFunction) {
    return updateTechnicalCalledStatus(
      request,
      response,
      next,
      "IN_SERVICE",
      "CLOSED",
      "Somente chamados em atendimento podem ser encerrados.",
    );
  }

  async addAdditionalService(
    request: Request,
    response: Response,
    next: NextFunction,
  ) {
    const parsedBody = createAdditionalServiceSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return response.status(400).json({
        message: parsedBody.error.issues[0]?.message,
      });
    }

    try {
      const called = await prisma.called.findFirst({
        where: {
          id: getRouteId(request),
          technicalId: response.locals.auth.sub,
          status: { not: "CLOSED" },
        },
        select: { id: true },
      });

      if (!called) {
        return response.status(404).json({
          message: "Chamado não encontrado ou já encerrado.",
        });
      }

      await prisma.calledAdditionalService.create({
        data: {
          calledId: called.id,
          ...parsedBody.data,
        },
      });

      const updatedCalled = await findTechnicalCalled(
        called.id,
        response.locals.auth.sub,
      );

      return response.status(201).json({
        status: "success",
        data: updatedCalled,
      });
    } catch (error) {
      return next(error);
    }
  }

  async deleteAdditionalService(
    request: Request,
    response: Response,
    next: NextFunction,
  ) {
    const serviceId = request.params.serviceId;
    const normalizedServiceId = Array.isArray(serviceId)
      ? serviceId[0]
      : serviceId;

    try {
      const additionalService = await prisma.calledAdditionalService.findFirst({
        where: {
          id: normalizedServiceId,
          calledId: getRouteId(request),
          called: {
            technicalId: response.locals.auth.sub,
            status: { not: "CLOSED" },
          },
        },
        select: { id: true },
      });

      if (!additionalService) {
        return response.status(404).json({
          message: "Serviço adicional não encontrado.",
        });
      }

      await prisma.calledAdditionalService.delete({
        where: { id: additionalService.id },
      });

      return response.status(204).send();
    } catch (error) {
      return next(error);
    }
  }

}

export { CalledsController };
