
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
    const email = "tenant@kefiat.com";
    const password = "password123";
    const hashedPassword = await bcrypt.hash(password, 10);

    // Upsert user
    const user = await prisma.user.upsert({
        where: { email },
        update: {
            passwordHash: hashedPassword,
            role: 'tenant'
        },
        create: {
            email,
            name: "Test Tenant",
            passwordHash: hashedPassword,
            role: 'tenant',
            tenantProfile: {
                create: {
                    unitId: 101
                }
            }
        },
    });

    console.log(`User created/updated: ${user.email} with password: ${password}`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
