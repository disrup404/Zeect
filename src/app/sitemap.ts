import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.APP_URL || "http://localhost:3000";
  let products: {slug:string;updatedAt:Date}[] = [];
  let categories: {slug:string;createdAt:Date}[] = [];
  try {
    [products,categories] = await Promise.all([
      prisma.product.findMany({where:{isActive:true,isPublished:true},select:{slug:true,updatedAt:true}}),
      prisma.category.findMany({where:{isActive:true},select:{slug:true,createdAt:true}}),
    ]);
  } catch { /* The app can still build before its production database is provisioned. */ }
  return [
    {url:base,lastModified:new Date(),changeFrequency:"daily",priority:1},
    {url:`${base}/search`,changeFrequency:"weekly",priority:0.5},
    {url:`${base}/shop`,changeFrequency:"daily",priority:0.9},
    {url:`${base}/categories`,changeFrequency:"weekly",priority:0.8},
    {url:`${base}/our-story`,changeFrequency:"monthly",priority:0.6},
    {url:`${base}/contact`,changeFrequency:"monthly",priority:0.5},
    ...categories.map(c=>({url:`${base}/category/${c.slug}`,lastModified:c.createdAt,changeFrequency:"weekly" as const,priority:0.7})),
    ...products.map(p=>({url:`${base}/products/${p.slug}`,lastModified:p.updatedAt,changeFrequency:"weekly" as const,priority:0.8})),
  ];
}
