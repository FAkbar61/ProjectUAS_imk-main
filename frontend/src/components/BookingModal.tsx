import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X, Clock, Users, FileText, Calendar, FlaskConical } from "lucide-react";
import { useCreateBooking } from "@/hooks/useBookings";
import { useAvailability } from "@/hooks/useLabs";
import type { Lab } from "@/types";

const bookingSchema = z.object({
  date: z.string().min(1, "Tanggal wajib dipilih"),
  startTime: z.string().min(1, "Waktu mulai wajib dipilih"),
  endTime: z.string().min(1, "Waktu selesai wajib dipilih"),
  participants: z.coerce.number().int().positive("Jumlah peserta harus positif"),
  purpose: z.string().min(10, "Tujuan minimal 10 karakter"),
});

type BookingForm = z.infer<typeof bookingSchema>;

const TIME_SLOTS = [
  "08:00", "09:00", "10:00", "11:00",
  "13:00", "14:00", "15:00", "16:00", "17:00",
];

interface BookingModalProps {
  lab: Lab | null;
  initialDate?: string;
  onClose: () => void;
}

export default function BookingModal({
  lab,
  initialDate,
  onClose,
}: BookingModalProps) {
  const createBooking = useCreateBooking();
  const [selectedDate, setSelectedDate] = useState(initialDate ?? "");

  const { register, handleSubmit, watch, formState: { errors }, setValue, reset } =
    useForm<BookingForm>({
      resolver: zodResolver(bookingSchema),
      defaultValues: {
        date: initialDate ?? "",
        participants: 1,
      },
    });

  const watchDate = watch("date");
  const watchStart = watch("startTime");
  const watchEnd = watch("endTime");

  useEffect(() => {
    setSelectedDate(watchDate);
  }, [watchDate]);

  const { data: availability } = useAvailability(
    lab?.id ?? "",
    selectedDate
  );

  // Get today's date in YYYY-MM-DD
  const today = new Date().toISOString().split("T")[0];

  const getSlotStatus = (time: string) => {
    if (!availability) return "unknown";
    const slot = availability.slots.find((s: { startTime: string }) => s.startTime === time);
    return slot ? (slot.isAvailable ? "available" : "booked") : "unknown";
  };

  const isStartSlotAvailable = (time: string) => {
    return getSlotStatus(time) === "available";
  };

  const onSubmit = async (data: BookingForm) => {
    if (!lab) return;

    // Validate end > start
    if (data.endTime <= data.startTime) {
      return;
    }

    await createBooking.mutateAsync({
      labId: lab.id,
      ...data,
    });
    reset();
    onClose();
  };

  if (!lab) return null;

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
              <FlaskConical className="w-5 h-5 text-navy-900" />
            </div>
            <div>
              <h2 className="text-white font-bold text-sm">Form Peminjaman</h2>
              <p className="text-blue-200 text-xs truncate max-w-52">{lab.name}</p>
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
          {/* Lab info */}
          <div className="bg-blue-50 rounded-xl p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-navy-800 flex items-center justify-center text-sm">
              {lab.name.includes("Biologi") ? "🔬" :
               lab.name.includes("Kimia") ? "⚗️" :
               lab.name.includes("Fisika") ? "⚡" :
               lab.name.includes("Informatika") ? "💻" :
               lab.name.includes("Informasi") ? "🖥️" :
               lab.name.includes("Matematika") ? "📐" :
               lab.name.includes("Agribisnis") ? "🌾" : "⛏️"}
            </div>
            <div>
              <p className="text-navy-900 font-semibold text-sm">{lab.name}</p>
              <p className="text-gray-500 text-xs">Kapasitas maks: {lab.capacity} orang</p>
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">
              <Calendar className="w-3.5 h-3.5 text-navy-700" />
              Tanggal Peminjaman
            </label>
            <input
              {...register("date")}
              type="date"
              min={today}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 focus:border-transparent transition-all"
            />
            {errors.date && (
              <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>
            )}
          </div>

          {/* Time slots */}
          {selectedDate && (
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                <Clock className="w-3.5 h-3.5 text-navy-700" />
                Waktu Mulai
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {TIME_SLOTS.slice(0, -1).map((time) => {
                  const status = getSlotStatus(time);
                  const isBooked = status === "booked";
                  const isSelected = watchStart === time;
                  return (
                    <button
                      key={time}
                      type="button"
                      disabled={isBooked}
                      onClick={() => {
                        setValue("startTime", time);
                        // Auto-set end time to next slot
                        const idx = TIME_SLOTS.indexOf(time);
                        if (idx < TIME_SLOTS.length - 1) {
                          setValue("endTime", TIME_SLOTS[idx + 1]);
                        }
                      }}
                      className={`py-2 rounded-lg text-xs font-semibold border transition-all ${
                        isBooked
                          ? "bg-red-50 text-red-400 border-red-200 cursor-not-allowed line-through"
                          : isSelected
                          ? "bg-navy-800 text-white border-navy-800 shadow-sm"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                      }`}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>
              {errors.startTime && (
                <p className="text-red-500 text-xs mt-1">{errors.startTime.message}</p>
              )}

              {/* End time */}
              {watchStart && (
                <div className="mt-3">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                    <Clock className="w-3.5 h-3.5 text-navy-700" />
                    Waktu Selesai
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {TIME_SLOTS.filter((t) => t > watchStart).map((time) => {
                      const isSelected = watchEnd === time;
                      return (
                        <button
                          key={time}
                          type="button"
                          onClick={() => setValue("endTime", time)}
                          className={`py-2 rounded-lg text-xs font-semibold border transition-all ${
                            isSelected
                              ? "bg-navy-800 text-white border-navy-800 shadow-sm"
                              : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                          }`}
                        >
                          {time}
                        </button>
                      );
                    })}
                  </div>
                  {errors.endTime && (
                    <p className="text-red-500 text-xs mt-1">{errors.endTime.message}</p>
                  )}
                  {watchStart && watchEnd && watchEnd <= watchStart && (
                    <p className="text-red-500 text-xs mt-1">
                      Waktu selesai harus lebih dari waktu mulai
                    </p>
                  )}
                </div>
              )}

              {/* Slot legend */}
              <div className="flex gap-4 mt-2">
                <span className="flex items-center gap-1 text-xs text-gray-500">
                  <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-200" />
                  Tersedia
                </span>
                <span className="flex items-center gap-1 text-xs text-gray-500">
                  <span className="w-3 h-3 rounded bg-red-50 border border-red-200" />
                  Terpesan
                </span>
              </div>
            </div>
          )}

          {/* Participants */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">
              <Users className="w-3.5 h-3.5 text-navy-700" />
              Jumlah Peserta (Maks. {lab.capacity})
            </label>
            <input
              {...register("participants")}
              type="number"
              min={1}
              max={lab.capacity}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 focus:border-transparent transition-all"
              placeholder={`1 – ${lab.capacity}`}
            />
            {errors.participants && (
              <p className="text-red-500 text-xs mt-1">{errors.participants.message}</p>
            )}
          </div>

          {/* Purpose */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">
              <FileText className="w-3.5 h-3.5 text-navy-700" />
              Tujuan Peminjaman
            </label>
            <textarea
              {...register("purpose")}
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 focus:border-transparent transition-all resize-none"
              placeholder="Contoh: Praktikum Pemrograman Web – membuat aplikasi CRUD"
            />
            {errors.purpose && (
              <p className="text-red-500 text-xs mt-1">{errors.purpose.message}</p>
            )}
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
              disabled={createBooking.isPending}
              className="flex-1 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-navy-900 font-bold text-sm shadow-md hover:shadow-yellow-300/40 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {createBooking.isPending ? (
                <div className="w-4 h-4 border-2 border-navy-900/30 border-t-navy-900 rounded-full animate-spin" />
              ) : null}
              {createBooking.isPending ? "Memproses..." : "Ajukan Peminjaman"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
