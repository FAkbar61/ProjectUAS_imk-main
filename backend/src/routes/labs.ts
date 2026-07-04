import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { authenticate, requireRole } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

const updateLabSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  capacity: z.number().int().positive().optional(),
  equipment: z.array(z.string()).optional(),
  imageUrl: z.string().optional(),
  isActive: z.boolean().optional(),
});

// GET /api/labs — list all labs
router.get("/", async (_req: Request, res: Response): Promise<void> => {
  try {
    const labs = await prisma.lab.findMany({
      orderBy: { name: "asc" },
    });

    // Parse equipment JSON string
    const labsWithEquipment = labs.map((lab) => ({
      ...lab,
      equipment: JSON.parse(lab.equipment) as string[],
    }));

    res.json(labsWithEquipment);
  } catch (err) {
    console.error("Get labs error:", err);
    res.status(500).json({ error: "Terjadi kesalahan server" });
  }
});

// GET /api/labs/:id — get single lab with booking count
router.get("/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const lab = await prisma.lab.findUnique({
      where: { id: req.params.id },
      include: {
        _count: { select: { bookings: true } },
      },
    });

    if (!lab) {
      res.status(404).json({ error: "Laboratorium tidak ditemukan" });
      return;
    }

    res.json({
      ...lab,
      equipment: JSON.parse(lab.equipment) as string[],
    });
  } catch (err) {
    console.error("Get lab error:", err);
    res.status(500).json({ error: "Terjadi kesalahan server" });
  }
});

// PUT /api/labs/:id — update lab (admin only)
router.put(
  "/:id",
  authenticate,
  requireRole("ADMIN"),
  async (req: Request, res: Response): Promise<void> => {
    const result = updateLabSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: result.error.errors[0].message });
      return;
    }

    try {
      const existing = await prisma.lab.findUnique({
        where: { id: req.params.id },
      });
      if (!existing) {
        res.status(404).json({ error: "Laboratorium tidak ditemukan" });
        return;
      }

      const data: Record<string, unknown> = { ...result.data };
      if (result.data.equipment) {
        data.equipment = JSON.stringify(result.data.equipment);
      }

      const updated = await prisma.lab.update({
        where: { id: req.params.id },
        data,
      });

      res.json({
        ...updated,
        equipment: JSON.parse(updated.equipment) as string[],
      });
    } catch (err) {
      console.error("Update lab error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

export default router;
