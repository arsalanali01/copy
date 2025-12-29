import express from "express";
import { PrismaClient } from "@prisma/client";

const router = express.Router();
const prisma = new PrismaClient();

// GET /vendors - List all vendors
router.get("/", async (req, res) => {
    try {
        const vendors = await prisma.vendor.findMany({
            orderBy: { createdAt: "desc" },
        });
        res.json(vendors);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch vendors" });
    }
});

// POST /vendors - Create a new vendor
router.post("/", async (req, res) => {
    try {
        const vendor = await prisma.vendor.create({
            data: req.body,
        });
        res.json(vendor);
    } catch (error: any) {
        console.error(error);
        res.status(500).json({ error: "Failed to create vendor", details: error.message });
    }
});

// PUT /vendors/:id - Update a vendor
router.put("/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const vendor = await prisma.vendor.update({
            where: { id: parseInt(id) },
            data: req.body,
        });
        res.json(vendor);
    } catch (error) {
        res.status(500).json({ error: "Failed to update vendor" });
    }
});

// DELETE /vendors/:id - Delete a vendor
router.delete("/:id", async (req, res) => {
    const { id } = req.params;
    try {
        await prisma.vendor.delete({
            where: { id: parseInt(id) },
        });
        res.json({ message: "Vendor deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete vendor" });
    }
});

export default router;
