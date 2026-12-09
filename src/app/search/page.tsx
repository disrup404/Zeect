import Link from "next/link";
import {allProducts,categories} from "@/lib/catalogue";
type Props={searchParams:Promise<{q?:string}>};
const categoryKeywords:Record<string,string[]>={
 "face-cream":["face","facial","cream","acne","blemish","toner","sunscreen","spf","skin","serum"],
 "kids-cream":["kid","kids","baby","babies","child","children","infant","toddler"],
 "body-lotion":["body","lotion","moisturiser","moisturizer","oil","jelly","wash","milk"],
 "soap":["soap","bar","bathing","bath","cleanser","cleansing"],
 "hair-care":["hair","shampoo","conditioner","scalp","dandruff","braid"]
};
const normalize=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
export async function generateMetadata({searchParams}:Props){
 const {q=""}=await searchParams;
 return {title:q.trim()?"Search: "+q.trim()+" | Zeecity Cosmetics":"Search | Zeecity Cosmetics",robots:{index:false,follow:true}};
}
export default async function SearchPage({searchParams}:Props){
 const {q=""}=await searchParams;
 const term=q.trim().slice(0,100);
 const normalized=normalize(term);
 const words=normalized.split(/\\s+/).filter(Boolean);
 const matches=term?allProducts.filter(product=>{
  const name=normalize(product.name);
  return name.includes(normalized)||words.some(word=>word.length>2&&name.includes(word));
 }):[];
 const matchedCategories=term?categories.filter(category=>{
  const keywords=categoryKeywords[category.slug]||[];
  const categoryText=normalize(category.name+" "+category.description);
  return keywords.some(keyword=>words.includes(keyword)||normalized.includes(keyword))||words.some(word=>word.length>2&&categoryText.includes(word));
 }):[];
 const suggestedCategories=matches.length?[]:(matchedCategories.length?matchedCategories:[...categories]);
 const suggestions=matches.length?[]:suggestedCategories.flatMap(category=>allProducts.filter(p=>p.category===category.slug).slice(0,3)).slice(0,12);
 const displayedProducts=matches.length?matches:suggestions;
 return <main className="inner-page search-page">
  <div className="page-intro"><span className="eyebrow">Find your next essential</span><h1>Search Zeecity</h1><p>Search across our available products and five departments.</p></div>
  <form action="/search" className="search-form"><input name="q" defaultValue={term} placeholder="Try baby lotion, shampoo, soap…" aria-label="Search products" className="search-input"/><button className="search-button" type="submit">Search</button></form>
  {term&&<section className="search-results">
   {matches.length>0?<p className="search-results-note">{matches.length} product{matches.length===1?"":"s"} found for “{term}”.</p>:<>
    <div className="search-empty"><h2>We couldn’t find “{term}”.</h2><p>{matchedCategories.length?"Your search may be related to these departments. Here are some products currently listed:":"That item is not currently in our catalogue. Here are some of the products and departments we do have:"}</p></div>
    <div className="category-pills">{suggestedCategories.map(c=><Link href={"/category/"+c.slug} key={c.slug}>{c.name}</Link>)}</div>
   </>}
   {displayedProducts.length>0?<div className="product-grid catalogue-grid">{displayedProducts.map(p=><Link className="product-card" href={"/products/"+p.slug} key={p.slug}><div className="product-image"><img src={p.image} alt={p.name}/></div><div className="product-meta"><small>{categories.find(c=>c.slug===p.category)?.name}</small><h3>{p.name}</h3><p>Price to be confirmed</p></div></Link>)}</div>:<p className="search-empty">We’re still adding products to this department. Browse the full collection to see what is available.</p>}
  </section>}
 </main>;
}