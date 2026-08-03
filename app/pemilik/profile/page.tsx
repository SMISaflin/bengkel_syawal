"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
    User,
    Mail,
    Phone,
    Shield,
    KeyRound,
    Camera,
    Save,
    CheckCircle2,
    Building,
    MapPin,
    Loader2,
    Eye,
    EyeOff
} from "lucide-react";

export default function ProfilPage() {
    // State Data Profil
    const [nama, setNama] = useState("");
    const [email, setEmail] = useState("");
    const [telepon, setTelepon] = useState("");
    const [namaBengkel, setNamaBengkel] = useState("");
    const [alamatBengkel, setAlamatBengkel] = useState("");
    const [fotoProfil, setFotoProfil] = useState<string | null>(null);

    // State Ubah Password
    const [passwordLama, setPasswordLama] = useState("");
    const [passwordBaru, setPasswordBaru] = useState("");
    const [konfirmasiPassword, setKonfirmasiPassword] = useState("");

    // State Toggle Show / Hide Password
    const [showPasswordLama, setShowPasswordLama] = useState(false);
    const [showPasswordBaru, setShowPasswordBaru] = useState(false);
    const [showKonfirmasiPassword, setShowKonfirmasiPassword] = useState(false);

    // State Status Loading & Notifikasi
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const [isSavingPassword, setIsSavingPassword] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    // Fetch data profil awal
    useEffect(() => {
        async function loadProfile() {
            try {
                const res = await fetch("/api/pemilik/profile");
                if (res.ok) {
                    const result = await res.json();
                    const data = result.data;
                    setNama(data.name || "");
                    setEmail(data.email || "");
                    setTelepon(data.telepon || "");
                    setNamaBengkel(data.namaBengkel || "");
                    setAlamatBengkel(data.alamatBengkel || "");
                    setFotoProfil(data.fotoProfil || null);
                }
            } catch (err) {
                console.error("Gagal mengambil data profil:", err);
            } finally {
                setIsLoadingData(false);
            }
        }
        loadProfile();
    }, []);

    // Handler Upload Foto (Membaca file menjadi String Base64)
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = document.createElement("img");
            img.onload = () => {
                // Resize ke maksimal 400x400 piksel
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

                // Kompresi kualitas gambar ke 0.7 (70%) JPEG
                const compressedBase64 = canvas.toDataURL("image/jpeg", 0.7);
                setFotoProfil(compressedBase64);
            };
            img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
    };

    // Handler API Simpan Profil & Foto
    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSavingProfile(true);

        try {
            const res = await fetch("/api/pemilik/profile", {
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
                setIsSaved(true);
                setTimeout(() => setIsSaved(false), 3000);
            } else {
                alert(data.message || "Gagal memperbarui profil");
            }
        } catch (error) {
            console.error(error);
            alert("Terjadi kesalahan jaringan.");
        } finally {
            setIsSavingProfile(false);
        }
    };

    // Handler API Simpan Password Baru
    const handleSavePassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (passwordBaru !== konfirmasiPassword) {
            alert("Konfirmasi password baru tidak cocok!");
            return;
        }

        setIsSavingPassword(true);

        try {
            const res = await fetch("/api/auth/change-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ passwordLama, passwordBaru }),
            });

            const data = await res.json();

            if (res.ok) {
                alert("Password berhasil diperbarui!");
                setPasswordLama("");
                setPasswordBaru("");
                setKonfirmasiPassword("");
            } else {
                alert(data.message || "Gagal mengubah password");
            }
        } catch (error) {
            console.error(error);
            alert("Terjadi kesalahan jaringan.");
        } finally {
            setIsSavingPassword(false);
        }
    };

    if (isLoadingData) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-slate-500">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-2" />
                <p className="text-xs font-semibold">Memuat profil pemilik...</p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto w-full p-4 md:p-6 space-y-6 bg-slate-50 min-h-screen text-slate-800 font-sans">
            {/* Header Halaman */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
                            <User className="w-5 h-5" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Pengaturan Profil</h2>
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                        Kelola informasi pribadi, identitas bengkel, dan keamanan akun pemilik.
                    </p>
                </div>

                {isSaved && (
                    <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl text-xs font-semibold border border-emerald-200 animate-in fade-in">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Perubahan berhasil disimpan!</span>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Kolom Kiri: Kartu Identitas & Foto Profil */}
                <div className="space-y-6">
                    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm text-center">
                        <div className="relative w-28 h-28 mx-auto mb-4">
                            <div className="w-28 h-28 rounded-full bg-slate-100 border-2 border-slate-200 overflow-hidden relative shadow-inner">
                                {fotoProfil ? (
                                    <Image
                                        src={fotoProfil}
                                        alt="Foto Profil"
                                        fill
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-slate-800 flex items-center justify-center text-white text-3xl font-bold">
                                        {nama ? nama.charAt(0).toUpperCase() : "P"}
                                    </div>
                                )}
                            </div>

                            <label
                                htmlFor="upload-photo"
                                className="absolute bottom-0 right-0 p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-md cursor-pointer transition-colors border-2 border-white"
                                title="Ubah Foto Profil"
                            >
                                <Camera className="w-4 h-4" />
                                <input
                                    type="file"
                                    id="upload-photo"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="hidden"
                                />
                            </label>
                        </div>

                        <h3 className="font-bold text-slate-900 text-base">{nama || "Pemilik"}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">{email}</p>

                        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-center gap-2">
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                <Shield className="w-3 h-3" /> Pemilik (Owner)
                            </span>
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status Akun</h4>
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500">Status Akses</span>
                            <span className="font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">Aktif</span>
                        </div>
                    </div>
                </div>

                {/* Kolom Kanan: Form Edit Data & Password */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Form Informasi Profil */}
                    <form onSubmit={handleSaveProfile} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                        <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
                            <User className="w-4 h-4 text-indigo-600" />
                            <span>Informasi Pengguna & Bengkel</span>
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div>
                                <label className="block text-slate-600 font-semibold mb-1.5">Nama Lengkap</label>
                                <div className="relative">
                                    <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        value={nama}
                                        onChange={(e) => setNama(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-slate-600 font-semibold mb-1.5">Email</label>
                                <div className="relative">
                                    <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-slate-600 font-semibold mb-1.5">Nomor Telepon / WhatsApp</label>
                                <div className="relative">
                                    <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        value={telepon}
                                        onChange={(e) => setTelepon(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-slate-600 font-semibold mb-1.5">Nama Bengkel</label>
                                <div className="relative">
                                    <Building className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        value={namaBengkel}
                                        onChange={(e) => setNamaBengkel(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-slate-600 font-semibold mb-1.5">Alamat Bengkel</label>
                                <div className="relative">
                                    <MapPin className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                                    <textarea
                                        rows={2}
                                        value={alamatBengkel}
                                        onChange={(e) => setAlamatBengkel(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                disabled={isSavingProfile}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
                            >
                                {isSavingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                <span>{isSavingProfile ? "Menyimpan..." : "Simpan Profil"}</span>
                            </button>
                        </div>
                    </form>

                    {/* Form Ubah Password */}
                    <form onSubmit={handleSavePassword} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                        <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
                            <KeyRound className="w-4 h-4 text-indigo-600" />
                            <span>Keamanan & Kata Sandi</span>
                        </h3>

                        <div className="space-y-3 text-xs">
                            {/* Kata Sandi Saat Ini */}
                            <div>
                                <label className="block text-slate-600 font-semibold mb-1.5">Kata Sandi Saat Ini</label>
                                <div className="relative">
                                    <input
                                        type={showPasswordLama ? "text" : "password"}
                                        value={passwordLama}
                                        onChange={(e) => setPasswordLama(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full pl-3 pr-10 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPasswordLama(!showPasswordLama)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-hidden"
                                        tabIndex={-1}
                                    >
                                        {showPasswordLama ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {/* Kata Sandi Baru */}
                                <div>
                                    <label className="block text-slate-600 font-semibold mb-1.5">Kata Sandi Baru</label>
                                    <div className="relative">
                                        <input
                                            type={showPasswordBaru ? "text" : "password"}
                                            value={passwordBaru}
                                            onChange={(e) => setPasswordBaru(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full pl-3 pr-10 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPasswordBaru(!showPasswordBaru)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-hidden"
                                            tabIndex={-1}
                                        >
                                            {showPasswordBaru ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>

                                {/* Konfirmasi Kata Sandi Baru */}
                                <div>
                                    <label className="block text-slate-600 font-semibold mb-1.5">Konfirmasi Kata Sandi Baru</label>
                                    <div className="relative">
                                        <input
                                            type={showKonfirmasiPassword ? "text" : "password"}
                                            value={konfirmasiPassword}
                                            onChange={(e) => setKonfirmasiPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full pl-3 pr-10 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowKonfirmasiPassword(!showKonfirmasiPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-hidden"
                                            tabIndex={-1}
                                        >
                                            {showKonfirmasiPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                disabled={isSavingPassword}
                                className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
                            >
                                {isSavingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                                <span>{isSavingPassword ? "Memperbarui..." : "Perbarui Password"}</span>
                            </button>
                        </div>
                    </form>

                </div>
            </div>
        </div>
    );
}