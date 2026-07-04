import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

// GET /api/favorites — get all favorites for the current user
router.get(
  "/",
  authenticate,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const favorites = await prisma.favorite.findMany({
        where: { userId: req.user!.userId },
        include: {
          book: true,
        },
        orderBy: { createdAt: "desc" },
      });

      // Parse book.category from JSON string to array (same as /books endpoint)
      const parsed = favorites.map((fav) => ({
        ...fav,
        book: {
          ...fav.book,
          category: JSON.parse(fav.book.category) as string[],
        },
      }));

      res.json(parsed);
    } catch (err) {
      console.error("Get favorites error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// POST /api/favorites/:bookId — add a book to favorites
router.post(
  "/:bookId",
  authenticate,
  async (req: Request, res: Response): Promise<void> => {
    const { bookId } = req.params;
    try {
      const book = await prisma.book.findUnique({ where: { id: bookId } });
      if (!book) {
        res.status(404).json({ error: "Buku tidak ditemukan" });
        return;
      }

      const favorite = await prisma.favorite.create({
        data: {
          userId: req.user!.userId,
          bookId,
        },
        include: { book: true },
      });
      res.status(201).json(favorite);
    } catch (err: unknown) {
      // Unique constraint = already favorited
      if ((err as { code?: string })?.code === "P2002") {
        res.status(409).json({ error: "Buku sudah ada di daftar favorit" });
        return;
      }
      console.error("Add favorite error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// DELETE /api/favorites/:bookId — remove a book from favorites
router.delete(
  "/:bookId",
  authenticate,
  async (req: Request, res: Response): Promise<void> => {
    const { bookId } = req.params;
    try {
      await prisma.favorite.delete({
        where: {
          userId_bookId: {
            userId: req.user!.userId,
            bookId,
          },
        },
      });
      res.json({ message: "Buku dihapus dari favorit" });
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === "P2025") {
        res.status(404).json({ error: "Favorit tidak ditemukan" });
        return;
      }
      console.error("Remove favorite error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

export default router;
