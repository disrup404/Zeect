import { createHmac, timingSafeEqual } from "node:crypto";

export function validPaystackSignature(rawBody: string, signature: string | null) {
  if (!signature || !process.env.PAYSTACK_SECRET_KEY) return false;
  const expected = createHmac("sha512", process.env.PAYSTACK_SECRET_KEY).update(rawBody).digest("hex");
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(signature, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function verifyPaystackTransaction(reference: string) {
  const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok || !result.status || !result.data) throw new Error("PAYMENT_VERIFICATION_FAILED");
  return result.data as {
    status: string; reference: string; amount: number; currency: string;
    id: number; paid_at?: string; gateway_response?: string;
  };
}
