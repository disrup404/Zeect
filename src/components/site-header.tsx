"use client";
import Link from "next/link";
import {useState} from "react";
export default function SiteHeader(){
 const[open,setOpen]=useState(false);
 const close=()=>setOpen(false);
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