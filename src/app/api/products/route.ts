import { NextRequest,NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/firebase/store";
const querySchema=z.object({category:z.string().trim().max(80).optional(),q:z.string().trim().max(100).optional(),featured:z.enum(["true","false"]).optional(),page:z.coerce.number().int().min(1).max(1000).default(1),limit:z.coerce.number().int().min(1).max(48).default(12)});
export const dynamic="force-dynamic";
export async function GET(request:NextRequest){
 const parsed=querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));if(!parsed.success)return NextResponse.json({error:"Invalid product filters."},{status:400});
 const {category,q,featured,page,limit}=parsed.data;
 try{
  const snap=await db().collection("products").where("isActive","==",true).where("isPublished","==",true).get();
  let rows=snap.docs.map(d=>({id:d.id,...d.data()})).filter((p:any)=>!category||p.categorySlug===category).filter((p:any)=>featured!=="true"||p.isFeatured).filter((p:any)=>!q||[p.name,p.shortDescription,p.description].some(v=>String(v||"").toLowerCase().includes(q.toLowerCase())));
  rows.sort((a:any,b:any)=>Number(Boolean(b.isFeatured))-Number(Boolean(a.isFeatured))||String(b.createdAt||"").localeCompare(String(a.createdAt||"")));
  const total=rows.length;rows=rows.slice((page-1)*limit,page*limit);
  return NextResponse.json({data:rows.map((p:any)=>({...p,category:{name:p.categoryName||"",slug:p.categorySlug||""},images:Array.isArray(p.images)?p.images.slice(0,1):[]})),pagination:{page,limit,total,pages:Math.ceil(total/limit)}},{headers:{"Cache-Control":"public, s-maxage=60, stale-while-revalidate=300"}});
 }catch{return NextResponse.json({error:"Product catalogue is temporarily unavailable."},{status:503});}
}