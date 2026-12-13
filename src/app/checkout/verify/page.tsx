"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { writeCart } from "@/lib/cart";

export default function VerifyPage() {
  const [reference, setReference] = useState("");
  const [message, setMessage] = useState("Confirming your payment securely…");
  const [success, setSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [verifying, setVerifying] = useState(true);

  const verifyPayment = useCallback(async (paymentReference: string) => {
    setVerifying(true);
    setMessage("Confirming your payment securely…");
    try {
      const response = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: paymentReference }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "We are still waiting for Paystack to confirm this payment.");
      }
      writeCart([]);
      setOrderNumber(data.orderNumber || "");
      setSuccess(true);
      setMessage("Your payment has been verified and your order is confirmed.");
    } catch (reason) {
      setSuccess(false);
      setMessage(reason instanceof Error
        ? reason.message
        : "We could not confirm the payment just yet. Do not pay again. You can retry this check.");
    } finally {
      setVerifying(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentReference = params.get("reference") || params.get("trxref") || "";
    setReference(paymentReference);
    if (!paymentReference) {
      setMessage("Paystack did not return a payment reference. Do not make another payment. Contact Zeecity support so the transaction can be checked.");
      setVerifying(false);
      return;
    }
    void verifyPayment(paymentReference);
  }, [verifyPayment]);

  return (
    <main className="flex min-h-[75vh] items-center justify-center px-5 py-12 text-center text-[#3B1029]">
      <section className="w-full max-w-lg border border-[#f0d5e1] bg-white/95 p-8 shadow-lg sm:p-10">
        <p className="text-xs uppercase tracking-[.2em] text-[#A61D5B]">Zeecity Cosmetics · Secure checkout</p>
        <h1 className="mt-4 font-serif text-4xl">{success ? "Thank you." : verifying ? "Checking payment" : "Payment update"}</h1>
        <p role="status" aria-live="polite" className="mt-5 text-sm leading-7 text-[#594052]">{message}</p>

        {success && (
          <>
            <div className="mt-6 border border-[#f0d5e1] bg-[#FBEFF3] p-4">
              <p className="text-xs uppercase tracking-widest text-[#76566a]">Order number</p>
              <p className="mt-2 break-all font-serif text-2xl">{orderNumber}</p>
              <p className="mt-2 text-xs text-[#76566a]">Payment successful · Order processing</p>
            </div>
            <Link href="/account/orders" className="zeecity-cart-checkout-cta mt-7 inline-flex w-full justify-center px-7 py-4 text-xs uppercase tracking-widest">View your orders</Link>
          </>
        )}

        {!success && !verifying && reference && (
          <button type="button" onClick={() => void verifyPayment(reference)} className="zeecity-cart-checkout-cta mt-7 w-full px-7 py-4 text-xs uppercase tracking-widest">
            Retry payment verification
          </button>
        )}

        {!success && !verifying && reference && (
          <p className="mt-4 break-all text-xs text-[#76566a]">Payment reference: {reference}</p>
        )}

        <Link href="/" className="mt-6 inline-block text-xs font-semibold text-[#A61D5B] underline underline-offset-4">Return to store</Link>
      </section>
    </main>
  );
}
