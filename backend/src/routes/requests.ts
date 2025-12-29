import { Router } from "express";
import { PrismaClient, Priority } from "@prisma/client";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const prisma = new PrismaClient();
const router = Router();

type RequestStatus =
  | "in_queue"
  | "viewed"
  | "maintenance_requested"
  | "implementing_actions"
  | "completed";

const statusPipeline: RequestStatus[] = [
  "in_queue",
  "viewed",
  "maintenance_requested",
  "implementing_actions",
  "completed",
];

type PriorityValue = "low" | "normal" | "high" | "emergency";

const allowedPriorities: PriorityValue[] = [
  "low",
  "normal",
  "high",
  "emergency",
];

function ensureTenant(req: AuthRequest, res: any) {
  const user = req.user as any;
  if (!user || user.role !== "tenant") {
    res.status(403).json({ message: "Only tenants can perform this action" });
    return null;
  }
  return user;
}

function ensureManager(req: AuthRequest, res: any) {
  const user = req.user as any;
  if (!user || (user.role !== "manager" && user.role !== "admin")) {
    res.status(403).json({ message: "Only managers can perform this action" });
    return null;
  }
  return user;
}

// Tenant: create new request
router.post("/", authMiddleware, async (req: AuthRequest, res) => {
  const user = ensureTenant(req, res);
  if (!user) return;

  const {
    unit,
    category,
    description,
    phone,
    priority,
    preferredTimeWindow, // ignored now
    accessInstructions,
    preferredWindow1,
    preferredWindow2,
  } = req.body as {
    unit?: string;
    category?: string;
    description?: string;
    phone?: string;
    priority?: PriorityValue;
    preferredTimeWindow?: string;
    accessInstructions?: string;
    preferredWindow1?: string;
    preferredWindow2?: string;
  };

  if (!unit || !category || !description || !phone) {
    return res.status(400).json({
      message: "unit, category, description, and phone are required",
    });
  }

  const prioritySafe: PriorityValue =
    priority && allowedPriorities.includes(priority) ? priority : "normal";

  type WindowString = string;

  const allowedWindowOptions: WindowString[] = [
    "08:00-10:00",
    "09:00-11:00",
    "10:00-12:00",
    "11:00-13:00",
    "12:00-14:00",
    "13:00-15:00",
    "14:00-16:00",
    "15:00-17:00",
  ];

  const w1 = preferredWindow1 as WindowString | undefined;
  const w2 = preferredWindow2 as WindowString | undefined;

  if (!w1 || !allowedWindowOptions.includes(w1)) {
    return res.status(400).json({
      message:
        "preferredWindow1 is required and must be a valid 2-hour window between 8 AM and 5 PM.",
    });
  }

  if (w2 && !allowedWindowOptions.includes(w2)) {
    return res.status(400).json({
      message:
        "preferredWindow2 must be a valid 2-hour window between 8 AM and 5 PM.",
    });
  }

  try {
    const now = new Date();
    const request = await prisma.request.create({
      data: {
        unit,
        category,
        description,
        phone,
        priority: prioritySafe as Priority,
        preferredWindow1: w1,
        preferredWindow2: w2 || null,
        accessInstructions: accessInstructions || undefined,
        tenantId: user.id,
        status: "in_queue",
        lastUpdatedByRole: "tenant",
        inQueueAt: now,
      },
      include: {
        tenant: {
          select: { name: true, email: true },
        },
      },
    });

    return res.status(201).json(request);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to create request" });
  }
});

