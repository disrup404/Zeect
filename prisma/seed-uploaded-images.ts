import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Names and basic product types are transcribed from the supplied packaging.
 // No price, size, full ingredient list, stock or unverified benefit is inferred.
const categories = [
  { name: "Skincare", slug: "skincare", description: "Facial care, treatment and everyday skincare essentials.", sortOrder: 1, imageUrl: "/products/Panoxyl.jpg" },
  { name: "Body care", slug: "body-care", description: "Body lotions, creams, oils, washes and daily care.", sortOrder: 2, imageUrl: "/products/dove body cream.jpeg" },
];

const entries = [
  ["irene.jpg", "Irene's Lat Injection Plus 7 Days Super Whitening Body Lotion", "body-care", "Body lotion. The supplied package identifies the Irene's Lat Injection Plus 7 Days range. Confirm the exact size and full label before use."],
  ["bioaqua vitamin c lotion.jpg", "Bioaqua Vitamin C Lotion", "body-care", "Vitamin C body lotion from Bioaqua. Refer to the package for the full ingredient list, directions and size."],
  ["cream (I don't know the brand).jpg", "Family Care Petroleum Jelly", "body-care", "Petroleum jelly in the Family Care Complete Solution range. Check the package for size and complete product information."],
  ["turmeric super whitening oil.jpg", "Turmeric Super Whitening Oil", "body-care", "Turmeric body oil. The product name is transcribed from the supplied label; check the packaging for ingredients and directions."],
  ["dove body love.jpeg", "Dove Body Love", "body-care", "Dove Body Love body-care product. Confirm the exact variant and size from the physical package."],
  ["dove body cream.jpeg", "Dove Body Wash", "body-care", "Dove body wash. The supplied image shows a wash product, not a body cream. Confirm the exact variant and size."],
  ["easy glow lightening body milk.jpg", "Easy Glow Lightening Body Milk", "body-care", "Body milk from the Easy Glow range. Refer to the package for full ingredients, directions and size."],
  ["Easy glow super 3x.jpg", "Easy Glow Super 3X", "body-care", "Easy Glow Super 3X body-care product. Confirm the exact product type and package details before publishing."],
  ["easy glow gold lotion.jpg", "Easy Glow Gold Lotion", "body-care", "Gold-range body lotion from Easy Glow. Check the package for the full product description and size."],
  ["miss & queen gold half cast injection.jpg", "Miss & Queen Gold Half Cast Injection", "body-care", "Miss & Queen Gold Half Cast body-care product. Refer to the label for complete ingredients and directions."],
  ["medix (5.5).jpeg", "Medix 5.5", "body-care", "Medix 5.5 skincare/body-care product. Confirm the exact variant and intended application from the package."],
  ["alpha skin care.jpeg", "Alpha Skin Care", "skincare", "Alpha Skin Care product. The supplied image identifies the product range; confirm the exact variant and size."],
  ["gluta white.jpeg", "Gluta White", "skincare", "Gluta White skincare product. Refer to the package for the exact product type, ingredients and directions."],
  ["familia creme.jpg", "Familia Creme", "body-care", "Familia Creme body-care product. Confirm the exact variant and size from the physical packaging."],
  ["sadia alpha arbutin.jpeg", "Sadia Alpha Arbutin", "skincare", "Sadia Alpha Arbutin skincare product. Check the label for the exact product type, ingredients and directions."],
  ["Skin Bleach plus Vitamin C and Turmeric Body Lotion.jpeg", "Skin Bleach Plus Vitamin C and Turmeric Body Lotion", "body-care", "Body lotion labelled with Vitamin C and turmeric. Refer to the package for the complete ingredient list and directions."],
  ["Majesty 5D Asian Lightening Oil AND Molato Soap Set.jpg", "Majesty 5D Asian Lightening Oil and Molato Soap Set", "body-care", "A two-piece set containing Majesty 5D Asian Lightening Oil and Molato Soap, as shown in the supplied image. Check both packages for directions."],
  ["FACEFACTS Ceramide Blemish Clarifying.jpg", "Face Facts Ceramide Blemish Clarifying", "skincare", "Face Facts Ceramide Blemish Clarifying skincare product. Confirm the exact format and size from the package."],
  ["alpha arbutin 3.jpeg", "Alpha 3 Arbutin Collagen Soap", "skincare", "Soap labelled Alpha 3 Arbutin Collagen Soap. Refer to the package for ingredients and directions."],
  ["slime luxe.jpeg", "Slime Luxe", "skincare", "Slime Luxe skincare product. Confirm the exact variant, product type and size from the physical label."],
  ["whitening soap combo.jpg", "Whitening Soap Combo", "body-care", "A combination pack of soaps, as shown in the supplied image. Check each product label for ingredients and directions."],
  ["cotton pads.jpg", "Cotton Pads", "skincare", "Cotton pads for everyday cosmetic and skincare routines. Check the package for pack quantity."],
  ["passion petroleum jelly.jpg", "Passion Petroleum Jelly", "body-care", "Petroleum jelly from Passion. Refer to the package for size and complete product information."],
  ["blemish patches.jpg", "Blemish Patches", "skincare", "Adhesive blemish patches for targeted use. Follow the instructions and cautions printed on the package."],
  ["Revox.jpeg", "Revox B77 JUST Glycolic Acid 7% Toner", "skincare", "Revox B77 JUST Glycolic Acid 7% Toner. Follow the product label for use frequency, precautions and full ingredient information."],
  ["carrot magic exclusive face cream.jpg", "Carrot Magic Exclusive Face Cream", "skincare", "Face cream from the Carrot Magic Exclusive range. Check the package for ingredients, directions and size."],
  ["Panoxyl.jpg", "PanOxyl Acne Creamy Wash 4%", "skincare", "PanOxyl Acne Creamy Wash labelled 4%. Follow the package directions and warnings; check the full ingredient list before use."],
  ["OLAY-COMBO.jpeg", "Olay Vitamin C Body Wash and Lotion Set", "body-care", "Olay set containing Vitamin C body wash and body lotion, as shown in the supplied image. Confirm individual sizes on the packages."],
  ["Disaar Anti-Acne facial Cream.jpeg", "Disaar Anti-Acne Facial Cream", "skincare", "Disaar anti-acne facial cream. Refer to the label for ingredients, directions and cautions."],
  ["Nevea Super water gel.jpeg", "Nivea UV Super Water Gel SPF 50", "skincare", "Nivea UV Super Water Gel labelled SPF 50. Confirm the exact package variant and follow its sun-protection directions."],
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

  for (const [filename, name, categorySlug, description] of entries) {
    const categoryId = categoryIds.get(categorySlug);
    if (!categoryId) throw new Error(`Missing category: ${categorySlug}`);
    const sku = skuFor(filename);
    const slug = slugify(name);
    const imageUrl = `/products/${encodeURIComponent(filename)}`;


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
