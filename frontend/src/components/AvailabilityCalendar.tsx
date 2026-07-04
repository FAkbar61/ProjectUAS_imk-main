import React, { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, AlertTriangle } from "lucide-react";
import { useLoans } from "@/hooks/useBookings";
import { daysUntil } from "@/lib/utils";

interface LoanCalendarProps {
  selectedDate: string;
  onDateSelect: (date: string) => void;
}

export default function AvailabilityCalendar({
  selectedDate,
  onDateSelect,
}: LoanCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const { data: loans } = useLoans({ status: "APPROVED" });

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date().toISOString().split("T")[0];

  const prevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };
  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const monthName = currentMonth.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  // Map return dates to loan counts
  const returnDates = (loans ?? []).reduce<Record<string, number>>((acc, loan) => {
    acc[loan.returnDate] = (acc[loan.returnDate] ?? 0) + 1;
    return acc;
  }, {});

  const getDayStatus = (dateStr: string): "today" | "return-due" | "selected" | "past" | "normal" => {
    if (dateStr === today) return "today";
    if (dateStr === selectedDate) return "selected";
    if (returnDates[dateStr]) return "return-due";
    if (dateStr < today) return "past";
    return "normal";
  };

  // Upcoming due returns within 7 days
  const upcomingReturns = (loans ?? [])
    .filter((l) => {
      const days = daysUntil(l.returnDate);
      return days >= 0 && days <= 7;
    })
    .sort((a, b) => a.returnDate.localeCompare(b.returnDate));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-navy-900 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-yellow-400" />
          <h3 className="text-white font-semibold text-sm">Kalender Pengembalian Buku</h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={prevMonth}
            className="p-1 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-white text-xs font-semibold min-w-32 text-center capitalize">
            {monthName}
          </span>
          <button
            onClick={nextMonth}
            className="p-1 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4">
        {/* Day labels */}
        <div className="grid grid-cols-7 mb-2">
          {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((d) => (
            <div key={d} className="text-center text-xs font-semibold text-gray-400 py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-0.5">
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const status = getDayStatus(dateStr);
            const returnCount = returnDates[dateStr] ?? 0;

            return (
              <button
                key={day}
                onClick={() => onDateSelect(dateStr)}
                className={`relative aspect-square flex flex-col items-center justify-center rounded-xl text-xs font-medium transition-all duration-150 ${
                  status === "today"
                    ? "bg-yellow-400 text-navy-900 font-bold shadow-sm"
                    : status === "selected"
                    ? "bg-navy-800 text-white shadow-sm"
                    : status === "return-due"
                    ? "bg-orange-100 text-orange-700 hover:bg-orange-200"
                    : status === "past"
                    ? "text-gray-300 hover:bg-gray-50 cursor-default"
                    : "text-gray-700 hover:bg-navy-50 hover:text-navy-800"
                }`}
              >
                {day}
                {returnCount > 0 && (
                  <span className="absolute bottom-0.5 w-1.5 h-1.5 rounded-full bg-orange-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex gap-4 mt-3 pt-3 border-t border-gray-100">
          <span className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-3 h-3 rounded bg-yellow-400" />
            Hari ini
          </span>
          <span className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-3 h-3 rounded bg-orange-100 border border-orange-300" />
            Deadline kembali
          </span>
        </div>

        {/* Upcoming due returns */}
        {upcomingReturns.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-700 mb-2">
              <AlertTriangle className="w-3.5 h-3.5" />
              Akan Jatuh Tempo (7 hari ke depan)
            </div>
            <div className="space-y-1.5">
              {upcomingReturns.slice(0, 3).map((loan) => {
                const days = daysUntil(loan.returnDate);
                return (
                  <div key={loan.id} className="flex items-start gap-2 text-xs">
                    <span className={`flex-shrink-0 px-1.5 py-0.5 rounded font-bold ${
                      days === 0 ? "bg-red-100 text-red-700" :
                      days <= 2 ? "bg-orange-100 text-orange-700" :
                      "bg-blue-50 text-blue-700"
                    }`}>
                      {days === 0 ? "Hari ini" : `${days}h`}
                    </span>
                    <span className="text-gray-600 truncate">
                      {loan.book?.title ?? "Buku"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
