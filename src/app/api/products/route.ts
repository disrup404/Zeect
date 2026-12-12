import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import {db} from "@/lib/firebase/store";
import type {FirestoreProduct} from "@/lib/firebase/types";
const querySchema=z.object({category:z.string().trim().max(80).optional(),q:z.string().trim().max(100).optional(),featured:z.enum(["true","false"]).optional(),page:z.coerce.number().int().min(1).max(1000).default(1),limit:z.coerce.number().int().min(1).max(48).default(12)});
export const dynamic="force-dynamic";
export const revalidate=0;
export async function GET(request:NextRequest){
 const parsed=querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));if(!parsed.success)return NextResponse.json({error:"Invalid product filters."},{status:400});
 const {category,q,featured,page,limit}=parsed.data;
 try{
  const snap=await db().collection("products").where("isActive","==",true).where("isPublished","==",true).get();
  let rows:FirestoreProduct[]=snap.docs.map(d=>({id:d.id,...d.data()} as FirestoreProduct));
  rows=rows.filter(product=>!category||product.categorySlug===category).filter(product=>featured!=="true"||product.isFeatured).filter(product=>!q||[product.name,product.shortDescription,product.description].some(value=>String(value||"").toLowerCase().includes(q.toLowerCase())));
  rows.sort((a,b)=>Number(Boolean(b.isFeatured))-Number(Boolean(a.isFeatured))||String(b.createdAt||"").localeCompare(String(a.createdAt||"")));
  const total=rows.length;rows=rows.slice((page-1)*limit,page*limit);
  return NextResponse.json({data:rows.map(product=>({...product,category:{name:product.categoryName||"",slug:product.categorySlug||""},images:Array.isArray(product.images)?product.images.slice(0,1):[]})),pagination:{page,limit,total,pages:Math.ceil(total/limit)}},{headers:{"Cache-Control":"no-store, no-cache, must-revalidate, max-age=0","CDN-Cache-Control":"no-store","Vercel-CDN-Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Product catalogue is temporarily unavailable."},{status:503,headers:{"Cache-Control":"no-store"}});}
}
