import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const books = [
  {
    title: "Pemrograman Web dengan React.js",
    author: "Dr. Budi Rahardjo",
    isbn: "978-602-1234-01-1",
    category: JSON.stringify(["Teknologi Informasi", "Pemrograman", "Web"]),
    stock: 5,
    coverUrl: "/covers/react.jpg",
    publisher: "Informatika Bandung",
    year: 2022,
    description:
      "Panduan lengkap membangun aplikasi web modern menggunakan React.js, mulai dari komponen dasar hingga state management dengan Redux.",
  },
  {
    title: "Algoritma dan Struktur Data",
    author: "Prof. Rinaldi Munir",
    isbn: "978-602-1234-02-2",
    category: JSON.stringify(["Informatika", "Algoritma", "Matematika"]),
    stock: 8,
    coverUrl: "/covers/algo.jpg",
    publisher: "Informatika Bandung",
    year: 2021,
    description:
      "Buku teks komprehensif mengenai algoritma klasik dan struktur data yang digunakan dalam pemrograman komputer modern.",
  },
  {
    title: "Kalkulus: Teori dan Aplikasi",
    author: "Prof. Edy Soewono",
    isbn: "978-602-1234-03-3",
    category: JSON.stringify(["Matematika", "Sains", "Kalkulus"]),
    stock: 10,
    coverUrl: "/covers/kalkulus.jpg",
    publisher: "ITB Press",
    year: 2020,
    description:
      "Buku kalkulus lengkap yang mencakup limit, turunan, integral, dan penerapannya dalam bidang sains dan teknik.",
  },
  {
    title: "Kimia Organik Dasar",
    author: "Dr. Siti Marwah Nurhayati",
    isbn: "978-602-1234-04-4",
    category: JSON.stringify(["Kimia", "Sains", "Organik"]),
    stock: 6,
    coverUrl: "/covers/kimia.jpg",
    publisher: "UI Press",
    year: 2021,
    description:
      "Pengantar kimia organik yang membahas struktur, sifat, dan reaksi senyawa organik beserta aplikasinya di industri dan kehidupan.",
  },
  {
    title: "Fisika Dasar Jilid 1",
    author: "Prof. Zemansky & Young",
    isbn: "978-602-1234-05-5",
    category: JSON.stringify(["Fisika", "Sains", "Mekanika"]),
    stock: 12,
    coverUrl: "/covers/fisika.jpg",
    publisher: "Erlangga",
    year: 2019,
    description:
      "Teks fisika dasar terpercaya yang mencakup mekanika, termodinamika, gelombang, dan optika untuk mahasiswa sains dan teknik.",
  },
  {
    title: "Biologi Molekuler dan Bioteknologi",
    author: "Dr. Achmad Dinoto",
    isbn: "978-602-1234-06-6",
    category: JSON.stringify(["Biologi", "Bioteknologi", "Sains"]),
    stock: 4,
    coverUrl: "/covers/biologi.jpg",
    publisher: "Gadjah Mada University Press",
    year: 2022,
    description:
      "Membahas konsep biologi molekuler modern dan penerapannya dalam bioteknologi, genetika, dan rekayasa hayati.",
  },
  {
    title: "Statistika Terapan untuk Penelitian",
    author: "Prof. Sugiyono",
    isbn: "978-602-1234-07-7",
    category: JSON.stringify(["Statistika", "Matematika", "Penelitian"]),
    stock: 9,
    coverUrl: "/covers/statistik.jpg",
    publisher: "Alfabeta Bandung",
    year: 2023,
    description:
      "Panduan lengkap statistika terapan untuk penelitian kuantitatif, mencakup uji hipotesis, regresi, dan analisis multivariat.",
  },
  {
    title: "Basis Data: Perancangan & Implementasi",
    author: "Dr. Fathansyah",
    isbn: "978-602-1234-08-8",
    category: JSON.stringify(["Sistem Informasi", "Basis Data", "SQL"]),
    stock: 7,
    coverUrl: "/covers/database.jpg",
    publisher: "Informatika Bandung",
    year: 2021,
    description:
      "Buku referensi basis data yang membahas desain ERD, normalisasi, implementasi SQL, dan basis data modern NoSQL.",
  },
];

