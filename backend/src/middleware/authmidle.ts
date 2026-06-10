import { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/connectPrisma";
import { verifyAccessToken } from "../utils/jwt";

export async function authMiddleware(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  const [scheme, token] = request.headers.authorization?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    return response.status(401).json({
      message: "Token ausente ou malformado.",
    });
  }

  try {
    const auth = verifyAccessToken(token);
    const session = await prisma.authSession.findUnique({
      where: { id: auth.sid },
      select: {
        userId: true,
        revokedAt: true,
        expiresAt: true,
      },
    });

    const isInvalidSession =
      !session ||
      session.userId !== auth.sub ||
      session.revokedAt !== null ||
      session.expiresAt <= new Date();

    if (isInvalidSession) {
      return response.status(401).json({
        message: "Sessão inválida ou encerrada.",
      });
    }

    response.locals.auth = auth;
    return next();
  } catch {
    return response.status(401).json({
      message: "Token inválido ou expirado.",
    });
  }
}
