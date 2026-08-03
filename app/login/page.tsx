"use client";

import { useState } from "react";
import AuthLayout from "@/components/AuthLayout";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { signIn } from "next-auth/react"; // ✅ Import NextAuth signIn

export default function LoginPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        const toastId = toast.loading("Sedang memproses login...");

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: form.email,
                    password: form.password,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                // 1. Simpan token & user data
                if (data.token) localStorage.setItem("token", data.token);
                if (data.user) localStorage.setItem("user_data", JSON.stringify(data.user));

                toast.success("Login berhasil!", { id: toastId });

                // 2. Tentukan target URL
                const targetUrl = data.redirectUrl || (data.user?.role === "PEMILIK" ? "/pemilik" : "/admin_bengkel");

                // 3. Gunakan window.location.href untuk hard-redirect (Sangat ampuh jika router.push tertahan cookie/middleware)
                window.location.href = targetUrl;
                return;
            }

            toast.error(data.message || "Kredensial login salah", { id: toastId });
        } catch (error) {
            console.error(error);
            toast.error("Terjadi kesalahan koneksi", { id: toastId });
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout>
            <Toaster position="top-center" reverseOrder={false} />

            <div className="space-y-6 h-full flex flex-col justify-center">
                {/* HEADER */}
                <div className="text-center mt-4">
                    <h1 className="text-3xl font-black text-slate-800 tracking-tight uppercase">
                        Selamat Datang
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">
                        Sistem Informasi Keuangan Bengkel Syawal
                    </p>
                </div>

                {/* FORM */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* EMAIL */}
                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                            Email
                        </label>
                        <div className="relative mt-1">
                            <Mail className="absolute left-3 top-3.5 text-slate-400" size={18} />
                            <input
                                type="email"
                                required
                                placeholder="admin@bengkelsyawal.com"
                                className="w-full p-3 pl-10 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* PASSWORD */}
                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                            Password
                        </label>
                        <div className="relative mt-1">
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                placeholder="Masukkan password"
                                className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all pr-12 text-sm"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    {/* BUTTON LOGIN */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 transition text-white font-bold p-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-100 cursor-pointer"
                    >
                        {loading ? "Memverifikasi..." : "Masuk ke Sistem"}
                    </button>
                </form>
            </div>
        </AuthLayout>
    );
}