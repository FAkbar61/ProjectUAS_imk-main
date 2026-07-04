import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, BookOpen, LogIn, UserPlus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

const registerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  email: z.string().email("Format email tidak valid"),
  nim: z.string().min(5, "NIM minimal 5 karakter"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

type TabType = "admin" | "mahasiswa";
type FormType = "login" | "register";

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<TabType>("mahasiswa");
  const [formType, setFormType] = useState<FormType>("login");
  const [showPassword, setShowPassword] = useState(false);
  const { login, register: registerUser, isLoading } = useAuth();

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onLogin = async (data: LoginForm) => {
    await login(data);
  };

  const onRegister = async (data: RegisterForm) => {
    await registerUser(data);
  };

  return (
    <div className="min-h-screen animated-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-yellow-400 opacity-10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
      <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-indigo-500 opacity-5 rounded-full blur-2xl" />

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        {/* Logo & Branding */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl overflow-hidden bg-white/10 border border-white/20 flex items-center justify-center shadow-2xl">
                <img
                  src="/logo_fst.png"
                  alt="FST UIN Syarif Hidayatullah"
                  className="w-full h-full object-contain p-1"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                    (e.target as HTMLImageElement).parentElement!.innerHTML =
                      '<div class="flex items-center justify-center w-full h-full"><svg class="w-12 h-12 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg></div>';
                  }}
                />
              </div>
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                <BookOpen className="w-3 h-3 text-navy-900" />
              </div>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Lib<span className="text-yellow-400">Connect</span> FST
          </h1>
          <p className="text-blue-200 text-sm mt-1 font-medium">
            Sistem Perpustakaan Digital
          </p>
          <p className="text-blue-300 text-xs mt-1">
            Fakultas Sains dan Teknologi — UIN Syarif Hidayatullah Jakarta
          </p>
        </div>

        {/* Card */}
        <div className="glass-card rounded-2xl p-1 shadow-2xl">
          {/* Tabs */}
          <div className="flex rounded-xl bg-white/5 p-1 mb-1">
            <button
              onClick={() => {
                setActiveTab("mahasiswa");
                setFormType("login");
              }}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-300 ${
                activeTab === "mahasiswa"
                  ? "bg-yellow-400 text-navy-900 shadow-lg"
                  : "text-white/70 hover:text-white"
              }`}
            >
              Mahasiswa
            </button>
            <button
              onClick={() => {
                setActiveTab("admin");
                setFormType("login");
              }}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-300 ${
                activeTab === "admin"
                  ? "bg-yellow-400 text-navy-900 shadow-lg"
                  : "text-white/70 hover:text-white"
              }`}
            >
              Pustakawan
            </button>
          </div>

          <div className="p-5">
            {/* Form type toggle (only for student) */}
            {activeTab === "mahasiswa" && (
              <div className="flex gap-2 mb-5">
                <button
                  onClick={() => setFormType("login")}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-all ${
                    formType === "login"
                      ? "border-yellow-400 text-yellow-400 bg-yellow-400/10"
                      : "border-white/20 text-white/50 hover:text-white/70"
                  }`}
                >
                  Masuk
                </button>
                <button
                  onClick={() => setFormType("register")}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-all ${
                    formType === "register"
                      ? "border-yellow-400 text-yellow-400 bg-yellow-400/10"
                      : "border-white/20 text-white/50 hover:text-white/70"
                  }`}
                >
                  Daftar
                </button>
              </div>
            )}

            {/* Login Form */}
            {(activeTab === "admin" || formType === "login") && (
              <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1.5 uppercase tracking-wide">
                    {activeTab === "admin" ? "Email Pustakawan" : "Email / NIM"}
                  </label>
                  <input
                    {...loginForm.register("email")}
                    type="email"
                    placeholder={
                      activeTab === "admin"
                        ? "admin@fst.uinjkt.ac.id"
                        : "email@mhs.uinjkt.ac.id"
                    }
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-yellow-400 focus:bg-white/15 transition-all text-sm"
                  />
                  {loginForm.formState.errors.email && (
                    <p className="text-red-400 text-xs mt-1">
                      {loginForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1.5 uppercase tracking-wide">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      {...loginForm.register("password")}
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 pr-11 text-white placeholder-white/30 focus:outline-none focus:border-yellow-400 focus:bg-white/15 transition-all text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {loginForm.formState.errors.password && (
                    <p className="text-red-400 text-xs mt-1">
                      {loginForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-navy-900 font-bold py-3.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-yellow-400/25 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-navy-900/30 border-t-navy-900 rounded-full animate-spin" />
                  ) : (
                    <LogIn className="w-4 h-4" />
                  )}
                  {isLoading ? "Memproses..." : "Masuk"}
                </button>

                {activeTab === "admin" && (
                  <p className="text-center text-blue-200/50 text-xs">
                    Demo: admin@fst.uinjkt.ac.id / admin123
                  </p>
                )}
                {activeTab === "mahasiswa" && formType === "login" && (
                  <p className="text-center text-blue-200/50 text-xs">
                    Demo: ahmad.rizky@mhs.uinjkt.ac.id / student123
                  </p>
                )}
              </form>
            )}

            {/* Register Form */}
            {activeTab === "mahasiswa" && formType === "register" && (
              <form
                onSubmit={registerForm.handleSubmit(onRegister)}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1.5 uppercase tracking-wide">
                    Nama Lengkap
                  </label>
                  <input
                    {...registerForm.register("name")}
                    type="text"
                    placeholder="Ahmad Rizky Pratama"
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-yellow-400 focus:bg-white/15 transition-all text-sm"
                  />
                  {registerForm.formState.errors.name && (
                    <p className="text-red-400 text-xs mt-1">
                      {registerForm.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1.5 uppercase tracking-wide">
                    NIM
                  </label>
                  <input
                    {...registerForm.register("nim")}
                    type="text"
                    placeholder="11220920000001"
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-yellow-400 focus:bg-white/15 transition-all text-sm"
                  />
                  {registerForm.formState.errors.nim && (
                    <p className="text-red-400 text-xs mt-1">
                      {registerForm.formState.errors.nim.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1.5 uppercase tracking-wide">
                    Email
                  </label>
                  <input
                    {...registerForm.register("email")}
                    type="email"
                    placeholder="nama@mhs.uinjkt.ac.id"
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-yellow-400 focus:bg-white/15 transition-all text-sm"
                  />
                  {registerForm.formState.errors.email && (
                    <p className="text-red-400 text-xs mt-1">
                      {registerForm.formState.errors.email.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1.5 uppercase tracking-wide">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      {...registerForm.register("password")}
                      type={showPassword ? "text" : "password"}
                      placeholder="Minimal 6 karakter"
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 pr-11 text-white placeholder-white/30 focus:outline-none focus:border-yellow-400 focus:bg-white/15 transition-all text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {registerForm.formState.errors.password && (
                    <p className="text-red-400 text-xs mt-1">
                      {registerForm.formState.errors.password.message}
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-navy-900 font-bold py-3.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-yellow-400/25 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-navy-900/30 border-t-navy-900 rounded-full animate-spin" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )}
                  {isLoading ? "Mendaftarkan..." : "Daftar Sekarang"}
                </button>
              </form>
            )}
          </div>
        </div>

        <p className="text-center text-blue-300/50 text-xs mt-6">
          © 2025 LibConnect FST — Perpustakaan Fakultas Sains dan Teknologi
        </p>
      </div>
    </div>
  );
}
