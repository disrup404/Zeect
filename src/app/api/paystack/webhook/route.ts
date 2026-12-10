import {NextRequest,NextResponse} from "next/server";
import {validPaystackSignature,verifyPaystackTransaction} from "@/lib/paystack";
import {fulfillVerifiedPayment} from "@/lib/fulfill-payment";
import {db} from "@/lib/firebase/store";
import type {FirestoreOrderItem,FirestoreProduct} from "@/lib/firebase/types";
export async function POST(request:NextRequest){
 const raw=await request.text();if(!validPaystackSignature(raw,request.headers))return NextResponse.json({error:"Invalid signature."},{status:401});
 let event:{event?:string;data?:{reference?:string}};try{event=JSON.parse(raw);}catch{return NextResponse.json({error:"Invalid payload."},{status:400});}
 const reference=event.data?.reference;if(!reference)return NextResponse.json({received:true});
 if(event.event==="charge.failed"){
  try{const paymentRef=db().collection("payments").doc(reference);await db().runTransaction(async tx=>{const ps=await tx.get(paymentRef);if(!ps.exists||ps.data()!.status!=="PENDING")return;const orderRef=db().collection("orders").doc(ps.data()!.orderId);const os=await tx.get(orderRef);if(!os.exists||os.data()!.status!=="PENDING")return;const items=(os.data()!.items||[]) as FirestoreOrderItem[];const refs=items.filter((item):item is FirestoreOrderItem&{productId:string}=>typeof item.productId==="string");const snaps=await Promise.all(refs.map(item=>tx.get(db().collection("products").doc(item.productId))));for(let n=0;n<refs.length;n++){const item=refs[n],snap=snaps[n];if(snap.exists){const product=snap.data() as FirestoreProduct;tx.update(snap.ref,{reservedQuantity:Math.max(0,Number(product.reservedQuantity||0)-item.quantity)});}}tx.update(paymentRef,{status:"FAILED"});tx.update(orderRef,{status:"CANCELLED",reservationExpiresAt:null});});return NextResponse.json({received:true});}catch{return NextResponse.json({error:"Failed payment update pending."},{status:500});}
 }
 if(event.event!=="charge.success")return NextResponse.json({received:true});
 try{const verified=await verifyPaystackTransaction(reference);if(verified.reference!==reference)return NextResponse.json({error:"Reference mismatch."},{status:400});await fulfillVerifiedPayment(verified);return NextResponse.json({received:true});}catch{return NextResponse.json({error:"Payment fulfillment pending."},{status:500});}
}
