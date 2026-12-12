import {allProducts,categories} from "@/lib/catalogue";
import {db} from "@/lib/firebase/store";

/** Ensures every supplied catalogue item exists in Firestore as an unpublished draft. */
export async function ensureCatalogueSeeded(){
 const store=db(),categoryRef=store.collection("categories"),productRef=store.collection("products");
 const categorySnapshot=await categoryRef.get();
 const categoryIds=new Set(categorySnapshot.docs.map(d=>d.id));
 const batch=store.batch();let writes=0;
 categories.forEach((category,index)=>{
  if(categoryIds.has(category.slug))return;
  batch.set(categoryRef.doc(category.slug),{name:category.name,slug:category.slug,description:category.description,imageUrl:category.image,isActive:true,sortOrder:index,createdAt:new Date().toISOString()});
  writes++;
 });
 const productSnapshot=await productRef.get();
 const existingBySlug=new Map(productSnapshot.docs.map(d=>[String(d.data().slug||d.id),d] as const));
 const createdAt=new Date().toISOString();
 for(const item of allProducts){
  const existing=existingBySlug.get(item.slug);
  if(existing){
   const current=existing.data();
   const isPlaceholder=String(current.shortDescription||"").includes("pending verification")||!String(current.shortDescription||"").trim();
   if(isPlaceholder&&item.description){
    batch.update(existing.ref,{shortDescription:item.description,description:item.description,updatedAt:new Date().toISOString()});
    writes++;
   }else if(!String(current.description||"").trim()&&item.description){
    batch.update(existing.ref,{description:item.description,updatedAt:new Date().toISOString()});
    writes++;
   }
   continue;
  }
  const category=categories.find(entry=>entry.slug===item.category);
  batch.set(productRef.doc(item.slug),{
   name:item.name,slug:item.slug,sku:"ZC-"+item.slug.toUpperCase(),categoryId:item.category,
   categoryName:category?.name||item.category,categorySlug:item.category,
   shortDescription:item.description||"A product for your everyday personal-care routine. Use as directed on the packaging.",
   description:item.description||"",priceKobo:0,compareAtPriceKobo:null,stockQuantity:0,reservedQuantity:0,
   isActive:true,isPublished:false,isFeatured:false,
   images:[{url:item.image,alt:item.name}],createdAt,updatedAt:createdAt
  });
  writes++;
 }
 if(writes)await batch.commit();
}
