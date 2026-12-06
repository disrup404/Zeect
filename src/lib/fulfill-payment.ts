import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

type VerifiedPayment = {
  status: string; reference: string; amount: number; currency: string;
  id: number; paid_at?: string;
};

export async function fulfillVerifiedPayment(data: VerifiedPayment) {
  if (data.status !== "success" || data.currency !== "NGN") throw new Error("PAYMENT_NOT_SUCCESSFUL");
  return prisma.$transaction(async tx => {
    const payment = await tx.payment.findUnique({
      where: { reference: data.reference },
      include: { order: { include: { items: true } } },
    });
    if (!payment) throw new Error("PAYMENT_REFERENCE_NOT_FOUND");
    if (payment.amountKobo !== data.amount || payment.order.totalKobo !== data.amount) throw new Error("PAYMENT_AMOUNT_MISMATCH");
    if (payment.currency !== data.currency) throw new Error("PAYMENT_CURRENCY_MISMATCH");
    if (payment.status === "SUCCESS" && payment.order.paymentStatus === "SUCCESS") return payment.order;
    if (payment.order.status === "CANCELLED") throw new Error("ORDER_CANCELLED");
    if (payment.order.reservationExpiresAt && payment.order.reservationExpiresAt < new Date()) throw new Error("RESERVATION_EXPIRED");

    for (const item of payment.order.items) {
      if (!item.productId) continue;
      const changed = await tx.product.updateMany({
        where: { id: item.productId, stockQuantity: { gte: item.quantity }, reservedQuantity: { gte: item.quantity }, isActive: true },
        data: { stockQuantity: { decrement: item.quantity }, reservedQuantity: { decrement: item.quantity } },
      });
      if (changed.count !== 1) throw new Error("INSUFFICIENT_STOCK_AT_PAYMENT");
      await tx.inventoryMovement.create({
        data: { productId: item.productId, type: "SALE", quantity: -item.quantity, note: `Order ${payment.order.orderNumber}`, referenceId: payment.order.id },
      });
    }

    await tx.payment.update({
      where: { id: payment.id },
      data: { status: "SUCCESS", providerTransactionId: String(data.id), paidAt: data.paid_at ? new Date(data.paid_at) : new Date(), rawVerification: data as unknown as Prisma.InputJsonValue },
    });
    return tx.order.update({
      where: { id: payment.order.id },
      data: { status: "PROCESSING", paymentStatus: "SUCCESS", reservationExpiresAt: null },
    });
  }, { isolationLevel: "Serializable" });
}
