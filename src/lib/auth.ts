import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const cookieName = "zeecity_session";
function getSessionKey() {
  const secret = process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === "production" && (!secret || secret.length < 32)) {
    throw new Error("AUTH_SECRET must be configured with at least 32 characters before authentication can be used.");
  }
  return new TextEncoder().encode(secret || "local-development-only-change-this-secret");
}

export type SessionUser = { id: string; email: string; name: string; role: "CUSTOMER" | "ADMIN" };

export async function createSession(user: SessionUser) {
  const token = await new SignJWT(user).setProtectedHeader({ alg: "HS256" })
    .setIssuedAt().setExpirationTime("7d").sign(getSessionKey());
  const jar = await cookies();
  jar.set(cookieName, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(cookieName);
}

export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSessionKey());
    if (typeof payload.id !== "string" || typeof payload.email !== "string" || typeof payload.name !== "string" || (payload.role !== "ADMIN" && payload.role !== "CUSTOMER")) return null;
    const user = await prisma.user.findUnique({ where: { id: payload.id }, select: { id: true, email: true, name: true, role: true, isActive: true } });
    if (!user?.isActive) return null;
    return { id: user.id, email: user.email, name: user.name, role: user.role };
  } catch { return null; }
}

export async function requireAdmin() {
  const user = await getSession();
  if (!user || user.role !== "ADMIN") return null;
  return user;
}
