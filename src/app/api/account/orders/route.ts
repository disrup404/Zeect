import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/firebase/store";
export async function GET(){
 const user=await getSession();if(!user)return NextResponse.json({error:"Sign in to view your orders."},{status:401});
 const snap=await db().collection("orders").where("userId","==",user.id).limit(50).get();
 const orders=snap.docs.map(d=>({id:d.id,...d.data()})).sort((a:any,b:any)=>String(b.createdAt).localeCompare(String(a.createdAt)));
 return NextResponse.json({data:orders});
}