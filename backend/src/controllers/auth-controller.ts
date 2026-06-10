import { randomUUID, timingSafeEqual } from "node:crypto";
import { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/connectPrisma";
import {
  changePasswordSchema,
  loginSchema,
  refreshTokenSchema,
  updateMeSchema,
} from "../schemas/auth.schema";
import {
  getRefreshTokenExpiration,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";
import { comparePassword, hashPassword } from "../utils/password";

function tokensMatch(storedHash: string, tokenHash: string) {
  const storedBuffer = Buffer.from(storedHash, "hex");
  const tokenBuffer = Buffer.from(tokenHash, "hex");

  return (
    storedBuffer.length === tokenBuffer.length &&
    timingSafeEqual(storedBuffer, tokenBuffer)
  );
}

class AuthController {
  async login(request: Request, response: Response, next: NextFunction) {
    try {
      const data = loginSchema.parse(request.body);
      const user = await prisma.user.findUnique({
        where: { email: data.email },
      });

      if (!user || !(await comparePassword(data.password, user.password))) {
        return response.status(401).json({
          message: "E-mail ou senha inválidos.",
        });
      }

      const sessionId = randomUUID();
      const tokenPayload = {
        sub: user.id,
        role: user.role,
        sid: sessionId,
      };
      const accessToken = signAccessToken(tokenPayload);
      const refreshToken = signRefreshToken(tokenPayload);

      await prisma.authSession.create({
        data: {
          id: sessionId,
          userId: user.id,
          refreshTokenHash: hashToken(refreshToken),
          expiresAt: getRefreshTokenExpiration(),
        },
      });

      return response.status(200).json({
        status: "success",
        data: {
          token: accessToken,
          accessToken,
          refreshToken,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
        },
      });
    } catch (error) {
      return next(error);
    }
  }

  async logout(_request: Request, response: Response, next: NextFunction) {
    try {
      const { sid } = response.locals.auth;

      await prisma.authSession.updateMany({
        where: {
          id: sid,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
          refreshTokenHash: "",
        },
      });

      return response.status(204).send();
    } catch (error) {
      return next(error);
    }
  }

  async refreshToken(request: Request, response: Response, next: NextFunction) {
    const parsedBody = refreshTokenSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return response.status(400).json({
        message: parsedBody.error.issues[0]?.message,
      });
    }

    let refreshPayload;

    try {
      refreshPayload = verifyRefreshToken(parsedBody.data.refreshToken);
    } catch {
      return response.status(401).json({
        message: "Refresh token inválido ou expirado.",
      });
    }

    try {
      const session = await prisma.authSession.findUnique({
        where: { id: refreshPayload.sid },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
      });

      const isInvalidSession =
        !session ||
        session.userId !== refreshPayload.sub ||
        session.revokedAt !== null ||
        session.expiresAt <= new Date();

      if (isInvalidSession) {
        return response.status(401).json({
          message: "Sessão inválida ou encerrada.",
        });
      }

      const receivedTokenHash = hashToken(parsedBody.data.refreshToken);

      if (!tokensMatch(session.refreshTokenHash, receivedTokenHash)) {
        await prisma.authSession.update({
          where: { id: session.id },
          data: {
            revokedAt: new Date(),
            refreshTokenHash: "",
          },
        });

        return response.status(401).json({
          message: "Refresh token já utilizado. Sessão encerrada por segurança.",
        });
      }

      const tokenPayload = {
        sub: session.user.id,
        role: session.user.role,
        sid: session.id,
      };
      const accessToken = signAccessToken(tokenPayload);
      const newRefreshToken = signRefreshToken(tokenPayload);
      const newRefreshTokenHash = hashToken(newRefreshToken);

      const rotation = await prisma.authSession.updateMany({
        where: {
          id: session.id,
          refreshTokenHash: receivedTokenHash,
          revokedAt: null,
        },
        data: {
          refreshTokenHash: newRefreshTokenHash,
          expiresAt: getRefreshTokenExpiration(),
        },
      });

      if (rotation.count !== 1) {
        await prisma.authSession.updateMany({
          where: {
            id: session.id,
            revokedAt: null,
          },
          data: {
            revokedAt: new Date(),
            refreshTokenHash: "",
          },
        });

        return response.status(401).json({
          message:
            "Uso concorrente do refresh token detectado. Sessão encerrada por segurança.",
        });
      }

      return response.status(200).json({
        status: "success",
        data: {
          token: accessToken,
          accessToken,
          refreshToken: newRefreshToken,
          user: session.user,
        },
      });
    } catch (error) {
      return next(error);
    }
  }

  async me(_request: Request, response: Response, next: NextFunction) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: response.locals.auth.sub },
        select: {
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
            orderBy: [{ weekDay: "asc" }, { startMinute: "asc" }],
          },
        },
      });

      if (!user) {
        return response.status(404).json({
          message: "Usuário não encontrado.",
        });
      }

      return response.status(200).json({
        status: "success",
        data: {
          user,
        },
      });
    } catch (error) {
      return next(error);
    }
  }

  async updateMe(request: Request, response: Response, next: NextFunction) {
    const parsedBody = updateMeSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return response.status(400).json({
        message: parsedBody.error.issues[0]?.message,
      });
    }

    try {
      if (parsedBody.data.email) {
        const emailInUse = await prisma.user.findFirst({
          where: {
            email: parsedBody.data.email,
            id: { not: response.locals.auth.sub },
          },
          select: { id: true },
        });

        if (emailInUse) {
          return response.status(409).json({
            message: "Já existe um usuário cadastrado com este e-mail.",
          });
        }
      }

      const user = await prisma.user.update({
        where: { id: response.locals.auth.sub },
        data: parsedBody.data,
        select: {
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
            orderBy: [{ weekDay: "asc" }, { startMinute: "asc" }],
          },
        },
      });

      return response.status(200).json({
        status: "success",
        data: { user },
      });
    } catch (error) {
      return next(error);
    }
  }

  async changePassword(
    request: Request,
    response: Response,
    next: NextFunction,
  ) {
    const parsedBody = changePasswordSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return response.status(400).json({
        message: parsedBody.error.issues[0]?.message,
      });
    }

    try {
      const user = await prisma.user.findUnique({
        where: { id: response.locals.auth.sub },
        select: { password: true },
      });

      if (
        !user ||
        !(await comparePassword(
          parsedBody.data.currentPassword,
          user.password,
        ))
      ) {
        return response.status(401).json({
          message: "Senha atual incorreta.",
        });
      }

      await prisma.user.update({
        where: { id: response.locals.auth.sub },
        data: {
          password: await hashPassword(parsedBody.data.newPassword),
        },
      });

      return response.status(204).send();
    } catch (error) {
      return next(error);
    }
  }
}

export { AuthController };
