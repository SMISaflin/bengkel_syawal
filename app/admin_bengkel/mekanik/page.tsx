"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    Wrench,
    Plus,
    Search,
    Edit2,
    Trash2,
    Phone,
    MapPin,
    Hash,
    User,
    X,
    Eye,
    Loader2,
} from "lucide-react";

// Tipe Data Mekanik
interface Mekanik {
    id: number;
    kode: string;
    nama: string;
    noHp?: string | null;
    alamat?: string | null;
    transaksi?: any[];
}

export default function MekanikPage() {
    const [mekanikList, setMekanikList] = useState<Mekanik[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // State Pencarian
    const [searchQuery, setSearchQuery] = useState("");

    // State Modal Control
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [selectedMekanik, setSelectedMekanik] = useState<Mekanik | null>(null);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        kode: "",
        nama: "",
        noHp: "",
        alamat: "",
    });

    // Fetch Data via API Route (GET)
    const fetchMekanik = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await fetch("/api/admin_bengkel/mekanik");
            const result = await res.json();

            if (!res.ok || !result.success) {
                throw new Error(result.error || "Gagal memuat data mekanik");
            }

            setMekanikList(result.data || []);
        } catch (err: any) {
            setError(err.message || "Terjadi kesalahan saat memuat data");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMekanik();
    }, [fetchMekanik]);

    // Filter pencarian
    const filteredMekanik = mekanikList.filter(
        (item) =>
            item.nama?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.kode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.noHp?.includes(searchQuery)
    );

    // Handler Tambah Data (POST)
    const handleOpenAdd = () => {
        setFormData({
            kode: `MEK-${String(mekanikList.length + 1).padStart(3, "0")}`,
            nama: "",
            noHp: "",
            alamat: "",
        });
        setIsAddOpen(true);
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setIsSubmitting(true);
            const res = await fetch("/api/admin_bengkel/mekanik", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const result = await res.json();

            if (!res.ok || !result.success) {
                alert(result.error || "Gagal menambahkan data mekanik");
                return;
            }

            await fetchMekanik();
            setIsAddOpen(false);
        } catch (err: any) {
            alert("Terjadi kesalahan sistem saat menyimpan data");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handler Edit Data (PUT)
    const handleOpenEdit = (mekanik: Mekanik) => {
        setSelectedMekanik(mekanik);
        setFormData({
            kode: mekanik.kode || "",
            nama: mekanik.nama || "",
            noHp: mekanik.noHp || "",
            alamat: mekanik.alamat || "",
        });
        setIsEditOpen(true);
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedMekanik) return;

        try {
            setIsSubmitting(true);
            const res = await fetch("/api/admin_bengkel/mekanik", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: selectedMekanik.id,
                    ...formData,
                }),
            });

            const result = await res.json();

            if (!res.ok || !result.success) {
                alert(result.error || "Gagal memperbarui data mekanik");
                return;
            }

            await fetchMekanik();
            setIsEditOpen(false);
            setSelectedMekanik(null);
        } catch (err: any) {
            alert("Terjadi kesalahan saat memperbarui data");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handler Hapus Data (DELETE)
    const handleDelete = async (id: number) => {
        if (!confirm("Apakah Anda yakin ingin menghapus data mekanik ini?")) return;

        try {
            const res = await fetch(`/api/admin_bengkel/mekanik?id=${id}`, {
                method: "DELETE",
            });

            const result = await res.json();

            if (!res.ok || !result.success) {
                alert(result.error || "Gagal menghapus mekanik");
                return;
            }

            await fetchMekanik();
        } catch (err: any) {
            alert("Terjadi kesalahan saat menghapus data");
        }
    };

    // Handler Detail
    const handleOpenDetail = (mekanik: Mekanik) => {
        setSelectedMekanik(mekanik);
        setIsDetailOpen(true);
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <div>
                    <div className="flex items-center gap-2 text-blue-600 mb-1">
                        <Wrench className="w-5 h-5" />
                        <span className="font-semibold text-sm tracking-wide uppercase">
                            Manajemen Bengkel
                        </span>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">Data Mekanik</h1>
                    <p className="text-sm text-gray-500">
                        Kelola daftar teknisi dan mekanik aktif
                    </p>
                </div>

                <button
                    onClick={handleOpenAdd}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg transition-all font-medium text-sm shadow-md hover:shadow-lg"
                >
                    <Plus className="w-4 h-4" />
                    Tambah Mekanik
                </button>
            </div>

            {/* Action Bar (Search & Counter) */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari Kode, Nama, atau No HP..."
                        className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                </div>
                <div className="text-sm text-gray-500 w-full sm:w-auto text-right">
                    Total Mekanik:{" "}
                    <span className="font-bold text-gray-800">
                        {filteredMekanik.length}
                    </span>
                </div>
            </div>

            {/* Table Data Mekanik */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50/80 text-gray-700 font-semibold border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4">Kode Mekanik</th>
                                <th className="px-6 py-4">Nama Lengkap</th>
                                <th className="px-6 py-4">No. HP</th>
                                <th className="px-6 py-4">Alamat</th>
                                <th className="px-6 py-4 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                                        <div className="flex items-center justify-center gap-2">
                                            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                                            <span>Memuat data mekanik...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-red-500">
                                        {error}
                                    </td>
                                </tr>
                            ) : filteredMekanik.length > 0 ? (
                                filteredMekanik.map((mekanik) => (
                                    <tr
                                        key={mekanik.id}
                                        className="hover:bg-gray-50/50 transition-colors"
                                    >
                                        <td className="px-6 py-4 font-mono font-medium text-blue-600">
                                            {mekanik.kode}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-800">
                                            {mekanik.nama}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {mekanik.noHp || "-"}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 max-w-xs truncate">
                                            {mekanik.alamat || "-"}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => handleOpenDetail(mekanik)}
                                                    className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                                    title="Detail"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleOpenEdit(mekanik)}
                                                    className="p-1.5 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(mekanik.id)}
                                                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                                    title="Hapus"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-6 py-12 text-center text-gray-400"
                                    >
                                        Tidak ada data mekanik ditemukan.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- MODAL TAMBAH MEKANIK --- */}
            {isAddOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-150">
                        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
                            <h3 className="font-bold text-gray-800">Tambah Mekanik Baru</h3>
                            <button
                                onClick={() => setIsAddOpen(false)}
                                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleCreate} className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                    Kode Mekanik
                                </label>
                                <div className="relative">
                                    <Hash className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        required
                                        value={formData.kode}
                                        onChange={(e) =>
                                            setFormData({ ...formData, kode: e.target.value })
                                        }
                                        placeholder="Contoh: MEK-001"
                                        className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                    Nama Lengkap
                                </label>
                                <div className="relative">
                                    <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        required
                                        value={formData.nama}
                                        onChange={(e) =>
                                            setFormData({ ...formData, nama: e.target.value })
                                        }
                                        placeholder="Nama mekanik..."
                                        className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                    No. Handphone
                                </label>
                                <div className="relative">
                                    <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="tel"
                                        value={formData.noHp}
                                        onChange={(e) =>
                                            setFormData({ ...formData, noHp: e.target.value })
                                        }
                                        placeholder="08123456789..."
                                        className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                    Alamat
                                </label>
                                <div className="relative">
                                    <MapPin className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                                    <textarea
                                        rows={3}
                                        value={formData.alamat}
                                        onChange={(e) =>
                                            setFormData({ ...formData, alamat: e.target.value })
                                        }
                                        placeholder="Alamat tempat tinggal..."
                                        className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsAddOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2"
                                >
                                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                                    Simpan Data
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- MODAL EDIT MEKANIK --- */}
            {isEditOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-150">
                        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
                            <h3 className="font-bold text-gray-800">Edit Data Mekanik</h3>
                            <button
                                onClick={() => setIsEditOpen(false)}
                                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleUpdate} className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                    Kode Mekanik
                                </label>
                                <div className="relative">
                                    <Hash className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        required
                                        value={formData.kode}
                                        onChange={(e) =>
                                            setFormData({ ...formData, kode: e.target.value })
                                        }
                                        className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                    Nama Lengkap
                                </label>
                                <div className="relative">
                                    <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        required
                                        value={formData.nama}
                                        onChange={(e) =>
                                            setFormData({ ...formData, nama: e.target.value })
                                        }
                                        className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                    No. Handphone
                                </label>
                                <div className="relative">
                                    <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="tel"
                                        value={formData.noHp}
                                        onChange={(e) =>
                                            setFormData({ ...formData, noHp: e.target.value })
                                        }
                                        className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                                    Alamat
                                </label>
                                <div className="relative">
                                    <MapPin className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                                    <textarea
                                        rows={3}
                                        value={formData.alamat}
                                        onChange={(e) =>
                                            setFormData({ ...formData, alamat: e.target.value })
                                        }
                                        className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsEditOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2"
                                >
                                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                                    Simpan Perubahan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- MODAL DETAIL MEKANIK --- */}
            {isDetailOpen && selectedMekanik && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-150">
                        <div className="bg-blue-600 p-6 text-white text-center relative">
                            <button
                                onClick={() => setIsDetailOpen(false)}
                                className="absolute top-4 right-4 text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10"
                            >
                                <X className="w-5 h-5" />
                            </button>
                            <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-3">
                                <User className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-xl font-bold">{selectedMekanik.nama}</h3>
                            <span className="inline-block bg-white/20 text-xs px-2.5 py-1 rounded-full mt-1 font-mono">
                                {selectedMekanik.kode}
                            </span>
                        </div>
                        <div className="p-6 space-y-4 text-sm">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                    <Phone className="w-4 h-4" />
                                </div>
                                <div>
                                    <div className="text-xs text-gray-400">No. Handphone</div>
                                    <div className="font-medium text-gray-800">
                                        {selectedMekanik.noHp || "Tidak diisi"}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg mt-0.5">
                                    <MapPin className="w-4 h-4" />
                                </div>
                                <div>
                                    <div className="text-xs text-gray-400">Alamat</div>
                                    <div className="font-medium text-gray-800">
                                        {selectedMekanik.alamat || "Tidak diisi"}
                                    </div>
                                </div>
                            </div>
                            {selectedMekanik.transaksi && (
                                <div className="pt-2 border-t border-gray-100 text-xs text-gray-500">
                                    Total Transaksi Terkait:{" "}
                                    <span className="font-semibold text-gray-700">
                                        {selectedMekanik.transaksi.length} transaksi
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}