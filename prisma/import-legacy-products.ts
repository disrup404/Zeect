import { existsSync, readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
type LegacyProduct = { name: string; category: string; description?: string; price: number | string; image?: string };
const source = "legacy-products.json";

const imageSets: Record<string, string[]> = {
  skincare: [
    "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?auto=format&fit=crop&w=1000&q=85",
  ],
  body: [
    "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1000&q=85",
  ],
  hair: [
    "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=85",
  ],
  fragrance: [
    "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=85",
  ],
  makeup: [
    "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=1000&q=85",
  ],
};

function categoryFor(value: string) {
  const text = value.toLowerCase();
  if (/hair|shampoo|conditioner|wig|gel|edge control|hair oil/.test(text)) return { name: "Hair care", slug: "hair-care", group: "hair" };
  if (/perfume|fragrance|body mist|cologne|scent/.test(text)) return { name: "Fragrance", slug: "fragrance", group: "fragrance" };
  if (/makeup|lipstick|foundation|powder|mascara|eyeliner|concealer/.test(text)) return { name: "Makeup", slug: "makeup", group: "makeup" };
  if (/soap|lotion|body|cream|shea|scrub|deodorant/.test(text)) return { name: "Body care", slug: "body-care", group: "body" };
  return { name: "Skincare", slug: "skincare", group: "skincare" };
}
function imagesFor(productName: string, group: string) {
  const text = productName.toLowerCase();
  if (/sunscreen|sun screen|spf|sunblock/.test(text)) return [
    "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85",
  ];
  if (/perfume|fragrance|body mist|cologne|scent/.test(text)) return imageSets.fragrance;
  if (/soap|black soap|bar soap/.test(text)) return [
    "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=1000&q=85",
  ];
  if (/lotion|body butter|shea butter|body cream/.test(text)) return imageSets.body;
  if (/shampoo|conditioner|hair|wig|edge control|hair oil/.test(text)) return imageSets.hair;
  if (/lipstick|foundation|powder|mascara|eyeliner|concealer|makeup/.test(text)) return imageSets.makeup;
  return imageSets[group] || imageSets.skincare;
}
function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
}
function legacyImage(value?: string) {
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  const path = value.replace(/^\.\//, "").replace(/^\//, "");
  return `https://raw.githubusercontent.com/disrup404/Zeect/main/${path.split("/").map(encodeURIComponent).join("/")}`;
}

async function main() {
  if (!existsSync(source)) throw new Error(`Missing ${source}. Export the legacy products table to this JSON file first.`);
  const rows = JSON.parse(readFileSync(source, "utf8")) as LegacyProduct[];
  if (!Array.isArray(rows) || rows.length === 0) throw new Error("The legacy product export must be a non-empty JSON array.");
  let imported = 0;
  for (const [index, row] of rows.entries()) {
    if (!row.name?.trim() || !row.category?.trim()) { console.warn(`Skipping row ${index + 1}: missing name/category`); continue; }
    const priceNaira = Number(String(row.price).replace(/,/g, ""));
    if (!Number.isFinite(priceNaira) || priceNaira <= 0 || priceNaira > 100000000) { console.warn(`Skipping ${row.name}: invalid price`); continue; }
    const category = categoryFor(`${row.category} ${row.name}`);
    const categoryRecord = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: { name: category.name, slug: category.slug, description: `Products for ${category.name.toLowerCase()}.` },
    });
    const slug = slugify(row.name) || `product-${index + 1}`;
    const sku = `ZC-${slug.toUpperCase().slice(0, 35)}-${index + 1}`;
    const urls = imagesFor(row.name, category.group);
    const oldImage = legacyImage(row.image);
    const images = [...(oldImage ? [oldImage] : []), ...urls].slice(0, 3);
    await prisma.product.upsert({
      where: { sku },
      update: {
        name: row.name.trim(), categoryId: categoryRecord.id, shortDescription: row.description?.trim() || null,
        description: row.description?.trim() || null, priceKobo: Math.round(priceNaira * 100),
        images: {
          deleteMany: {},
          create: images.map((url, imageIndex) => ({ url, alt: `${row.name} - product view ${imageIndex + 1}`, sortOrder: imageIndex })),
        },
      },
      create: {
        name: row.name.trim(), slug: `${slug}-${index + 1}`, sku, categoryId: categoryRecord.id,
        shortDescription: row.description?.trim() || null, description: row.description?.trim() || null,
        priceKobo: Math.round(priceNaira * 100), stockQuantity: 0, reservedQuantity: 0,
        isActive: true, isPublished: false, isFeatured: false,
        images: { create: images.map((url, imageIndex) => ({ url, alt: `${row.name} - product view ${imageIndex + 1}`, sortOrder: imageIndex })) },
      },
    });
    imported++;
  }
  console.log(`Imported/updated ${imported} legacy catalogue products as unpublished drafts. Set verified stock and review images before publishing.`);
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => prisma.$disconnect());
