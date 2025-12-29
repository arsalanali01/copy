import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
import authRouter from "./routes/auth";
import requestsRouter from "./routes/requests";
import vendorsRouter from "./routes/vendors";
import tenantRouter from "./routes/tenant";
import maintenanceRouter from "./routes/maintenance";
import complaintsRouter from "./routes/complaints";
import vehiclesRouter from "./routes/vehicles";
import path from 'path';
import http from "http";
import { initSocket } from "./socket";

dotenv.config();

const app = express();
const prisma = new PrismaClient();

const PORT = process.env.PORT || 4000;

app.use(
  cors({
    origin: "*", // Allow all origins for mobile dev
    credentials: true,
  })
);

app.use(express.json());
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok" });
  } catch (e) {
    res.status(500).json({ status: "error", error: String(e) });
  }
});

const apiRouter = express.Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/requests", requestsRouter);
apiRouter.use("/vendors", vendorsRouter);
apiRouter.use("/tenant", tenantRouter);
apiRouter.use("/maintenance", maintenanceRouter);
apiRouter.use("/complaints", complaintsRouter);
apiRouter.use("/vehicles", vehiclesRouter);

app.use("/api", apiRouter);

// Fallback for old frontend paths if necessary, or just rely on /api
app.use("/auth", authRouter);
app.use("/requests", requestsRouter);
app.use("/vendors", vendorsRouter);
app.use("/complaints", complaintsRouter);

const server = http.createServer(app);
initSocket(server);

server.listen(Number(PORT), "0.0.0.0", () => {
  console.log(`Backend listening on port ${PORT} (0.0.0.0)`);
});
