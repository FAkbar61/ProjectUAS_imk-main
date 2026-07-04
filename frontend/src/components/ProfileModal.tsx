import React, { useState } from "react";
import {
  X,
  User,
  Mail,
  Hash,
  Shield,
  Lock,
  Eye,
  EyeOff,
  Save,
  Calendar,
  GraduationCap,
  BookMarked,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

interface ProfileModalProps {
  onClose: () => void;
}

export default function ProfileModal({ onClose }: ProfileModalProps) {
  const { user } = useAuth();

  const [name, setName] = useState(user?.name ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeSection, setActiveSection] = useState<"info" | "password">("info");

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      toast.error("Nama minimal 2 karakter");
      return;
    }
    setIsLoading(true);
    try {
      const { data } = await api.put("/auth/profile", { name: name.trim() });
      // Update stored user info
      const stored = localStorage.getItem("labconnect_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        localStorage.setItem("labconnect_user", JSON.stringify({ ...parsed, name: data.user.name }));
      }
      toast.success("Nama berhasil diperbarui!");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? "Gagal memperbarui profil";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error("Masukkan password saat ini");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password baru minimal 6 karakter");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi password tidak cocok");
      return;
    }
    setIsLoading(true);
    try {
      await api.put("/auth/profile", { currentPassword, newPassword });
      toast.success("Password berhasil diubah!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? "Gagal mengubah password";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-navy-900 border border-navy-700 rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-navy-950 to-navy-800 px-6 py-5 border-b border-navy-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-400 flex items-center justify-center flex-shrink-0">
              {isAdmin ? (
                <BookMarked className="w-5 h-5 text-navy-900" />
              ) : (
                <GraduationCap className="w-5 h-5 text-navy-900" />
              )}
            </div>
            <div>
              <h2 className="text-white font-bold text-base">Profil Saya</h2>
              <p className="text-blue-300 text-xs">
                {isAdmin ? "Pustakawan FST" : "Mahasiswa FST"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-blue-300 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Profile Summary Card */}
        <div className="px-6 py-4 bg-navy-950/40 border-b border-navy-800">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-yellow-400 to-yellow-500 flex items-center justify-center flex-shrink-0 shadow-lg">
              <span className="text-navy-900 font-black text-xl">
                {user?.name?.charAt(0)?.toUpperCase() ?? "?"}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-white font-bold text-sm truncate">{user?.name}</p>
              <p className="text-blue-300 text-xs truncate">{user?.email}</p>
              <div className="flex items-center gap-1.5 mt-1">
                <Shield className="w-3 h-3 text-yellow-400" />
                <span className="text-yellow-400 text-xs font-semibold">
                  {isAdmin ? "Administrator" : "Mahasiswa"}
                </span>
                {user?.nim && (
                  <>
                    <span className="text-navy-600">•</span>
                    <span className="text-blue-300 text-xs">NIM: {user.nim}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex bg-navy-950/30 px-4 pt-3 gap-1 border-b border-navy-800">
          {[
            { id: "info", label: "Info Profil", icon: User },
            { id: "password", label: "Ubah Password", icon: Lock },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveSection(id as typeof activeSection)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-t-lg border-b-2 transition-all ${
                activeSection === id
                  ? "border-yellow-400 text-yellow-400 bg-yellow-400/5"
                  : "border-transparent text-blue-300 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="px-6 py-5">
          {/* ===== INFO TAB ===== */}
          {activeSection === "info" && (
            <form onSubmit={handleSaveInfo} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold text-blue-200 mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-navy-950 border border-navy-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-blue-300/40 focus:outline-none focus:border-yellow-400 transition-colors"
                    placeholder="Masukkan nama lengkap"
                  />
                </div>
              </div>

              {/* Email (readonly) */}
              <div>
                <label className="block text-xs font-semibold text-blue-200 mb-1.5">
                  Email <span className="text-blue-400/60 font-normal">(tidak dapat diubah)</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400/50" />
                  <input
                    type="email"
                    value={user?.email ?? ""}
                    readOnly
                    className="w-full bg-navy-950/50 border border-navy-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-blue-300/60 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* NIM (readonly, only for students) */}
              {user?.nim && (
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1.5">
                    NIM <span className="text-blue-400/60 font-normal">(tidak dapat diubah)</span>
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400/50" />
                    <input
                      type="text"
                      value={user.nim}
                      readOnly
                      className="w-full bg-navy-950/50 border border-navy-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-blue-300/60 cursor-not-allowed"
                    />
                  </div>
                </div>
              )}

              {/* Role */}
              <div>
                <label className="block text-xs font-semibold text-blue-200 mb-1.5">Peran</label>
                <div className="flex items-center gap-2 bg-navy-950/50 border border-navy-800 rounded-xl px-3 py-2.5">
                  <Calendar className="w-4 h-4 text-blue-400/50" />
                  <span className="text-sm text-blue-300/60">
                    {isAdmin ? "Pustakawan / Administrator" : "Mahasiswa"}
                  </span>
                  <CheckCircle className="w-4 h-4 text-emerald-400 ml-auto" />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-yellow-400 hover:bg-yellow-500 disabled:opacity-60 text-navy-900 font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-md mt-2"
              >
                <Save className="w-4 h-4" />
                {isLoading ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </form>
          )}

          {/* ===== PASSWORD TAB ===== */}
          {activeSection === "password" && (
            <form onSubmit={handleChangePassword} className="space-y-4">
              <p className="text-blue-300/70 text-xs leading-relaxed bg-navy-950/40 border border-navy-800 rounded-xl p-3">
                Untuk keamanan akun, pastikan password baru Anda minimal 6 karakter dan berbeda dari password lama.
              </p>

              {/* Current Password */}
              <div>
                <label className="block text-xs font-semibold text-blue-200 mb-1.5">
                  Password Saat Ini
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                  <input
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full bg-navy-950 border border-navy-700 rounded-xl pl-9 pr-10 py-2.5 text-sm text-white placeholder-blue-300/40 focus:outline-none focus:border-yellow-400 transition-colors"
                    placeholder="Masukkan password saat ini"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-400 hover:text-white transition-colors"
                  >
                    {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs font-semibold text-blue-200 mb-1.5">
                  Password Baru
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                  <input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-navy-950 border border-navy-700 rounded-xl pl-9 pr-10 py-2.5 text-sm text-white placeholder-blue-300/40 focus:outline-none focus:border-yellow-400 transition-colors"
                    placeholder="Minimal 6 karakter"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-400 hover:text-white transition-colors"
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {/* strength bar */}
                {newPassword && (
                  <div className="flex gap-1 mt-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-all ${
                          newPassword.length >= i * 3
                            ? newPassword.length >= 10
                              ? "bg-emerald-400"
                              : newPassword.length >= 8
                              ? "bg-yellow-400"
                              : "bg-orange-400"
                            : "bg-navy-700"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-semibold text-blue-200 mb-1.5">
                  Konfirmasi Password Baru
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`w-full bg-navy-950 border rounded-xl pl-9 pr-10 py-2.5 text-sm text-white placeholder-blue-300/40 focus:outline-none transition-colors ${
                      confirmPassword && confirmPassword !== newPassword
                        ? "border-red-500 focus:border-red-400"
                        : "border-navy-700 focus:border-yellow-400"
                    }`}
                    placeholder="Ulangi password baru"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-400 hover:text-white transition-colors"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPassword && confirmPassword !== newPassword && (
                  <p className="text-red-400 text-xs mt-1">Password tidak cocok</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || (!!confirmPassword && confirmPassword !== newPassword)}
                className="w-full bg-yellow-400 hover:bg-yellow-500 disabled:opacity-60 text-navy-900 font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-md mt-2"
              >
                <Lock className="w-4 h-4" />
                {isLoading ? "Menyimpan..." : "Ubah Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
