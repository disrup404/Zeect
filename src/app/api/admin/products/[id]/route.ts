import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import {requireAdmin} from "@/lib/auth";
import {db} from "@/lib/firebase/store";
const schema=z.object({categoryId:z.string().min(1).optional(),name:z.string().trim().min(2).max(140).optional(),slug:z.string().trim().min(2).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),sku:z.string().trim().min(2).max(80).optional(),shortDescription:z.string().max(300).nullable().optional(),description:z.string().max(10000).nullable().optional(),priceKobo:z.number().int().positive().optional(),compareAtPriceKobo:z.number().int().positive().nullable().optional(),stockQuantity:z.number().int().min(0).optional(),isActive:z.boolean().optional(),isPublished:z.boolean().optional(),isFeatured:z.boolean().optional(),images:z.array(z.object({url:z.string().refine(value=>value.startsWith("/")||value.startsWith("http://")||value.startsWith("https://")),alt:z.string().max(200).optional()})).max(10).optional()});
type Ctx={params:Promise<{id:string}>};
export async function PATCH(req:NextRequest,{params}:Ctx){
 if(!await requireAdmin())return NextResponse.json({error:"Forbidden"},{status:403});
 const {id}=await params;const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid product data."},{status:400});
 try{
  const ref=db().collection("products").doc(id);await db().runTransaction(async tx=>{
   const snap=await tx.get(ref);if(!snap.exists)throw new Error("NOT_FOUND");const before=snap.data()!,next=parsed.data;
   const reserved=Number(before.reservedQuantity||0);
   if(next.stockQuantity!==undefined&&next.stockQuantity<reserved)throw new Error("STOCK_BELOW_RESERVED");
   let categoryName=before.categoryName,categorySlug=before.categorySlug;
   if(next.categoryId){const c=await tx.get(db().collection("categories").doc(next.categoryId));if(!c.exists)throw new Error("CATEGORY_NOT_FOUND");categoryName=c.data()!.name;categorySlug=c.data()!.slug;}
   const effectivePrice=next.priceKobo??Number(before.priceKobo||0);
   const effectiveStock=next.stockQuantity??Number(before.stockQuantity||0);
   const shouldPublish=next.isPublished===undefined&&effectivePrice>0&&effectiveStock>reserved;
   tx.update(ref,{...next,...(next.categoryId?{categoryName,categorySlug}:{}),...(shouldPublish?{isActive:true,isPublished:true}:{}),updatedAt:new Date().toISOString()});
   if(next.stockQuantity!==undefined&&next.stockQuantity!==Number(before.stockQuantity||0))tx.set(db().collection("inventoryMovements").doc(),{productId:id,type:"ADJUSTMENT",quantity:next.stockQuantity-Number(before.stockQuantity||0),note:"Admin stock adjustment",createdAt:new Date().toISOString()});
  });
  const updated=await ref.get();return NextResponse.json({product:{id,...updated.data()}},{headers:{"Cache-Control":"no-store"}});
 }catch(e){const m=e instanceof Error?e.message:"";if(m==="STOCK_BELOW_RESERVED")return NextResponse.json({error:"Stock cannot be set below the quantity currently reserved for checkout."},{status:409});return NextResponse.json({error:"Product not found or update conflict."},{status:404});}
}
export async function DELETE(_req:NextRequest,{params}:Ctx){
 if(!await requireAdmin())return NextResponse.json({error:"Forbidden"},{status:403});
 const {id}=await params;const ref=db().collection("products").doc(id);const snap=await ref.get();if(!snap.exists)return NextResponse.json({error:"Product not found."},{status:404});
 await ref.update({isActive:false,isPublished:false,updatedAt:new Date().toISOString()});return NextResponse.json({success:true});
}
