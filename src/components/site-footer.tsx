"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
export default function SiteFooter(){
 const pathname=usePathname();
 if(pathname.startsWith("/admin"))return null;
 return <footer className="footer"><div><Link className="brand" href="/">zee<span>city</span>.</Link><p>Zeecity Cosmetics<br/>Beauty, thoughtfully curated.</p></div><div className="footer-links"><Link href="/shop">Shop</Link><Link href="/categories">Categories</Link><Link href="/our-story">Our story</Link><Link href="/contact">Contact</Link><Link href="/account">Account</Link><Link href="/cart">Shopping bag</Link></div><div>© {new Date().getFullYear()} Zeecity Cosmetics. All rights reserved.</div></footer>;
}
