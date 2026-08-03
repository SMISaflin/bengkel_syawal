"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  FiChevronDown,
  FiMenu,
  FiUser,
  FiLogOut
} from "react-icons/fi";

const DEFAULT_AVATAR = "https://i.pravatar.cc/100?img=12";

interface HeaderProps {
  onMenuClick: () => void;
  userImage?: string;
}

export default function Header({ onMenuClick, userImage }: HeaderProps) {
  const router = useRouter();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [, setIsNotifOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // State Dinamis User Data
  const [currentFoto, setCurrentFoto] = useState<string>(userImage || DEFAULT_AVATAR);
  const [currentNama, setCurrentNama] = useState<string>("Administrator");
  const [currentEmail, setCurrentEmail] = useState<string>("admin@bengkelsyawal.com");
  const [currentRole, setCurrentRole] = useState<string>("Admin Bengkel");
  const [rawRole, setRawRole] = useState<string>("ADMIN_BENGKEL");

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Fungsi Fetch Profil dari API Database
  const fetchUserProfile = async () => {
    try {
      const res = await fetch("/api/profile");
      const result = await res.json();

      if (res.ok && result.data) {
        const data = result.data;
        if (data.fotoProfil && data.fotoProfil.trim() !== "") {
          setCurrentFoto(data.fotoProfil);
        }
        if (data.nama) setCurrentNama(data.nama);
        if (data.email) setCurrentEmail(data.email);
        if (data.role) {
          setRawRole(data.role);
          const formattedRole = data.role
            .split("_")
            .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(" ");
          setCurrentRole(formattedRole);
        }
      }
    } catch (err) {
      console.warn("Gagal sinkronisasi header profile:", err);
    }
  };

  useEffect(() => {
    setIsMounted(true);
    fetchUserProfile();

    const handleProfileUpdate = () => {
      fetchUserProfile();
    };

    window.addEventListener("profile-updated", handleProfileUpdate);

    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("profile-updated", handleProfileUpdate);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (userImage) setCurrentFoto(userImage);
  }, [userImage]);

  const getProfileLink = () => {
    const roleUpper = rawRole.toUpperCase();
    if (roleUpper.includes("PEMILIK") || roleUpper.includes("OWNER")) {
      return "/pemilik/profile";
    }
    return "/admin_bengkel/profile";
  };

  const handleLogout = async () => {
    setIsProfileOpen(false);
    const toastId = toast.loading("Proses keluar...");

    try {
      try {
        await fetch("/api/auth/logout", { method: "POST" });
      } catch (err) {
        console.warn("Gagal memanggil API logout server:", err);
      }

      const cookies = document.cookie.split(";");
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i];
        const eqPos = cookie.indexOf("=");
        const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
        document.cookie = `${name.trim()}=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
        document.cookie = `${name.trim()}=; path=/; domain=${window.location.hostname}; expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
      }

      if (typeof window !== "undefined") {
        localStorage.clear();
        sessionStorage.clear();

        if ("caches" in window) {
          const cacheNames = await caches.keys();
          await Promise.all(cacheNames.map((name) => caches.delete(name)));
        }
      }

      toast.success("Berhasil keluar", { id: toastId });
      window.location.href = "/login";
    } catch (error) {
      console.error("LOGOUT_ERROR:", error);
      toast.error("Gagal melakukan logout", { id: toastId });
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-gray-200 shadow-xs">
      <div className="flex items-center justify-between h-full px-4 md:px-6">

        {/* Left */}
        <div className="flex items-center gap-4">
          {/* Tombol Hamburger Menu */}
          <button
            type="button"
            onClick={onMenuClick}
            className="lg:hidden text-gray-700 hover:text-gray-900 focus:outline-none p-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            aria-label="Toggle Menu"
          >
            <FiMenu className="text-2xl" />
          </button>

          <div>
            <h1 className="text-lg md:text-xl font-semibold text-gray-800">
              Sistem Informasi Keuangan
            </h1>
            <p className="hidden md:block text-xs text-gray-500">
              Bengkel Syawal
            </p>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">

          {/* Profile Menu & Dropdown Pengaturan */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => {
                setIsProfileOpen(!isProfileOpen);
                setIsNotifOpen(false);
              }}
              className="flex items-center gap-3 hover:bg-gray-100 rounded-lg p-1.5 transition-all focus:outline-none cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full overflow-hidden relative border border-gray-300 shrink-0 bg-gray-200">
                <Image
                  src={currentFoto}
                  alt={currentNama}
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="36px"
                  onError={() => setCurrentFoto(DEFAULT_AVATAR)}
                />
              </div>

              <div className="hidden sm:block text-left">
                <h3 className="text-xs font-semibold text-gray-800 line-clamp-1">
                  {currentNama}
                </h3>
                <p className="text-[11px] text-gray-500 capitalize">
                  {currentRole}
                </p>
              </div>

              <FiChevronDown className={`text-gray-500 transition-transform duration-200 ${isProfileOpen ? "rotate-180" : ""}`} />
            </button>

            {/* Dropdown Menu Profil & Pengaturan */}
            {isMounted && isProfileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-lg py-2 z-50 text-xs font-medium text-gray-700">
                <div className="px-4 py-2 border-b border-gray-100">
                  <p className="font-bold text-gray-800 text-xs truncate">{currentNama}</p>
                  <p className="text-gray-400 text-[11px] truncate">{currentEmail}</p>
                </div>

                <div className="p-1">
                  <Link
                    href={getProfileLink()}
                    onClick={() => setIsProfileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700 transition-colors"
                  >
                    <FiUser className="text-sm text-gray-500" />
                    <span>Profil Saya</span>
                  </Link>
                </div>

                <div className="p-1 border-t border-gray-100 mt-1">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-red-50 text-red-600 transition-colors text-left font-semibold cursor-pointer"
                  >
                    <FiLogOut className="text-sm text-red-500" />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
}