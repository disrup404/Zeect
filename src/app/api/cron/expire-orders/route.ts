import {NextRequest,NextResponse} from "next/server";
import {db} from "@/lib/firebase/store";
import type {FirestoreOrderItem,FirestoreProduct} from "@/lib/firebase/types";
export async function GET(request:NextRequest){
 const secret=process.env.CRON_SECRET;if(!secret||request.headers.get("authorization")!=="Bearer "+secret)return NextResponse.json({error:"Unauthorized"},{status:401});
 const snap=await db().collection("orders").where("status","==","PENDING").where("paymentStatus","==","PENDING").limit(100).get();let released=0;
 for(const doc of snap.docs){try{const didRelease=await db().runTransaction(async tx=>{const orderSnap=await tx.get(doc.ref);if(!orderSnap.exists)return false;const order=orderSnap.data()!;if(!order.reservationExpiresAt||new Date(order.reservationExpiresAt).getTime()>Date.now()||order.status!=="PENDING"||order.paymentStatus!=="PENDING")return false;const items=(order.items||[]) as FirestoreOrderItem[];const refs=items.filter((item):item is FirestoreOrderItem&{productId:string}=>typeof item.productId==="string");const products=await Promise.all(refs.map(item=>tx.get(db().collection("products").doc(item.productId))));for(let i=0;i<refs.length;i++){const productSnap=products[i];if(productSnap.exists){const product=productSnap.data() as FirestoreProduct;tx.update(productSnap.ref,{reservedQuantity:Math.max(0,Number(product.reservedQuantity||0)-refs[i].quantity)});}}tx.update(doc.ref,{status:"CANCELLED",reservationExpiresAt:null,updatedAt:new Date().toISOString()});if(order.paymentReference)tx.update(db().collection("payments").doc(order.paymentReference),{status:"FAILED"});return true;});if(didRelease)released++;}catch{/* A concurrent payment or cancellation won the transaction. */}}
 return NextResponse.json({expiredOrders:snap.size,released});
}
