import {NextResponse} from "next/server";
import {db} from "@/lib/firebase/store";
import type {FirestoreCategory} from "@/lib/firebase/types";
const defaults:Array<[string,string]>=[["face-cream","Face Cream"],["kids-cream","Kids Cream"],["body-lotion","Body Lotion"],["soap","Soap"],["hair-care","Hair Care"]];
export const dynamic="force-dynamic";
export async function GET(){
 try{
  const ref=db().collection("categories");const snap=await ref.get();
  if(snap.empty){const batch=db().batch();for(let i=0;i<defaults.length;i++){const [slug,name]=defaults[i];batch.set(ref.doc(slug),{name,slug,description:"",imageUrl:"",isActive:true,sortOrder:i,createdAt:new Date().toISOString()});}await batch.commit();}
  const result=await ref.where("isActive","==",true).get();
  const data:FirestoreCategory[]=result.docs.map(d=>({id:d.id,...d.data()} as FirestoreCategory));
  data.sort((a,b)=>Number(a.sortOrder||0)-Number(b.sortOrder||0)||String(a.name).localeCompare(String(b.name)));
  return NextResponse.json({data},{headers:{"Cache-Control":"public, s-maxage=300, stale-while-revalidate=900"}});
 }catch{return NextResponse.json({error:"Categories are temporarily unavailable."},{status:503});}
}
