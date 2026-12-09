import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  { name: "Skincare", slug: "skincare", description: "Daily essentials for a considered skincare routine.", sortOrder: 1 },
  { name: "Body care", slug: "body-care", description: "Body care and everyday indulgence.", sortOrder: 2 },
  { name: "Hair care", slug: "hair-care", description: "Care and styling essentials for every hair ritual.", sortOrder: 3 },
  { name: "Fragrance", slug: "fragrance", description: "Personal scents and finishing touches.", sortOrder: 4 },
  { name: "Makeup", slug: "makeup", description: "Beauty essentials for your own expression.", sortOrder: 5 },
  { name: "Kids & baby care", slug: "kids-baby-care", description: "Thoughtfully selected bath, hair and skincare essentials for babies and children. Always check each product's age guidance before use.", sortOrder: 6 },
];

async function main() {
  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, description: category.description, sortOrder: category.sortOrder, isActive: true },
      create: category,
    });
  }
}

main().finally(async () => prisma.$disconnect());
