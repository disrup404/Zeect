import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zeecity Cosmetics | Your Beauty, Thoughtfully Curated",
  description: "Discover skincare, body care, hair care and beauty essentials at Zeecity Cosmetics.",
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}