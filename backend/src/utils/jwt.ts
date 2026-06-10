import { createHash, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import type { userRoles } from "../generated/prisma/enums.js";

const ACCESS_TOKEN_EXPIRES_IN_SECONDS = 15 * 60;
const REFRESH_TOKEN_EXPIRES_IN_SECONDS = 7 * 24 * 60 * 60;

type TokenType = "access" | "refresh";

export type JwtPayload = {
  sub: string;
  role: userRoles;
  sid: string;
  type: TokenType;
  jti?: string;
};

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET não foi definido no arquivo .env.");
  }

  return secret;
}

function getRefreshJwtSecret() {
  const secret = process.env.JWT_REFRESH_SECRET;

  if (!secret) {
    throw new Error("JWT_REFRESH_SECRET não foi definido no arquivo .env.");
  }

  return secret;
}

export function signAccessToken(
  payload: Pick<JwtPayload, "sub" | "role" | "sid">,
) {
  return jwt.sign({ ...payload, type: "access" }, getJwtSecret(), {
    expiresIn: ACCESS_TOKEN_EXPIRES_IN_SECONDS,
  });
}

export function signRefreshToken(
  payload: Pick<JwtPayload, "sub" | "role" | "sid">,
) {
  return jwt.sign(
    { ...payload, type: "refresh", jti: randomUUID() },
    getRefreshJwtSecret(),
    { expiresIn: REFRESH_TOKEN_EXPIRES_IN_SECONDS },
  );
}

export function verifyAccessToken(token: string) {
  const payload = jwt.verify(token, getJwtSecret()) as JwtPayload;

  if (payload.type !== "access") {
    throw new Error("Tipo de token inválido.");
  }

  return payload;
}

export function verifyRefreshToken(token: string) {
  const payload = jwt.verify(token, getRefreshJwtSecret()) as JwtPayload;

  if (payload.type !== "refresh") {
    throw new Error("Tipo de token inválido.");
  }

  return payload;
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function getRefreshTokenExpiration() {
  return new Date(Date.now() + REFRESH_TOKEN_EXPIRES_IN_SECONDS * 1000);
}
