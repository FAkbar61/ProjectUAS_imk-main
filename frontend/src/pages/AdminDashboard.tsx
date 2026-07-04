import React, { useState } from "react";
import { Navigate } from "react-router-dom";
import {
  BookOpen,
  Clock,
  CheckCircle,
  Library,
  BarChart3,
  AlertTriangle,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import BookingTable from "@/components/BookingTable";
import BookManagement from "@/components/BookManagement";
import AnalyticsCharts from "@/components/AnalyticsCharts";
import StatusBadge from "@/components/StatusBadge";
import { useLoans, useApproveLoan, useRejectLoan, useReturnLoan } from "@/hooks/useBookings";
import { useBooks } from "@/hooks/useBooks";
import { useAuth } from "@/hooks/useAuth";
import { formatDateShort } from "@/lib/utils";

type AdminSection = "overview" | "pending" | "all-loans" | "books" | "analytics";

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [activeSection, setActiveSection] = useState<AdminSection>("overview");
  const [rejectReason, setRejectReason] = useState("");
  const [rejectingId, setRejectingId] = useState<string | null>(null);

  const { data: allLoans } = useLoans();
  const { data: pendingLoans } = useLoans({ status: "PENDING" });
  const { data: approvedLoans } = useLoans({ status: "APPROVED" });
  const { data: books } = useBooks();
  const approveLoan = useApproveLoan();
  const rejectLoan = useRejectLoan();
  const returnLoan = useReturnLoan();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== "ADMIN") return <Navigate to="/dashboard" replace />;

  const today = new Date().toISOString().split("T")[0];
  const approvedToday = (approvedLoans ?? []).filter(
    (l) => l.borrowDate === today
  ).length;

  const handleApprove = (id: string) => {
    approveLoan.mutate(id);
  };

  const handleRejectClick = (id: string) => {
    setRejectingId(id);
    setRejectReason("");
  };

  const confirmReject = () => {
    if (rejectingId) {
      rejectLoan.mutate({ id: rejectingId, reason: rejectReason });
      setRejectingId(null);
    }
  };

  const handleReturn = (id: string) => {
    returnLoan.mutate(id);
  };

  const statCards = [
    {
      label: "Total Peminjaman",
      value: (allLoans ?? []).length,
      icon: BookOpen,
      color: "bg-blue-500",
      bg: "bg-blue-50",
      text: "text-blue-700",
    },
    {
      label: "Menunggu Persetujuan",
      value: (pendingLoans ?? []).length,
      icon: Clock,
      color: "bg-yellow-400",
      bg: "bg-yellow-50",
      text: "text-yellow-700",
    },
    {
      label: "Dipinjam Hari Ini",
      value: approvedToday,
      icon: CheckCircle,
      color: "bg-emerald-500",
      bg: "bg-emerald-50",
      text: "text-emerald-700",
    },
    {
      label: "Total Koleksi Buku",
      value: (books ?? []).length,
      icon: Library,
      color: "bg-purple-500",
      bg: "bg-purple-50",
      text: "text-purple-700",
    },
  ];

  const navItems: { id: AdminSection; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: "overview", label: "Ringkasan", icon: BarChart3 },
    {
      id: "pending",
      label: "Menunggu Persetujuan",
      icon: Clock,
      badge: (pendingLoans ?? []).length,
    },
    { id: "all-loans", label: "Semua Peminjaman", icon: BookOpen },
    { id: "books", label: "Manajemen Buku", icon: Library },
    { id: "analytics", label: "Analitik", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar isAdmin />

      {/* Section tabs */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-auto">
          <div className="flex gap-1">
            {navItems.map(({ id, label, icon: Icon, badge }) => (
              <button
                key={id}
                id={`admin-nav-${id}`}
                onClick={() => setActiveSection(id)}
                className={`flex items-center gap-1.5 px-4 py-3.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                  activeSection === id
                    ? "border-navy-800 text-navy-800"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
                {badge !== undefined && badge > 0 && (
                  <span className="bg-yellow-400 text-navy-900 text-xs font-bold px-1.5 py-0.5 rounded-full min-w-5 text-center">
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* ======================== OVERVIEW ======================== */}
        {activeSection === "overview" && (
          <div className="space-y-6 animate-fade-in">
            {/* Welcome */}
            <div className="relative bg-navy-gradient rounded-2xl p-6 overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-400/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-white">
                    Panel Pustakawan — LibConnect FST
                  </h1>
                  <p className="text-blue-200 mt-1 text-sm">
                    Kelola peminjaman buku Perpustakaan Fakultas Sains dan Teknologi
                  </p>
                </div>
                <button
                  id="quick-add-book-btn"
                  onClick={() => setActiveSection("books")}
                  className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 bg-yellow-400 hover:bg-yellow-300 text-navy-900 font-bold rounded-xl transition-all text-sm shadow-lg hover:shadow-yellow-400/30"
                >
                  <Library className="w-4 h-4" />
                  + Tambah Buku
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {statCards.map(({ label, value, icon: Icon, bg, text }) => (
                <div
                  key={label}
                  className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-gray-500 text-xs font-medium">{label}</span>
                    <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${text}`} />
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-gray-900">{value}</p>
                </div>
              ))}
            </div>

            {/* Pending loans alert */}
            {(pendingLoans ?? []).length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-yellow-800 text-sm">
                    {(pendingLoans ?? []).length} peminjaman buku menunggu persetujuan
                  </p>
                  <p className="text-yellow-700 text-xs mt-0.5">
                    Tinjau dan setujui atau tolak permintaan peminjaman berikut
                  </p>
                </div>
                <button
                  onClick={() => setActiveSection("pending")}
                  className="text-yellow-700 font-semibold text-sm flex items-center gap-1 hover:text-yellow-900"
                >
                  Tinjau <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Recent loans */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-900">Peminjaman Terbaru</h2>
                <button
                  onClick={() => setActiveSection("all-loans")}
                  className="text-navy-700 text-sm font-semibold hover:text-navy-900 flex items-center gap-1"
                >
                  Lihat Semua <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-2">
                {(allLoans ?? []).slice(0, 6).map((l) => (
                  <div
                    key={l.id}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-xl bg-navy-50 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-4 h-4 text-navy-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-gray-900 text-sm truncate">
                          {l.book?.title}
                        </p>
                        <span className="text-gray-400 text-xs">·</span>
                        <p className="text-gray-500 text-xs truncate">{l.user?.name}</p>
                      </div>
                      <p className="text-gray-400 text-xs">
                        {formatDateShort(l.borrowDate)} → {formatDateShort(l.returnDate)}
                      </p>
                    </div>
                    <StatusBadge status={l.status} animated />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================== PENDING LOANS ======================== */}
        {activeSection === "pending" && (
          <div className="animate-fade-in">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Menunggu Persetujuan</h1>
              <p className="text-gray-500 text-sm mt-0.5">
                Tinjau dan berikan keputusan untuk setiap permintaan peminjaman buku
              </p>
            </div>

            {(pendingLoans ?? []).length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
                <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                <p className="font-semibold text-gray-700">Tidak ada permintaan tertunda</p>
                <p className="text-gray-400 text-sm mt-1">
                  Semua peminjaman telah ditangani
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <BookingTable
                  showUserInfo
                  filterStatus="PENDING"
                  onApprove={handleApprove}
                  onReject={handleRejectClick}
                />
              </div>
            )}
          </div>
        )}

        {/* ======================== ALL LOANS ======================== */}
        {activeSection === "all-loans" && (
          <div className="animate-fade-in">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Semua Peminjaman</h1>
              <p className="text-gray-500 text-sm mt-0.5">
                Riwayat lengkap semua peminjaman buku perpustakaan
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <BookingTable
                showUserInfo
                onApprove={handleApprove}
                onReject={handleRejectClick}
                onReturn={handleReturn}
              />
            </div>
          </div>
        )}

        {/* ======================== BOOK MANAGEMENT ======================== */}
        {activeSection === "books" && (
          <div className="animate-fade-in">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Manajemen Koleksi Buku</h1>
                <p className="text-gray-500 text-sm mt-0.5">
                  Tambah buku baru, edit informasi, stok, kategori, dan status ketersediaan
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-100 px-3 py-2 rounded-xl flex-shrink-0">
                <Library className="w-3.5 h-3.5" />
                <span>{(books ?? []).length} buku di katalog</span>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <BookManagement />
            </div>
          </div>
        )}

        {/* ======================== ANALYTICS ======================== */}
        {activeSection === "analytics" && (
          <div className="animate-fade-in">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Analitik & Statistik</h1>
              <p className="text-gray-500 text-sm mt-0.5">
                Tren peminjaman buku dan distribusi status
              </p>
            </div>
            <AnalyticsCharts />
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {rejectingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setRejectingId(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fade-in">
            <h3 className="font-bold text-gray-900 text-lg mb-1">Tolak Peminjaman</h3>
            <p className="text-gray-500 text-sm mb-4">
              Berikan alasan penolakan untuk mahasiswa
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              placeholder="Contoh: Stok buku sedang tidak tersedia / melebihi batas peminjaman..."
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setRejectingId(null)}
                className="flex-1 py-2.5 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all text-sm"
              >
                Batal
              </button>
              <button
                onClick={confirmReject}
                disabled={rejectLoan.isPending}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-all text-sm disabled:opacity-50"
              >
                {rejectLoan.isPending ? "Memproses..." : "Tolak Peminjaman"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
