import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function cents(n) { return Math.round(Number(n) * 100); }

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL || "admin@omarsdealership.local";
  const password = process.env.SEED_ADMIN_PASSWORD || "Admin123!";
  const fullName = "Omar (Admin)";

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.upsert({
    where: { email },
    update: { fullName, passwordHash, role: "ADMIN" },
    create: { email, fullName, passwordHash, role: "ADMIN" },
  });

  // Sample data
  const v1 = await prisma.vehicle.create({
    data: {
      stockNumber: "OM-1001",
      vin: "1HGBH41JXMN109186",
      year: 2021,
      make: "Jeep",
      model: "Grand Cherokee",
      trim: "Limited",
      mileage: 45000,
      color: "Black",
      titleStatus: "Salvage",
      purchasePrice: cents(10235),
      purchaseDate: new Date(),
      status: "AVAILABLE",
      notes: "Sample inventory item",
    },
  });

  await prisma.expense.createMany({
    data: [
      { vehicleId: v1.id, category: "Shipping", amount: cents(350), description: "Shipping", date: new Date() },
      { vehicleId: v1.id, category: "Auction", amount: cents(150), description: "Auction fees", date: new Date() },
      { vehicleId: v1.id, category: "Storage", amount: cents(5), description: "IAA storage", date: new Date() },
    ],
  });

  const c1 = await prisma.customer.create({
    data: { fullName: "Sample Customer", phone: "818-000-0000", email: "customer@example.com" }
  });

  await prisma.deal.create({
    data: {
      status: "DRAFT",
      vehicleId: v1.id,
      customerId: c1.id,
      salePrice: cents(11000),
      downPayment: cents(2000),
      taxes: cents(900),
      fees: cents(250),
      notes: "Draft deal example",
    }
  });
}

main()
  .then(async () => { await prisma.$disconnect(); })
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1); });
