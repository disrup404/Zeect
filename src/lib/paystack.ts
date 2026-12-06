import { createHmac, timingSafeEqual } from "node:crypto";

function safeHexEqual(expected: string, supplied: string) {
  if (!/^[0-9a-f]{128}$/i.test(supplied)) return false;
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(supplied, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Supports Paystack's timestamped signing secret and the legacy signature header. */
export function validPaystackSignature(rawBody: string, headers: Headers) {
  const modern = headers.get("paystack-signature");
  if (modern) {
    const secret = process.env.PAYSTACK_WEBHOOK_SECRET;
    if (!secret) return false;
    const parts = modern.split(",").map(part => part.trim());
    const timestamp = parts.find(part => part.startsWith("t="))?.slice(2);
    const signatures = parts.filter(part => part.startsWith("v1=")).map(part => part.slice(3).split(":").at(-1) || "");
    const seconds = Number(timestamp);
    if (!timestamp || !Number.isInteger(seconds) || Math.abs(Date.now() / 1000 - seconds) > 300 || signatures.length === 0) return false;
    const expected = createHmac("sha512", secret).update(`${seconds}.${rawBody}`).digest("hex");
    return signatures.some(signature => safeHexEqual(expected, signature));
  }

  const legacy = headers.get("x-paystack-signature");
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!legacy || !secret) return false;
  const expected = createHmac("sha512", secret).update(rawBody).digest("hex");
  return safeHexEqual(expected, legacy);
}

export async function verifyPaystackTransaction(reference: string) {
  if (!process.env.PAYSTACK_SECRET_KEY) throw new Error("PAYSTACK_NOT_CONFIGURED");
  const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  const result = await response.json();
  if (!response.ok || !result.status || !result.data) throw new Error("PAYMENT_VERIFICATION_FAILED");
  return result.data as {
    status: string; reference: string; amount: number; currency: string;
    id: number; paid_at?: string; gateway_response?: string;
  };
}
