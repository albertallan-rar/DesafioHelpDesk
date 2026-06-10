import { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/connectPrisma";
import {
  createCustomerSchema,
  updateCustomerSchema,
} from "../schemas/users.schema";
import { hashPassword } from "../utils/password";

const customerSelection = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

function getRouteId(request: Request) {
  const id = request.params.id;
  return Array.isArray(id) ? id[0] : id;
}

class UsersController {
  async index(_request: Request, response: Response, next: NextFunction) {
    try {
      const customers = await prisma.user.findMany({
        where: { role: "USER" },
        select: customerSelection,
        orderBy: { name: "asc" },
      });

      return response.status(200).json({
        status: "success",
        data: customers,
        count: customers.length,
      });
    } catch (error) {
      return next(error);
    }
  }

  async show(request: Request, response: Response, next: NextFunction) {
    try {
      const customer = await prisma.user.findFirst({
        where: {
          id: getRouteId(request),
          role: "USER",
        },
        select: customerSelection,
      });

      if (!customer) {
        return response.status(404).json({
          message: "Cliente não encontrado.",
        });
      }

      return response.status(200).json({
        status: "success",
        data: customer,
      });
    } catch (error) {
      return next(error);
    }
  }

  async create(request: Request, response: Response, next: NextFunction) {
    const parsedBody = createCustomerSchema.safeParse(request.body);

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

      const customer = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: await hashPassword(data.password),
          role: "USER",
        },
        select: customerSelection,
      });

      return response.status(201).json({
        status: "success",
        data: customer,
      });
    } catch (error) {
      return next(error);
    }
  }

  async update(request: Request, response: Response, next: NextFunction) {
    const parsedBody = updateCustomerSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return response.status(400).json({
        message: parsedBody.error.issues[0]?.message,
        errors: parsedBody.error.flatten().fieldErrors,
      });
    }

    try {
      const data = parsedBody.data;
      const customer = await prisma.user.findFirst({
        where: {
          id: getRouteId(request),
          role: "USER",
        },
        select: { id: true },
      });

      if (!customer) {
        return response.status(404).json({
          message: "Cliente não encontrado.",
        });
      }

      if (data.email) {
        const emailAlreadyExists = await prisma.user.findFirst({
          where: {
            email: data.email,
            id: { not: customer.id },
          },
          select: { id: true },
        });

        if (emailAlreadyExists) {
          return response.status(409).json({
            message: "Já existe um usuário cadastrado com este e-mail.",
          });
        }
      }

      const updatedCustomer = await prisma.user.update({
        where: { id: customer.id },
        data: {
          name: data.name,
          email: data.email,
          password: data.password
            ? await hashPassword(data.password)
            : undefined,
        },
        select: customerSelection,
      });

      return response.status(200).json({
        status: "success",
        data: updatedCustomer,
      });
    } catch (error) {
      return next(error);
    }
  }

  async delete(request: Request, response: Response, next: NextFunction) {
    try {
      const customer = await prisma.user.findFirst({
        where: {
          id: getRouteId(request),
          role: "USER",
        },
        select: { id: true },
      });

      if (!customer) {
        return response.status(404).json({
          message: "Cliente não encontrado.",
        });
      }

      await prisma.user.delete({
        where: { id: customer.id },
      });

      return response.status(204).send();
    } catch (error) {
      return next(error);
    }
  }
}

export { UsersController };
