# LibConnect FST 📚

> Sistem Perpustakaan Digital — Fakultas Sains dan Teknologi, UIN Syarif Hidayatullah Jakarta

🌐 **Live Demo:** [https://lib-nect-fst-backend.vercel.app/login](https://lib-nect-fst-backend.vercel.app/login)

[![Tech Stack](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript%20%2B%20Vite-blue)](https://vitejs.dev/)
[![Backend](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-green)](https://expressjs.com/)
[![Database](https://img.shields.io/badge/Database-SQLite%20%2B%20Prisma-purple)](https://www.prisma.io/)

## 🚀 Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Run database migration + seed
pnpm --filter backend exec prisma migrate dev --name library_schema
pnpm --filter backend db:seed

# 3. Start development servers
pnpm dev
```

Aplikasi akan berjalan di:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4000
- **API Health**: http://localhost:4000/api/health

---

## 📋 Login Credentials (Demo)

| Role | Email | Password | NIM |
|------|-------|----------|-----|
| Pustakawan (Admin) | admin@fst.uinjkt.ac.id | admin123 | — |
| Mahasiswa 1 | ahmad.rizky@mhs.uinjkt.ac.id | student123 | 11220920000001 |
| Mahasiswa 2 | siti.nurhaliza@mhs.uinjkt.ac.id | student123 | 11220920000002 |
| Mahasiswa 3 | budi.santoso@mhs.uinjkt.ac.id | student123 | 11220920000003 |

---

## 📁 Project Structure

```
libconnect-fst/
├── backend/                  # Node.js + Express REST API
│   ├── src/
│   │   ├── middleware/auth.ts # JWT authentication
│   │   ├── routes/
│   │   │   ├── auth.ts        # /api/auth/*
│   │   │   ├── books.ts       # /api/books/*
│   │   │   ├── loans.ts       # /api/loans/*
│   │   │   └── notifications.ts # /api/notifications/*
│   │   └── index.ts
│   ├── prisma/
│   │   ├── schema.prisma      # Database models (User, Book, Loan, Notification)
│   │   └── seed.ts            # Demo library data
│   └── .env
└── frontend/                  # React + TypeScript + Vite
    ├── src/
    │   ├── pages/
    │   │   ├── LoginPage.tsx
    │   │   ├── StudentDashboard.tsx
    │   │   └── AdminDashboard.tsx
    │   ├── components/
    │   │   ├── Navbar.tsx
    │   │   ├── BookCard.tsx
    │   │   ├── LoanModal.tsx
    │   │   ├── AvailabilityCalendar.tsx (Kalender Pengembalian)
    │   │   ├── NotificationsSidebar.tsx
    │   │   ├── BookingTable.tsx (Tabel Peminjaman)
    │   │   ├── BookManagement.tsx
    │   │   ├── AnalyticsCharts.tsx
    │   │   └── StatusBadge.tsx
    │   ├── hooks/
    │   │   ├── useAuth.ts
    │   │   ├── useBookings.ts (useLoans / useCreateLoan / etc.)
    │   │   ├── useBooks.ts
    │   │   └── useNotifications.ts
    │   └── lib/
    │       ├── api.ts
    │       ├── queryClient.ts
    │       └── utils.ts
    └── .env
```

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | — | Login (admin/student) |
| POST | `/api/auth/register` | — | Student registration |
| GET | `/api/auth/me` | ✅ | Current user info |
| GET | `/api/books` | — | List all books in catalog |
| GET | `/api/books/:id` | — | Book details and available stock |
| POST | `/api/books` | Pustakawan | Add new book to catalog |
| PUT | `/api/books/:id` | Pustakawan | Update book details |
| GET | `/api/loans` | ✅ | List loans (role-filtered) |
| POST | `/api/loans` | Mahasiswa | Request a book loan |
| GET | `/api/loans/:id` | ✅ | Loan request details |
| PATCH | `/api/loans/:id/approve` | Pustakawan | Approve book loan |
| PATCH | `/api/loans/:id/reject` | Pustakawan | Reject book loan |
| PATCH | `/api/loans/:id/return` | Pustakawan | Mark borrowed book as returned |
| DELETE | `/api/loans/:id` | Mahasiswa | Cancel pending loan request |
| GET | `/api/notifications` | ✅ | Get user notifications |
| PATCH | `/api/notifications/:id/read` | ✅ | Mark notification as read |
| PATCH | `/api/notifications/read-all` | ✅ | Mark all notifications as read |

---

## 📚 Koleksi Buku (Demo Awal)

| # | Judul Buku | Penulis | Kategori | Total Stok |
|---|------------|---------|----------|------------|
| 1 | Pemrograman Web dengan React.js | Dr. Budi Rahardjo | Teknologi Informasi, Pemrograman | 5 |
| 2 | Algoritma dan Struktur Data | Prof. Rinaldi Munir | Informatika, Algoritma | 8 |
| 3 | Kalkulus: Teori dan Aplikasi | Prof. Edy Soewono | Matematika, Sains, Kalkulus | 10 |
| 4 | Kimia Organik Dasar | Dr. Siti Marwah N | Kimia, Sains, Organik | 6 |
| 5 | Fisika Dasar Jilid 1 | Prof. Zemansky & Young | Fisika, Sains, Mekanika | 12 |
| 6 | Biologi Molekuler & Bioteknologi | Dr. Achmad Dinoto | Biologi, Bioteknologi | 4 |
| 7 | Statistika Terapan untuk Penelitian | Prof. Sugiyono | Statistika, Matematika | 9 |
| 8 | Basis Data: Perancangan & Implementasi | Dr. Fathansyah | Basis Data, SQL | 7 |

---

## 🛠️ Available Scripts

```bash
# Root
pnpm dev          # Jalankan frontend + backend sekaligus
pnpm db:migrate   # Sinkronisasi skema database ke SQLite
pnpm db:seed      # Jalankan seed data perpustakaan
pnpm db:reset     # Reset total DB dan seed ulang data baru

# Backend saja
pnpm --filter backend dev
pnpm --filter backend db:studio  # Buka Prisma Studio GUI

# Frontend saja
pnpm --filter frontend dev
pnpm --filter frontend build
```

---

## 🎨 Design System

| Token | Value | Usage |
|-------|-------|-------|
| Navy | `#0A2540` | Primary, Navbar, Header |
| Yellow | `#FFC107` | CTA, Status Menunggu, Aksen |
| Emerald | `#10B981` | Status Disetujui |
| Red | `#EF4444` | Status Ditolak |
| Blue | `#3B82F6` | Status Dikembalikan |
| Font | Inter | Seluruh teks aplikasi |

---

## 🔐 Business Rules (Aturan Bisnis)

- **Batas Waktu Pinjam**: Durasi peminjaman maksimal adalah **14 hari**. Pengembalian di luar tanggal jatuh tempo akan dicatat terlambat.
- **Stok Real-time**: Peminjaman hanya bisa diajukan jika stok buku mencukupi (`Stok tersedia = Stok total - Jumlah buku aktif dipinjam/diajukan`).
- **Validasi Tanggal**: Tanggal pinjam minimal hari ini, dan tanggal kembali harus setelah tanggal pinjam.
- **Batalkan Pengajuan**: Mahasiswa hanya bisa membatalkan pengajuan pinjamannya jika statusnya masih `PENDING` (menunggu).
- **Prosedur**: Pengajuan pinjaman dilakukan mahasiswa secara online → Pustakawan menyetujui → Mahasiswa mengambil buku fisik di perpustakaan → Pustakawan menandai buku "Dikembalikan" saat mahasiswa membawa buku kembali.
- **Notifikasi**: Mahasiswa menerima notifikasi otomatis ketika status peminjaman diubah oleh Pustakawan (Approved, Rejected, Returned, Reminder Jatuh Tempo).