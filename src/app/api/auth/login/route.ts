import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createFirebaseSessionCookie } from "@/lib/firebase/session";
import { getFirebaseAdminAuth, getFirebaseAdminDb } from "@/lib/firebase/admin";

const schema = z.object({ idToken: z.string().min(20) });

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Sign in again to continue." }, { status: 400 });
  try {
    const auth = getFirebaseAdminAuth();
    const decoded = await auth.verifyIdToken(parsed.data.idToken, true);
    if (!decoded.email || !decoded.email_verified) return NextResponse.json({ error: "Verify your email address before signing in." }, { status: 403 });
    const email = decoded.email.toLowerCase();
    const account = await auth.getUser(decoded.uid);
    const configuredAdmin = Boolean(process.env.ADMIN_EMAIL && email === process.env.ADMIN_EMAIL.toLowerCase());
    if (configuredAdmin && account.customClaims?.admin !== true) {
      await auth.setCustomUserClaims(decoded.uid, { ...account.customClaims, admin: true });
    }
    const isAdmin = configuredAdmin || account.customClaims?.admin === true;
    const userRef = getFirebaseAdminDb().collection("users").doc(decoded.uid);
    const existing = await userRef.get();
    if (existing.data()?.isActive === false) return NextResponse.json({ error: "This account is disabled. Contact the store." }, { status: 403 });
    const decodedName = (decoded as unknown as { name?: string }).name;
    const name = String(existing.data()?.name || decodedName || email.split("@")[0]);
    await userRef.set({
      uid: decoded.uid, email, name, role: isAdmin ? "ADMIN" : "CUSTOMER",
      isActive: true, updatedAt: new Date().toISOString(),
      createdAt: existing.data()?.createdAt || new Date().toISOString(),
    }, { merge: true });
    await createFirebaseSessionCookie(parsed.data.idToken);
    return NextResponse.json({ user: { id: decoded.uid, email, name, role: isAdmin ? "ADMIN" : "CUSTOMER" } });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_NOT_VERIFIED") return NextResponse.json({ error: "Verify your email address before signing in." }, { status: 403 });
    return NextResponse.json({ error: "Invalid or expired sign-in. Please try again." }, { status: 401 });
  }
}
