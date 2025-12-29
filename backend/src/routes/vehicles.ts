import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

// GET /api/vehicles
// List all registered vehicles
router.get("/", authMiddleware, async (req: AuthRequest, res) => {
    try {
        const vehicles = await (prisma as any).vehicle.findMany({
            orderBy: { unit: 'asc' }
        });
        res.json(vehicles);
    } catch (err) {
        console.error("Error fetching vehicles:", err);
        res.status(500).json({ message: "Failed to fetch vehicles" });
    }
});

// POST /api/vehicles
// Add a new vehicle
router.post("/", authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { unit, make, model, color, plate, tenantName } = req.body;

        if (!unit || !make || !model || !color || !plate || !tenantName) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const vehicle = await (prisma as any).vehicle.create({
            data: {
                unit,
                make,
                model,
                color,
                plate,
                tenantName
            }
        });
        res.status(201).json(vehicle);
    } catch (err) {
        console.error("Error creating vehicle:", err);
        res.status(500).json({ message: "Failed to register vehicle" });
    }
});

export default router;
