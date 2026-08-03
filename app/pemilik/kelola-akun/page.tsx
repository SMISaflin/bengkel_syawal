"use client";

import React, { useState, useEffect } from "react";
import {
    Users,
    UserPlus,
    Shield,
    Loader2,
    Eye,
    EyeOff,
    Pencil,
    Ban,
    CheckCircle2,
    X,
} from "lucide-react";

interface UserItem {
    id: string;
    name: string;
    email: string;
    telepon?: string;
    role: "ADMIN_BENGKEL";
    isBlocked?: boolean;
    createdAt: string;
}

export default function KelolaAkunPage() {
    const [users, setUsers] = useState<UserItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // State Show/Hide Password
    const [showPassword, setShowPassword] = useState(false);
    const [showEditPassword, setShowEditPassword] = useState(false);

    // Form State Tambah
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [telepon, setTelepon] = useState("");
    const [role] = useState<"ADMIN_BENGKEL">("ADMIN_BENGKEL");

    // State Modal Edit
    const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
    const [editName, setEditName] = useState("");
    const [editEmail, setEditEmail] = useState("");
    const [editTelepon, setEditTelepon] = useState("");
    const [editPassword, setEditPassword] = useState("");
    const [isEditing, setIsEditing] = useState(false);

    // Fetch Users
    const fetchUsers = async () => {
        try {
            const res = await fetch("/api/pemilik/users");
            if (res.ok) {
                const data = await res.json();
                setUsers(data.data || []);
            }
        } catch (err) {
            console.error("Gagal memuat pengguna:", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Handler Tambah Admin
    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const res = await fetch("/api/pemilik/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password, telepon, role }),
            });

            const data = await res.json();

            if (res.ok) {
                alert("Akun Admin Bengkel berhasil dibuat!");
                setName("");
                setEmail("");
                setPassword("");
                setTelepon("");
                setShowPassword(false);
                fetchUsers();
            } else {
                alert(data.message || "Gagal membuat akun");
            }
        } catch (err) {
            alert("Terjadi kesalahan sistem");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Open Modal Edit
    const handleOpenEditModal = (user: UserItem) => {
        setSelectedUser(user);
        setEditName(user.name);
        setEditEmail(user.email);
        setEditTelepon(user.telepon || "");
        setEditPassword("");
        setShowEditPassword(false);
    };

    // Close Modal Edit
    const handleCloseEditModal = () => {
        setSelectedUser(null);
    };

    // Handler Save Edit
    const handleUpdateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) return;
        setIsEditing(true);

        try {
            const res = await fetch(`/api/pemilik/users/${selectedUser.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: editName,
                    email: editEmail,
                    telepon: editTelepon,
                    password: editPassword || undefined,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                alert("Data akun berhasil diperbarui!");
                handleCloseEditModal();
                fetchUsers();
            } else {
                alert(data.message || "Gagal memperbarui data akun");
            }
        } catch (err) {
            alert("Terjadi kesalahan saat memperbarui akun");
        } finally {
            setIsEditing(false);
        }
    };

    // Handler Toggle Block/Unblock
    const handleToggleBlock = async (user: UserItem) => {
        const nextBlockedState = !user.isBlocked;
        const actionText = nextBlockedState ? "memblokir" : "mengaktifkan kembali";

        if (!confirm(`Apakah Anda yakin ingin ${actionText} akun ${user.name}?`)) {
            return;
        }

        try {
            const res = await fetch(`/api/pemilik/users/${user.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isBlocked: nextBlockedState }),
            });

            const data = await res.json();

            if (res.ok) {
                alert(data.message || "Status blokir berhasil diperbarui");
                fetchUsers();
            } else {
                alert(data.message || "Gagal mengubah status blokir");
            }
        } catch (err) {
            alert("Terjadi kesalahan saat menguji status blokir");
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6 font-sans text-slate-800">
            {/* Header */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
                            <Users className="w-5 h-5" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Kelola Akun Admin Bengkel
                        </h2>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                        Atur daftar akun Administrator Bengkel yang memiliki akses kelola sistem.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form Tambah Pengguna */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm h-fit space-y-4">
                    <h3 className="font-bold text-slate-900 text-sm border-b pb-3 flex items-center gap-2">
                        <UserPlus className="w-4 h-4 text-indigo-600" />
                        <span>Tambah Admin Bengkel</span>
                    </h3>

                    <form onSubmit={handleAddUser} className="space-y-3 text-xs">
                        <div>
                            <label className="block text-slate-600 font-semibold mb-1">
                                Nama Lengkap
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-slate-600 font-semibold mb-1">
                                Email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-slate-600 font-semibold mb-1">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-3 py-2 pr-10 border rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-4 h-4" />
                                    ) : (
                                        <Eye className="w-4 h-4" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-slate-600 font-semibold mb-1">
                                Telepon (Opsional)
                            </label>
                            <input
                                type="text"
                                value={telepon}
                                onChange={(e) => setTelepon(e.target.value)}
                                className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-slate-600 font-semibold mb-1">
                                Hak Akses / Role
                            </label>
                            <input
                                type="text"
                                value="ADMIN_BENGKEL"
                                disabled
                                className="w-full px-3 py-2 border rounded-xl bg-slate-100 text-slate-500 font-bold cursor-not-allowed"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                            {isSubmitting ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <UserPlus className="w-4 h-4" />
                            )}
                            <span>{isSubmitting ? "Menyimpan..." : "Buat Akun Admin"}</span>
                        </button>
                    </form>
                </div>

                {/* Tabel Daftar Pengguna */}
                <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                    <h3 className="font-bold text-slate-900 text-sm border-b pb-3 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-indigo-600" />
                        <span>Daftar Admin Bengkel Terdaftar</span>
                    </h3>

                    {isLoading ? (
                        <div className="flex justify-center py-8 text-slate-400">
                            <Loader2 className="w-6 h-6 animate-spin" />
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs text-slate-600">
                                <thead className="bg-slate-50 text-slate-700 font-semibold uppercase border-b">
                                    <tr>
                                        <th className="p-3">Pengguna</th>
                                        <th className="p-3">Kontak</th>
                                        <th className="p-3">Status</th>
                                        <th className="p-3 text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {users.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="p-6 text-center text-slate-400"
                                            >
                                                Belum ada data admin.
                                            </td>
                                        </tr>
                                    ) : (
                                        users.map((u) => (
                                            <tr key={u.id} className="hover:bg-slate-50">
                                                <td className="p-3 font-semibold text-slate-900">
                                                    <div>{u.name}</div>
                                                    <div className="text-[11px] text-slate-400 font-normal">
                                                        {u.email}
                                                    </div>
                                                </td>
                                                <td className="p-3">{u.telepon || "-"}</td>
                                                <td className="p-3">
                                                    {u.isBlocked ? (
                                                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold border bg-rose-50 text-rose-700 border-rose-200 inline-flex items-center gap-1">
                                                            <Ban className="w-3 h-3" />
                                                            Diblokir
                                                        </span>
                                                    ) : (
                                                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold border bg-emerald-50 text-emerald-700 border-emerald-200 inline-flex items-center gap-1">
                                                            <CheckCircle2 className="w-3 h-3" />
                                                            Aktif
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-3">
                                                    <div className="flex items-center justify-center gap-2">
                                                        {/* Tombol Edit */}
                                                        <button
                                                            type="button"
                                                            onClick={() => handleOpenEditModal(u)}
                                                            title="Edit Pengguna"
                                                            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg border border-slate-200 transition-colors"
                                                        >
                                                            <Pencil className="w-3.5 h-3.5" />
                                                        </button>

                                                        {/* Tombol Block/Unblock */}
                                                        <button
                                                            type="button"
                                                            onClick={() => handleToggleBlock(u)}
                                                            title={
                                                                u.isBlocked
                                                                    ? "Aktifkan Akun"
                                                                    : "Blokir Akun"
                                                            }
                                                            className={`p-1.5 rounded-lg border transition-colors ${u.isBlocked
                                                                ? "text-emerald-600 hover:bg-emerald-50 border-emerald-200"
                                                                : "text-rose-600 hover:bg-rose-50 border-rose-200"
                                                                }`}
                                                        >
                                                            {u.isBlocked ? (
                                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                            ) : (
                                                                <Ban className="w-3.5 h-3.5" />
                                                            )}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Edit Pengguna */}
            {selectedUser && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                                <Pencil className="w-4 h-4 text-indigo-600" />
                                <span>Edit Data Admin</span>
                            </h3>
                            <button
                                type="button"
                                onClick={handleCloseEditModal}
                                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateUser} className="space-y-3 text-xs">
                            <div>
                                <label className="block text-slate-600 font-semibold mb-1">
                                    Nama Lengkap
                                </label>
                                <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-slate-600 font-semibold mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={editEmail}
                                    onChange={(e) => setEditEmail(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-slate-600 font-semibold mb-1">
                                    Telepon (Opsional)
                                </label>
                                <input
                                    type="text"
                                    value={editTelepon}
                                    onChange={(e) => setEditTelepon(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-600 font-semibold mb-1">
                                    Password Baru (Kosongkan jika tidak diubah)
                                </label>
                                <div className="relative">
                                    <input
                                        type={showEditPassword ? "text" : "password"}
                                        value={editPassword}
                                        onChange={(e) => setEditPassword(e.target.value)}
                                        placeholder="Kosongkan jika tidak diganti"
                                        className="w-full px-3 py-2 pr-10 border rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowEditPassword(!showEditPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    >
                                        {showEditPassword ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={handleCloseEditModal}
                                    className="flex-1 border border-slate-200 text-slate-600 py-2 rounded-xl font-semibold hover:bg-slate-50 transition-colors"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={isEditing}
                                    className="flex-1 bg-indigo-600 text-white py-2 rounded-xl font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                                >
                                    {isEditing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                    <span>{isEditing ? "Menyimpan..." : "Simpan Perubahan"}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}