import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useLoans } from "@/hooks/useBookings";
import { useBooks } from "@/hooks/useBooks";

export default function AnalyticsCharts() {
  const { data: loans } = useLoans();
  const { data: books } = useBooks();

  // Loans per book bar chart
  const loansPerBook = (books ?? []).map((book) => {
    const count = (loans ?? []).filter((l) => l.bookId === book.id).length;
    const approved = (loans ?? []).filter(
      (l) => l.bookId === book.id && l.status === "APPROVED"
    ).length;
    return {
      name: book.title.length > 20 ? book.title.substring(0, 20) + "…" : book.title,
      total: count,
      approved,
    };
  }).sort((a, b) => b.total - a.total);

  // Status distribution for pie chart
  const pending = (loans ?? []).filter((l) => l.status === "PENDING").length;
  const approved = (loans ?? []).filter((l) => l.status === "APPROVED").length;
  const rejected = (loans ?? []).filter((l) => l.status === "REJECTED").length;
  const returned = (loans ?? []).filter((l) => l.status === "RETURNED").length;

  const statusData = [
    { name: "Menunggu", value: pending, color: "#FFC107" },
    { name: "Disetujui", value: approved, color: "#10B981" },
    { name: "Ditolak", value: rejected, color: "#EF4444" },
    { name: "Dikembalikan", value: returned, color: "#3B82F6" },
  ].filter((d) => d.value > 0);

  // Loans trend (last 7 days based on createdAt)
  const trendData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split("T")[0];
    const count = (loans ?? []).filter((l) => l.createdAt.startsWith(dateStr)).length;
    return {
      date: d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
      peminjaman: count,
    };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Loans per book bar chart */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-900 text-sm mb-4">
          Peminjaman per Buku (Top 8)
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={loansPerBook.slice(0, 8)} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10, fill: "#94a3b8" }}
              angle={-20}
              textAnchor="end"
              height={50}
            />
            <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} />
            <Tooltip
              contentStyle={{
                background: "#0a2540",
                border: "none",
                borderRadius: "10px",
                color: "white",
                fontSize: "12px",
              }}
            />
            <Bar dataKey="total" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Total" />
            <Bar dataKey="approved" fill="#10B981" radius={[4, 4, 0, 0]} name="Disetujui" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Status pie chart */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-900 text-sm mb-4">
          Distribusi Status
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={statusData}
              cx="50%"
              cy="45%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
            >
              {statusData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "#0a2540",
                border: "none",
                borderRadius: "10px",
                color: "white",
                fontSize: "12px",
              }}
            />
            <Legend
              iconType="circle"
              iconSize={8}
              formatter={(value) => (
                <span style={{ fontSize: "11px", color: "#64748b" }}>{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* 7-day trend line chart */}
      <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-900 text-sm mb-4">
          Tren Peminjaman Buku 7 Hari Terakhir
        </h3>
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={trendData} margin={{ top: 0, right: 10, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94a3b8" }} />
            <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} />
            <Tooltip
              contentStyle={{
                background: "#0a2540",
                border: "none",
                borderRadius: "10px",
                color: "white",
                fontSize: "12px",
              }}
            />
            <Line
              type="monotone"
              dataKey="peminjaman"
              stroke="#FFC107"
              strokeWidth={2.5}
              dot={{ fill: "#FFC107", r: 4 }}
              activeDot={{ r: 6, stroke: "#0a2540" }}
              name="Peminjaman"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
