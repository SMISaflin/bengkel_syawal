"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
    FiUser,
    FiMail,
    FiPhone,
    FiShield,
    FiKey,
    FiCamera,
    FiSave,
    FiCheckCircle,
    FiBriefcase,
    FiMapPin,
    FiLoader,
} from "react-icons/fi";
import toast, { Toaster } from "react-hot-toast";

// URL Gambar Default
const DEFAULT_AVATAR = "https://i.pravatar.cc/150?img=12";

export default function ProfilPage() {
    // State Loading
    const [loadingData, setLoadingData] = useState<boolean>(true);
    const [savingProfile, setSavingProfile] = useState<boolean>(false);
    const [savingPassword, setSavingPassword] = useState<boolean>(false);

    // State Informasi Profil
    const [role, setRole] = useState<string>("ADMIN_BENGKEL");
    const [nama, setNama] = useState<string>("");
    const [email, setEmail] = useState<string>("");
    const [telepon, setTelepon] = useState<string>("");
    const [namaBengkel, setNamaBengkel] = useState<string>("");
    const [alamatBengkel, setAlamatBengkel] = useState<string>("");
    const [fotoProfil, setFotoProfil] = useState<string>(DEFAULT_AVATAR);

    // State Ubah Password
    const [passwordLama, setPasswordLama] = useState<string>("");
    const [passwordBaru, setPasswordBaru] = useState<string>("");
    const [konfirmasiPassword, setKonfirmasiPassword] = useState<string>("");

    // State Notifikasi Banner
    const [notifSukses, setNotifSukses] = useState<boolean>(false);

    // 1. AMBIL DATA PROFIL DARI DATABASE SAAT PERTAMA KALI KONTEN DIMUAT
    useEffect(() => {
        let isMounted = true;

        async function fetchProfil() {
            try {
                const res = await fetch("/api/profile");
                const result = await res.json();

                if (res.ok && result.data && isMounted) {
                    const data = result.data;
                    setNama(data.nama || "");
                    setEmail(data.email || "");
                    setTelepon(data.telepon || "");
                    setNamaBengkel(data.namaBengkel || "");
                    setAlamatBengkel(data.alamatBengkel || "");
                    setFotoProfil(
                        data.fotoProfil && data.fotoProfil.trim() !== ""
                            ? data.fotoProfil
                            : DEFAULT_AVATAR
                    );
                    setRole(data.role || "ADMIN_BENGKEL");
                } else if (isMounted) {
                    toast.error(result.message || "Gagal memuat data profil");
                }
            } catch (error) {
                console.error("FETCH_PROFIL_ERROR:", error);
                if (isMounted) {
                    toast.error("Terjadi kesalahan koneksi saat mengambil data profil");
                }
            } finally {
                if (isMounted) {
                    setLoadingData(false);
                }
            }
        }

        fetchProfil();

        return () => {
            isMounted = false;
        };
    }, []);

    // 2. UPLOAD & KOMPRESI FOTO KE BASE64 RINGAN (Aman untuk Database)
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Batas file awal 5MB
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Ukuran file terlalu besar! Maksimal 5 MB.");
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new window.Image();
            img.src = event.target?.result as string;

            img.onload = () => {
                // Kompresi resolusi gambar ke max width/height 400px
                const canvas = document.createElement("canvas");
                const MAX_WIDTH = 400;
                const MAX_HEIGHT = 400;

                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }

                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext("2d");
                ctx?.drawImage(img, 0, 0, width, height);

                // Convert ke format JPEG dengan kualitas 80% (Sangat ringan ~30-70 KB)
                const compressedBase64 = canvas.toDataURL("image/jpeg", 0.8);

                setFotoProfil(compressedBase64);
                toast.success("Foto dipilih! Klik 'Simpan Profil' untuk menerapkan.");
            };
        };

        reader.readAsDataURL(file);
    };

    // 3. SIMPAN PEMBARUAN INFORMASI PROFIL KE DATABASE
    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setSavingProfile(true);

        try {
            const res = await fetch("/api/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    nama,
                    email,
                    telepon,
                    namaBengkel,
                    alamatBengkel,
                    fotoProfil,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                setNotifSukses(true);
                toast.success("Profil berhasil diperbarui!");
                setTimeout(() => setNotifSukses(false), 3000);
            } else {
                toast.error(data.message || "Gagal memperbarui profil");
            }
        } catch (error) {
            console.error("SAVE_PROFILE_ERROR:", error);
            toast.error("Terjadi kesalahan sistem");
        } finally {
            setSavingProfile(false);
        }
    };

    // 4. SIMPAN PEMBARUAN PASSWORD KE DATABASE
    const handleSavePassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (passwordBaru.length < 6) {
            toast.error("Password baru minimal terdiri dari 6 karakter!");
            return;
        }

        if (passwordBaru !== konfirmasiPassword) {
            toast.error("Konfirmasi password baru tidak cocok!");
            return;
        }

        setSavingPassword(true);

        try {
            const res = await fetch("/api/auth/change-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    passwordLama,
                    passwordBaru,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success("Password berhasil diperbarui!");
                setPasswordLama("");
                setPasswordBaru("");
                setKonfirmasiPassword("");
            } else {
                toast.error(data.message || "Gagal memperbarui password");
            }
        } catch (error) {
            console.error("SAVE_PASSWORD_ERROR:", error);
            toast.error("Gagal terhubung ke server");
        } finally {
            setSavingPassword(false);
        }
    };

    if (loadingData) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-3">
                <FiLoader className="text-3xl text-indigo-600 animate-spin" />
                <p className="text-xs text-gray-500 font-medium">
                    Memuat data profil dari database...
                </p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6 text-gray-800">
            <Toaster position="top-right" />

            {/* Header Halaman */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2.5">
                        <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
                            <FiUser className="text-xl" />
                        </div>
                        <h1 className="text-xl font-bold text-gray-900 tracking-tight">
                            Pengaturan Profil
                        </h1>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                        Kelola informasi data pengguna, identitas bengkel, serta kata sandi
                        akun Anda.
                    </p>
                </div>

                {notifSukses && (
                    <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl text-xs font-semibold border border-emerald-200 animate-in fade-in">
                        <FiCheckCircle className="text-base" />
                        <span>Perubahan berhasil disimpan ke database!</span>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Kolom Kiri: Card Avatar & Role */}
                <div className="space-y-6">
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs text-center">
                        {/* Foto Profil Wrapper */}
                        <div className="relative w-28 h-28 mx-auto mb-4">
                            <div className="w-28 h-28 rounded-full border-2 border-gray-200 overflow-hidden relative shadow-inner bg-gray-100 flex items-center justify-center">
                                <Image
                                    src={fotoProfil}
                                    alt="Foto Profil"
                                    fill
                                    sizes="112px"
                                    unoptimized // Digunakan agar mendukung string Base64 & External avatar dengan fleksibel
                                    className="object-cover"
                                    onError={() => setFotoProfil(DEFAULT_AVATAR)}
                                />
                            </div>

                            {/* Input Ubah Foto */}
                            <label
                                htmlFor="upload-photo"
                                className="absolute bottom-0 right-0 p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-md cursor-pointer transition-colors border-2 border-white"
                                title="Ubah Foto Profil"
                            >
                                <FiCamera className="text-sm" />
                                <input
                                    type="file"
                                    id="upload-photo"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="hidden"
                                />
                            </label>
                        </div>

                        <h3 className="font-bold text-gray-900 text-base">
                            {nama || "Nama Pengguna"}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">{email || "-"}</p>

                        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-center">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase">
                                <FiShield className="text-xs" /> {role.replace("_", " ")}
                            </span>
                        </div>
                    </div>

                    {/* Status Informasi */}
                    <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs space-y-3 text-xs">
                        <h4 className="font-bold text-gray-400 uppercase tracking-wider text-[11px]">
                            Informasi Sesi
                        </h4>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-500">Status Akun</span>
                            <span className="font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                Aktif
                            </span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-500">Hak Akses</span>
                            <span className="font-medium text-gray-700">
                                {role === "PEMILIK" ? "Pemilik Bengkel" : "Admin Bengkel"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Kolom Kanan: Form Edit Data & Keamanan */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Form Informasi Pengguna */}
                    <form
                        onSubmit={handleSaveProfile}
                        className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs space-y-4"
                    >
                        <h3 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-3 flex items-center gap-2">
                            <FiUser className="text-indigo-600" />
                            <span>Informasi Personal & Bengkel</span>
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div>
                                <label className="block text-gray-600 font-semibold mb-1.5">
                                    Nama Lengkap
                                </label>
                                <div className="relative">
                                    <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                                    <input
                                        type="text"
                                        value={nama}
                                        onChange={(e) => setNama(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-gray-600 font-semibold mb-1.5">
                                    Email Akses
                                </label>
                                <div className="relative">
                                    <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-gray-600 font-semibold mb-1.5">
                                    Nomor Telepon / WA
                                </label>
                                <div className="relative">
                                    <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                                    <input
                                        type="text"
                                        value={telepon}
                                        onChange={(e) => setTelepon(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-gray-600 font-semibold mb-1.5">
                                    Nama Bengkel
                                </label>
                                <div className="relative">
                                    <FiBriefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                                    <input
                                        type="text"
                                        value={namaBengkel}
                                        onChange={(e) => setNamaBengkel(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-gray-600 font-semibold mb-1.5">
                                    Alamat Operasional Bengkel
                                </label>
                                <div className="relative">
                                    <FiMapPin className="absolute left-3 top-3 text-gray-400 text-sm" />
                                    <textarea
                                        rows={2}
                                        value={alamatBengkel}
                                        onChange={(e) => setAlamatBengkel(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                disabled={savingProfile}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
                            >
                                {savingProfile ? (
                                    <FiLoader className="animate-spin text-sm" />
                                ) : (
                                    <FiSave className="text-sm" />
                                )}
                                <span>
                                    {savingProfile ? "Menyimpan..." : "Simpan Profil"}
                                </span>
                            </button>
                        </div>
                    </form>

                    {/* Form Ubah Password */}
                    <form
                        onSubmit={handleSavePassword}
                        className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs space-y-4"
                    >
                        <h3 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-3 flex items-center gap-2">
                            <FiKey className="text-indigo-600" />
                            <span>Ganti Kata Sandi</span>
                        </h3>

                        <div className="space-y-3 text-xs">
                            <div>
                                <label className="block text-gray-600 font-semibold mb-1.5">
                                    Kata Sandi Saat Ini
                                </label>
                                <input
                                    type="password"
                                    value={passwordLama}
                                    onChange={(e) => setPasswordLama(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-gray-600 font-semibold mb-1.5">
                                        Kata Sandi Baru
                                    </label>
                                    <input
                                        type="password"
                                        value={passwordBaru}
                                        onChange={(e) => setPasswordBaru(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-gray-600 font-semibold mb-1.5">
                                        Konfirmasi Kata Sandi Baru
                                    </label>
                                    <input
                                        type="password"
                                        value={konfirmasiPassword}
                                        onChange={(e) => setKonfirmasiPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                disabled={savingPassword}
                                className="bg-gray-800 hover:bg-gray-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
                            >
                                {savingPassword ? (
                                    <FiLoader className="animate-spin text-sm" />
                                ) : (
                                    <FiKey className="text-sm" />
                                )}
                                <span>
                                    {savingPassword ? "Memproses..." : "Perbarui Password"}
                                </span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}