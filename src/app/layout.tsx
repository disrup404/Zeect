import type {Metadata} from "next";
import "./globals.css";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import ScrollToTop from "@/components/scroll-to-top";
import BubbleBackground from "@/components/bubble-background";
export const metadata:Metadata={title:"Zeecity Cosmetics | Your Beauty, Thoughtfully Curated",description:"Discover skincare, body care, hair care and beauty essentials at Zeecity Cosmetics.",metadataBase:new URL(process.env.APP_URL||"http://localhost:3000")};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en"><body><BubbleBackground><SiteHeader/>{children}<SiteFooter/><ScrollToTop/></BubbleBackground></body></html>;
}