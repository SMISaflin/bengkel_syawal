"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { User, Settings, LogOut, ChevronDown, Loader2 } from "lucide-react";

interface HeaderProps {
    onMenuClick?: () => void;
    userImage?: string; // Prop opsional override
}

interface UserData {
    nama: string;
    email: string;
    fotoProfil?: string;
}

export default function HeaderPemilik({ onMenuClick, userImage }: HeaderProps) {
    const router = useRouter();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // State untuk menampung data profil dari database
    const [userData, setUserData] = useState<UserData>({
        nama: "Pemilik Bengkel",
        email: "pemilik@bengkelsyawal.com",
        fotoProfil: "",
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    // 1. Fetch Data User dari Database saat komponen pertama kali dirender
    useEffect(() => {
        async function fetchUserData() {
            try {
                const response = await fetch("/api/pemilik/profile");
                const result = await response.json();

                if (response.ok && result.data) {
                    setUserData({
                        nama: result.data.nama || result.data.name || "Pemilik Bengkel",
                        email: result.data.email || "pemilik@bengkelsyawal.com",
                        fotoProfil: result.data.fotoProfil || "",
                    });
                }
            } catch (error) {
                console.error("Gagal mengambil data user untuk header:", error);
            } finally {
                setIsLoading(false);
            }
        }

        fetchUserData();
    }, []);

    // 2. Menutup dropdown secara otomatis jika mengklik di luar komponen
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    // 3. Handler Logout Fungsional & Bersih
    const handleLogout = async () => {
        setIsLoggingOut(true);

        try {
            // A. Panggil API Route Logout untuk menghapus Cookie HTTP-Only di server
            await fetch("/api/auth/logout", { method: "POST" });
        } catch (error) {
            console.error("Error saat panggil API logout:", error);
        } finally {
            // B. Bersihkan Client-Side Cookies (fallback manual)
            document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
            document.cookie = "userRole=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
            document.cookie = "userId=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";

            // C. Hapus Seluruh LocalStorage & SessionStorage
            if (typeof window !== "undefined") {
                localStorage.clear();
                sessionStorage.clear();
            }

            setIsDropdownOpen(false);
            setIsLoggingOut(false);

            // D. Redirect ke Login & Refresh Halaman
            router.push("/login");
            router.refresh();
        }
    };

    // Menentukan URL foto profil yang akan dipakai
    const currentFoto = userImage || userData.fotoProfil;

    return (
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex justify-between items-center sticky top-0 z-30 w-full shadow-xs">
            {/* Kiri: Tombol Menu (Mobile) & Judul Halaman */}
            <div className="flex items-center gap-4">
                {/* Tombol Toggle Sidebar untuk Layar Kecil */}
                <button
                    type="button"
                    onClick={onMenuClick}
                    className="lg:hidden text-slate-600 hover:text-slate-900 focus:outline-none cursor-pointer p-1 rounded-lg hover:bg-slate-100 transition-colors"
                    aria-label="Toggle Menu"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>

                <h2 className="text-lg font-bold text-slate-800">Sistem Informasi Keuangan</h2>
            </div>

            {/* Kanan: Profil User & Dropdown Pengaturan */}
            <div className="relative" ref={dropdownRef}>
                <button
                    type="button"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center gap-3 cursor-pointer p-1.5 rounded-xl hover:bg-slate-100/80 transition-all focus:outline-none"
                >
                    {/* Avatar / Foto Profil */}
                    <div className="w-9 h-9 rounded-full bg-slate-200 overflow-hidden relative border border-slate-300 shrink-0 flex items-center justify-center">
                        {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
                        ) : currentFoto ? (
                            <Image
                                src={currentFoto}
                                alt={`Foto Profil ${userData.nama}`}
                                fill
                                className="object-cover"
                                sizes="36px"
                            />
                        ) : (
                            <div className="w-full h-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold uppercase">
                                {userData.nama.charAt(0)}
                            </div>
                        )}
                    </div>

                    {/* Label Nama & Role */}
                    <div className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                        <span>{isLoading ? "Memuat..." : userData.nama}</span>
                        <ChevronDown
                            className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""
                                }`}
                        />
                    </div>
                </button>

                {/* Dropdown Menu Pengaturan */}
                {isDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-lg py-2 z-50 text-xs font-medium text-slate-700 animate-in fade-in slide-in-from-top-2 duration-150">
                        {/* Header Info Singkat dalam Dropdown */}
                        <div className="px-4 py-2.5 border-b border-slate-100">
                            <p className="font-bold text-slate-900 text-sm truncate">{userData.nama}</p>
                            <p className="text-slate-400 text-[11px] truncate">{userData.email}</p>
                        </div>

                        {/* Opsi Menu */}
                        <div className="p-1">
                            <a
                                href="/pemilik/profile"
                                onClick={() => setIsDropdownOpen(false)}
                                className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 text-slate-700 transition-colors"
                            >
                                <User className="w-4 h-4 text-slate-500" />
                                <span>Profil Saya</span>
                            </a>
                        </div>

                        {/* Pembatas & Log Out */}
                        <div className="p-1 border-t border-slate-100 mt-1">
                            <button
                                type="button"
                                onClick={handleLogout}
                                disabled={isLoggingOut}
                                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 transition-colors text-left cursor-pointer font-semibold disabled:opacity-50"
                            >
                                {isLoggingOut ? (
                                    <Loader2 className="w-4 h-4 animate-spin text-rose-500" />
                                ) : (
                                    <LogOut className="w-4 h-4 text-rose-500" />
                                )}
                                <span>{isLoggingOut ? "Keluar..." : "Keluar"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}