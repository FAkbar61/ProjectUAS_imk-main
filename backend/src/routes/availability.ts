import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const router = Router();
const prisma = new PrismaClient();

// GET /api/availability?labId=&date=
router.get("/", async (req: Request, res: Response): Promise<void> => {
  const { labId, date } = req.query;

  if (!labId || !date || typeof labId !== "string" || typeof date !== "string") {
    res
      .status(400)
      .json({ error: "Parameter labId dan date wajib diisi" });
    return;
  }

  try {
    const lab = await prisma.lab.findUnique({ where: { id: labId } });
    if (!lab) {
      res.status(404).json({ error: "Laboratorium tidak ditemukan" });
      return;
    }

    // Get all approved/pending bookings for this lab on this date
    const bookedSlots = await prisma.booking.findMany({
      where: {
        labId,
        date,
        status: { in: ["APPROVED", "PENDING"] },
      },
      select: {
        id: true,
        startTime: true,
        endTime: true,
        status: true,
        participants: true,
      },
      orderBy: { startTime: "asc" },
    });

    // Define all possible time slots (08:00–17:00, 1-hour blocks)
    const allSlots = [
      { start: "08:00", end: "09:00" },
      { start: "09:00", end: "10:00" },
      { start: "10:00", end: "11:00" },
      { start: "11:00", end: "12:00" },
      { start: "13:00", end: "14:00" },
      { start: "14:00", end: "15:00" },
      { start: "15:00", end: "16:00" },
      { start: "16:00", end: "17:00" },
    ];

    // Mark each slot as available or not
    const slots = allSlots.map((slot) => {
      const overlapping = bookedSlots.filter(
        (b) => b.startTime < slot.end && b.endTime > slot.start
      );
      const isBooked = overlapping.length > 0;
      return {
        startTime: slot.start,
        endTime: slot.end,
        isAvailable: !isBooked,
        bookings: overlapping,
      };
    });

    res.json({
      labId,
      labName: lab.name,
      date,
      capacity: lab.capacity,
      slots,
    });
  } catch (err) {
    console.error("Get availability error:", err);
    res.status(500).json({ error: "Terjadi kesalahan server" });
  }
});

export default router;