async function main() {
  console.log("🌱 Starting library seed...");

  // Clear existing data
  await prisma.notification.deleteMany();
  await prisma.loan.deleteMany();
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();

  // Create admin (pustakawan)
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.create({
    data: {
      name: "Pustakawan FST",
      email: "admin@fst.uinjkt.ac.id",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });
  console.log("✅ Admin (Pustakawan) created:", admin.email);

  // Create students
  const studentPassword = await bcrypt.hash("student123", 12);
  const students = await Promise.all([
    prisma.user.create({
      data: {
        name: "Ahmad Rizky Pratama",
        email: "ahmad.rizky@mhs.uinjkt.ac.id",
        nim: "11220920000001",
        passwordHash: studentPassword,
        role: "STUDENT",
      },
    }),
    prisma.user.create({
      data: {
        name: "Siti Nurhaliza",
        email: "siti.nurhaliza@mhs.uinjkt.ac.id",
        nim: "11220920000002",
        passwordHash: studentPassword,
        role: "STUDENT",
      },
    }),
    prisma.user.create({
      data: {
        name: "Budi Santoso",
        email: "budi.santoso@mhs.uinjkt.ac.id",
        nim: "11220920000003",
        passwordHash: studentPassword,
        role: "STUDENT",
      },
    }),
  ]);
  console.log("✅ Students created:", students.length);

  // Create books
  const createdBooks = await Promise.all(
    books.map((book) => prisma.book.create({ data: book }))
  );
  console.log("✅ Books created:", createdBooks.length);

  // Create sample loans
  const today = new Date();
  const fmt = (d: Date) => d.toISOString().split("T")[0];
  const addDays = (d: Date, n: number) => {
    const r = new Date(d);
    r.setDate(r.getDate() + n);
    return r;
  };

  const loans = [
    // Approved loans
    {
      userId: students[0].id,
      bookId: createdBooks[0].id,
      borrowDate: fmt(addDays(today, -10)),
      returnDate: fmt(addDays(today, 4)),
      quantity: 1,
      notes: "Untuk tugas akhir pembuatan aplikasi web",
      status: "APPROVED",
    },
    {
      userId: students[1].id,
      bookId: createdBooks[5].id,
      borrowDate: fmt(addDays(today, -7)),
      returnDate: fmt(addDays(today, 7)),
      quantity: 1,
      notes: "Referensi praktikum biologi molekuler",
      status: "APPROVED",
    },
    {
      userId: students[2].id,
      bookId: createdBooks[4].id,
      borrowDate: fmt(addDays(today, -5)),
      returnDate: fmt(addDays(today, 9)),
      quantity: 2,
      notes: "Bahan belajar ujian fisika dasar",
      status: "APPROVED",
    },
    // Pending loans
    {
      userId: students[0].id,
      bookId: createdBooks[1].id,
      borrowDate: fmt(addDays(today, 1)),
      returnDate: fmt(addDays(today, 15)),
      quantity: 1,
      notes: "Referensi tugas algoritma semester ini",
      status: "PENDING",
    },
    {
      userId: students[1].id,
      bookId: createdBooks[3].id,
      borrowDate: fmt(addDays(today, 2)),
      returnDate: fmt(addDays(today, 16)),
      quantity: 1,
      notes: "Persiapan praktikum kimia organik",
      status: "PENDING",
    },
    {
      userId: students[2].id,
      bookId: createdBooks[6].id,
      borrowDate: fmt(addDays(today, 1)),
      returnDate: fmt(addDays(today, 14)),
      quantity: 1,
      notes: "Kebutuhan penelitian skripsi statistika",
      status: "PENDING",
    },
    {
      userId: students[0].id,
      bookId: createdBooks[7].id,
      borrowDate: fmt(addDays(today, 3)),
      returnDate: fmt(addDays(today, 17)),
      quantity: 1,
      notes: "Referensi desain basis data untuk proyek",
      status: "PENDING",
    },
    // Rejected loans
    {
      userId: students[1].id,
      bookId: createdBooks[0].id,
      borrowDate: fmt(addDays(today, -15)),
      returnDate: fmt(addDays(today, -1)),
      quantity: 6,
      notes: "Buku untuk kelompok belajar",
      status: "REJECTED",
    },
    // Returned loans
    {
      userId: students[2].id,
      bookId: createdBooks[2].id,
      borrowDate: fmt(addDays(today, -20)),
      returnDate: fmt(addDays(today, -6)),
      quantity: 1,
      notes: "Belajar kalkulus untuk UAS",
      status: "RETURNED",
    },
    {
      userId: students[0].id,
      bookId: createdBooks[4].id,
      borrowDate: fmt(addDays(today, -14)),
      returnDate: fmt(addDays(today, -1)),
      quantity: 1,
      notes: "Referensi fisika untuk laporan praktikum",
      status: "RETURNED",
    },
  ];

  const createdLoans = await Promise.all(
    loans.map((l) => prisma.loan.create({ data: l }))
  );
  console.log("✅ Loans created:", createdLoans.length);

  // Create notifications
  const notifications = [
    {
      userId: students[0].id,
      type: "LOAN_APPROVED",
      message: `Peminjaman buku "Pemrograman Web dengan React.js" telah DISETUJUI. Silakan ambil buku di perpustakaan FST. Batas pengembalian: ${fmt(addDays(today, 4))}.`,
      isRead: true,
    },
    {
      userId: students[1].id,
      type: "LOAN_APPROVED",
      message: `Peminjaman buku "Biologi Molekuler dan Bioteknologi" telah DISETUJUI. Batas pengembalian: ${fmt(addDays(today, 7))}.`,
      isRead: true,
    },
    {
      userId: students[1].id,
      type: "LOAN_REJECTED",
      message:
        'Peminjaman buku "Pemrograman Web dengan React.js" DITOLAK. Alasan: Jumlah eksemplar yang diminta (6) melebihi stok yang tersedia.',
      isRead: false,
    },
    {
      userId: students[2].id,
      type: "LOAN_APPROVED",
      message: `Peminjaman buku "Fisika Dasar Jilid 1" telah DISETUJUI. Batas pengembalian: ${fmt(addDays(today, 9))}.`,
      isRead: false,
    },
    {
      userId: students[0].id,
      type: "REMINDER",
      message: `⏰ Pengingat: Buku "Pemrograman Web dengan React.js" harus dikembalikan dalam 4 hari lagi (${fmt(addDays(today, 4))}). Harap kembalikan tepat waktu.`,
      isRead: false,
    },
    {
      userId: students[1].id,
      type: "ANNOUNCEMENT",
      message:
        "📢 Pengumuman: Perpustakaan FST akan tutup pada 5 Juli 2025 untuk inventarisasi koleksi. Harap sesuaikan jadwal peminjaman Anda.",
      isRead: false,
    },
  ];

  await Promise.all(
    notifications.map((n) => prisma.notification.create({ data: n }))
  );
  console.log("✅ Notifications created:", notifications.length);

  console.log("\n🎉 Library seed completed successfully!");
  console.log("\n📋 Login credentials:");
  console.log("  Pustakawan: admin@fst.uinjkt.ac.id / admin123");
  console.log(
    "  Mahasiswa 1: ahmad.rizky@mhs.uinjkt.ac.id / student123 (NIM: 11220920000001)"
  );
  console.log(
    "  Mahasiswa 2: siti.nurhaliza@mhs.uinjkt.ac.id / student123 (NIM: 11220920000002)"
  );
  console.log(
    "  Mahasiswa 3: budi.santoso@mhs.uinjkt.ac.id / student123 (NIM: 11220920000003)"
  );
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
