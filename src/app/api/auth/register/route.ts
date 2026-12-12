import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFirebaseAdminAuth, getFirebaseAdminDb } from "@/lib/firebase/admin";

const schema = z.object({ idToken: z.string().min(20), name: z.string().trim().min(2).max(80), phone: z.string().trim().min(7).max(20) });

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Account details are invalid." }, { status: 400 });
  try {
    const decoded = await getFirebaseAdminAuth().verifyIdToken(parsed.data.idToken, true);
    if (!decoded.email) return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
    await getFirebaseAdminDb().collection("users").doc(decoded.uid).set({
      uid: decoded.uid, email: decoded.email.toLowerCase(), name: parsed.data.name, phone: parsed.data.phone,
      role: process.env.ADMIN_EMAIL?.toLowerCase() === decoded.email.toLowerCase() ? "ADMIN" : "CUSTOMER",
      isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    }, { merge: true });
    return NextResponse.json({ success: true, verificationRequired: true }, { status: 201 });
  } catch { return NextResponse.json({ error: "Account could not be created." }, { status: 401 }); }
}
