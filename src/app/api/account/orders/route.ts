import {NextResponse} from "next/server";
import {getSession} from "@/lib/auth";
import {db} from "@/lib/firebase/store";
import type {FirestoreOrder} from "@/lib/firebase/types";
export async function GET(){
 const user=await getSession();if(!user)return NextResponse.json({error:"Sign in to view your orders."},{status:401});
 const snap=await db().collection("orders").where("userId","==",user.id).limit(50).get();
 const orders:FirestoreOrder[]=snap.docs.map(d=>({id:d.id,...d.data()} as FirestoreOrder));
 orders.sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
 return NextResponse.json({data:orders});
}
