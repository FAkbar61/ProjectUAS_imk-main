import React, { useState } from "react";
import { Navigate } from "react-router-dom";
import { BookOpen, CalendarCheck, Clock, ChevronRight, Library, Heart } from "lucide-react";
import Navbar from "@/components/Navbar";
import BookCard from "@/components/BookCard";
import AvailabilityCalendar from "@/components/AvailabilityCalendar";
import LoanModal from "@/components/LoanModal";
import NotificationsSidebar from "@/components/NotificationsSidebar";
import BookingTable from "@/components/BookingTable";
import StatusBadge from "@/components/StatusBadge";
import { useBooks } from "@/hooks/useBooks";
import { useLoans } from "@/hooks/useBookings";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites, useToggleFavorite } from "@/hooks/useFavorites";
import { formatDateShort } from "@/lib/utils";
import type { Book } from "@/types";

export default function StudentDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [activeSection, setActiveSection] = useState<"dashboard" | "loans" | "catalog" | "favorites">("dashboard");

  const { data: books, isLoading: booksLoading } = useBooks();
  const { data: loans, isLoading: loansLoading } = useLoans();
  const { data: favorites } = useFavorites();
  const { toggle: toggleFavorite } = useToggleFavorite();

  const favoriteBookIds = new Set((favorites ?? []).map((f) => f.bookId));

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === "ADMIN") return <Navigate to="/admin" replace />;

  const pendingLoans = (loans ?? []).filter((l) => l.status === "PENDING");
  const approvedLoans = (loans ?? []).filter((l) => l.status === "APPROVED");

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar isAdmin={false} />

      {/* Section tabs */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1">
            {[
              { id: "dashboard", label: "Dashboard", icon: CalendarCheck },
              { id: "loans", label: "Peminjaman Saya", icon: BookOpen },
              { id: "catalog", label: "Katalog Buku", icon: Library },
              { id: "favorites", label: "Favorit", icon: Heart, badge: favoriteBookIds.size },
            ].map(({ id, label, icon: Icon, badge }) => (
              <button
                key={id}
                id={`nav-${id}`}
                onClick={() => setActiveSection(id as typeof activeSection)}
                className={`flex items-center gap-1.5 px-4 py-3.5 text-sm font-medium border-b-2 transition-all ${
                  activeSection === id
                    ? "border-navy-800 text-navy-800"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
                {badge !== undefined && badge > 0 && (
                  <span className="bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-5 text-center">
                    {badge}
                  </span>
                )}
              </button>
            ))}

          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* ======================== DASHBOARD SECTION ======================== */}
        {activeSection === "dashboard" && (
          <div className="space-y-6 animate-fade-in">
            {/* Welcome banner */}
            <div className="relative bg-navy-gradient rounded-2xl p-6 overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-400/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
              <div className="relative z-10">
                <h1 className="text-2xl font-bold text-white">
                  Selamat datang, {user?.name?.split(" ")[0]}! 📚
                </h1>
                <p className="text-blue-200 mt-1 text-sm">
                  Perpustakaan Digital FST UIN Syarif Hidayatullah Jakarta
                </p>
                <div className="flex gap-6 mt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-yellow-400">{pendingLoans.length}</p>
                    <p className="text-blue-200 text-xs">Menunggu</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-emerald-400">{approvedLoans.length}</p>
                    <p className="text-blue-200 text-xs">Dipinjam</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-white">{(loans ?? []).length}</p>
                    <p className="text-blue-200 text-xs">Total</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Main grid: Calendar + Notifications */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Loan return calendar */}
              <div className="lg:col-span-2">
                <AvailabilityCalendar
                  selectedDate={selectedDate}
                  onDateSelect={handleDateSelect}
                />
                {selectedDate && (
                  <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-yellow-800">
                      <Clock className="w-4 h-4" />
                      <span>Tanggal dipilih: <strong>{selectedDate}</strong></span>
                    </div>
                    <button
                      onClick={() => setActiveSection("catalog")}
                      className="text-xs font-semibold text-yellow-700 flex items-center gap-1 hover:gap-2 transition-all"
                    >
                      Pinjam buku <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              {/* Notifications */}
              <div>
                <NotificationsSidebar />
              </div>
            </div>

            {/* Recent loans */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-900">Peminjaman Terbaru</h2>
                <button
                  onClick={() => setActiveSection("loans")}
                  className="text-navy-700 text-sm font-semibold hover:text-navy-900 flex items-center gap-1"
                >
                  Lihat Semua <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {loansLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : (loans ?? []).length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <p className="text-3xl mb-2">📚</p>
                  <p>Belum ada peminjaman buku</p>
                  <button
                    onClick={() => setActiveSection("catalog")}
                    className="mt-2 text-sm text-navy-700 font-semibold hover:underline"
                  >
                    Pinjam buku pertama →
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {(loans ?? []).slice(0, 5).map((l) => (
                    <div
                      key={l.id}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-9 h-9 rounded-xl bg-navy-50 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-4 h-4 text-navy-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm truncate">
                          {l.book?.title}
                        </p>
                        <p className="text-gray-400 text-xs">
                          {formatDateShort(l.borrowDate)} → {formatDateShort(l.returnDate)}
                        </p>
                      </div>
                      <StatusBadge status={l.status} animated />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================== MY LOANS SECTION ======================== */}
        {activeSection === "loans" && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Peminjaman Saya</h1>
                <p className="text-gray-500 text-sm mt-0.5">
                  Riwayat dan status semua peminjaman buku Anda
                </p>
              </div>
              <button
                onClick={() => setActiveSection("catalog")}
                className="flex items-center gap-2 px-4 py-2.5 bg-yellow-400 hover:bg-yellow-500 text-navy-900 font-bold rounded-xl transition-all text-sm shadow-md"
              >
                <BookOpen className="w-4 h-4" />
                Pinjam Buku Baru
              </button>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <BookingTable />
            </div>
          </div>
        )}

        {/* ======================== CATALOG SECTION ======================== */}
        {activeSection === "catalog" && (
          <div className="animate-fade-in">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Katalog Buku</h1>
              <p className="text-gray-500 text-sm mt-0.5">
                {(books ?? []).length} buku tersedia di Perpustakaan FST
              </p>
            </div>

            {booksLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="h-80 bg-gray-100 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {(books ?? []).map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onBorrow={(b) => setSelectedBook(b)}
                    isFavorited={favoriteBookIds.has(book.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================== FAVORITES SECTION ======================== */}
        {activeSection === "favorites" && (
          <div className="animate-fade-in">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Heart className="w-6 h-6 text-red-500 fill-red-500" />
                  Favorit Saya
                </h1>
                <p className="text-gray-500 text-sm mt-0.5">
                  {(favorites ?? []).length} buku dalam daftar favorit Anda
                </p>
              </div>
              <button
                onClick={() => setActiveSection("catalog")}
                className="flex items-center gap-2 px-4 py-2.5 bg-navy-800 hover:bg-navy-700 text-white font-bold rounded-xl transition-all text-sm shadow-md"
              >
                <Library className="w-4 h-4" />
                Jelajahi Katalog
              </button>
            </div>

            {(favorites ?? []).length === 0 ? (
              <div className="text-center py-20">
                <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-red-50 flex items-center justify-center">
                  <Heart className="w-10 h-10 text-red-300" />
                </div>
                <h3 className="text-lg font-bold text-gray-700 mb-1">Belum ada buku favorit</h3>
                <p className="text-gray-400 text-sm mb-4">
                  Tekan tombol ❤️ pada kartu buku di Katalog untuk menambahkannya ke sini.
                </p>
                <button
                  onClick={() => setActiveSection("catalog")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-yellow-400 hover:bg-yellow-500 text-navy-900 font-bold rounded-xl transition-all text-sm shadow-md"
                >
                  <Library className="w-4 h-4" />
                  Lihat Katalog Buku
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {(favorites ?? []).map((fav) => (
                  <BookCard
                    key={fav.id}
                    book={fav.book}
                    onBorrow={(b) => setSelectedBook(b)}
                    isFavorited
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Loan Modal */}
      {selectedBook && (
        <LoanModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
        />
      )}
    </div>
  );
}
