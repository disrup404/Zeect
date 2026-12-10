import {NextResponse} from "next/server";
import {requireAdmin} from "@/lib/auth";
import {db} from "@/lib/firebase/store";
export async function GET(){
 if(!await requireAdmin())return NextResponse.json({error:"Forbidden"},{status:403});
 const [p,o,u]=await Promise.all([db().collection("products").get(),db().collection("orders").get(),db().collection("users").get()]);
 const orders=o.docs.map(d=>({id:d.id,...d.data()}));const paid=orders.filter((x:any)=>x.paymentStatus==="SUCCESS");
 const recentOrders=orders.sort((a:any,b:any)=>String(b.createdAt).localeCompare(String(a.createdAt))).slice(0,8);
 const lowStock=p.docs.map(d=>({id:d.id,...d.data()})).filter((x:any)=>x.isPublished&&Number(x.stockQuantity||0)<=5).slice(0,10);
 return NextResponse.json({metrics:{products:p.size,orders:o.size,customers:u.docs.filter(d=>d.data().role!=="ADMIN").length,revenueKobo:paid.reduce((s:number,x:any)=>s+Number(x.totalKobo||0),0)},recentOrders,lowStock});
}