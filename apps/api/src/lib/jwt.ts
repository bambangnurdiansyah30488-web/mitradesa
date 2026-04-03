import jwt from "jsonwebtoken";
import type { JwtPayload } from "@mitradesa/shared-types";

const secret = process.env.JWT_SECRET;
if (!secret || !secret.trim()) {
  throw new Error(
    "JWT_SECRET is required. Refusing to start with empty JWT secret.",
  );
}
const accessExpires = process.env.JWT_ACCESS_EXPIRES ?? "1h";
const refreshExpires = process.env.JWT_REFRESH_EXPIRES ?? "7d";

export function signAccess(payload: Omit<JwtPayload, "iat" | "exp">) {
  return jwt.sign(payload, secret, {
    expiresIn: accessExpires,
  } as jwt.SignOptions);
}

export function signRefresh(payload: Omit<JwtPayload, "iat" | "exp">) {
  return jwt.sign(payload, secret, {
    expiresIn: refreshExpires,
  } as jwt.SignOptions);
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, secret) as JwtPayload;
}
