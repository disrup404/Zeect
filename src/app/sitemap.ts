import type {MetadataRoute} from "next";
import {db} from "@/lib/firebase/store";

export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base=process.env.APP_URL||"http://localhost:3000";
 let products:{slug:string;updatedAt?:string}[]=[];
 let categories:{slug:string;createdAt?:string}[]=[];
 try{
  const [productSnap,categorySnap]=await Promise.all([
   db().collection("products").where("isActive","==",true).where("isPublished","==",true).get(),
   db().collection("categories").where("isActive","==",true).get()
  ]);
  products=productSnap.docs.map(d=>({slug:String(d.data().slug||""),updatedAt:typeof d.data().updatedAt==="string"?d.data().updatedAt:undefined})).filter(p=>p.slug);
  categories=categorySnap.docs.map(d=>({slug:String(d.data().slug||""),createdAt:typeof d.data().createdAt==="string"?d.data().createdAt:undefined})).filter(c=>c.slug);
 }catch{/* Sitemap still builds before private Firebase credentials are configured. */}
 return [
  {url:base,lastModified:new Date(),changeFrequency:"daily",priority:1},
  {url:`${base}/search`,changeFrequency:"weekly",priority:0.5},
  {url:`${base}/shop`,changeFrequency:"daily",priority:0.9},
  {url:`${base}/categories`,changeFrequency:"weekly",priority:0.8},
  {url:`${base}/our-story`,changeFrequency:"monthly",priority:0.6},
  {url:`${base}/contact`,changeFrequency:"monthly",priority:0.5},
  ...categories.map(c=>({url:`${base}/category/${c.slug}`,lastModified:c.createdAt?new Date(c.createdAt):undefined,changeFrequency:"weekly" as const,priority:0.7})),
  ...products.map(p=>({url:`${base}/products/${p.slug}`,lastModified:p.updatedAt?new Date(p.updatedAt):undefined,changeFrequency:"weekly" as const,priority:0.8}))
 ];
}
