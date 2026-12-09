import Link from "next/link";

const cats = [
  ["Skincare", "skincare", "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=1000&q=85"],
  ["Body care", "body-care", "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85"],
  ["Hair care", "hair-care", "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1000&q=85"],
  ["Fragrance", "fragrance", "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1000&q=85"],
  ["Makeup", "makeup", "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=85"],
  ["Kids & baby care", "kids-baby-care", "https://images.ctfassets.net/j62l7jj24jl8/QbOEyyrwSPWDtFgibqBXx/3722bb254f061078a759e1450add98de/JNS_US_US_381372026622_120266200_794809_Baby_Mineral_Sunscreen_Lotion_SPF30_3oz_PR_00000_copy.webp?fm=jpg&q=80&w=1920"],
];

export default function CategoriesPage() {
  return <main className="inner-page"><div className="page-intro"><span className="eyebrow">Explore the departments</span><h1>Shop by category</h1><p>From daily essentials to family care and finishing touches, find what you need.</p></div><div className="category-grid">{cats.map(([name, slug, img]) => <Link className="category-card" href={`/category/${slug}`} key={slug}><img src={img} alt={name}/><div className="category-label"><h3>{name}</h3><span>Explore ↗</span></div></Link>)}</div></main>;
}
