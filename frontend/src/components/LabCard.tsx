import React from "react";
import {
  FlaskConical,
  Users,
  CheckCircle,
  XCircle,
  Wrench,
  ChevronRight,
} from "lucide-react";
import type { Lab } from "@/types";

const LAB_ICONS: Record<string, string> = {
  "Laboratorium Teknik Informatika": "💻",
  "Laboratorium Sistem Informasi": "🖥️",
  "Laboratorium Biologi": "🔬",
  "Laboratorium Kimia": "⚗️",
  "Laboratorium Fisika": "⚡",
  "Laboratorium Matematika": "📐",
  "Laboratorium Agribisnis": "🌾",
  "Laboratorium Teknik Pertambangan": "⛏️",
};

const LAB_COLORS: Record<string, string> = {
  "Laboratorium Teknik Informatika": "from-blue-600 to-blue-700",
  "Laboratorium Sistem Informasi": "from-indigo-600 to-indigo-700",
  "Laboratorium Biologi": "from-green-600 to-green-700",
  "Laboratorium Kimia": "from-purple-600 to-purple-700",
  "Laboratorium Fisika": "from-yellow-600 to-yellow-700",
  "Laboratorium Matematika": "from-red-600 to-red-700",
  "Laboratorium Agribisnis": "from-emerald-600 to-emerald-700",
  "Laboratorium Teknik Pertambangan": "from-orange-600 to-orange-700",
};

interface LabCardProps {
  lab: Lab;
  onBook?: (lab: Lab) => void;
  compact?: boolean;
}

export default function LabCard({ lab, onBook, compact = false }: LabCardProps) {
  const icon = LAB_ICONS[lab.name] || "🔭";
  const gradient = LAB_COLORS[lab.name] || "from-navy-600 to-navy-700";

  if (compact) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center text-xl flex-shrink-0`}
          >
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 text-sm truncate">
              {lab.name}
            </h3>
            <p className="text-gray-500 text-xs">
              Kapasitas: {lab.capacity} orang
            </p>
          </div>
          <div
            className={`w-2 h-2 rounded-full ${lab.isActive ? "bg-emerald-500" : "bg-red-500"}`}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group flex flex-col">
      {/* Header gradient */}
      <div className={`bg-gradient-to-br ${gradient} h-28 flex items-center justify-center relative overflow-hidden`}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-2 right-2 w-20 h-20 border-2 border-white rounded-full" />
          <div className="absolute -bottom-4 -left-4 w-28 h-28 border-2 border-white rounded-full" />
        </div>
        <span className="text-5xl relative z-10 drop-shadow-lg transition-transform duration-300 group-hover:scale-110">
          {icon}
        </span>
        {/* Availability badge */}
        <div className={`absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
          lab.isActive
            ? "bg-emerald-500/20 text-emerald-100 border border-emerald-400/30"
            : "bg-red-500/20 text-red-100 border border-red-400/30"
        }`}>
          {lab.isActive ? (
            <CheckCircle className="w-3 h-3" />
          ) : (
            <XCircle className="w-3 h-3" />
          )}
          {lab.isActive ? "Tersedia" : "Tidak Aktif"}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1 group-hover:text-navy-800 transition-colors">
          {lab.name}
        </h3>
        <p className="text-gray-500 text-xs leading-relaxed mb-3 line-clamp-2 flex-1">
          {lab.description}
        </p>

        {/* Capacity */}
        <div className="flex items-center gap-1.5 text-gray-600 text-xs mb-3">
          <Users className="w-3.5 h-3.5" />
          <span>Kapasitas: <strong>{lab.capacity}</strong> orang</span>
        </div>

        {/* Equipment */}
        <div className="mb-4">
          <div className="flex items-center gap-1 text-gray-500 text-xs mb-1.5">
            <Wrench className="w-3 h-3" />
            <span>Peralatan</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {lab.equipment.slice(0, 3).map((eq, i) => (
              <span
                key={i}
                className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full"
              >
                {eq}
              </span>
            ))}
            {lab.equipment.length > 3 && (
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                +{lab.equipment.length - 3} lagi
              </span>
            )}
          </div>
        </div>

        {/* Book button */}
        {onBook && (
          <button
            id={`book-lab-${lab.id}`}
            onClick={() => onBook(lab)}
            disabled={!lab.isActive}
            className={`w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all duration-200 ${
              lab.isActive
                ? "bg-yellow-400 hover:bg-yellow-500 text-navy-900 shadow-md hover:shadow-yellow-300/40 hover:gap-2"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }`}
          >
            {lab.isActive ? (
              <>
                <FlaskConical className="w-3.5 h-3.5" />
                Pesan Sekarang
                <ChevronRight className="w-3.5 h-3.5" />
              </>
            ) : (
              "Lab Tidak Tersedia"
            )}
          </button>
        )}
      </div>
    </div>
  );
}
