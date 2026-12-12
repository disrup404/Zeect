"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useState} from "react";
import {readCart} from "@/lib/cart";

export default function SiteHeader(){
 const [open,setOpen]=useState(false);
 const [bagCount,setBagCount]=useState(0);
 const pathname=usePathname();
 const isAdmin=pathname.startsWith("/admin");
 const isSoap=pathname==="/category/soap";
 const close=()=>setOpen(false);
 useEffect(()=>{
  const update=()=>setBagCount(readCart().reduce((sum,item)=>sum+item.quantity,0));
  update();
  window.addEventListener("storage",update);
  window.addEventListener("zeecity-cart-updated",update);
  return()=>{window.removeEventListener("storage",update);window.removeEventListener("zeecity-cart-updated",update);};
 },[]);
 async function logout(){
  await fetch("/api/auth/logout",{method:"POST"});
  window.location.href="/account";
 }
 if(isAdmin) return <header className="site-header border-b border-[#f3c2d8]">
  <Link className="brand" href="/admin" onClick={close}>zee<span>city</span><small className="ml-2 text-[9px] uppercase tracking-widest">Admin</small>.</Link>
  <button className="menu-toggle" aria-label={open?"Close admin navigation":"Open admin navigation"} aria-expanded={open} onClick={()=>setOpen(!open)}><span/><span/><span/></button>
  <nav className={"nav "+(open?"nav-open":"")} aria-label="Admin navigation">
   <Link href="/admin" onClick={close}>Dashboard</Link><Link href="/admin/products" onClick={close}>Products</Link><Link href="/admin/orders" onClick={close}>Orders</Link><Link href="/" onClick={close}>View storefront</Link>
  </nav>
  <div className="header-actions"><button type="button" onClick={logout}>Sign out</button></div>
 </header>;
 if(isSoap) return <header className="site-header soap-site-header">
  <Link className="soap-brand" href="/" onClick={close}>zeecity.</Link>
  <Link className="soap-bag-link" href="/cart">Bag ({bagCount})</Link>
 </header>;
 return <header className="site-header">
  <Link className="brand" href="/" onClick={close}>zee<span>city</span>.</Link>
  <button className="menu-toggle" aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} onClick={()=>setOpen(!open)}><span/><span/><span/></button>
  <nav className={"nav "+(open?"nav-open":"")} aria-label="Main navigation">
   <Link href="/" onClick={close}>Home</Link><Link href="/shop" onClick={close}>Shop</Link><Link href="/categories" onClick={close}>Categories</Link><Link href="/our-story" onClick={close}>Our story</Link><Link href="/contact" onClick={close}>Contact</Link>
   <Link className="mobile-only" href="/search" onClick={close}>Search</Link><Link className="mobile-only" href="/account" onClick={close}>Account</Link><Link className="mobile-only" href="/cart" onClick={close}>Shopping bag</Link>
  </nav>
  <div className="header-actions"><Link href="/search">Search</Link><Link href="/account">Account</Link><Link href="/cart">Bag ↗</Link></div>
 </header>;
}