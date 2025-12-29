
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
    const password = "password123";
    const hashedPassword = await bcrypt.hash(password, 10);

    // 1. Manager
    const managerEmail = "manager@example.com";
    await prisma.user.upsert({
        where: { email: managerEmail },
        update: {
            passwordHash: hashedPassword,
            role: 'manager'
        },
        create: {
            email: managerEmail,
            name: "Restored Manager",
            passwordHash: hashedPassword,
            role: 'manager'
        },
    });
    console.log(`Manager restored: ${managerEmail}`);

    // 2. Tenant
    const tenantEmail = "tenant@example.com";
    await prisma.user.upsert({
        where: { email: tenantEmail },
        update: {
            passwordHash: hashedPassword,
            role: 'tenant'
        },
        create: {
            email: tenantEmail,
            name: "Restored Tenant",
            passwordHash: hashedPassword,
            role: 'tenant',
            tenantProfile: {
                create: {
                    unitId: 101
                }
            }
        },
    });
    console.log(`Tenant restored: ${tenantEmail}`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
