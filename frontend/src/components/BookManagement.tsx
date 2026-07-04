import React, { useState } from "react";
import {
  BookOpen,
  Pencil,
  Save,
  X,
  Hash,
  Power,
  PowerOff,
  User,
  Plus,
  Tag,
  BookMarked,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useBooks, useUpdateBook, useCreateBook } from "@/hooks/useBooks";
import type { Book } from "@/types";

function getBookIcon(categories: string[]): string {
  const icons: Record<string, string> = {
    "Teknologi Informasi": "💻", "Pemrograman": "⌨️", "Informatika": "🖥️",
    "Biologi": "🔬", "Bioteknologi": "🧬", "Kimia": "⚗️", "Fisika": "⚡",
    "Matematika": "📐", "Statistika": "📊", "Sistem Informasi": "🗄️",
    "Basis Data": "🗃️", "Algoritma": "🔁", "Web": "🌐",
  };
  for (const cat of categories) {
    if (icons[cat]) return icons[cat];
  }
  return "📚";
}

const EMPTY_BOOK = {
  title: "",
  author: "",
  isbn: "",
  publisher: "",
  year: new Date().getFullYear(),
  stock: 1,
  description: "",
  category: [] as string[],
  isActive: true,
};

export default function BookManagement() {
  const { data: books, isLoading } = useBooks();
  const updateBook = useUpdateBook();
  const createBook = useCreateBook();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<Book>>({});
  const [newCategory, setNewCategory] = useState("");

  // Add new book state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newBook, setNewBook] = useState({ ...EMPTY_BOOK });
  const [addCategory, setAddCategory] = useState("");

  /* ---- Edit existing book ---- */
  const startEdit = (book: Book) => {
    setEditingId(book.id);
    setEditData({
      title: book.title,
      author: book.author,
      isbn: book.isbn ?? "",
      stock: book.stock,
      description: book.description,
      publisher: book.publisher,
      year: book.year,
      category: [...book.category],
      isActive: book.isActive,
    });
    setNewCategory("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
    setNewCategory("");
  };

  const saveEdit = async (id: string) => {
    await updateBook.mutateAsync({ id, ...editData });
    cancelEdit();
  };

  const toggleActive = async (book: Book) => {
    await updateBook.mutateAsync({ id: book.id, isActive: !book.isActive });
  };

  const addCategoryToEdit = () => {
    if (newCategory.trim() && !editData.category?.includes(newCategory.trim())) {
      setEditData({ ...editData, category: [...(editData.category ?? []), newCategory.trim()] });
      setNewCategory("");
    }
  };

  const removeCategoryFromEdit = (cat: string) => {
    setEditData({ ...editData, category: (editData.category ?? []).filter((c) => c !== cat) });
  };

  /* ---- Add new book ---- */
  const addCategoryToNew = () => {
    if (addCategory.trim() && !newBook.category.includes(addCategory.trim())) {
      setNewBook({ ...newBook, category: [...newBook.category, addCategory.trim()] });
      setAddCategory("");
    }
  };

  const removeCategoryFromNew = (cat: string) => {
    setNewBook({ ...newBook, category: newBook.category.filter((c) => c !== cat) });
  };

  const handleCreate = async () => {
    if (!newBook.title.trim() || !newBook.author.trim() || !newBook.description.trim()) return;
    if (newBook.category.length === 0) return;

    await createBook.mutateAsync({
      title: newBook.title,
      author: newBook.author,
      isbn: newBook.isbn || undefined,
      publisher: newBook.publisher,
      year: newBook.year,
      stock: newBook.stock,
      description: newBook.description,
      category: newBook.category,
      isActive: newBook.isActive,
    });

    setNewBook({ ...EMPTY_BOOK });
    setAddCategory("");
    setShowAddForm(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="h-12 bg-gray-100 rounded-xl animate-pulse" />
        <div className="grid grid-cols-2 gap-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* ---- Tambah Buku Button / Form ---- */}
      <div className="border border-dashed border-navy-300 rounded-xl overflow-hidden">
        <button
          id="toggle-add-book-form"
          onClick={() => setShowAddForm(!showAddForm)}
          className={`w-full flex items-center justify-between px-4 py-3 text-sm font-semibold transition-all ${
            showAddForm
              ? "bg-navy-900 text-white"
              : "bg-navy-50 text-navy-800 hover:bg-navy-100"
          }`}
        >
          <div className="flex items-center gap-2">
            <Plus className={`w-4 h-4 ${showAddForm ? "text-yellow-400" : "text-navy-700"}`} />
            <span>{showAddForm ? "Sembunyikan Form Tambah Buku" : "Tambah Buku Baru ke Katalog"}</span>
          </div>
          {showAddForm ? (
            <ChevronUp className="w-4 h-4 text-blue-200" />
          ) : (
            <ChevronDown className="w-4 h-4 text-navy-500" />
          )}
        </button>

        {showAddForm && (
          <div className="p-5 bg-navy-50/50 border-t border-navy-200 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-lg bg-yellow-400 flex items-center justify-center">
                <BookMarked className="w-4 h-4 text-navy-900" />
              </div>
              <span className="font-bold text-navy-900 text-sm">Form Tambah Buku</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Judul */}
              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Judul Buku <span className="text-red-500">*</span>
                </label>
                <input
                  id="add-book-title"
                  value={newBook.title}
                  onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                  placeholder="Contoh: Algoritma dan Struktur Data"
                  className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 bg-white"
                />
              </div>

              {/* Penulis */}
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Penulis / Author <span className="text-red-500">*</span>
                </label>
                <input
                  id="add-book-author"
                  value={newBook.author}
                  onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                  placeholder="Contoh: Prof. Rinaldi Munir"
                  className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 bg-white"
                />
              </div>

              {/* ISBN */}
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  ISBN <span className="text-gray-400">(opsional)</span>
                </label>
                <input
                  id="add-book-isbn"
                  value={newBook.isbn}
                  onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })}
                  placeholder="Contoh: 978-602-1234-01-1"
                  className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 bg-white"
                />
              </div>

              {/* Penerbit */}
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Penerbit
                </label>
                <input
                  id="add-book-publisher"
                  value={newBook.publisher}
                  onChange={(e) => setNewBook({ ...newBook, publisher: e.target.value })}
                  placeholder="Contoh: Informatika Bandung"
                  className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 bg-white"
                />
              </div>

              {/* Tahun Terbit */}
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Tahun Terbit
                </label>
                <input
                  id="add-book-year"
                  type="number"
                  value={newBook.year}
                  min={1900}
                  max={new Date().getFullYear() + 1}
                  onChange={(e) => setNewBook({ ...newBook, year: parseInt(e.target.value) })}
                  className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 bg-white"
                />
              </div>

              {/* Stok */}
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Jumlah Stok (Eksemplar) <span className="text-red-500">*</span>
                </label>
                <input
                  id="add-book-stock"
                  type="number"
                  min={1}
                  value={newBook.stock}
                  onChange={(e) => setNewBook({ ...newBook, stock: parseInt(e.target.value) })}
                  className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 bg-white"
                />
              </div>

              {/* Status Aktif */}
              <div className="flex items-end">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <div
                    id="add-book-active-toggle"
                    onClick={() => setNewBook({ ...newBook, isActive: !newBook.isActive })}
                    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                      newBook.isActive ? "bg-emerald-500" : "bg-gray-300"
                    }`}
                  >
                    <div
                      className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                        newBook.isActive ? "translate-x-5" : "translate-x-1"
                      }`}
                    />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-gray-700">
                      {newBook.isActive ? "Tersedia di katalog" : "Sembunyikan dari katalog"}
                    </span>
                    <p className="text-xs text-gray-400">
                      {newBook.isActive
                        ? "Mahasiswa dapat meminjam buku ini"
                        : "Buku disimpan tapi tidak tampil"}
                    </p>
                  </div>
                </label>
              </div>

              {/* Deskripsi */}
              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Deskripsi / Sinopsis <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="add-book-description"
                  value={newBook.description}
                  onChange={(e) => setNewBook({ ...newBook, description: e.target.value })}
                  rows={3}
                  placeholder="Deskripsi singkat isi buku, topik yang dibahas, manfaat membaca buku ini..."
                  className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 resize-none bg-white"
                />
              </div>

              {/* Kategori */}
              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Kategori / Genre <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-1.5 mt-1 mb-2 min-h-8">
                  {newBook.category.map((cat) => (
                    <span
                      key={cat}
                      className="flex items-center gap-1 text-xs bg-navy-100 text-navy-800 px-2 py-1 rounded-full font-medium"
                    >
                      {cat}
                      <button
                        type="button"
                        onClick={() => removeCategoryFromNew(cat)}
                        className="hover:text-red-600 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  {newBook.category.length === 0 && (
                    <span className="text-gray-400 text-xs italic py-1">
                      Belum ada kategori ditambahkan
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                    <input
                      id="add-book-category-input"
                      value={addCategory}
                      onChange={(e) => setAddCategory(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCategoryToNew();
                        }
                      }}
                      placeholder="Ketik kategori lalu tekan Enter atau klik +"
                      className="w-full pl-9 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 bg-white"
                    />
                  </div>
                  <button
                    id="add-book-category-btn"
                    type="button"
                    onClick={addCategoryToNew}
                    className="px-4 py-2 bg-navy-800 text-white rounded-lg text-sm hover:bg-navy-900 transition-colors flex items-center gap-1.5 font-semibold"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah
                  </button>
                </div>
                {/* Suggestions */}
                <div className="mt-2 flex flex-wrap gap-1">
                  {[
                    "Teknologi Informasi", "Pemrograman", "Matematika", "Fisika",
                    "Kimia", "Biologi", "Statistika", "Basis Data", "Algoritma",
                    "Sistem Informasi", "Bioteknologi", "Sains",
                  ]
                    .filter((s) => !newBook.category.includes(s))
                    .slice(0, 8)
                    .map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() =>
                          setNewBook({ ...newBook, category: [...newBook.category, suggestion] })
                        }
                        className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full hover:bg-navy-100 hover:text-navy-800 transition-colors"
                      >
                        + {suggestion}
                      </button>
                    ))}
                </div>
              </div>
            </div>

            {/* Validation hint */}
            {(!newBook.title || !newBook.author || !newBook.description || newBook.category.length === 0) && (
              <p className="text-amber-700 text-xs bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                ⚠️ Judul, Penulis, Deskripsi, dan minimal 1 Kategori wajib diisi.
              </p>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setNewBook({ ...EMPTY_BOOK });
                  setAddCategory("");
                }}
                className="flex items-center gap-1.5 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                Batal
              </button>
              <button
                id="submit-add-book"
                type="button"
                onClick={handleCreate}
                disabled={
                  createBook.isPending ||
                  !newBook.title.trim() ||
                  !newBook.author.trim() ||
                  !newBook.description.trim() ||
                  newBook.category.length === 0
                }
                className="flex items-center gap-2 px-6 py-2.5 bg-yellow-400 hover:bg-yellow-500 text-navy-900 rounded-xl text-sm font-bold shadow-md hover:shadow-yellow-300/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {createBook.isPending ? (
                  <div className="w-4 h-4 border-2 border-navy-900/30 border-t-navy-900 rounded-full animate-spin" />
                ) : (
                  <BookMarked className="w-4 h-4" />
                )}
                {createBook.isPending ? "Menyimpan..." : "Simpan ke Katalog"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ---- Divider ---- */}
      <div className="flex items-center gap-3 text-gray-400 text-xs">
        <div className="flex-1 h-px bg-gray-100" />
        <div className="flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          <span>{(books ?? []).length} Buku dalam Katalog</span>
        </div>
        <div className="flex-1 h-px bg-gray-100" />
      </div>

      {/* ---- Existing Books List ---- */}
      {(books ?? []).length === 0 ? (
        <div className="text-center py-10 text-gray-400">
          <p className="text-4xl mb-2">📚</p>
          <p className="font-medium">Belum ada buku di katalog</p>
          <p className="text-sm">Gunakan form di atas untuk menambahkan buku pertama</p>
        </div>
      ) : (
        <div className="space-y-3">
          {(books ?? []).map((book) => {
            const isEditing = editingId === book.id;
            const icon = getBookIcon(book.category);

            return (
              <div
                key={book.id}
                className={`border rounded-xl p-4 transition-all duration-200 ${
                  isEditing
                    ? "border-navy-700 bg-navy-50"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                {isEditing ? (
                  /* --- Edit mode --- */
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{icon}</span>
                      <span className="font-semibold text-navy-900 text-sm">Edit Data Buku</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="col-span-2">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Judul Buku</label>
                        <input
                          value={editData.title}
                          onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                          className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Penulis</label>
                        <input
                          value={editData.author}
                          onChange={(e) => setEditData({ ...editData, author: e.target.value })}
                          className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">ISBN</label>
                        <input
                          value={editData.isbn ?? ""}
                          onChange={(e) => setEditData({ ...editData, isbn: e.target.value })}
                          className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Penerbit</label>
                        <input
                          value={editData.publisher}
                          onChange={(e) => setEditData({ ...editData, publisher: e.target.value })}
                          className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Tahun Terbit</label>
                        <input
                          type="number"
                          value={editData.year}
                          onChange={(e) => setEditData({ ...editData, year: parseInt(e.target.value) })}
                          className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Stok (Eksemplar)</label>
                        <input
                          type="number"
                          value={editData.stock}
                          onChange={(e) => setEditData({ ...editData, stock: parseInt(e.target.value) })}
                          className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
                        />
                      </div>
                      <div className="flex items-end">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <div
                            onClick={() => setEditData({ ...editData, isActive: !editData.isActive })}
                            className={`relative w-10 h-6 rounded-full transition-colors cursor-pointer ${editData.isActive ? "bg-emerald-500" : "bg-gray-300"}`}
                          >
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${editData.isActive ? "translate-x-5" : "translate-x-1"}`} />
                          </div>
                          <span className="text-sm text-gray-700">{editData.isActive ? "Aktif" : "Non-aktif"}</span>
                        </label>
                      </div>
                      <div className="col-span-2">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Deskripsi</label>
                        <textarea
                          value={editData.description}
                          onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                          rows={2}
                          className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 resize-none"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Kategori / Genre</label>
                        <div className="flex flex-wrap gap-1 mt-1 mb-2">
                          {(editData.category ?? []).map((cat) => (
                            <span key={cat} className="flex items-center gap-1 text-xs bg-navy-100 text-navy-800 px-2 py-0.5 rounded-full">
                              {cat}
                              <button type="button" onClick={() => removeCategoryFromEdit(cat)} className="hover:text-red-600">
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <input
                            value={newCategory}
                            onChange={(e) => setNewCategory(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCategoryToEdit(); } }}
                            placeholder="Tambah kategori..."
                            className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
                          />
                          <button type="button" onClick={addCategoryToEdit} className="px-3 py-1.5 bg-navy-800 text-white rounded-lg text-sm hover:bg-navy-900 transition-colors">
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => saveEdit(book.id)}
                        disabled={updateBook.isPending}
                        className="flex items-center gap-1.5 px-4 py-2 bg-navy-800 hover:bg-navy-900 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Simpan
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  /* --- View mode --- */
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 flex items-center justify-center text-2xl flex-shrink-0">
                      {icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900 text-sm truncate">{book.title}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold flex-shrink-0 ${book.isActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                          {book.isActive ? "Aktif" : "Non-aktif"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-gray-500 text-xs flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {book.author}
                        </span>
                        <span className="text-gray-400 text-xs flex items-center gap-1">
                          <Hash className="w-3 h-3" />
                          {book.stock} eksemplar
                        </span>
                        <span className="text-gray-400 text-xs flex items-center gap-1">
                          <Tag className="w-3 h-3" />
                          {book.category[0]}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        id={`toggle-book-${book.id}`}
                        onClick={() => toggleActive(book)}
                        disabled={updateBook.isPending}
                        className={`p-1.5 rounded-lg transition-all ${book.isActive ? "text-emerald-600 hover:bg-emerald-50" : "text-red-500 hover:bg-red-50"}`}
                        title={book.isActive ? "Non-aktifkan" : "Aktifkan"}
                      >
                        {book.isActive ? <Power className="w-4 h-4" /> : <PowerOff className="w-4 h-4" />}
                      </button>
                      <button
                        id={`edit-book-${book.id}`}
                        onClick={() => startEdit(book)}
                        className="p-1.5 rounded-lg text-navy-700 hover:bg-navy-50 transition-all"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
