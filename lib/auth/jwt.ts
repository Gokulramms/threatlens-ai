// lib/auth/jwt.ts - JWT authentication utilities

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "threatlens-default-secret-change-in-production"
);

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  name: string;
}

export async function signToken(payload: JWTPayload): Promise<string> {
  return await new SignJWT(payload as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_EXPIRY || "7d")
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as JWTPayload;
  } catch {
    return null;
  }
}

export async function getAuthFromRequest(req: NextRequest): Promise<JWTPayload | null> {
  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    return await verifyToken(token);
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token")?.value;
  if (token) {
    return await verifyToken(token);
  }

  return null;
}

export async function requireAuth(req: NextRequest): Promise<JWTPayload> {
  const auth = await getAuthFromRequest(req);
  if (!auth) {
    throw new Error("Unauthorized");
  }
  return auth;
}

export async function requireRole(req: NextRequest, roles: string[]): Promise<JWTPayload> {
  const auth = await requireAuth(req);
  if (!roles.includes(auth.role)) {
    throw new Error("Forbidden");
  }
  return auth;
}
