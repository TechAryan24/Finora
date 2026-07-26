import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function clearAllBudgets() {
  // Cascade delete: CategoryBudget and BudgetAccount will auto-delete
  const result = await prisma.monthlyBudget.deleteMany({});
  console.log(`✅ Deleted ${result.count} monthly budget(s) (and all linked category/account budgets).`);
  await prisma.$disconnect();
  await pool.end();
}

clearAllBudgets().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
});
