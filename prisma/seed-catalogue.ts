import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Reconstructed from the supplier screenshots supplied for Zeecity.
// All entries are intentionally unpublished with zero stock and no selling
// price. Confirm supplier availability, variant/size, price and image rights
// in the admin catalogue before publishing any item.
const products = [
  {
    sku: "ZC-NIVEA-UV-WATER-GEL-140G",
    slug: "nivea-uv-super-water-gel-spf50-140g",
    name: "NIVEA UV Super Water Gel SPF 50 PA+++",
    category: "skincare",
    description: "Japanese NIVEA UV Super Water Gel sunscreen. SPF 50 / PA+++. 140 g pump bottle. The pictured supplier packaging is the Japanese-market version.",
    image: "https://img.nivea.com/-/media/miscellaneous/media-center-items/a/3/3/9342810d44f643c9a305d3062277bff6-original.png",
    alt: "NIVEA UV Super Water Gel SPF 50 PA+++ pump bottle",
  },
  {
    sku: "ZC-OLAY-VITC-BODY-WASH-591",
    slug: "olay-tone-brightening-vitamin-c-body-wash-591ml",
    name: "Olay Tone Brightening Vitamin C Body Wash 591 ml",
    category: "body-care",
    description: "Olay Tone Brightening body wash with Vitamin C serum complex. 591 ml bottle.",
    image: "https://skinpopessentiel.com/cdn/shop/files/rn-image_picker_lib_temp_d0777956-e2cf-4fd7-9f09-59ab5c8ccfd8.webp?v=1754051079&width=1445",
    alt: "Olay Tone Brightening Vitamin C Serum Complex Body Wash",
  },
  {
    sku: "ZC-OLAY-VITC-BODY-LOTION-502",
    slug: "olay-vitamin-c-brightening-body-lotion-502ml",
    name: "Olay Vitamin C Brightening Body Lotion 502 ml",
    category: "body-care",
    description: "Olay Vitamin C Brightening Body Lotion. 502 ml pump bottle.",
    image: "https://bizweb.dktcdn.net/100/375/006/products/z6754224281401-5b3e549573243761f0cac6163110c406.jpg?v=1757994558180",
    alt: "Olay Vitamin C Brightening Body Lotion 502 ml",
  },
  {
    sku: "ZC-PANOXYL-CREAMY-WASH-170",
    slug: "panoxyl-acne-creamy-wash-4-percent-170g",
    name: "PanOxyl Acne Creamy Wash 4% Benzoyl Peroxide 170 g",
    category: "skincare",
    description: "PanOxyl Acne Creamy Wash with 4% benzoyl peroxide. 6 oz / 170 g. Use according to the package directions; may cause dryness or irritation.",
    image: "https://allaboutskindoha.com/cdn/shop/files/PanOxyl_AcneCreamyWash_BenzoylPeroxide4DailyControl_6Oz_170G_AllAboutSkinDohaQatar_1_bff6e5d8-a0e0-4458-824d-918b7be8dee4.webp?v=1737636845",
    alt: "PanOxyl Acne Creamy Wash 4 percent benzoyl peroxide 170 g",
  },
  {
    sku: "ZC-COSRX-SNAIL-96-100",
    slug: "cosrx-advanced-snail-96-mucin-power-essence-100ml",
    name: "COSRX Advanced Snail 96 Mucin Power Essence 100 ml",
    category: "skincare",
    description: "COSRX Advanced Snail 96 Mucin Power Essence. 100 ml pump bottle.",
    image: "https://www.hebe.pl/on/demandware.static/-/Sites-PL_Master_Catalog/default/dw17b1520c/images/hi-res/454111_nawilzajaca_esencja_do_twarzy_100_ml_2_4836251_j.jpg",
    alt: "COSRX Advanced Snail 96 Mucin Power Essence 100 ml",
  },
  {
    sku: "ZC-FACEFACTS-CERAMIDE-GEL-50",
    slug: "face-facts-ceramide-moisturising-gel-cream-50ml",
    name: "Face Facts Ceramide Moisturising Gel Cream 50 ml",
    category: "skincare",
    description: "Face Facts Ceramide Skin Barrier Complex Moisturising Gel Cream. 50 ml.",
    image: "https://www.glowvault.com.au/cdn/shop/files/FFMGC-Ph.webp?v=1743751918",
    alt: "Face Facts Ceramide Moisturising Gel Cream 50 ml",
  },
  {
    sku: "ZC-REVOX-GLYCOLIC-7-250",
    slug: "revox-just-glycolic-acid-7-toner-250ml",
    name: "Revox B77 JUST Glycolic Acid 7% Exfoliating Toner 250 ml",
    category: "skincare",
    description: "Revox B77 JUST Glycolic Acid 7% exfoliating toner. 250 ml.",
    image: "https://www.revoxb77.com/cdn/shop/files/GLYCOLICACID7_-250ml-DIC23_1920x.jpg?v=1702493143",
    alt: "Revox JUST Glycolic Acid 7 percent exfoliating toner 250 ml",
  },
  {
    sku: "ZC-DOVE-PISTACHIO-MAGNOLIA-500",
    slug: "dove-pistachio-cream-magnolia-shower-gel-500ml",
    name: "Dove Pistachio Cream & Magnolia Shower Gel 500 ml",
    category: "body-care",
    description: "Dove Pistachio Cream & Magnolia moisturising shower gel. 500 ml.",
    image: "https://media.naheed.pk/catalog/product/cache/2f2d0cb0c5f92580479e8350be94f387/1/1/1116173-1.jpg",
    alt: "Dove Pistachio Cream and Magnolia Shower Gel 500 ml",
  },
  {
    sku: "ZC-DOVE-BODYLOVE-ESSENTIAL-400",
    slug: "dove-body-love-essential-care-body-lotion-400ml",
    name: "Dove Body Love Essential Care Body Lotion 400 ml",
    category: "body-care",
    description: "Dove Body Love Essential Care body lotion for dry skin. 400 ml.",
    image: "https://wasal-public.s3.amazonaws.com/product.template/2025/09/20250922203402663927.jpg",
    alt: "Dove Body Love Essential Care Body Lotion 400 ml",
  },
  {
    sku: "ZC-JOHNSONS-HEAD-TO-TOE-800",
    slug: "johnsons-baby-head-to-toe-wash-shampoo-800ml",
    name: "Johnson's Baby Head-To-Toe Wash & Shampoo 800 ml",
    category: "kids-baby-care",
    description: "Gentle baby wash and shampoo. 800 ml. Check the package for age guidance and directions before use.",
    image: "https://directus.gomed.ng/assets/f1580a2f-6dde-437d-815c-3151ae8da467/johnsons-baby-wash-shampoo-800ml.jpg",
    alt: "Johnson's Baby Head-To-Toe Wash and Shampoo 800 ml",
  },
  {
    sku: "ZC-JOHNSONS-BABY-MINERAL-SPF30",
    slug: "johnsons-baby-mineral-sunscreen-spf30-88ml",
    name: "Johnson's Baby Mineral Sunscreen SPF 30 88 ml",
    category: "kids-baby-care",
    description: "Johnson's Baby mineral sunscreen lotion SPF 30. 88 ml. The manufacturer advises asking a doctor before use on children under 6 months.",
    image: "https://images.ctfassets.net/j62l7jj24jl8/QbOEyyrwSPWDtFgibqBXx/3722bb254f061078a759e1450add98de/JNS_US_US_381372026622_120266200_794809_Baby_Mineral_Sunscreen_Lotion_SPF30_3oz_PR_00000_copy.webp?fm=jpg&q=80&w=1920",
    alt: "Johnson's Baby Mineral Sunscreen SPF 30 88 ml",
  },
];

