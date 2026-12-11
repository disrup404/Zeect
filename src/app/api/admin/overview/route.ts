import {NextResponse} from "next/server";
import {requireAdmin} from "@/lib/auth";
import {db} from "@/lib/firebase/store";
import {ensureCatalogueSeeded} from "@/lib/firebase/catalogue-sync";
import type {FirestoreOrder,FirestoreProduct} from "@/lib/firebase/types";
export async function GET(){
 if(!await requireAdmin())return NextResponse.json({error:"Forbidden"},{status:403});
 try{await ensureCatalogueSeeded();}catch{return NextResponse.json({error:"Could not load store overview."},{status:503});}
 const [p,o,u]=await Promise.all([db().collection("products").get(),db().collection("orders").get(),db().collection("users").get()]);
 const orders:FirestoreOrder[]=o.docs.map(d=>({id:d.id,...d.data()} as FirestoreOrder));
 const products:FirestoreProduct[]=p.docs.map(d=>({id:d.id,...d.data()} as FirestoreProduct));
 const paid=orders.filter(order=>order.paymentStatus==="SUCCESS");
 const recentOrders=[...orders].sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))).slice(0,8);
 const lowStock=products.filter(product=>product.isPublished&&Number(product.stockQuantity||0)<=5).slice(0,10);
 return NextResponse.json({metrics:{products:p.size,orders:o.size,customers:u.docs.filter(d=>d.data().role!=="ADMIN").length,revenueKobo:paid.reduce((sum,order)=>sum+Number(order.totalKobo||0),0)},recentOrders,lowStock});
}
