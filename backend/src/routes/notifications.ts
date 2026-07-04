import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

// GET /api/notifications — get user's notifications
router.get(
  "/",
  authenticate,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const notifications = await prisma.notification.findMany({
        where: { userId: req.user!.userId },
        orderBy: { createdAt: "desc" },
        take: 50,
      });
      res.json(notifications);
    } catch (err) {
      console.error("Get notifications error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// PATCH /api/notifications/:id/read — mark notification as read
router.patch(
  "/:id/read",
  authenticate,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const notification = await prisma.notification.findUnique({
        where: { id: req.params.id },
      });

      if (!notification || notification.userId !== req.user!.userId) {
        res.status(404).json({ error: "Notifikasi tidak ditemukan" });
        return;
      }

      await prisma.notification.update({
        where: { id: req.params.id },
        data: { isRead: true },
      });

      res.json({ message: "Notifikasi ditandai sebagai dibaca" });
    } catch (err) {
      console.error("Mark read error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// PATCH /api/notifications/read-all — mark all as read
router.patch(
  "/read-all",
  authenticate,
  async (req: Request, res: Response): Promise<void> => {
    try {
      await prisma.notification.updateMany({
        where: { userId: req.user!.userId, isRead: false },
        data: { isRead: true },
      });
      res.json({ message: "Semua notifikasi ditandai sebagai dibaca" });
    } catch (err) {
      console.error("Mark all read error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

export default router;
