import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createFirebaseSessionCookie } from "@/lib/firebase/session";
import { getFirebaseAdminAuth, getFirebaseAdminDb } from "@/lib/firebase/admin";

const schema = z.object({ idToken: z.string().min(20) });

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Sign in again to continue." }, { status: 400 });
  try {
    const decoded = await getFirebaseAdminAuth().verifyIdToken(parsed.data.idToken, true);
    if (!decoded.email || !decoded.email_verified) return NextResponse.json({ error: "Verify your email address before signing in." }, { status: 403 });
    const email = decoded.email.toLowerCase();
    const isAdmin = Boolean(process.env.ADMIN_EMAIL && email === process.env.ADMIN_EMAIL.toLowerCase());
    const userRef = getFirebaseAdminDb().collection("users").doc(decoded.uid);
    const existing = await userRef.get();
    if (existing.data()?.isActive === false) return NextResponse.json({ error: "This account is disabled. Contact the store." }, { status: 403 });
    if (isAdmin) {
      const account = await getFirebaseAdminAuth().getUser(decoded.uid);
      if (account.customClaims?.admin !== true) await getFirebaseAdminAuth().setCustomUserClaims(decoded.uid, { ...account.customClaims, admin: true });
    }
    const name = String(existing.data()?.name || decoded.name || email.split("@")[0]);
    await userRef.set({ uid: decoded.uid, email, name, role: isAdmin || decoded.admin === true ? "ADMIN" : "CUSTOMER", isActive: true, updatedAt: new Date().toISOString(), createdAt: existing.data()?.createdAt || new Date().toISOString() }, { merge: true });
    await createFirebaseSessionCookie(parsed.data.idToken);
    return NextResponse.json({ user: { id: decoded.uid, email, name, role: isAdmin || decoded.admin === true ? "ADMIN" : "CUSTOMER" } });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_NOT_VERIFIED") return NextResponse.json({ error: "Verify your email address before signing in." }, { status: 403 });
    return NextResponse.json({ error: "Invalid or expired sign-in. Please try again." }, { status: 401 });
  }
}
