
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    try {
        const all = await prisma.request.findMany();
        console.log(`Total requests: ${all.length}`);

        const active = all.filter((r) => r.status !== "completed");
        console.log(`Active requests (status != 'completed'): ${active.length}`);

        const completed = all.filter((r) => r.status === "completed");
        console.log(`Completed requests: ${completed.length}`);

        console.log("Details of active requests:");
        active.forEach(r => {
            console.log(`- ID: ${r.id}, Unit: ${r.unit}, Status: ${r.status}`);
        });

    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
