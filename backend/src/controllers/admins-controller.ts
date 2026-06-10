import { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/connectPrisma";

class AdminsController {
  async index(
    request: Request,
    response: Response,
    nextFunction: NextFunction,
  ) {
    try {
      const users = await prisma.user.findMany();
      return response.status(200).json({
        status: "success",
        data: users,
        count: users.length,
      });
    } catch (error) {
      return response.status(500).json({
        message: "Internal Server Error",
        error,
      });
    }
  }
}

export { AdminsController };
