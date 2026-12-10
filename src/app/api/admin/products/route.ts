import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import {requireAdmin} from "@/lib/auth";
import {db} from "@/lib/firebase/store";
import {allProducts, categories as catalogueCategories} from "@/lib/catalogue";
import type {FirestoreCategory,FirestoreProduct} from "@/lib/firebase/types";
const defaults:Array<[string,string]>=[["face-cream","Face Cream"],["kids-cream","Kids Cream"],["body-lotion","Body Lotion"],["soap","Soap"],["hair-care","Hair Care"]];
const productSchema=z.object({categoryId:z.string().min(1),name:z.string().trim().min(2).max(140),slug:z.string().trim().min(2).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),sku:z.string().trim().min(2).max(80),shortDescription:z.string().max(300).optional(),description:z.string().max(10000).optional(),priceKobo:z.number().int().positive(),compareAtPriceKobo:z.number().int().positive().nullable().optional(),stockQuantity:z.number().int().min(0),isActive:z.boolean().default(true),isPublished:z.boolean().default(false),isFeatured:z.boolean().default(false),images:z.array(z.object({url:z.string().url(),alt:z.string().max(200).optional()})).max(10).default([])});
export async function GET(){
 if(!await requireAdmin())return NextResponse.json({error:"Forbidden"},{status:403});
 const categoryRef=db().collection("categories");let cs=await categoryRef.get();
 if(cs.empty){const batch=db().batch();for(let i=0;i<defaults.length;i++){const [slug,name]=defaults[i];batch.set(categoryRef.doc(slug),{name,slug,description:"",imageUrl:"",isActive:true,sortOrder:i,createdAt:new Date().toISOString()});}await batch.commit();cs=await categoryRef.get();}
 const productRef=db().collection("products");let ps=await productRef.get();
 if(ps.empty){
  const batch=db().batch();const createdAt=new Date().toISOString();
  for(const item of allProducts){
   const category=catalogueCategories.find(entry=>entry.slug===item.category);
   batch.set(productRef.doc(item.slug),{
    name:item.name,slug:item.slug,sku:"ZC-"+item.slug.toUpperCase(),categoryId:item.category,
    categoryName:category?.name||item.category,categorySlug:item.category,
    shortDescription:"Product details, selling price and physical stock pending verification.",
    description:"",priceKobo:0,compareAtPriceKobo:null,stockQuantity:0,reservedQuantity:0,
    isActive:true,isPublished:false,isFeatured:false,images:[{url:item.image,alt:item.name}],
    createdAt,updatedAt:createdAt
   });
  }
  await batch.commit();ps=await productRef.get();
 }
 const categories:FirestoreCategory[]=cs.docs.map(d=>({id:d.id,...d.data()} as FirestoreCategory)).filter(category=>category.isActive!==false).sort((a,b)=>Number(a.sortOrder||0)-Number(b.sortOrder||0));
 const categoryMap=new Map(categories.map(category=>[category.id,category] as const));
 const products:FirestoreProduct[]=ps.docs.map(d=>({id:d.id,...d.data()} as FirestoreProduct));
 const result=products.map(product=>({...product,category:categoryMap.get(product.categoryId)||{name:product.categoryName||"Uncategorised"},reservedQuantity:Number(product.reservedQuantity||0)})).sort((a,b)=>String(b.updatedAt||"").localeCompare(String(a.updatedAt||"")));
 return NextResponse.json({products:result,categories});
}
export async function POST(request:NextRequest){
 if(!await requireAdmin())return NextResponse.json({error:"Forbidden"},{status:403});
 const parsed=productSchema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid product data.",details:parsed.error.flatten()},{status:400});
 const {images,...data}=parsed.data;
 try{
  const category=await db().collection("categories").doc(data.categoryId).get();if(!category.exists)return NextResponse.json({error:"Choose a valid category."},{status:400});
  const dup=await db().collection("products").where("slug","==",data.slug).limit(1).get();if(!dup.empty)return NextResponse.json({error:"A product with this URL slug already exists."},{status:409});
  const skuDup=await db().collection("products").where("sku","==",data.sku).limit(1).get();if(!skuDup.empty)return NextResponse.json({error:"A product with this SKU already exists."},{status:409});
  const ref=db().collection("products").doc();const categoryData=category.data()!;
  const product={...data,images,categoryName:categoryData.name,categorySlug:categoryData.slug,reservedQuantity:0,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
  const batch=db().batch();batch.set(ref,product);if(data.stockQuantity>0)batch.set(db().collection("inventoryMovements").doc(),{productId:ref.id,type:"RESTOCK",quantity:data.stockQuantity,note:"Initial stock",createdAt:new Date().toISOString()});await batch.commit();
  return NextResponse.json({product:{id:ref.id,...product,category:{name:categoryData.name,slug:categoryData.slug}}},{status:201});
 }catch{return NextResponse.json({error:"Could not create product."},{status:500});}
}