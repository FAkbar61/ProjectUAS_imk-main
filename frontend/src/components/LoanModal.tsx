import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X, FileText, Calendar, BookOpen, Hash, Info } from "lucide-react";
import { useCreateLoan } from "@/hooks/useBookings";
import type { Book } from "@/types";

const loanSchema = z.object({
  borrowDate: z.string().min(1, "Tanggal pinjam wajib dipilih"),
  returnDate: z.string().min(1, "Tanggal kembali wajib dipilih"),
  quantity: z.coerce.number().int().positive("Jumlah eksemplar harus positif"),
  notes: z.string().optional(),
});

type LoanForm = z.infer<typeof loanSchema>;

interface LoanModalProps {
  book: Book | null;
  onClose: () => void;
}

export default function LoanModal({ book, onClose }: LoanModalProps) {
  const createLoan = useCreateLoan();

  // Get today and max return date (14 days)
  const today = new Date().toISOString().split("T")[0];
  const maxReturn = new Date();
  maxReturn.setDate(maxReturn.getDate() + 14);
  const maxReturnStr = maxReturn.toISOString().split("T")[0];

  // Default return date: 7 days from now
  const defaultReturn = new Date();
  defaultReturn.setDate(defaultReturn.getDate() + 7);
  const defaultReturnStr = defaultReturn.toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<LoanForm>({
    resolver: zodResolver(loanSchema),
    defaultValues: {
      borrowDate: today,
      returnDate: defaultReturnStr,
      quantity: 1,
      notes: "",
    },
  });

  const watchBorrow = watch("borrowDate");
  const watchReturn = watch("returnDate");

  // Calculate loan duration
  const loanDays =
    watchBorrow && watchReturn
      ? Math.round(
          (new Date(watchReturn).getTime() - new Date(watchBorrow).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : 0;

  const onSubmit = async (data: LoanForm) => {
    if (!book) return;
    if (data.returnDate <= data.borrowDate) return;

    await createLoan.mutateAsync({
      bookId: book.id,
      borrowDate: data.borrowDate,
      returnDate: data.returnDate,
      quantity: data.quantity,
      notes: data.notes ?? "",
    });
    onClose();
  };

  if (!book) return null;

  const available = book.availableStock ?? book.stock;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fade-in">
        {/* Header */}
        <div className="bg-navy-900 rounded-t-2xl px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-yellow-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-navy-900" />
            </div>
            <div>
              <h2 className="text-white font-bold text-sm">Form Peminjaman Buku</h2>
              <p className="text-blue-200 text-xs truncate max-w-52">{book.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Book info */}
          <div className="bg-blue-50 rounded-xl p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-navy-800 flex items-center justify-center text-lg flex-shrink-0">
              📚
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-navy-900 font-bold text-sm leading-tight">{book.title}</p>
              <p className="text-gray-600 text-xs mt-0.5">{book.author}</p>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-semibold">
                  {available} eksemplar tersedia
                </span>
                <span className="text-xs text-gray-500">dari {book.stock} total</span>
              </div>
            </div>
          </div>

          {/* Date range */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">
                <Calendar className="w-3.5 h-3.5 text-navy-700" />
                Tanggal Pinjam
              </label>
              <input
                {...register("borrowDate")}
                type="date"
                min={today}
                max={maxReturnStr}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 focus:border-transparent transition-all"
              />
              {errors.borrowDate && (
                <p className="text-red-500 text-xs mt-1">{errors.borrowDate.message}</p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">
                <Calendar className="w-3.5 h-3.5 text-navy-700" />
                Tanggal Kembali
              </label>
              <input
                {...register("returnDate")}
                type="date"
                min={watchBorrow || today}
                max={maxReturnStr}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 focus:border-transparent transition-all"
              />
              {errors.returnDate && (
                <p className="text-red-500 text-xs mt-1">{errors.returnDate.message}</p>
              )}
            </div>
          </div>

          {/* Duration info */}
          {loanDays > 0 && (
            <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold ${
              loanDays > 14
                ? "bg-red-50 text-red-700 border border-red-200"
                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
            }`}>
              <Info className="w-3.5 h-3.5 flex-shrink-0" />
              {loanDays > 14
                ? `Durasi ${loanDays} hari melebihi batas maksimal 14 hari`
                : `Durasi peminjaman: ${loanDays} hari`}
            </div>
          )}

          {watchReturn && watchBorrow && watchReturn <= watchBorrow && (
            <p className="text-red-500 text-xs -mt-2">
              Tanggal kembali harus lebih dari tanggal pinjam
            </p>
          )}

          {/* Quantity */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">
              <Hash className="w-3.5 h-3.5 text-navy-700" />
              Jumlah Eksemplar (Maks. {available})
            </label>
            <input
              {...register("quantity")}
              type="number"
              min={1}
              max={available}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 focus:border-transparent transition-all"
              placeholder={`1 – ${available}`}
            />
            {errors.quantity && (
              <p className="text-red-500 text-xs mt-1">{errors.quantity.message}</p>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">
              <FileText className="w-3.5 h-3.5 text-navy-700" />
              Keperluan / Catatan
            </label>
            <textarea
              {...register("notes")}
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 focus:border-transparent transition-all resize-none"
              placeholder="Contoh: Referensi tugas akhir / skripsi / praktikum"
            />
          </div>

          {/* Reminder */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-xs text-yellow-800 flex items-start gap-2">
            <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            <span>
              Peminjaman maks. <strong>14 hari</strong>. Keterlambatan pengembalian
              akan dikenakan denda. Harap ambil buku di <strong>Perpustakaan FST</strong>{" "}
              setelah persetujuan diterima.
            </span>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold text-sm hover:bg-gray-50 transition-all"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={createLoan.isPending || available === 0}
              className="flex-1 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-navy-900 font-bold text-sm shadow-md hover:shadow-yellow-300/40 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {createLoan.isPending ? (
                <div className="w-4 h-4 border-2 border-navy-900/30 border-t-navy-900 rounded-full animate-spin" />
              ) : null}
              {createLoan.isPending ? "Memproses..." : "Ajukan Peminjaman"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