const categories = [
  { name: "Skincare", slug: "skincare", description: "Daily essentials for a considered skincare routine.", sortOrder: 1 },
  { name: "Body care", slug: "body-care", description: "Body care and everyday indulgence.", sortOrder: 2 },
  { name: "Kids & baby care", slug: "kids-baby-care", description: "Bath, hair and skincare essentials for babies and children. Check each product's age guidance.", sortOrder: 6 },
];

async function main() {
  const categoryIds = new Map<string, string>();
  for (const category of categories) {
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, description: category.description, sortOrder: category.sortOrder, isActive: true },
      create: category,
    });
    categoryIds.set(category.slug, saved.id);
  }

  for (const product of products) {
    const categoryId = categoryIds.get(product.category);
    if (!categoryId) throw new Error(`Missing category ${product.category}`);
    await prisma.product.upsert({
      where: { sku: product.sku },
      update: {
        name: product.name,
        slug: product.slug,
        categoryId,
        shortDescription: product.description,
        description: product.description,
        images: {
          deleteMany: {},
          create: [{ url: product.image, alt: product.alt, sortOrder: 0 }],
        },
      },
      create: {
        sku: product.sku,
        slug: product.slug,
        name: product.name,
        categoryId,
        shortDescription: product.description,
        description: product.description,
        priceKobo: 0,
        stockQuantity: 0,
        reservedQuantity: 0,
        isActive: true,
        isPublished: false,
        isFeatured: false,
        images: { create: [{ url: product.image, alt: product.alt, sortOrder: 0 }] },
      },
    });
  }
  console.log(`Prepared ${products.length} unpublished catalogue drafts with matched product images. Set verified prices and stock before publishing.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => prisma.$disconnect());
