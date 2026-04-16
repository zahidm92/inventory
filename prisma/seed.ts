import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  await prisma.product.deleteMany();

  await prisma.product.createMany({
    data: [
      { name: "Wireless Keyboard", sku: "WKB-001", quantity: 42 },
      { name: "USB-C Hub", sku: "USBC-007", quantity: 15 },
      { name: "Monitor Stand", sku: "MSTA-003", quantity: 8 },
      { name: "Noise-Cancelling Headphones", sku: "NCH-102", quantity: 27 },
      { name: "Mechanical Mouse", sku: "MMO-056", quantity: 63 },
    ],
  });

  console.log("✅ Seed complete — 5 products inserted.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
