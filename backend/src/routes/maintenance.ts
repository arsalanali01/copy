import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

router.get("/jobs", authMiddleware, async (req: AuthRequest, res) => {
    const user = req.user as any;

    // Ideally only maintenance/manager roles
    if (!user || user.role === "tenant") {
        return res.status(403).json({ message: "Access denied" });
    }

    try {
        // Determine what counts as a "Job".
        // For now: any request in 'maintenance_requested' or 'implementing_actions'
        const jobs = await prisma.request.findMany({
            where: {
                status: {
                    in: ['maintenance_requested', 'implementing_actions']
                }
            },
            include: {
                tenant: { select: { name: true, email: true } }
            },
            orderBy: { createdAt: "asc" }
        });

        const formattedJobs = jobs.map(j => ({
            id: j.id.toString(),
            title: j.category + " @ " + j.unit,
            location: j.unit,
            scheduledDate: j.maintenanceRequestedAt ? j.maintenanceRequestedAt.toISOString().split('T')[0] : "TBD",
            status: j.status === 'maintenance_requested' ? 'assigned' : 'started',
            description: j.description,
            priority: j.priority
        }));

        res.json(formattedJobs);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to load jobs" });
    }
});

export default router;