// Tenant: get own requests
router.get("/mine", authMiddleware, async (req: AuthRequest, res) => {
  const user = ensureTenant(req, res);
  if (!user) return;

  try {
    const requests = await prisma.request.findMany({
      where: { tenantId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return res.json(requests);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to load requests" });
  }
});

// Tenant: advance status to "completed" when tenant resolves
router.patch("/:id/resolve", authMiddleware, async (req: AuthRequest, res) => {
  const user = ensureTenant(req, res);
  if (!user) return;

  const { id } = req.params;

  try {
    const existing = await prisma.request.findUnique({
      where: { id: Number(id) },
    });

    if (!existing) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (existing.tenantId !== user.id) {
      return res
        .status(403)
        .json({ message: "You can only resolve your own requests" });
    }

    const now = new Date();

    const data: any = {
      status: "completed",
      lastUpdatedByRole: "tenant",
    };

    if (!existing.inQueueAt) {
      data.inQueueAt = existing.createdAt ?? now;
    }
    if (!existing.viewedAt && existing.status !== "in_queue") {
      data.viewedAt = now;
    }
    if (
      !existing.maintenanceRequestedAt &&
      statusPipeline.indexOf(existing.status as RequestStatus) >=
      statusPipeline.indexOf("maintenance_requested")
    ) {
      data.maintenanceRequestedAt = existing.maintenanceRequestedAt ?? now;
    }
    if (
      !existing.implementingActionsAt &&
      statusPipeline.indexOf(existing.status as RequestStatus) >=
      statusPipeline.indexOf("implementing_actions")
    ) {
      data.implementingActionsAt = existing.implementingActionsAt ?? now;
    }

    data.completedAt = existing.completedAt ?? now;

    const updated = await prisma.request.update({
      where: { id: Number(id) },
      data,
    });

    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to close request" });
  }
});

// GET single request by ID
router.get("/:id", authMiddleware, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const user = req.user as any;

  if (!user) return res.status(403).json({ message: "Unauthorized" });

  try {
    const request = await prisma.request.findUnique({
      where: { id: Number(id) },
      include: {
        tenant: {
          select: { name: true, email: true },
        },
        comments: {
          orderBy: { createdAt: "asc" },
          include: {
            author: {
              select: { id: true, name: true, role: true },
            },
          },
        },
      },
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    // Access control:
    // - Managers/Admins can see everything.
    // - Tenants can only see their own.
    const isManager = user.role === "manager" || user.role === "admin";
    if (user.role === "tenant" && request.tenantId !== user.id) {
      return res
        .status(403)
        .json({ message: "You are not authorized to view this request" });
    }

    return res.json(request);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to load request" });
  }
});

// Manager: get all requests
router.get("/", authMiddleware, async (req: AuthRequest, res) => {
  const user = ensureManager(req, res);
  if (!user) return;

  try {
    const requests = await prisma.request.findMany({
      include: {
        tenant: {
          select: { name: true, email: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json(requests);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to load requests" });
  }
});

// Manager: update status (enforce pipeline)
router.patch("/:id/status", authMiddleware, async (req: AuthRequest, res) => {
  const user = ensureManager(req, res);
  if (!user) return;

  const { id } = req.params;
  const { status } = req.body as { status?: RequestStatus };

  if (!status || !statusPipeline.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  try {
    const existing = await prisma.request.findUnique({
      where: { id: Number(id) },
    });

    if (!existing) {
      return res.status(404).json({ message: "Request not found" });
    }

    const currentIndex = statusPipeline.indexOf(
      existing.status as RequestStatus
    );
    const nextIndex = statusPipeline.indexOf(status);

    if (status !== existing.status) {
      if (Math.abs(nextIndex - currentIndex) !== 1) {
        return res.status(400).json({
          message:
            "Status update must be sequential (forward or backward by one step only).",
        });
      }
    }

    const now = new Date();
    const data: any = {
      status,
      lastUpdatedByRole: "manager",
    };

    if (!existing.inQueueAt) {
      data.inQueueAt = existing.createdAt ?? now;
    }

    switch (status) {
      case "in_queue":
        data.inQueueAt = now;
        break;
      case "viewed":
        data.viewedAt = now;
        break;
      case "maintenance_requested":
        data.maintenanceRequestedAt = now;
        break;
      case "implementing_actions":
        data.implementingActionsAt = now;
        break;
      case "completed":
        data.completedAt = now;
        break;
    }

    const updated = await prisma.request.update({
      where: { id: Number(id) },
      data,
    });
    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to update status" });
  }
});

// Manager: update priority
router.patch("/:id/priority", authMiddleware, async (req: AuthRequest, res) => {
  const user = ensureManager(req, res);
  if (!user) return;

  const { id } = req.params;
  const { priority } = req.body as { priority?: PriorityValue };

  if (!priority || !allowedPriorities.includes(priority)) {
    return res.status(400).json({ message: "Invalid priority" });
  }

  try {
    const updated = await prisma.request.update({
      where: { id: Number(id) },
      data: {
        priority: priority as Priority,
        lastUpdatedByRole: "manager",
      },
    });
    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to update priority" });
  }
});

// Manager: update category
router.patch("/:id/category", authMiddleware, async (req: AuthRequest, res) => {
  const user = ensureManager(req, res);
  if (!user) return;

  const { id } = req.params;
  const { category } = req.body as { category?: string };

  if (!category || typeof category !== "string" || !category.trim()) {
    return res.status(400).json({ message: "Category is required" });
  }

  try {
    const updated = await prisma.request.update({
      where: { id: Number(id) },
      data: {
        category: category.trim(),
        lastUpdatedByRole: "manager",
      },
    });

    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to update category" });
  }
});

// Manager: update dateDue
router.patch("/:id/dateDue", authMiddleware, async (req: AuthRequest, res) => {
  const user = ensureManager(req, res);
  if (!user) return;

  const { id } = req.params;
  const { dateDue } = req.body as { dateDue?: string | null };

  // dateDue can be null or a string
  try {
    const updated = await prisma.request.update({
      where: { id: Number(id) },
      data: {
        dateDue: dateDue ? new Date(dateDue) : null,
        lastUpdatedByRole: "manager",
      },
    });

    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to update date due" });
  }
});

// ---------------------------------------------------------------------------
// Comments: list + add + soft delete
// ---------------------------------------------------------------------------

// GET comments for a request
router.get("/:id/comments", authMiddleware, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const requestId = Number(id);

  if (Number.isNaN(requestId)) {
    return res.status(400).json({ message: "Invalid request id" });
  }

  try {
    const user = req.user as any;

    const request = await prisma.request.findUnique({
      where: { id: requestId },
      select: { id: true, tenantId: true },
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (user.role === "tenant" && user.id !== request.tenantId) {
      return res
        .status(403)
        .json({ message: "Not allowed to view comments for this request" });
    }

    const comments = await prisma.requestComment.findMany({
      where: { requestId },
      orderBy: { createdAt: "asc" },
      include: {
        author: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    return res.json(comments);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to load comments" });
  }
});

// POST add a new comment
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

// POST add a new comment (with optional image)
router.post("/:id/comments", authMiddleware, upload.single('image'), async (req: AuthRequest, res) => {
  const { id } = req.params;
  const requestId = Number(id);
  const { body } = req.body as { body?: string };
  const file = req.file;

  if (Number.isNaN(requestId)) {
    return res.status(400).json({ message: "Invalid request id" });
  }

  // Allow body to be optional if image is present, or require one of them?
  // User asked for "add photos", usually text is still nice, but maybe just photo?
  // Let's require at least one.
  if ((!body || !body.trim()) && !file) {
    return res.status(400).json({ message: "Comment body or image is required" });
  }

  try {
    const request = await prisma.request.findUnique({
      where: { id: requestId },
      select: { id: true, tenantId: true },
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    const user = req.user as any;

    if (user.role === "tenant" && user.id !== request.tenantId) {
      return res
        .status(403)
        .json({ message: "Not allowed to comment on this request" });
    }

    const comment = await prisma.requestComment.create({
      data: {
        requestId,
        body: body ? body.trim() : "",
        authorId: user.id,
        imageUrl: file ? file.filename : null // Store filename only
      },
      include: {
        author: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    return res.status(201).json(comment);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to add comment" });
  }
});

// DELETE (soft) a comment
router.delete(
  "/:id/comments/:commentId",
  authMiddleware,
  async (req: AuthRequest, res) => {
    const { id, commentId } = req.params;
    const requestId = Number(id);
    const commentIdNum = Number(commentId);

    if (Number.isNaN(requestId) || Number.isNaN(commentIdNum)) {
      return res.status(400).json({ message: "Invalid id(s)" });
    }

    try {
      const user = req.user as any;

      const comment = await prisma.requestComment.findUnique({
        where: { id: commentIdNum },
        include: {
          request: {
            select: { tenantId: true },
          },
        },
      });

      if (!comment || comment.requestId !== requestId) {
        return res.status(404).json({ message: "Comment not found" });
      }

      if (comment.isDeleted) {
        return res.status(400).json({ message: "Comment already deleted" });
      }

      const isAuthor = comment.authorId === user.id;
      const isTenantOwner =
        user.role === "tenant" && comment.request.tenantId === user.id;
      const isManagerOrAdmin = user.role === "manager" || user.role === "admin";

      if (!isAuthor && !isTenantOwner && !isManagerOrAdmin) {
        return res
          .status(403)
          .json({ message: "Not allowed to delete this comment" });
      }

      const deleted = await prisma.requestComment.update({
        where: { id: commentIdNum },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
        },
        include: {
          author: { select: { id: true, name: true, role: true } },
        },
      });

      return res.json(deleted);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Failed to delete comment" });
    }
  }
);

export default router;
