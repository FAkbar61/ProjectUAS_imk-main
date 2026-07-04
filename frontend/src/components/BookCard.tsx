import React from "react";
import {
  BookOpen,
  User,
  Tag,
  CheckCircle,
  XCircle,
  ChevronRight,
  Hash,
  BookMarked,
  Heart,
} from "lucide-react";
import type { Book } from "@/types";

const CATEGORY_COLORS: Record<string, string> = {
  "Teknologi Informasi": "from-blue-600 to-blue-700",
  "Informatika": "from-indigo-600 to-indigo-700",
  "Biologi": "from-green-600 to-green-700",
  "Kimia": "from-purple-600 to-purple-700",
  "Fisika": "from-yellow-600 to-yellow-700",
  "Matematika": "from-red-600 to-red-700",
  "Statistika": "from-pink-600 to-pink-700",
  "Sistem Informasi": "from-cyan-600 to-cyan-700",
  "Bioteknologi": "from-emerald-600 to-emerald-700",
};

const CATEGORY_ICONS: Record<string, string> = {
  "Teknologi Informasi": "💻",
  "Pemrograman": "⌨️",
  "Informatika": "🖥️",
  "Biologi": "🔬",
  "Bioteknologi": "🧬",
  "Kimia": "⚗️",
  "Fisika": "⚡",
  "Matematika": "📐",
  "Statistika": "📊",
  "Sistem Informasi": "🗄️",
  "Basis Data": "🗃️",
  "Algoritma": "🔁",
  "Web": "🌐",
  "Penelitian": "📋",
  "Sains": "🧪",
};

function getBookGradient(categories: string[]): string {
  for (const cat of categories) {
    if (CATEGORY_COLORS[cat]) return CATEGORY_COLORS[cat];
  }
  return "from-navy-600 to-navy-700";
}

function getBookIcon(categories: string[]): string {
  for (const cat of categories) {
    if (CATEGORY_ICONS[cat]) return CATEGORY_ICONS[cat];
  }
  return "📚";
}

interface BookCardProps {
  book: Book;
  onBorrow?: (book: Book) => void;
  compact?: boolean;
  isFavorited?: boolean;
  onToggleFavorite?: (bookId: string, isFavorited: boolean) => void;
}

export default function BookCard({ book, onBorrow, compact = false, isFavorited = false, onToggleFavorite }: BookCardProps) {
  // Safely parse category — backend stores it as a JSON string in SQLite
  const categories: string[] = Array.isArray(book.category)
    ? book.category
    : (() => { try { return JSON.parse(book.category as unknown as string); } catch { return []; } })();

  const gradient = getBookGradient(categories);
  const icon = getBookIcon(categories);
  const available = book.availableStock ?? book.stock;
  const isAvailable = book.isActive && available > 0;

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
              {book.title}
            </h3>
            <p className="text-gray-500 text-xs">{book.author}</p>
          </div>
          <div
            className={`w-2 h-2 rounded-full ${isAvailable ? "bg-emerald-500" : "bg-red-500"}`}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group flex flex-col">
      {/* Header gradient with book spine effect */}
      <div className={`bg-gradient-to-br ${gradient} h-32 flex items-center justify-center relative overflow-hidden`}>
        {/* Book spine decoration */}
        <div className="absolute left-0 top-0 bottom-0 w-4 bg-black/20" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-2 right-2 w-20 h-20 border-2 border-white rounded-full" />
          <div className="absolute -bottom-4 -left-4 w-28 h-28 border-2 border-white rounded-full" />
        </div>
        <span className="text-5xl relative z-10 drop-shadow-lg transition-transform duration-300 group-hover:scale-110">
          {icon}
        </span>
        {/* Stock badge */}
        <div className={`absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
          isAvailable
            ? "bg-emerald-500/20 text-emerald-100 border border-emerald-400/30"
            : "bg-red-500/20 text-red-100 border border-red-400/30"
        }`}>
          {isAvailable ? (
            <CheckCircle className="w-3 h-3" />
          ) : (
            <XCircle className="w-3 h-3" />
          )}
          {isAvailable ? `${available} tersedia` : "Habis"}
        </div>

        {/* Favorite button */}
        {onToggleFavorite && (
          <button
            onClick={(e) => { e.stopPropagation(); onToggleFavorite(book.id, isFavorited); }}
            className={`absolute top-3 left-6 w-7 h-7 flex items-center justify-center rounded-full transition-all duration-200 shadow-lg ${
              isFavorited
                ? "bg-red-500 text-white hover:bg-red-600"
                : "bg-white/20 text-white hover:bg-red-500 backdrop-blur-sm"
            }`}
            title={isFavorited ? "Hapus dari favorit" : "Tambah ke favorit"}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorited ? "fill-current" : ""}`} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1 group-hover:text-navy-800 transition-colors line-clamp-2">
          {book.title}
        </h3>

        {/* Author */}
        <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-1">
          <User className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{book.author}</span>
        </div>

        {/* Publisher & Year */}
        <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-2">
          <BookMarked className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{book.publisher} · {book.year}</span>
        </div>

        {/* Description */}
        <p className="text-gray-500 text-xs leading-relaxed mb-3 line-clamp-2 flex-1">
          {book.description}
        </p>

        {/* Stock info */}
        <div className="flex items-center gap-1.5 text-gray-600 text-xs mb-3">
          <Hash className="w-3.5 h-3.5" />
          <span>Stok: <strong>{available}</strong> / {book.stock} eksemplar</span>
        </div>

        {/* Categories */}
        <div className="mb-4">
          <div className="flex items-center gap-1 text-gray-500 text-xs mb-1.5">
            <Tag className="w-3 h-3" />
            <span>Kategori</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {categories.slice(0, 2).map((cat, i) => (
              <span
                key={i}
                className="text-xs bg-navy-50 text-navy-700 px-2 py-0.5 rounded-full border border-navy-100"
              >
                {cat}
              </span>
            ))}
            {categories.length > 2 && (
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                +{categories.length - 2}
              </span>
            )}
          </div>
        </div>

        {/* Borrow button */}
        {onBorrow && (
          <button
            id={`borrow-book-${book.id}`}
            onClick={() => onBorrow(book)}
            disabled={!isAvailable}
            className={`w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all duration-200 ${
              isAvailable
                ? "bg-yellow-400 hover:bg-yellow-500 text-navy-900 shadow-md hover:shadow-yellow-300/40 hover:gap-2"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }`}
          >
            {isAvailable ? (
              <>
                <BookOpen className="w-3.5 h-3.5" />
                Pinjam Sekarang
                <ChevronRight className="w-3.5 h-3.5" />
              </>
            ) : (
              "Stok Habis"
            )}
          </button>
        )}
      </div>
    </div>
  );
}
