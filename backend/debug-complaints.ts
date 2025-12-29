import { PrismaClient } from '@prisma/client';
import fs from 'fs';

const prisma = new PrismaClient();

async function main() {
    const complaints = await prisma.complaint.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5
    });
    fs.writeFileSync('debug-output.json', JSON.stringify(complaints, null, 2));
    console.log("Done writing debug-output.json");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
