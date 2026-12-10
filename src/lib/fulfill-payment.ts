import {db} from "@/lib/firebase/store";
import type {FirestoreOrder,FirestoreOrderItem,FirestoreProduct} from "@/lib/firebase/types";
type VerifiedPayment={status:string;reference:string;amount:number;currency:string;id:number;paid_at?:string};
type FulfilledOrder={id:string;orderNumber:string;status:string};
export async function fulfillVerifiedPayment(data:VerifiedPayment):Promise<FulfilledOrder>{
 if(data.status!=="success"||data.currency!=="NGN")throw new Error("PAYMENT_NOT_SUCCESSFUL");
 const paymentRef=db().collection("payments").doc(data.reference);
 return db().runTransaction(async tx=>{
  const paymentSnap=await tx.get(paymentRef);if(!paymentSnap.exists)throw new Error("PAYMENT_REFERENCE_NOT_FOUND");
  const payment=paymentSnap.data()!;const orderRef=db().collection("orders").doc(String(payment.orderId));const orderSnap=await tx.get(orderRef);
  if(!orderSnap.exists)throw new Error("ORDER_NOT_FOUND");const order=orderSnap.data() as FirestoreOrder;
  if(Number(payment.amountKobo)!==data.amount||Number(order.totalKobo)!==data.amount)throw new Error("PAYMENT_AMOUNT_MISMATCH");
  if(payment.currency!==data.currency)throw new Error("PAYMENT_CURRENCY_MISMATCH");
  if(payment.status==="SUCCESS"&&order.paymentStatus==="SUCCESS")return {id:orderSnap.id,orderNumber:String(order.orderNumber||""),status:String(order.status||"PROCESSING")};
  if(order.status==="CANCELLED")throw new Error("ORDER_CANCELLED");
  if(order.reservationExpiresAt&&new Date(order.reservationExpiresAt).getTime()<Date.now())throw new Error("RESERVATION_EXPIRED");
  const items:FirestoreOrderItem[]=Array.isArray(order.items)?order.items:[];
  const refs=items.filter((item):item is FirestoreOrderItem&{productId:string}=>typeof item.productId==="string");
  const productRefs=refs.map(item=>db().collection("products").doc(item.productId));
  const productSnaps=await Promise.all(productRefs.map(ref=>tx.get(ref)));
  const productById=new Map(productSnaps.map(snapshot=>[snapshot.id,snapshot] as const));
  for(const item of refs){const p=productById.get(item.productId);if(!p?.exists)throw new Error("INSUFFICIENT_STOCK_AT_PAYMENT");const product=p.data() as FirestoreProduct;if(!product.isActive||Number(product.stockQuantity||0)<item.quantity||Number(product.reservedQuantity||0)<item.quantity)throw new Error("INSUFFICIENT_STOCK_AT_PAYMENT");}
  tx.update(paymentRef,{status:"SUCCESS",providerTransactionId:String(data.id),paidAt:data.paid_at||new Date().toISOString(),rawVerification:{status:data.status,reference:data.reference,amount:data.amount,currency:data.currency,id:data.id}});
  for(const item of refs){const ref=db().collection("products").doc(item.productId);const p=productById.get(item.productId)!;const product=p.data() as FirestoreProduct;tx.update(ref,{stockQuantity:Number(product.stockQuantity)-item.quantity,reservedQuantity:Number(product.reservedQuantity||0)-item.quantity,updatedAt:new Date().toISOString()});tx.set(db().collection("inventoryMovements").doc(),{productId:item.productId,type:"SALE",quantity:-item.quantity,note:"Order "+order.orderNumber,referenceId:orderSnap.id,createdAt:new Date().toISOString()});}
  tx.update(orderRef,{status:"PROCESSING",paymentStatus:"SUCCESS",reservationExpiresAt:null,updatedAt:new Date().toISOString()});
  return {id:orderSnap.id,orderNumber:String(order.orderNumber||""),status:"PROCESSING"};
 });
}
