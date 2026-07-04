import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  BookOpen,
  LayoutDashboard,
  Library,
  GraduationCap,
  Bell,
  ChevronDown,
  LogOut,
  User,
  Shield,
  BookMarked,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/hooks/useNotifications";
import ProfileModal from "@/components/ProfileModal";

interface NavbarProps {
  isAdmin?: boolean;
}

export default function Navbar({ isAdmin = false }: NavbarProps) {
  const { user, logout } = useAuth();
  const { data: notifications } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfile, setShowProfile] = React.useState(false);
  const [showNotif, setShowNotif] = React.useState(false);
  const [showProfileModal, setShowProfileModal] = React.useState(false);

  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  const navLinks = isAdmin
    ? [
        { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
        { to: "/admin#bookings", label: "Peminjaman", icon: BookOpen },
        { to: "/admin#books", label: "Koleksi Buku", icon: Library },
      ]
    : [
        { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/dashboard#my-loans", label: "Peminjaman Saya", icon: BookOpen },
        { to: "/dashboard#catalog", label: "Katalog Buku", icon: Library },
      ];

  return (
    <nav className="bg-navy-900 border-b border-navy-800 sticky top-0 z-40 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={isAdmin ? "/admin" : "/dashboard"} className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl overflow-hidden bg-white/10 border border-white/20 flex items-center justify-center">
              <img
                src="/logo_fst.png"
                alt="FST"
                className="w-full h-full object-contain p-0.5"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
            <div>
              <span className="text-white font-bold text-lg leading-tight">
                Lib<span className="text-yellow-400">Connect</span> FST
              </span>
              {isAdmin && (
                <div className="flex items-center gap-1">
                  <Shield className="w-3 h-3 text-yellow-400" />
                  <span className="text-yellow-400 text-xs font-semibold uppercase tracking-wider">
                    Pustakawan
                  </span>
                </div>
              )}
            </div>
          </Link>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => {
              const isActive = location.pathname === to.split("#")[0];
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-white/10 text-white"
                      : "text-blue-200 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Notifications bell */}
            <div className="relative">
              <button
                id="notif-bell-btn"
                onClick={() => {
                  setShowNotif(!showNotif);
                  setShowProfile(false);
                }}
                className="relative p-2 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-all"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-yellow-400 rounded-full text-navy-900 text-xs font-bold flex items-center justify-center">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotif && (
                <div className="absolute right-0 mt-2 w-80 bg-navy-900 border border-navy-700 rounded-xl shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-navy-700 flex items-center justify-between">
                    <span className="text-white font-semibold text-sm">Notifikasi</span>
                    {unreadCount > 0 && (
                      <span className="text-xs bg-yellow-400 text-navy-900 px-2 py-0.5 rounded-full font-bold">
                        {unreadCount} baru
                      </span>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {!notifications || notifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-blue-300/50 text-sm">
                        Tidak ada notifikasi
                      </div>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 border-b border-navy-800 hover:bg-white/5 transition-colors ${
                            !n.isRead ? "bg-yellow-400/5" : ""
                          }`}
                        >
                          <p className="text-white/90 text-xs leading-relaxed">{n.message}</p>
                          <p className="text-blue-300/50 text-xs mt-1">
                            {new Date(n.createdAt).toLocaleDateString("id-ID")}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                  <button
                    onClick={() => {
                      navigate(isAdmin ? "/admin" : "/dashboard");
                      setShowNotif(false);
                    }}
                    className="w-full px-4 py-2 text-yellow-400 text-xs font-semibold hover:bg-white/5 transition-colors"
                  >
                    Lihat semua notifikasi →
                  </button>
                </div>
              )}
            </div>

            {/* Profile dropdown */}
            <div className="relative">
              <button
                id="profile-menu-btn"
                onClick={() => {
                  setShowProfile(!showProfile);
                  setShowNotif(false);
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 border border-white/10 hover:bg-white/15 transition-all"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-yellow-400 to-yellow-500 flex items-center justify-center">
                  {isAdmin ? (
                    <BookMarked className="w-3.5 h-3.5 text-navy-900" />
                  ) : (
                    <GraduationCap className="w-3.5 h-3.5 text-navy-900" />
                  )}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-white text-xs font-semibold leading-tight">
                    {user?.name?.split(" ")[0] ?? "Pengguna"}
                  </p>
                  <p className="text-blue-300 text-xs leading-tight">
                    {isAdmin ? "Pustakawan" : user?.nim ?? "Mahasiswa"}
                  </p>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-blue-300 transition-transform ${showProfile ? "rotate-180" : ""}`}
                />
              </button>

              {showProfile && (
                <div className="absolute right-0 mt-2 w-52 bg-navy-900 border border-navy-700 rounded-xl shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-navy-700">
                    <p className="text-white font-semibold text-sm">{user?.name}</p>
                    <p className="text-blue-300 text-xs">{user?.email}</p>
                  </div>
                  <div className="py-1">
                    <button
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-blue-200 hover:text-white hover:bg-white/5 transition-colors text-sm"
                      onClick={() => { setShowProfileModal(true); setShowProfile(false); }}
                    >
                      <User className="w-4 h-4" />
                      Profil Saya
                    </button>
                    <button
                      id="logout-btn"
                      onClick={logout}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-sm"
                    >
                      <LogOut className="w-4 h-4" />
                      Keluar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Close dropdowns when clicking outside */}
      {(showProfile || showNotif) && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => {
            setShowProfile(false);
            setShowNotif(false);
          }}
        />
      )}

      {/* Profile Modal */}
      {showProfileModal && (
        <ProfileModal onClose={() => setShowProfileModal(false)} />
      )}
    </nav>
  );
}
