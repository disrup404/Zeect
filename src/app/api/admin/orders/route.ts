import {NextResponse} from "next/server";
import {requireAdmin} from "@/lib/auth";
import {db} from "@/lib/firebase/store";
import type {FirestoreOrder} from "@/lib/firebase/types";
export async function GET(){
 if(!await requireAdmin())return NextResponse.json({error:"Forbidden"},{status:403});
 const snap=await db().collection("orders").limit(100).get();
 const orders:FirestoreOrder[]=snap.docs.map(d=>({id:d.id,...d.data()} as FirestoreOrder));
 orders.sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
 return NextResponse.json({orders});
}
