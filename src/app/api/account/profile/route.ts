import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import {getSession} from "@/lib/auth";
import {db} from "@/lib/firebase/store";
import {getFirebaseAdminAuth} from "@/lib/firebase/admin";

const schema=z.object({name:z.string().trim().min(2).max(80),phone:z.string().trim().max(30).optional().default(""),address:z.string().trim().max(500).optional().default("")});
export async function GET(){
 const user=await getSession();if(!user)return NextResponse.json({error:"Sign in to view your profile."},{status:401});
 const snap=await db().collection("users").doc(user.id).get();const data=snap.data()||{};
 return NextResponse.json({user:{name:String(data.name||user.name),email:user.email,phone:String(data.phone||""),address:String(data.address||""),role:user.role}});
}
export async function PATCH(request:NextRequest){
 const user=await getSession();if(!user)return NextResponse.json({error:"Sign in to update your profile."},{status:401});
 const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Enter a valid name, phone number and address."},{status:400});
 try{
  await Promise.all([
   db().collection("users").doc(user.id).set({...parsed.data,updatedAt:new Date().toISOString()},{merge:true}),
   getFirebaseAdminAuth().updateUser(user.id,{displayName:parsed.data.name})
  ]);
  return NextResponse.json({user:{...parsed.data,email:user.email,role:user.role}});
 }catch{return NextResponse.json({error:"Could not save your profile. Please try again."},{status:500});}
}
