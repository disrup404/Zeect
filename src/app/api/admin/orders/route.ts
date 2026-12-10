import {NextResponse} from "next/server";
import {requireAdmin} from "@/lib/auth";
import {db} from "@/lib/firebase/store";
export async function GET(){
 if(!await requireAdmin())return NextResponse.json({error:"Forbidden"},{status:403});
 const snap=await db().collection("orders").limit(100).get();const orders=snap.docs.map(d=>({id:d.id,...d.data()})).sort((a:any,b:any)=>String(b.createdAt).localeCompare(String(a.createdAt)));
 return NextResponse.json({orders});
}