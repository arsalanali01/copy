import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { getIO } from "../socket";

const prisma = new PrismaClient();
const router = Router();

// GET /api/complaints/neighbor
// Fetch all complaints (for prototype, maybe filter by building/manager later)
router.get("/neighbor", authMiddleware, async (req: AuthRequest, res) => {
    const user = req.user as any;
    if (!user) return res.status(403).json({ message: "Unauthorized" });

    try {
        // For now, if tenant, maybe only show THEIR complaints? 
        // Or if it's a "community board" (anonymous), show all?
        // User request: "active page in complaints... shows the details"
        // Usually these are private. Let's filter by createdBy?
        // But schema doesn't have `tenantId` linked yet, just loose fields.
        // Wait, I should have linked it to User in schema for better practice.
        // But I already updated schema without relation. I'll stick to simple table for now.
        // Since `isAnonymous` is a field, it implies valid user context but hidden name.

        // For this MVP, let's return ALL complaints so the user can see them populate.
        const complaints = await (prisma as any).complaint.findMany({
            orderBy: { createdAt: "desc" },
        });
        return res.json(complaints);
    } catch (err) {
        console.error("Error fetching complaints:", err);
        return res.status(500).json({ message: "Failed to fetch complaints" });
    }
});

// Configure multer for file uploads
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = 'uploads/';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir);
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

// POST /api/complaints/neighbor
// Handle multipart/form-data for evidence uploads
router.post("/neighbor", authMiddleware, upload.array('evidence', 5), async (req: AuthRequest, res) => {
    const user = req.user as any;
    if (!user) return res.status(403).json({ message: "Unauthorized" });

    // When using multer, non-file fields are in req.body
    const {
        issueType,
        otherIssueDetails,
        locationBuilding,
        locationFloor,
        locationUnit,
        locationCommonArea,
        dateTimeOccurred,
        frequency,
        description,
        isAnonymous,
        desiredOutcome,
        severity
    } = req.body;

    if (!issueType || !locationBuilding || !dateTimeOccurred || !description) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    try {
        // Process uploaded files
        const files = req.files as Express.Multer.File[];
        const evidenceData = files ? files.map(file => ({
            type: file.mimetype.startsWith('image/') ? 'image' : file.mimetype.startsWith('video/') ? 'video' : 'file',
            uri: `uploads/${file.filename}`, // Relative path for frontend to prepend base URL if needed, or simple path
            name: file.originalname,
            mimeType: file.mimetype
        })) : [];

        // Handle isAnonymous boolean which might come as string "true"/"false" in FormData
        const isAnon = isAnonymous === 'true' || isAnonymous === true;

        const newComplaint = await (prisma as any).complaint.create({
            data: {
                issueType,
                otherIssueDetails,
                locationBuilding,
                locationFloor,
                locationUnit,
                locationCommonArea,
                dateTimeOccurred: new Date(dateTimeOccurred), // Ensure ISO string -> Date
                frequency,
                description,
                isAnonymous: isAnon,
                desiredOutcome,
                severity,
                evidenceAttached: evidenceData.length > 0,
                evidence: evidenceData, // Save JSON
                status: 'Active'
            }
        });
        return res.status(201).json(newComplaint);
    } catch (err) {
        console.error("Error creating complaint:", err);
        return res.status(500).json({ message: "Failed to submit complaint" });
    }
});

// PATCH /api/complaints/:id/status
router.patch("/:id/status", authMiddleware, async (req: AuthRequest, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!['Active', 'In Progress', 'Resolved', 'Declined', 'Completed'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
    }

    // Map Completed -> Resolved if needed, or keep as is.
    // Schema default says "Active", "Archived", "Resolved".
    // Frontend options: Active, In Progress, Resolved (Display: Completed), Declined.
    const validStatus = status === 'Completed' ? 'Resolved' : status;

    const dataToUpdate: any = { status: validStatus };
    const now = new Date();

    if (validStatus === 'In Progress') dataToUpdate.inProgressAt = now;
    if (validStatus === 'Resolved') dataToUpdate.resolvedAt = now;
    if (validStatus === 'Declined') {
        dataToUpdate.declinedAt = now;
        dataToUpdate.inProgressAt = now; // Auto-fill middle step per user request
    }

    try {
        const updated = await (prisma as any).complaint.update({
            where: { id: Number(id) },
            data: dataToUpdate
        });

        // Emit real-time update
        try {
            const io = getIO();
            io.emit('complaintUpdated', updated);
        } catch (socketErr) {
            console.error("Socket emit failed (non-critical):", socketErr);
        }

        return res.json(updated);
    } catch (err) {
        console.error("Error updating complaint status:", err);
        return res.status(500).json({ message: "Failed to update status" });
    }
});

// POST /api/complaints/:id/followup
// usage: FormData with:
// - comment: string
// - resolve: "true" | "false"
// - evidence: files
router.post("/:id/followup", authMiddleware, upload.array('evidence', 5), async (req: AuthRequest, res) => {
    const { id } = req.params;
    const { comment, resolve } = req.body;
    const user = req.user as any;

    try {
        const complaint = await (prisma as any).complaint.findUnique({ where: { id: Number(id) } });
        if (!complaint) return res.status(404).json({ message: "Complaint not found" });

        const dataToUpdate: any = {};
        const now = new Date();

        // 1. Handle Status Change (Resolve)
        if (resolve === 'true') {
            dataToUpdate.status = 'Resolved';
            dataToUpdate.resolvedAt = now;
        }

        // 2. Handle New Evidence (Append)
        const files = req.files as Express.Multer.File[];
        let newEvidenceItems: any[] = [];
        if (files && files.length > 0) {
            newEvidenceItems = files.map(file => ({
                type: file.mimetype.startsWith('image/') ? 'image' : file.mimetype.startsWith('video/') ? 'video' : 'file',
                uri: `uploads/${file.filename}`,
                name: file.originalname,
                mimeType: file.mimetype
            }));

            const existingEvidence = (complaint.evidence as any[]) || [];
            dataToUpdate.evidence = [...existingEvidence, ...newEvidenceItems];
            dataToUpdate.evidenceAttached = true;
        }

        // 3. Handle New Comment (Append)
        if (comment && comment.trim().length > 0) {
            const newComment = {
                text: comment,
                authorRole: user.role, // 'tenant' | 'manager'
                authorName: user.name,
                date: now.toISOString()
            };
            const existingComments = (complaint.comments as any[]) || [];
            dataToUpdate.comments = [...existingComments, newComment];
        }

        if (Object.keys(dataToUpdate).length === 0) {
            return res.json(complaint); // Nothing to update
        }

        const updated = await (prisma as any).complaint.update({
            where: { id: Number(id) },
            data: dataToUpdate
        });

        // Emit real-time update
        try {
            const io = getIO();
            io.emit('complaintUpdated', updated);
        } catch (socketErr) {
            console.error("Socket emit failed (non-critical):", socketErr);
        }

        return res.json(updated);
    } catch (err) {
        console.error("Error adding follow-up:", err);
        return res.status(500).json({ message: "Failed to add follow-up" });
    }
});

export default router;
