
// @ts-nocheck
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    console.log("Clearing all complaints...");
    const result = await (prisma as any).complaint.deleteMany({});
    console.log(`Deleted ${result.count} complaints.`);
}

main()
    .catch(console.error)
    .finally(async () => await prisma.$disconnect());
