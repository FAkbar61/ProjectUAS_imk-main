import React, { useState } from "react";
import { Trash2, Search, Filter, RotateCcw } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { useLoans, useCancelLoan } from "@/hooks/useBookings";
import { formatDate } from "@/lib/utils";
import type { LoanStatus } from "@/types";

interface LoanTableProps {
  showUserInfo?: boolean;
  filterStatus?: LoanStatus;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onReturn?: (id: string) => void;
}

export default function BookingTable({
  showUserInfo = false,
  filterStatus,
  onApprove,
  onReject,
  onReturn,
}: LoanTableProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(filterStatus ?? "ALL");
  const cancel = useCancelLoan();

  const { data: loans, isLoading } = useLoans(
    statusFilter !== "ALL" ? { status: statusFilter } : undefined
  );

  const filtered = (loans ?? []).filter((b) => {
    const q = search.toLowerCase();
    return (
      b.book?.title.toLowerCase().includes(q) ||
      b.book?.author.toLowerCase().includes(q) ||
      b.notes.toLowerCase().includes(q) ||
      b.user?.name.toLowerCase().includes(q) ||
      b.borrowDate.includes(q)
    );
  });

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Filters */}
      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul buku, penulis, mahasiswa..."
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 focus:border-transparent"
          />
        </div>
        {!filterStatus && (
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-9 pr-8 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 focus:border-transparent bg-white appearance-none"
            >
              <option value="ALL">Semua Status</option>
              <option value="PENDING">Menunggu</option>
              <option value="APPROVED">Disetujui</option>
              <option value="REJECTED">Ditolak</option>
              <option value="RETURNED">Dikembalikan</option>
            </select>
          </div>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-4xl mb-3">📚</p>
          <p className="font-medium">Tidak ada data peminjaman buku</p>
          <p className="text-sm mt-1">
            {search ? "Coba kata kunci lain" : "Belum ada peminjaman yang tercatat"}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                {showUserInfo && (
                  <th className="px-4 py-3 text-left font-semibold">Mahasiswa</th>
                )}
                <th className="px-4 py-3 text-left font-semibold">Judul Buku</th>
                <th className="px-4 py-3 text-left font-semibold">Tgl Pinjam</th>
                <th className="px-4 py-3 text-left font-semibold">Tgl Kembali</th>
                <th className="px-4 py-3 text-left font-semibold">Eks.</th>
                <th className="px-4 py-3 text-left font-semibold">Catatan</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-left font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50/80 transition-colors">
                  {showUserInfo && (
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-semibold text-gray-900 text-xs">{b.user?.name}</p>
                        <p className="text-gray-400 text-xs">{b.user?.nim}</p>
                      </div>
                    </td>
                  )}
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-800 text-xs leading-tight line-clamp-2 max-w-40">
                        {b.book?.title}
                      </p>
                      <p className="text-gray-400 text-xs">{b.book?.author}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-gray-600 text-xs whitespace-nowrap">
                      {formatDate(b.borrowDate)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-gray-600 text-xs whitespace-nowrap font-mono bg-gray-100 px-2 py-0.5 rounded">
                      {formatDate(b.returnDate)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-gray-600 text-xs">{b.quantity}</span>
                  </td>
                  <td className="px-4 py-3 max-w-36">
                    <span className="text-gray-600 text-xs line-clamp-2">{b.notes || "—"}</span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={b.status} animated />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {/* Admin actions */}
                      {onApprove && b.status === "PENDING" && (
                        <button
                          id={`approve-btn-${b.id}`}
                          onClick={() => onApprove(b.id)}
                          className="px-2.5 py-1 text-xs bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-semibold transition-colors whitespace-nowrap"
                        >
                          Setujui
                        </button>
                      )}
                      {onReject && b.status === "PENDING" && (
                        <button
                          id={`reject-btn-${b.id}`}
                          onClick={() => onReject(b.id)}
                          className="px-2.5 py-1 text-xs bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-colors"
                        >
                          Tolak
                        </button>
                      )}
                      {onReturn && b.status === "APPROVED" && (
                        <button
                          id={`return-btn-${b.id}`}
                          onClick={() => onReturn(b.id)}
                          className="px-2.5 py-1 text-xs bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Kembali
                        </button>
                      )}
                      {/* Student cancel */}
                      {!onApprove && !onReject && b.status === "PENDING" && (
                        <button
                          id={`cancel-btn-${b.id}`}
                          onClick={() => cancel.mutate(b.id)}
                          disabled={cancel.isPending}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all"
                          title="Batalkan peminjaman"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {b.status !== "PENDING" && !onApprove && !onReject && !onReturn && (
                        <span className="text-gray-300 text-xs">—</span>
                      )}
                      {b.status === "RETURNED" && (
                        <span className="text-emerald-500 text-xs">✓</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
