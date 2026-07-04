import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { authenticate } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

const registerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  email: z.string().email("Format email tidak valid"),
  nim: z.string().min(5, "NIM minimal 5 karakter"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

function generateToken(payload: {
  userId: string;
  email: string;
  role: string;
  name: string;
}): string {
  const secret = process.env.JWT_SECRET!;
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
}

// POST /api/auth/login
router.post("/login", async (req: Request, res: Response): Promise<void> => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: result.error.errors[0].message });
    return;
  }

  const { email, password } = result.data;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(401).json({ error: "Email atau password salah" });
      return;
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatch) {
      res.status(401).json({ error: "Email atau password salah" });
      return;
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        nim: user.nim,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Terjadi kesalahan server" });
  }
});

// POST /api/auth/register
router.post(
  "/register",
  async (req: Request, res: Response): Promise<void> => {
    const result = registerSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: result.error.errors[0].message });
      return;
    }

    const { name, email, nim, password } = result.data;

    try {
      const existingEmail = await prisma.user.findUnique({ where: { email } });
      if (existingEmail) {
        res.status(409).json({ error: "Email sudah terdaftar" });
        return;
      }

      const existingNim = await prisma.user.findUnique({ where: { nim } });
      if (existingNim) {
        res.status(409).json({ error: "NIM sudah terdaftar" });
        return;
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const user = await prisma.user.create({
        data: { name, email, nim, passwordHash, role: "STUDENT" },
      });

      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      });

      res.status(201).json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          nim: user.nim,
          role: user.role,
        },
      });
    } catch (err) {
      console.error("Register error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

// GET /api/auth/me
router.get(
  "/me",
  authenticate,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.userId },
        select: {
          id: true,
          name: true,
          email: true,
          nim: true,
          role: true,
          createdAt: true,
        },
      });

      if (!user) {
        res.status(404).json({ error: "Pengguna tidak ditemukan" });
        return;
      }

      res.json(user);
    } catch (err) {
      console.error("Get me error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

const updateProfileSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6, "Password baru minimal 6 karakter").optional(),
});

// PUT /api/auth/profile
router.put(
  "/profile",
  authenticate,
  async (req: Request, res: Response): Promise<void> => {
    const result = updateProfileSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: result.error.errors[0].message });
      return;
    }

    const { name, currentPassword, newPassword } = result.data;

    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.userId },
      });

      if (!user) {
        res.status(404).json({ error: "Pengguna tidak ditemukan" });
        return;
      }

      // If changing password, verify current password first
      if (newPassword) {
        if (!currentPassword) {
          res.status(400).json({ error: "Password saat ini wajib diisi untuk mengganti password" });
          return;
        }
        const match = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!match) {
          res.status(401).json({ error: "Password saat ini tidak tepat" });
          return;
        }
      }

      const updateData: { name?: string; passwordHash?: string } = {};
      if (name) updateData.name = name;
      if (newPassword) updateData.passwordHash = await bcrypt.hash(newPassword, 12);

      const updated = await prisma.user.update({
        where: { id: req.user!.userId },
        data: updateData,
        select: { id: true, name: true, email: true, nim: true, role: true, createdAt: true },
      });

      res.json({ message: "Profil berhasil diperbarui", user: updated });
    } catch (err) {
      console.error("Update profile error:", err);
      res.status(500).json({ error: "Terjadi kesalahan server" });
    }
  }
);

export default router;

