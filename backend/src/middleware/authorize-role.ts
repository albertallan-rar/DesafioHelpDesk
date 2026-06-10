import { NextFunction, Request, Response } from "express";
import type { userRoles } from "../generated/prisma/enums.js";

export function authorizeRoles(...allowedRoles: userRoles[]) {
  return (_request: Request, response: Response, next: NextFunction) => {
    const role = response.locals.auth?.role as userRoles | undefined;

    if (!role || !allowedRoles.includes(role)) {
      return response.status(403).json({
        message: "Você não possui permissão para realizar esta operação.",
      });
    }

    return next();
  };
}
