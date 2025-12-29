import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

router.get("/dashboard", authMiddleware, async (req: AuthRequest, res) => {
    const user = req.user as any;

    if (!user || user.role !== "tenant") {
        return res.status(403).json({ message: "Only tenants can access this dashboard" });
    }

    try {
        // 1. Fetch active requests (NOT completed)
        const activeRequestsRaw = await prisma.request.findMany({
            where: {
                tenantId: user.id,
                status: { not: 'completed' }
            },
            orderBy: { createdAt: "desc" },
            // take: 5, // Removed limit to show all active
        });

        // 2. Fetch resolved requests (completed)
        const resolvedRequestsRaw = await prisma.request.findMany({
            where: {
                tenantId: user.id,
                status: 'completed'
            },
            orderBy: { completedAt: "desc" }, // Most recently completed first
            take: 20, // Limit history
        });

        // Helper to map DB request to Mobile format
        const mapRequest = (r: any) => ({
            id: r.id.toString(),
            title: r.category + " Issue",
            category: r.category,
            description: r.description,
            status: r.status,
            dateCreated: r.createdAt.toISOString().split('T')[0],
            priority: r.priority,
            location: r.unit,
            unit: r.unit,
            phone: r.phone,
            preferredWindow1: r.preferredWindow1,
            preferredWindow2: r.preferredWindow2,
            accessInstructions: r.accessInstructions,
            // Timestamps
            inQueueAt: r.inQueueAt,
            viewedAt: r.viewedAt,
            maintenanceRequestedAt: r.maintenanceRequestedAt,
            implementingActionsAt: r.implementingActionsAt,
            completedAt: r.completedAt
        });

        const dashboardData = {
            rentDue: 1200.00,
            nextPaymentDate: getNextPaymentDate(),
            activeRequests: activeRequestsRaw.map(mapRequest),
            resolvedRequests: resolvedRequestsRaw.map(mapRequest)
        };

        res.json(dashboardData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to load dashboard" });
    }
});

function getNextPaymentDate() {
    const today = new Date();
    // 1st of next month
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    return nextMonth.toISOString().split('T')[0];
}

// Remove mapStatus function as we send raw status now

export default router;
