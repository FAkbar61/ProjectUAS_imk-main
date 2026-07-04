import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { authenticate, requireRole } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

const createLoanSchema = z.object({
  bookId: z.string().min(1, "Buku wajib dipilih"),
  borrowDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  returnDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  quantity: z.number().int().positive("Jumlah eksemplar harus positif"),
  notes: z.string().optional(),
});

// GET /api/loans — list loans (admin sees all, student sees own)
router.get(
  "/",
  authenticate,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { status, bookId } = req.query;
      const where: Record<string, unknown> = {};

      // Students only see their own loans
      if (req.user!.role === "STUDENT") {
        where.userId = req.user!.userId;
      }

      if (status && typeof status === "string") where.status = status;
      if (bookId && typeof bookId === "string") where.bookId = bookId;

      const loans = await prisma.loan.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, nim: true } },
          book: { select: { id: true, title: true, author: true, stock: true } },
        },
        orderBy: [{ createdAt: "desc" }],
      });

      // Parse category for each book if needed
      res.json(loans);
    } catch (err) {
      console.error("Get loans error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// POST /api/loans — create loan (student)
router.post(
  "/",
  authenticate,
  requireRole("STUDENT"),
  async (req: Request, res: Response): Promise<void> => {
    const result = createLoanSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: result.error.errors[0].message });
      return;
    }

    const { bookId, borrowDate, returnDate, quantity, notes } = result.data;

    // Validate returnDate > borrowDate
    if (returnDate <= borrowDate) {
      res.status(400).json({
        error: "Tanggal kembali harus lebih dari tanggal pinjam",
      });
      return;
    }

    // Validate max loan duration (14 days)
    const borrow = new Date(borrowDate);
    const ret = new Date(returnDate);
    const diffDays = Math.round(
      (ret.getTime() - borrow.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays > 14) {
      res.status(400).json({
        error: "Durasi peminjaman maksimal 14 hari",
      });
      return;
    }

    // Validate not in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (borrow < today) {
      res.status(400).json({
        error: "Tidak dapat meminjam untuk tanggal yang telah berlalu",
      });
      return;
    }

    try {
      // Check book exists
      const book = await prisma.book.findUnique({ where: { id: bookId } });
      if (!book) {
        res.status(404).json({ error: "Buku tidak ditemukan" });
        return;
      }

      if (!book.isActive) {
        res.status(400).json({ error: "Buku sedang tidak tersedia" });
        return;
      }

      // Calculate available stock (stock - active loans quantity)
      const activeLoansAgg = await prisma.loan.aggregate({
        where: {
          bookId,
          status: { in: ["APPROVED", "PENDING"] },
        },
        _sum: { quantity: true },
      });
      const usedStock = activeLoansAgg._sum.quantity ?? 0;
      const availableStock = book.stock - usedStock;

      if (quantity > availableStock) {
        res.status(400).json({
          error: `Stok tidak mencukupi. Tersedia: ${availableStock} eksemplar dari ${book.stock} total.`,
        });
        return;
      }

      const loan = await prisma.loan.create({
        data: {
          userId: req.user!.userId,
          bookId,
          borrowDate,
          returnDate,
          quantity,
          notes: notes ?? "",
          status: "PENDING",
        },
        include: {
          user: { select: { id: true, name: true, email: true, nim: true } },
          book: { select: { id: true, title: true, author: true, stock: true } },
        },
      });

      res.status(201).json(loan);
    } catch (err) {
      console.error("Create loan error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// GET /api/loans/:id — get single loan
router.get(
  "/:id",
  authenticate,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const loan = await prisma.loan.findUnique({
        where: { id: req.params.id },
        include: {
          user: { select: { id: true, name: true, email: true, nim: true } },
          book: { select: { id: true, title: true, author: true, stock: true } },
        },
      });

      if (!loan) {
        res.status(404).json({ error: "Peminjaman tidak ditemukan" });
        return;
      }

      // Students can only see their own loans
      if (req.user!.role === "STUDENT" && loan.userId !== req.user!.userId) {
        res.status(403).json({ error: "Akses ditolak" });
        return;
      }

      res.json(loan);
    } catch (err) {
      console.error("Get loan error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// PATCH /api/loans/:id/approve — approve loan (admin only)
router.patch(
  "/:id/approve",
  authenticate,
  requireRole("ADMIN"),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const loan = await prisma.loan.findUnique({
        where: { id: req.params.id },
        include: { book: { select: { title: true } } },
      });

      if (!loan) {
        res.status(404).json({ error: "Peminjaman tidak ditemukan" });
        return;
      }

      if (loan.status !== "PENDING") {
        res.status(400).json({
          error: "Hanya peminjaman berstatus PENDING yang dapat disetujui",
        });
        return;
      }

      const updated = await prisma.loan.update({
        where: { id: req.params.id },
        data: { status: "APPROVED" },
        include: {
          user: { select: { id: true, name: true, email: true, nim: true } },
          book: { select: { id: true, title: true, author: true, stock: true } },
        },
      });

      // Create notification for the student
      await prisma.notification.create({
        data: {
          userId: loan.userId,
          type: "LOAN_APPROVED",
          message: `Peminjaman buku "${loan.book.title}" telah DISETUJUI. Silakan ambil buku di Perpustakaan FST. Batas pengembalian: ${loan.returnDate}.`,
          isRead: false,
        },
      });

      res.json(updated);
    } catch (err) {
      console.error("Approve loan error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// PATCH /api/loans/:id/reject — reject loan (admin only)
router.patch(
  "/:id/reject",
  authenticate,
  requireRole("ADMIN"),
  async (req: Request, res: Response): Promise<void> => {
    const { reason } = req.body as { reason?: string };

    try {
      const loan = await prisma.loan.findUnique({
        where: { id: req.params.id },
        include: { book: { select: { title: true } } },
      });

      if (!loan) {
        res.status(404).json({ error: "Peminjaman tidak ditemukan" });
        return;
      }

      if (loan.status !== "PENDING") {
        res.status(400).json({
          error: "Hanya peminjaman berstatus PENDING yang dapat ditolak",
        });
        return;
      }

      const updated = await prisma.loan.update({
        where: { id: req.params.id },
        data: { status: "REJECTED" },
        include: {
          user: { select: { id: true, name: true, email: true, nim: true } },
          book: { select: { id: true, title: true, author: true, stock: true } },
        },
      });

      const reasonText = reason ? ` Alasan: ${reason}` : "";
      await prisma.notification.create({
        data: {
          userId: loan.userId,
          type: "LOAN_REJECTED",
          message: `Peminjaman buku "${loan.book.title}" DITOLAK.${reasonText}`,
          isRead: false,
        },
      });

      res.json(updated);
    } catch (err) {
      console.error("Reject loan error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// PATCH /api/loans/:id/return — mark as returned (admin only)
router.patch(
  "/:id/return",
  authenticate,
  requireRole("ADMIN"),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const loan = await prisma.loan.findUnique({
        where: { id: req.params.id },
        include: { book: { select: { title: true } } },
      });

      if (!loan) {
        res.status(404).json({ error: "Peminjaman tidak ditemukan" });
        return;
      }

      if (loan.status !== "APPROVED") {
        res.status(400).json({
          error: "Hanya peminjaman berstatus APPROVED yang dapat dikembalikan",
        });
        return;
      }

      const updated = await prisma.loan.update({
        where: { id: req.params.id },
        data: { status: "RETURNED" },
        include: {
          user: { select: { id: true, name: true, email: true, nim: true } },
          book: { select: { id: true, title: true, author: true, stock: true } },
        },
      });

      await prisma.notification.create({
        data: {
          userId: loan.userId,
          type: "ANNOUNCEMENT",
          message: `Buku "${loan.book.title}" telah berhasil dikembalikan. Terima kasih telah meminjam di Perpustakaan FST.`,
          isRead: false,
        },
      });

      res.json(updated);
    } catch (err) {
      console.error("Return loan error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// DELETE /api/loans/:id — cancel loan (student, only if PENDING)
router.delete(
  "/:id",
  authenticate,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const loan = await prisma.loan.findUnique({
        where: { id: req.params.id },
      });

      if (!loan) {
        res.status(404).json({ error: "Peminjaman tidak ditemukan" });
        return;
      }

      // Students can only cancel their own loans
      if (req.user!.role === "STUDENT" && loan.userId !== req.user!.userId) {
        res.status(403).json({ error: "Akses ditolak" });
        return;
      }

      if (loan.status !== "PENDING") {
        res.status(400).json({
          error: "Hanya peminjaman berstatus PENDING yang dapat dibatalkan",
        });
        return;
      }

      await prisma.loan.delete({ where: { id: req.params.id } });

      res.json({ message: "Peminjaman berhasil dibatalkan" });
    } catch (err) {
      console.error("Delete loan error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

export default router;
