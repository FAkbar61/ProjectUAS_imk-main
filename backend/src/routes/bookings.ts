import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { authenticate, requireRole } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

const createBookingSchema = z.object({
  labId: z.string().min(1, "Lab wajib dipilih"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  startTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Format waktu harus HH:MM"),
  endTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Format waktu harus HH:MM"),
  participants: z.number().int().positive("Jumlah peserta harus positif"),
  purpose: z.string().min(10, "Tujuan peminjaman minimal 10 karakter"),
});

/**
 * Check if two time ranges overlap
 */
function timesOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  return start1 < end2 && end1 > start2;
}

// GET /api/bookings — list bookings (admin sees all, student sees own)
router.get(
  "/",
  authenticate,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { status, labId, date } = req.query;
      const where: Record<string, unknown> = {};

      // Students only see their own bookings
      if (req.user!.role === "STUDENT") {
        where.userId = req.user!.userId;
      }

      if (status && typeof status === "string") where.status = status;
      if (labId && typeof labId === "string") where.labId = labId;
      if (date && typeof date === "string") where.date = date;

      const bookings = await prisma.booking.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, nim: true } },
          lab: { select: { id: true, name: true, capacity: true } },
        },
        orderBy: [{ date: "desc" }, { startTime: "asc" }],
      });

      res.json(bookings);
    } catch (err) {
      console.error("Get bookings error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// POST /api/bookings — create booking (student)
router.post(
  "/",
  authenticate,
  requireRole("STUDENT"),
  async (req: Request, res: Response): Promise<void> => {
    const result = createBookingSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: result.error.errors[0].message });
      return;
    }

    const { labId, date, startTime, endTime, participants, purpose } =
      result.data;

    // Validate end time > start time
    if (endTime <= startTime) {
      res
        .status(400)
        .json({ error: "Waktu selesai harus lebih dari waktu mulai" });
      return;
    }

    // Validate not in the past
    const bookingDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (bookingDate < today) {
      res
        .status(400)
        .json({ error: "Tidak dapat memesan untuk tanggal yang telah berlalu" });
      return;
    }

    try {
      // Check lab exists
      const lab = await prisma.lab.findUnique({ where: { id: labId } });
      if (!lab) {
        res.status(404).json({ error: "Laboratorium tidak ditemukan" });
        return;
      }

      if (!lab.isActive) {
        res
          .status(400)
          .json({ error: "Laboratorium sedang tidak aktif/tersedia" });
        return;
      }

      // Validate participant count
      if (participants > lab.capacity) {
        res.status(400).json({
          error: `Jumlah peserta (${participants}) melebihi kapasitas laboratorium (${lab.capacity})`,
        });
        return;
      }

      // Check for time overlap (only against APPROVED or PENDING bookings)
      const existingBookings = await prisma.booking.findMany({
        where: {
          labId,
          date,
          status: { in: ["APPROVED", "PENDING"] },
        },
      });

      const hasOverlap = existingBookings.some((b) =>
        timesOverlap(startTime, endTime, b.startTime, b.endTime)
      );

      if (hasOverlap) {
        res.status(409).json({
          error:
            "Slot waktu ini sudah terpesan. Silakan pilih waktu yang berbeda.",
        });
        return;
      }

      const booking = await prisma.booking.create({
        data: {
          userId: req.user!.userId,
          labId,
          date,
          startTime,
          endTime,
          participants,
          purpose,
          status: "PENDING",
        },
        include: {
          user: { select: { id: true, name: true, email: true, nim: true } },
          lab: { select: { id: true, name: true, capacity: true } },
        },
      });

      res.status(201).json(booking);
    } catch (err) {
      console.error("Create booking error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// GET /api/bookings/:id — get single booking
router.get(
  "/:id",
  authenticate,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const booking = await prisma.booking.findUnique({
        where: { id: req.params.id },
        include: {
          user: { select: { id: true, name: true, email: true, nim: true } },
          lab: { select: { id: true, name: true, capacity: true } },
        },
      });

      if (!booking) {
        res.status(404).json({ error: "Peminjaman tidak ditemukan" });
        return;
      }

      // Students can only see their own bookings
      if (
        req.user!.role === "STUDENT" &&
        booking.userId !== req.user!.userId
      ) {
        res.status(403).json({ error: "Akses ditolak" });
        return;
      }

      res.json(booking);
    } catch (err) {
      console.error("Get booking error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// PATCH /api/bookings/:id/approve — approve booking (admin only)
router.patch(
  "/:id/approve",
  authenticate,
  requireRole("ADMIN"),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const booking = await prisma.booking.findUnique({
        where: { id: req.params.id },
        include: { lab: { select: { name: true } } },
      });

      if (!booking) {
        res.status(404).json({ error: "Peminjaman tidak ditemukan" });
        return;
      }

      if (booking.status !== "PENDING") {
        res.status(400).json({
          error: "Hanya peminjaman berstatus PENDING yang dapat disetujui",
        });
        return;
      }

      const updated = await prisma.booking.update({
        where: { id: req.params.id },
        data: { status: "APPROVED" },
        include: {
          user: { select: { id: true, name: true, email: true, nim: true } },
          lab: { select: { id: true, name: true, capacity: true } },
        },
      });

      // Create notification for the student
      await prisma.notification.create({
        data: {
          userId: booking.userId,
          type: "BOOKING_APPROVED",
          message: `Peminjaman ${booking.lab.name} pada tanggal ${booking.date} pukul ${booking.startTime}–${booking.endTime} telah DISETUJUI. Hadir tepat waktu dan jaga kebersihan laboratorium.`,
          isRead: false,
        },
      });

      res.json(updated);
    } catch (err) {
      console.error("Approve booking error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// PATCH /api/bookings/:id/reject — reject booking (admin only)
router.patch(
  "/:id/reject",
  authenticate,
  requireRole("ADMIN"),
  async (req: Request, res: Response): Promise<void> => {
    const { reason } = req.body as { reason?: string };

    try {
      const booking = await prisma.booking.findUnique({
        where: { id: req.params.id },
        include: { lab: { select: { name: true } } },
      });

      if (!booking) {
        res.status(404).json({ error: "Peminjaman tidak ditemukan" });
        return;
      }

      if (booking.status !== "PENDING") {
        res.status(400).json({
          error: "Hanya peminjaman berstatus PENDING yang dapat ditolak",
        });
        return;
      }

      const updated = await prisma.booking.update({
        where: { id: req.params.id },
        data: { status: "REJECTED" },
        include: {
          user: { select: { id: true, name: true, email: true, nim: true } },
          lab: { select: { id: true, name: true, capacity: true } },
        },
      });

      // Create notification for the student
      const reasonText = reason ? ` Alasan: ${reason}` : "";
      await prisma.notification.create({
        data: {
          userId: booking.userId,
          type: "BOOKING_REJECTED",
          message: `Peminjaman ${booking.lab.name} pada tanggal ${booking.date} pukul ${booking.startTime}–${booking.endTime} DITOLAK.${reasonText}`,
          isRead: false,
        },
      });

      res.json(updated);
    } catch (err) {
      console.error("Reject booking error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// DELETE /api/bookings/:id — cancel booking (student, only if PENDING)
router.delete(
  "/:id",
  authenticate,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const booking = await prisma.booking.findUnique({
        where: { id: req.params.id },
      });

      if (!booking) {
        res.status(404).json({ error: "Peminjaman tidak ditemukan" });
        return;
      }

      // Students can only cancel their own bookings
      if (
        req.user!.role === "STUDENT" &&
        booking.userId !== req.user!.userId
      ) {
        res.status(403).json({ error: "Akses ditolak" });
        return;
      }

      if (booking.status !== "PENDING") {
        res.status(400).json({
          error: "Hanya peminjaman berstatus PENDING yang dapat dibatalkan",
        });
        return;
      }

      await prisma.booking.delete({ where: { id: req.params.id } });

      res.json({ message: "Peminjaman berhasil dibatalkan" });
    } catch (err) {
      console.error("Delete booking error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

export default router;
