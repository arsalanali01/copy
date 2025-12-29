// @ts-nocheck

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    console.log("Seeding complaints...");

    // Clear existing
    // await (prisma as any).complaint.deleteMany({}); // Optional: keep existing if any

    const complaints = [
        {
            issueType: "Noise",
            locationBuilding: "Sunset Heights",
            locationUnit: "304",
            locationFloor: "3",
            dateTimeOccurred: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
            description: "Loud bass music playing since 10 PM. Walls are vibrating.",
            frequency: "Occasional",
            isAnonymous: false,
            desiredOutcome: "Please ask them to turn it down",
            severity: "High",
            status: "Active"
        },
        {
            issueType: "Cleanliness",
            locationBuilding: "Sunset Heights",
            locationCommonArea: "Lobby",
            locationBuilding: "Sunset Heights", // duplicate key fix in object logic below
            locationUnit: "Lobby",
            locationFloor: "1",
            dateTimeOccurred: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1), // 1 day ago
            description: "Someone spilled coffee in the main lobby and didn't clean it up. Sticky floor.",
            frequency: "One-off",
            isAnonymous: true,
            desiredOutcome: "Clean-up required",
            severity: "Normal",
            status: "Active"
        },
        {
            issueType: "Harassment",
            locationBuilding: "Downtown Lofts",
            locationUnit: "4B",
            locationFloor: "4",
            dateTimeOccurred: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
            description: "Neighbor in 4A shouted at me in the hallway regarding parking spot.",
            frequency: "One-off",
            isAnonymous: false,
            desiredOutcome: "Mediation",
            severity: "Major",
            status: "Active"
        },
        {
            issueType: "Maintenance",
            locationBuilding: "Maples",
            locationUnit: "101",
            locationFloor: "1",
            dateTimeOccurred: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5), // 5 days ago
            description: "Gym equipment (treadmill) is making a grinding noise.",
            frequency: "Continuous",
            isAnonymous: false,
            desiredOutcome: "Repair",
            severity: "Low",
            status: "Resolved"
        },
        {
            issueType: "Other",
            otherIssueDetails: "Parking",
            locationBuilding: "Sunset Heights",
            locationUnit: "Garage",
            locationFloor: "G",
            dateTimeOccurred: new Date(Date.now() - 1000 * 60 * 30), // 30 mins ago
            description: "A non-resident car (Silver Toyota) is parked in my assigned spot #42.",
            frequency: "One-off",
            isAnonymous: false,
            desiredOutcome: "Towing or Warning",
            severity: "High",
            status: "Active"
        }
    ];

    for (const c of complaints) {
        await (prisma as any).complaint.create({
            data: {
                issueType: c.issueType,
                otherIssueDetails: c.otherIssueDetails,
                locationBuilding: c.locationBuilding,
                locationUnit: c.locationUnit,
                locationFloor: c.locationFloor,
                locationCommonArea: c.locationCommonArea,
                dateTimeOccurred: c.dateTimeOccurred,
                description: c.description,
                frequency: c.frequency,
                isAnonymous: c.isAnonymous,
                desiredOutcome: c.desiredOutcome,
                severity: c.severity,
                status: c.status
            }
        });
    }

    console.log(`Seeded ${complaints.length} complaints.`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
