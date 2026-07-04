import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { authenticate, requireRole } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

const createBookSchema = z.object({
  title: z.string().min(1, "Judul buku wajib diisi"),
  author: z.string().min(1, "Nama penulis wajib diisi"),
  isbn: z.string().optional(),
  category: z.array(z.string()).min(1, "Kategori wajib diisi"),
  stock: z.number().int().positive("Stok harus lebih dari 0"),
  coverUrl: z.string().optional(),
  publisher: z.string().optional(),
  year: z.number().int().optional(),
  description: z.string().min(1, "Deskripsi buku wajib diisi"),
});

const updateBookSchema = createBookSchema.partial().extend({
  isActive: z.boolean().optional(),
});

// GET /api/books — list all books
router.get("/", async (_req: Request, res: Response): Promise<void> => {
  try {
    const books = await prisma.book.findMany({
      orderBy: { title: "asc" },
    });

    const booksWithCategory = books.map((book) => ({
      ...book,
      category: JSON.parse(book.category) as string[],
    }));

    res.json(booksWithCategory);
  } catch (err) {
    console.error("Get books error:", err);
    res.status(500).json({ error: "Terjadi kesalahan server" });
  }
});

// GET /api/books/:id — get single book with loan count
router.get("/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const book = await prisma.book.findUnique({
      where: { id: req.params.id },
      include: {
        _count: { select: { loans: true } },
      },
    });

    if (!book) {
      res.status(404).json({ error: "Buku tidak ditemukan" });
      return;
    }

    // Calculate available stock (stock - active loans)
    const activeLoans = await prisma.loan.count({
      where: {
        bookId: book.id,
        status: { in: ["APPROVED", "PENDING"] },
      },
    });

    res.json({
      ...book,
      category: JSON.parse(book.category) as string[],
      availableStock: book.stock - activeLoans,
    });
  } catch (err) {
    console.error("Get book error:", err);
    res.status(500).json({ error: "Terjadi kesalahan server" });
  }
});

// POST /api/books — create book (admin only)
router.post(
  "/",
  authenticate,
  requireRole("ADMIN"),
  async (req: Request, res: Response): Promise<void> => {
    const result = createBookSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: result.error.errors[0].message });
      return;
    }

    try {
      const data = {
        ...result.data,
        category: JSON.stringify(result.data.category),
        coverUrl: result.data.coverUrl ?? "",
        publisher: result.data.publisher ?? "",
        year: result.data.year ?? new Date().getFullYear(),
      };

      const book = await prisma.book.create({ data });

      res.status(201).json({
        ...book,
        category: JSON.parse(book.category) as string[],
      });
    } catch (err) {
      console.error("Create book error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// PUT /api/books/:id — update book (admin only)
router.put(
  "/:id",
  authenticate,
  requireRole("ADMIN"),
  async (req: Request, res: Response): Promise<void> => {
    const result = updateBookSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: result.error.errors[0].message });
      return;
    }

    try {
      const existing = await prisma.book.findUnique({
        where: { id: req.params.id },
      });
      if (!existing) {
        res.status(404).json({ error: "Buku tidak ditemukan" });
        return;
      }

      const data: Record<string, unknown> = { ...result.data };
      if (result.data.category) {
        data.category = JSON.stringify(result.data.category);
      }

      const updated = await prisma.book.update({
        where: { id: req.params.id },
        data,
      });

      res.json({
        ...updated,
        category: JSON.parse(updated.category) as string[],
      });
    } catch (err) {
      console.error("Update book error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

export default router;
