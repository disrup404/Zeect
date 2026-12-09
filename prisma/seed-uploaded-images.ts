import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Product names are taken from the filenames supplied by Zeecity.
// No price, size, ingredient, stock or claim is inferred from an image.
const categories = [
  { name: "Skincare", slug: "skincare", description: "Facial care, treatment and everyday skincare essentials.", sortOrder: 1, imageUrl: "/products/Panoxyl.jpg" },
  { name: "Body care", slug: "body-care", description: "Body lotions, creams, oils, washes and daily care.", sortOrder: 2, imageUrl: "/products/dove body cream.jpeg" },
];

const entries = [
  ["irene.jpg", "Irene's Lat Injection Plus 7 Days Super Whitening Body Lotion", "body-care"],
  ["bioaqua vitamin c lotion.jpg", "Bioaqua Vitamin C Lotion", "body-care"],
  ["cream (I don't know the brand).jpg", "Family Care Petroleum Jelly", "body-care"],
  ["turmeric super whitening oil.jpg", "Turmeric Super Whitening Oil", "body-care"],
  ["dove body love.jpeg", "Dove Body Love", "body-care"],
  ["dove body cream.jpeg", "Dove Body Wash", "body-care"],
  ["easy glow lightening body milk.jpg", "Easy Glow Lightening Body Milk", "body-care"],
  ["Easy glow super 3x.jpg", "Easy Glow Super 3X", "body-care"],
  ["easy glow gold lotion.jpg", "Easy Glow Gold Lotion", "body-care"],
  ["miss & queen gold half cast injection.jpg", "Miss & Queen Gold Half Cast Injection", "body-care"],
  ["medix (5.5).jpeg", "Medix 5.5", "body-care"],
  ["alpha skin care.jpeg", "Alpha Skin Care", "skincare"],
  ["gluta white.jpeg", "Gluta White", "skincare"],
  ["familia creme.jpg", "Familia Creme", "body-care"],
  ["sadia alpha arbutin.jpeg", "Sadia Alpha Arbutin", "skincare"],
  ["Skin Bleach plus Vitamin C and Turmeric Body Lotion.jpeg", "Skin Bleach Plus Vitamin C and Turmeric Body Lotion", "body-care"],
  ["Majesty 5D Asian Lightening Oil AND Molato Soap Set.jpg", "Majesty 5D Asian Lightening Oil and Molato Soap Set", "body-care"],
  ["FACEFACTS Ceramide Blemish Clarifying.jpg", "Face Facts Ceramide Blemish Clarifying", "skincare"],
  ["alpha arbutin 3.jpeg", "Alpha 3 Arbutin Collagen Soap", "skincare"],
  ["slime luxe.jpeg", "Slime Luxe", "skincare"],
  ["whitening soap combo.jpg", "Whitening Soap Combo", "body-care"],
  ["cotton pads.jpg", "Cotton Pads", "skincare"],
  ["passion petroleum jelly.jpg", "Passion Petroleum Jelly", "body-care"],
  ["blemish patches.jpg", "Blemish Patches", "skincare"],
  ["Revox.jpeg", "Revox B77 JUST Glycolic Acid 7% Toner", "skincare"],
  ["carrot magic exclusive face cream.jpg", "Carrot Magic Exclusive Face Cream", "skincare"],
  ["Panoxyl.jpg", "PanOxyl Acne Creamy Wash 4%", "skincare"],
  ["OLAY-COMBO.jpeg", "Olay Vitamin C Body Wash and Lotion Set", "body-care"],
  ["Disaar Anti-Acne facial Cream.jpeg", "Disaar Anti-Acne Facial Cream", "skincare"],
  ["Nevea Super water gel.jpeg", "Nivea UV Super Water Gel SPF 50", "skincare"],
] as const;

function slugify(value: string) {
  return value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function skuFor(filename: string) {
  return "ZC-IMG-" + filename.replace(/\.[^.]+$/, "").toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function main() {
  const categoryIds = new Map<string, string>();
  for (const category of categories) {
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, description: category.description, imageUrl: category.imageUrl, isActive: true },
      create: category,
    });
    categoryIds.set(category.slug, saved.id);
  }

  for (const [filename, name, categorySlug] of entries) {
    const categoryId = categoryIds.get(categorySlug);
    if (!categoryId) throw new Error(`Missing category: ${categorySlug}`);
    const sku = skuFor(filename);
    const slug = slugify(name);
    const imageUrl = `/products/${encodeURIComponent(filename)}`;
    const description = "Product image supplied by Zeecity. Confirm the exact variant, size, ingredients, supplier details, price and stock before publishing.";

    await prisma.product.upsert({
      where: { sku },
      update: {
        name, slug, categoryId, shortDescription: description, description,
        images: { deleteMany: {}, create: [{ url: imageUrl, alt: name, sortOrder: 0 }] },
      },
      create: {
        sku, slug, name, categoryId, shortDescription: description, description,
        priceKobo: 0, stockQuantity: 0, reservedQuantity: 0,
        isActive: true, isPublished: false, isFeatured: false,
        images: { create: [{ url: imageUrl, alt: name, sortOrder: 0 }] },
      },
    });
  }

  console.log(`Prepared ${entries.length} unpublished products with local supplied images. Existing prices and stock are preserved; new drafts remain at zero until verified.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => prisma.$disconnect());
