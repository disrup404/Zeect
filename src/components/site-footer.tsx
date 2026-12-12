"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
export default function SiteFooter(){
 const pathname=usePathname();if(pathname.startsWith("/admin"))return null;
 return <footer className="footer soap-site-footer"><div className="soap-footer-brand"><Link href="/" className="soap-footer-logo">zeecity.</Link><p>Zeecity Cosmetics<br/>Beauty, thoughtfully curated.</p></div><div className="soap-footer-navigation"><h2>Shop</h2><div className="soap-footer-links"><Link href="/shop">Shop all</Link><Link href="/categories">Categories</Link><Link href="/our-story">Our story</Link><Link href="/contact">Contact</Link><Link href="/account">Account</Link><Link href="/cart">Shopping bag</Link></div></div><p className="soap-copyright">© 2026 Zeecity Cosmetics. All rights reserved.</p></footer>;
}