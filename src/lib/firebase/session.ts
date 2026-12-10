import "server-only";

import { cookies } from "next/headers";
import { getFirebaseAdminAuth } from "@/lib/firebase/admin";

export const FIREBASE_SESSION_COOKIE = "zeecity_firebase_session";
const SESSION_DURATION_MS = 5 * 24 * 60 * 60 * 1000;

export async function createFirebaseSessionCookie(idToken: string) {
  const auth = getFirebaseAdminAuth();
  const decoded = await auth.verifyIdToken(idToken);
  if (!decoded.email_verified) {
    throw new Error("EMAIL_NOT_VERIFIED");
  }

  const sessionCookie = await auth.createSessionCookie(idToken, {
    expiresIn: SESSION_DURATION_MS,
  });

  const jar = await cookies();
  jar.set(FIREBASE_SESSION_COOKIE, sessionCookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_MS / 1000,
  });

  return decoded;
}

export async function verifyFirebaseSessionCookie() {
  const jar = await cookies();
  const sessionCookie = jar.get(FIREBASE_SESSION_COOKIE)?.value;
  if (!sessionCookie) return null;

  try {
    return await getFirebaseAdminAuth().verifySessionCookie(sessionCookie, true);
  } catch {
    return null;
  }
}

export async function clearFirebaseSessionCookie() {
  const jar = await cookies();
  jar.delete(FIREBASE_SESSION_COOKIE);
}
