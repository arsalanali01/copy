
// @ts-nocheck
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const count = await (prisma as any).complaint.count();
    console.log(`Current complaint count: ${count}`);
}

main()
    .catch(console.error)
    .finally(async () => await prisma.$disconnect());
