import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import {requireAdmin} from "@/lib/auth";
import {db} from "@/lib/firebase/store";
import type {FirestoreOrder,FirestoreOrderItem,FirestoreProduct} from "@/lib/firebase/types";
const schema=z.object({status:z.enum(["PROCESSING","SHIPPED","DELIVERED","CANCELLED"]).optional(),shippingCarrier:z.string().trim().max(80).optional(),trackingCode:z.string().trim().max(120).optional()}).refine(v=>v.status||v.shippingCarrier!==undefined||v.trackingCode!==undefined);
type Ctx={params:Promise<{id:string}>};
export async function PATCH(req:NextRequest,{params}:Ctx){
 if(!await requireAdmin())return NextResponse.json({error:"Forbidden"},{status:403});
 const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid order update."},{status:400});
 const {id}=await params;const ref=db().collection("orders").doc(id);
 try{
  await db().runTransaction(async tx=>{
   const snap=await tx.get(ref);if(!snap.exists)throw new Error("NOT_FOUND");const order=snap.data() as FirestoreOrder;
   if(parsed.data.status==="CANCELLED"&&order.paymentStatus==="SUCCESS")throw new Error("PAID_ORDER_CANNOT_CANCEL");
   if(["PROCESSING","SHIPPED","DELIVERED"].includes(parsed.data.status||"")&&order.paymentStatus!=="SUCCESS")throw new Error("ORDER_NOT_PAID");
   if(parsed.data.status==="SHIPPED"&&order.status!=="PROCESSING")throw new Error("ORDER_NOT_PROCESSING");
   if(parsed.data.status==="DELIVERED"&&order.status!=="SHIPPED")throw new Error("ORDER_NOT_SHIPPED");
   const held=(parsed.data.status==="CANCELLED"&&order.paymentStatus==="PENDING"?(order.items||[]).filter((item):item is FirestoreOrderItem&{productId:string}=>typeof item.productId==="string"):[]);
   const productSnaps=await Promise.all(held.map(item=>tx.get(db().collection("products").doc(item.productId))));
   tx.update(ref,{...parsed.data,...(parsed.data.status==="CANCELLED"?{reservationExpiresAt:null}:{}),...(parsed.data.status==="SHIPPED"?{shippedAt:new Date().toISOString()}:{}),...(parsed.data.status==="DELIVERED"?{deliveredAt:new Date().toISOString()}:{}),updatedAt:new Date().toISOString()});
   for(let i=0;i<held.length;i++){const productSnap=productSnaps[i];if(productSnap.exists){const product=productSnap.data() as FirestoreProduct;tx.update(productSnap.ref,{reservedQuantity:Math.max(0,Number(product.reservedQuantity||0)-held[i].quantity)});}}
  });
  const updated=await ref.get();return NextResponse.json({order:{id,...updated.data()}});
 }catch(e){const m=e instanceof Error?e.message:"";const messages:Record<string,string>={PAID_ORDER_CANNOT_CANCEL:"Paid orders must be refunded through Paystack before cancellation.",ORDER_NOT_PAID:"Only paid orders can move through fulfilment.",ORDER_NOT_PROCESSING:"Move the order to processing before shipping it.",ORDER_NOT_SHIPPED:"An order must be shipped before it can be delivered."};return NextResponse.json({error:messages[m]||"Order not found or update conflict."},{status:messages[m]?409:404});}
}
