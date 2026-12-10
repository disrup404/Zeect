import { cookies } from "next/headers";
import { getFirebaseAdminAuth, getFirebaseAdminDb } from "@/lib/firebase/admin";
import { FIREBASE_SESSION_COOKIE } from "@/lib/firebase/session";

export type SessionUser = { id: string; email: string; name: string; role: "CUSTOMER" | "ADMIN" };

export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(FIREBASE_SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const decoded = await getFirebaseAdminAuth().verifySessionCookie(token, true);
    if (!decoded.email || !decoded.email_verified) return null;
    const claims = decoded as unknown as { admin?: boolean; name?: string };
    const snap = await getFirebaseAdminDb().collection("users").doc(decoded.uid).get();
    const profile = snap.data();
    if (profile?.isActive === false) return null;
    const role = claims.admin === true || profile?.role === "ADMIN" ? "ADMIN" : "CUSTOMER";
    return { id: decoded.uid, email: decoded.email, name: String(profile?.name || claims.name || decoded.email.split("@")[0]), role };
  } catch { return null; }
}

export async function requireAdmin() {
  const user = await getSession();
  return user?.role === "ADMIN" ? user : null;
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(FIREBASE_SESSION_COOKIE);
}
