"use client";
import { FormEvent, useEffect, useState } from "react";

type Category = { id: string; name: string };
type Product = { id: string; name: string; sku: string; slug: string; priceKobo: number; stockQuantity: number; reservedQuantity: number; isPublished: boolean; category: { name: string } };

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [savingId, setSavingId] = useState("");

  async function load() {
    const response = await fetch("/api/admin/products");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    setProducts(data.products);
    setCategories(data.categories);
  }

  useEffect(() => { load().catch((reason) => setError(reason.message)); }, []);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    const values = new FormData(form);
    const name = String(values.get("name"));
    const slug = String(values.get("slug") || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    const payload = {
      name, slug, sku: values.get("sku"), categoryId: values.get("categoryId"),
      priceKobo: Math.round(Number(values.get("price")) * 100),
      stockQuantity: Number(values.get("stock")), shortDescription: values.get("description"),
      isActive: true, isPublished: values.get("publish") === "on", isFeatured: false,
      images: String(values.get("image") || "").trim() ? [{ url: values.get("image"), alt: name }] : [],
    };
    try {
      const response = await fetch("/api/admin/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      form.reset();
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not create product.");
    } finally {
      setBusy(false);
    }
  }

  async function saveDetails(product: Product) {
    setSavingId(product.id);
    setError("");
    const priceInput = document.getElementById(`price-${product.id}`) as HTMLInputElement | null;
    const stockInput = document.getElementById(`stock-${product.id}`) as HTMLInputElement | null;
    const price = Number(priceInput?.value);
    const stock = Number(stockInput?.value);
    if (!Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < product.reservedQuantity) {
      setError("Enter a valid price and stock quantity. Stock cannot be below reserved orders.");
      setSavingId("");
      return;
    }
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceKobo: Math.round(price * 100), stockQuantity: stock }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save product.");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save product.");
    } finally {
      setSavingId("");
    }
  }

  async function toggle(product: Product) {
    if (!product.isPublished && (product.priceKobo <= 0 || product.stockQuantity <= 0)) {
      setError("Set a selling price and add stock before publishing this product.");
      return;
    }
    const response = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !product.isPublished }),
    });
    if (response.ok) await load();
    else setError("Could not update product visibility.");
  }

  return (
    <main className="min-h-screen bg-[#f7f5f1] px-5 py-10 text-[#282321]">
      <div className="mx-auto max-w-6xl">
        <a href="/admin" className="font-serif text-2xl">zee<span className="text-[#b76e79]">city</span>.</a>
        <h1 className="mt-10 font-serif text-4xl">Products</h1>
        <p className="mt-2 text-sm text-[#77716d]">Set verified prices and stock, then control what appears in the store.</p>
        {error && <p className="mt-5 bg-white p-4 text-sm text-red-700">{error}</p>}
        <section className="mt-8 border border-[#e8e1da] bg-white p-6">
          <h2 className="font-serif text-2xl">Add a product</h2>
          <form onSubmit={create} className="mt-5 grid gap-4 md:grid-cols-2">
            <input name="name" required placeholder="Product name" className="border p-3" />
            <input name="slug" placeholder="URL slug (optional)" className="border p-3" />
            <input name="sku" required placeholder="SKU" className="border p-3" />
            <select name="categoryId" required className="border p-3"><option value="">Choose category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
            <input name="price" required type="number" min="1" step=".01" placeholder="Price in naira" className="border p-3" />
            <input name="stock" required type="number" min="0" placeholder="Opening stock quantity" className="border p-3" />
            <input name="image" type="url" placeholder="Product image URL" className="border p-3 md:col-span-2" />
            <input name="description" placeholder="Short product description" className="border p-3 md:col-span-2" />
            <label className="flex items-center gap-2 text-sm"><input name="publish" type="checkbox" /> Publish immediately</label>
            <button disabled={busy} className="bg-[#292321] p-3 text-xs uppercase tracking-widest text-white disabled:opacity-50">{busy ? "Saving…" : "Create product"}</button>
          </form>
        </section>
        <section className="mt-8 border border-[#e8e1da] bg-white p-6">
          <h2 className="font-serif text-2xl">Catalogue</h2>
          <p className="mt-2 text-xs text-[#77716d]">Imported supplier matches start as drafts. Confirm the actual selling price and physical stock before publishing.</p>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="text-[10px] uppercase tracking-widest text-[#77716d]"><tr><th className="py-3">Product</th><th>Category</th><th>Price (₦)</th><th>Stock</th><th>Visibility</th><th>Actions</th></tr></thead>
              <tbody>{products.map((product) => (
                <tr key={product.id} className="border-t border-[#eee8e2]">
                  <td className="py-4">{product.name}<small className="block text-[#77716d]">{product.sku}</small></td>
                  <td>{product.category.name}</td>
                  <td><input id={`price-${product.id}`} type="number" min="0.01" step=".01" defaultValue={product.priceKobo ? (product.priceKobo / 100).toFixed(2) : ""} placeholder="Set price" className="w-28 border p-2" /></td>
                  <td><input id={`stock-${product.id}`} type="number" min={product.reservedQuantity} step="1" defaultValue={product.stockQuantity} className="w-20 border p-2" /><small className="block text-[#77716d]">{product.stockQuantity - product.reservedQuantity} available</small></td>
                  <td>{product.isPublished ? "Published" : "Draft"}</td>
                  <td className="whitespace-nowrap"><button disabled={savingId === product.id} onClick={() => saveDetails(product)} className="mr-3 underline disabled:opacity-50">{savingId === product.id ? "Saving…" : "Save details"}</button><button onClick={() => toggle(product)} className="underline">{product.isPublished ? "Unpublish" : "Publish"}</button></td>
                </tr>
              ))}</tbody>
            </table>
            {!products.length && <p className="py-8 text-sm text-[#77716d]">No products yet. Add the first item above.</p>}
          </div>
        </section>
      </div>
    </main>
  );
}
