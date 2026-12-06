import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zeecity Cosmetics | Your Beauty, Thoughtfully Curated",
  description: "Discover skincare, body care, hair care and beauty essentials at Zeecity Cosmetics.",
  metadataBase: new URL("https://zeecitycosmetics.com")
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}