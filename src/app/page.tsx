const categories = [
  { name: "Skincare", sub: "Care that shows", image: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=900&q=85" },
  { name: "Body care", sub: "Everyday indulgence", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85" },
  { name: "Hair care", sub: "Your ritual, elevated", image: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=900&q=85" }
];
const products = [
  { name: "The Daily Glow Serum", category: "SKINCARE", price: "Coming soon", image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=700&q=85" },
  { name: "Nourishing Body Cream", category: "BODY CARE", price: "Coming soon", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85" },
  { name: "Botanical Face Cleanser", category: "SKINCARE", price: "Coming soon", image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=700&q=85" },
  { name: "Softening Hair Ritual", category: "HAIR CARE", price: "Coming soon", image: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=700&q=85" }
];
export default function Home() {
  return <main>
    <div className="announcement">A considered approach to everyday beauty · Shop Zeecity Cosmetics</div>
    <header className="site-header">
      <a className="brand" href="#">zee<span>city</span>.</a>
      <nav className="nav"><a href="#shop">Shop</a><a href="#categories">Categories</a><a href="#story">Our story</a><a href="#contact">Contact</a></nav>
      <div className="header-actions"><a href="#account">Account</a><a href="#cart">Bag (0)</a></div>
    </header>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow">The Zeecity edit · Beauty, made personal</div><h1>Your beauty.<br/>Your kind of<br/>glow.</h1><p>Thoughtfully selected skincare, body care and beauty essentials for the rituals that make you feel like you.</p><a className="button light" href="#shop">Discover the collection&nbsp; ↗</a></div>
    </section>
    <section className="section" id="categories"><div className="section-head"><div className="eyebrow">Find your ritual</div><h2>Beauty, by category</h2><p>Explore the essentials for every part of your routine.</p></div>
      <div className="category-grid">{categories.map(c=><a className="category-card" href="#shop" key={c.name}><img src={c.image} alt={c.name}/><div className="category-label"><h3>{c.name}</h3><span>{c.sub} ↗</span></div></a>)}</div>
    </section>
    <section className="section" id="shop" style={{paddingTop:20}}><div className="section-head"><div className="eyebrow">A few good things</div><h2>Curated for your shelf</h2><p>A preview of the kind of care you'll find at Zeecity.</p></div>
      <div className="product-grid">{products.map(p=><article className="product-card" key={p.name}><div className="product-image"><img src={p.image} alt={p.name}/></div><div className="product-meta"><small>{p.category}</small><h3>{p.name}</h3><p>{p.price}</p></div></article>)}</div>
    </section>
    <section className="section story" id="story"><img src="https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=1200&q=85" alt="Beauty products arranged thoughtfully"/><div className="story-copy"><div className="eyebrow">The Zeecity philosophy</div><h2>Good beauty is more than what you put on.</h2><p>It's the confidence in your routine, the care behind your choices and the small moments you make for yourself. Zeecity Cosmetics brings together beauty essentials chosen to make those moments count.</p><a className="button" href="#categories">Explore Zeecity</a></div></section>
    <section className="newsletter" id="contact"><h2>A little beauty in your inbox.</h2><p>Be first to hear about new arrivals, thoughtful edits and exclusive offers.</p><form><input type="email" placeholder="Your email address" aria-label="Your email address"/><button type="button">COMING SOON</button></form></section>
    <footer className="footer"><div><a className="brand" href="#">zee<span>city</span>.</a><p>Zeecity Cosmetics<br/>Beauty, thoughtfully curated.</p></div><div className="footer-links"><a href="#shop">Shop</a><a href="#story">Our story</a><a href="#contact">Contact</a><a href="#account">Account</a></div><div>© {new Date().getFullYear()} Zeecity Cosmetics. All rights reserved.</div></footer>
  </main>;
}