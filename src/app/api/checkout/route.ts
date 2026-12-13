import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import {randomUUID} from "node:crypto";
import {db} from "@/lib/firebase/store";
import {getSession} from "@/lib/auth";
import type {FirestoreOrderItem,FirestoreProduct} from "@/lib/firebase/types";
const schema=z.object({customerName:z.string().trim().min(2).max(100),customerEmail:z.string().trim().email().max(254),customerPhone:z.string().trim().min(7).max(30),address:z.object({recipient:z.string().trim().min(2).max(100),phone:z.string().trim().min(7).max(30),addressLine1:z.string().trim().min(5).max(200),addressLine2:z.string().trim().max(200).optional(),city:z.string().trim().min(2).max(80),state:z.string().trim().min(2).max(80),postalCode:z.string().trim().max(20).optional(),country:z.string().trim().min(2).max(80).default("Nigeria")}),items:z.array(z.object({productId:z.string().min(1),quantity:z.number().int().min(1).max(20)})).min(1).max(30)});
export async function POST(request:NextRequest){
 const session=await getSession();
 if(!session)return NextResponse.json({error:"Sign in with an active, verified account before checkout."},{status:401});
 if(!process.env.PAYSTACK_SECRET_KEY)return NextResponse.json({error:"Online payment is not configured yet."},{status:503});
 const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Check your delivery details and cart."},{status:400});
 const {items,address,customerName,customerEmail,customerPhone}=parsed.data;
 const quantities=new Map<string,number>();for(const item of items)quantities.set(item.productId,(quantities.get(item.productId)||0)+item.quantity);
 const ids=[...quantities.keys()];const orderRef=db().collection("orders").doc();const reference=randomUUID().replaceAll("-","");const paymentRef=db().collection("payments").doc(reference);
 try{
  const order=await db().runTransaction(async tx=>{
   const snaps=await Promise.all(ids.map(id=>tx.get(db().collection("products").doc(id))));
   const products=snaps.filter(s=>s.exists);if(products.length!==ids.length)throw new Error("PRODUCT_UNAVAILABLE");
   const orderItems:FirestoreOrderItem[]=products.map(s=>{const p=s.data() as FirestoreProduct;const quantity=quantities.get(s.id)!;if(!p.isActive||!p.isPublished)throw new Error("PRODUCT_UNAVAILABLE");if(Number(p.stockQuantity||0)-Number(p.reservedQuantity||0)<quantity)throw new Error("INSUFFICIENT_STOCK");return {productId:s.id,productName:p.name,productSku:p.sku,unitPriceKobo:Number(p.priceKobo),quantity,lineTotalKobo:Number(p.priceKobo)*quantity};});
   const subtotalKobo=orderItems.reduce((n,i)=>n+i.lineTotalKobo,0);const shippingFeeKobo=Number(process.env.SHIPPING_FEE_KOBO||0);if(!Number.isSafeInteger(shippingFeeKobo)||shippingFeeKobo<0)throw new Error("INVALID_SHIPPING_CONFIGURATION");
   const totalKobo=subtotalKobo+shippingFeeKobo;if(!Number.isSafeInteger(totalKobo)||totalKobo<10000)throw new Error("MINIMUM_AMOUNT");
   for(const item of orderItems){const ref=db().collection("products").doc(item.productId!);const product=products.find(p=>p.id===item.productId)!;const p=product.data() as FirestoreProduct;tx.update(ref,{reservedQuantity:Number(p.reservedQuantity||0)+item.quantity,updatedAt:new Date().toISOString()});}
   const now=new Date().toISOString();const orderNumber="ZC-"+Date.now().toString(36).toUpperCase()+"-"+randomUUID().slice(0,6).toUpperCase();
   const record={orderNumber,userId:session?.id||null,customerName,customerEmail,customerPhone,shippingAddress:address,subtotalKobo,shippingFeeKobo,totalKobo,currency:"NGN",status:"PENDING",paymentStatus:"PENDING",reservationExpiresAt:new Date(Date.now()+30*60*1000).toISOString(),items:orderItems,createdAt:now,updatedAt:now,paymentReference:reference};
   tx.set(orderRef,record);tx.set(paymentRef,{reference,orderId:orderRef.id,amountKobo:totalKobo,currency:"NGN",status:"PENDING",createdAt:now});
   return {id:orderRef.id,...record};
  });
  // Build the callback from the exact host serving checkout. This prevents a stale APP_URL\n  // from sending Paystack back to an old Netlify site hostname and a 404 page.\n  const callbackUrl = new URL("/checkout/verify", request.nextUrl.origin).toString();
  const init=await fetch("https://api.paystack.co/transaction/initialize",{method:"POST",headers:{Authorization:"Bearer "+process.env.PAYSTACK_SECRET_KEY,"Content-Type":"application/json"},body:JSON.stringify({email:customerEmail,amount:order.totalKobo,currency:"NGN",reference,channels:["card","bank","bank_transfer","ussd","mobile_money"],callback_url:callbackUrl,metadata:{orderId:order.id,orderNumber:order.orderNumber}}),cache:"no-store",signal:AbortSignal.timeout(15000)});
  const result=await init.json().catch(()=>null);
  if(!init.ok||!result?.status||!result.data?.authorization_url){
   await db().runTransaction(async tx=>{const os=await tx.get(orderRef);if(!os.exists||os.data()!.status!=="PENDING")return;const storedItems=(os.data()!.items||[]) as FirestoreOrderItem[];const refs=storedItems.filter((item):item is FirestoreOrderItem&{productId:string}=>typeof item.productId==="string");const snaps=await Promise.all(refs.map(item=>tx.get(db().collection("products").doc(item.productId))));for(let n=0;n<refs.length;n++){const item=refs[n],snap=snaps[n];if(snap.exists){const product=snap.data() as FirestoreProduct;tx.update(snap.ref,{reservedQuantity:Math.max(0,Number(product.reservedQuantity||0)-item.quantity)});}}tx.update(orderRef,{status:"CANCELLED",reservationExpiresAt:null});tx.update(paymentRef,{status:"FAILED"});});
   return NextResponse.json({error:"Payment could not be started. Please try again."},{status:502});
  }
  await paymentRef.update({accessCode:result.data.access_code});
  return NextResponse.json({authorizationUrl:result.data.authorization_url,reference,orderNumber:order.orderNumber});
 }catch(error){const m=error instanceof Error?error.message:"";const errors:Record<string,string>={INSUFFICIENT_STOCK:"One or more items no longer have enough stock.",PRODUCT_UNAVAILABLE:"One or more products are unavailable.",MINIMUM_AMOUNT:"The minimum payment amount is ₦100."};return NextResponse.json({error:errors[m]||"Checkout could not be completed."},{status:errors[m]?409:500});}
}
