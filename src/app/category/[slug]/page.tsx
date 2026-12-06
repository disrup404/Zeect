import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "@/lib/money";

type Props = { params: Promise<{ slug: string }> };

export default async function CategoryPage({params}:Props){
  const {slug}=await params;
  const category=await prisma.category.findFirst({where:{slug,isActive:true},select:{name:true,description:true,products:{where:{isActive:true,isPublished:true},orderBy:{createdAt:"desc"},select:{id:true,name:true,slug:true,priceKobo:true,images:{orderBy:{sortOrder:"asc"},take:1,select:{url:true,alt:true}}}}}});
  if(!category)notFound();
  return <main className="min-h-screen bg-white text-[#25211f]"><header className="flex h-20 items-center justify-between border-b border-[#e9e2dc] px-6 md:px-16"><Link className="font-serif text-2xl" href="/">zee<span className="text-[#b76e79]">city</span>.</Link><Link href="/cart" className="text-xs uppercase tracking-widest">Shopping bag ↗</Link></header><div className="px-6 py-14 md:px-16"><Link href="/#categories" className="text-xs uppercase tracking-widest text-[#9c5965]">← All categories</Link><p className="mt-10 text-xs uppercase tracking-[.2em] text-[#b76e79]">The Zeecity edit</p><h1 className="mt-3 font-serif text-5xl">{category.name}</h1><p className="mt-4 max-w-xl text-sm leading-7 text-[#77716d]">{category.description}</p>{category.products.length?<div className="mt-12 grid grid-cols-2 gap-5 md:grid-cols-4">{category.products.map(p=><Link href={`/products/${p.slug}`} key={p.id}><div className="aspect-[3/4] bg-[#f8f5f0]">{p.images[0]&&<img src={p.images[0].url} alt={p.images[0].alt||p.name} className="h-full w-full object-cover"/>}</div><h2 className="mt-3 font-serif text-lg">{p.name}</h2><p className="mt-1 text-sm">{formatNaira(p.priceKobo)}</p></Link>)}</div>:<p className="mt-12 border border-[#e9e2dc] p-10 text-sm text-[#77716d]">This collection is being prepared. Please check back soon.</p>}</div></main>;
}
