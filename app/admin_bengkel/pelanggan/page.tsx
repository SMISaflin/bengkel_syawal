"use client";

import { useState, useMemo, useEffect } from "react";
import {
    FiPlus,
    FiPhone,
    FiDisc,
    FiUserCheck,
    FiMessageSquare,
    FiX,
    FiEdit2,
    FiTrash2,
    FiSearch,
    FiCheckCircle,
    FiChevronLeft,
    FiChevronRight,
    FiAlertTriangle,
    FiLoader,
    FiMapPin,
} from "react-icons/fi";

interface Pelanggan {
    id: number;
    nama: string;
    noHp?: string | null;
    alamat?: string | null;
    kendaraan?: string | null;
    plat_nomor?: string | null;
    transaksi?: any[];
}

export default function PelangganPage() {
    const [data, setData] = useState<Pelanggan[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    // State Modal & Toast
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPelanggan, setEditingPelanggan] = useState<Pelanggan | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Pelanggan | null>(null);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        nama: "",
        noHp: "",
        alamat: "",
        kendaraan: "",
        plat_nomor: "",
    });

    // 1. Fetch Data dari API Route (GET)
    const loadPelangganData = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/admin_bengkel/pelanggan");
            const result = await res.json();

            if (result.success && Array.isArray(result.data)) {
                setData(result.data);
            } else {
                showToast("Gagal memuat data pelanggan");
            }
        } catch (error) {
            console.error("Gagal mengambil data pelanggan:", error);
            showToast("Terjadi kesalahan koneksi saat memuat data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPelangganData();
    }, []);

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(null), 3000);
    };

    const filteredData = useMemo(() => {
        return data.filter(
            (item) =>
                item.nama.toLowerCase().includes(search.toLowerCase()) ||
                (item.plat_nomor && item.plat_nomor.toLowerCase().includes(search.toLowerCase())) ||
                (item.kendaraan && item.kendaraan.toLowerCase().includes(search.toLowerCase())) ||
                (item.noHp && item.noHp.includes(search))
        );
    }, [data, search]);

    const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
    const paginatedData = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredData.slice(start, start + itemsPerPage);
    }, [filteredData, currentPage]);

    const handleOpenModal = (pelanggan?: Pelanggan) => {
        if (pelanggan) {
            setEditingPelanggan(pelanggan);
            setFormData({
                nama: pelanggan.nama,
                noHp: pelanggan.noHp || "",
                alamat: pelanggan.alamat || "",
                kendaraan: pelanggan.kendaraan || "",
                plat_nomor: pelanggan.plat_nomor || "",
            });
        } else {
            setEditingPelanggan(null);
            setFormData({
                nama: "",
                noHp: "",
                alamat: "",
                kendaraan: "",
                plat_nomor: "",
            });
        }
        setIsModalOpen(true);
    };

    // 2. Simpan Data (POST untuk Tambah, PUT untuk Edit)
    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.nama) return;

        setSubmitting(true);
        try {
            const url = editingPelanggan
                ? `/api/admin_bengkel/pelanggan/${editingPelanggan.id}`
                : "/api/admin_bengkel/pelanggan";

            const method = editingPelanggan ? "PUT" : "POST";

            const res = await fetch(url, {
                method: method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const result = await res.json();

            if (res.ok && result.success) {
                showToast(editingPelanggan ? "Data berhasil diperbarui!" : "Pelanggan baru berhasil ditambahkan!");
                await loadPelangganData();
                setIsModalOpen(false);
            } else {
                showToast(result.message || "Gagal menyimpan data.");
            }
        } catch (error) {
            console.error("Error saving data:", error);
            showToast("Terjadi kesalahan sistem saat menyimpan.");
        } finally {
            setSubmitting(false);
        }
    };

    // 3. Hapus Data (DELETE)
    const handleDelete = async () => {
        if (!deleteTarget) return;

        setSubmitting(true);
        try {
            const res = await fetch(`/api/admin_bengkel/pelanggan/${deleteTarget.id}`, {
                method: "DELETE",
            });
            const result = await res.json();

            if (res.ok && result.success) {
                showToast("Data pelanggan berhasil dihapus.");
                await loadPelangganData();
            } else {
                showToast(result.message || "Gagal menghapus data.");
            }
        } catch (error) {
            console.error("Error deleting data:", error);
            showToast("Terjadi kesalahan sistem saat menghapus.");
        } finally {
            setSubmitting(false);
            setDeleteTarget(null);
        }
    };

    const getWaLink = (hp: string, nama: string) => {
        const formattedHp = hp.startsWith("0") ? "62" + hp.slice(1) : hp;
        const msg = encodeURIComponent(
            `Halo Bpk/Ibu ${nama}, Kendaraan anda sudah selesai di servis silakan ambil di bengkel yah!!!`
        );
        return `https://wa.me/${formattedHp}?text=${msg}`;
    };

    return (
        <div className="space-y-6 p-4 md:p-8 bg-slate-50/60 min-h-screen relative">
            {toastMessage && (
                <div className="fixed top-5 right-5 z-50 flex items-center gap-2.5 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl text-sm font-medium transition-all">
                    <FiCheckCircle className="text-emerald-400 text-lg" />
                    <span>{toastMessage}</span>
                </div>
            )}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Data Pelanggan
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Kelola data kontak dan riwayat kendaraan pelanggan.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-3 rounded-2xl bg-white border border-slate-200/80 px-4 py-2 shadow-2xs">
                        <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                            <FiUserCheck className="text-base" />
                        </div>
                        <div>
                            <div className="text-[11px] text-slate-400 font-medium">
                                Total Pelanggan
                            </div>
                            <div className="text-sm font-bold text-slate-800">
                                {data.length}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 md:p-5 border-b border-slate-100 bg-white">
                    <div className="relative w-full sm:w-80">
                        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setCurrentPage(1);
                            }}
                            placeholder="Cari nama, HP, kendaraan, plat..."
                            className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2 text-sm bg-slate-50/50 focus:bg-white focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/10 transition-all"
                        />
                        {search && (
                            <button
                                onClick={() => setSearch("")}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                                <FiX className="text-sm" />
                            </button>
                        )}
                    </div>

                    <button
                        onClick={() => handleOpenModal()}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 active:scale-[0.98] transition-all focus:outline-none cursor-pointer"
                    >
                        <FiPlus className="text-lg" />
                        <span>Tambah Pelanggan</span>
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/80 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-100">
                            <tr>
                                <th className="py-3 px-4 text-center font-semibold w-12">No</th>
                                <th className="py-3 px-4 font-semibold">Pelanggan</th>
                                <th className="py-3 px-4 font-semibold">Kontak & Alamat</th>
                                <th className="py-3 px-4 font-semibold">Kendaraan</th>
                                <th className="py-3 px-4 font-semibold">Plat Nomor</th>
                                <th className="py-3 px-4 text-right font-semibold w-24">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="py-16 text-center text-slate-400">
                                        <FiLoader className="mx-auto text-2xl animate-spin mb-2 text-slate-600" />
                                        <p className="text-xs">Memuat data dari database...</p>
                                    </td>
                                </tr>
                            ) : paginatedData.length > 0 ? (
                                paginatedData.map((row, index) => {
                                    const globalIndex =
                                        (currentPage - 1) * itemsPerPage + index + 1;
                                    return (
                                        <tr
                                            key={row.id}
                                            className="hover:bg-slate-50/60 transition-colors"
                                        >
                                            <td className="py-3 px-4 text-center text-xs font-semibold text-slate-400">
                                                {globalIndex}
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 font-bold text-sm border border-slate-200/60 shadow-2xs">
                                                        {row.nama.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="font-semibold text-slate-800">
                                                        {row.nama}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="space-y-1">
                                                    {row.noHp ? (
                                                        <div className="flex items-center gap-2 text-slate-600 font-medium">
                                                            <FiPhone className="text-slate-400 text-xs shrink-0" />
                                                            <span>{row.noHp}</span>
                                                            <a
                                                                href={getWaLink(row.noHp, row.nama)}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                title="Kirim Pesan WhatsApp"
                                                                className="inline-flex items-center justify-center h-6 w-6 rounded-md bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all shadow-2xs"
                                                            >
                                                                <FiMessageSquare className="text-xs" />
                                                            </a>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-slate-400 italic">Tanpa No. HP</span>
                                                    )}

                                                    {row.alamat && (
                                                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                            <FiMapPin className="text-slate-400 text-xs shrink-0" />
                                                            <span className="truncate max-w-[180px]">{row.alamat}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="space-y-0.5">
                                                    <span className="inline-flex items-center gap-1.5 text-slate-800 font-medium">
                                                        <FiDisc className="text-slate-400 text-xs" />
                                                        {row.kendaraan || "-"}
                                                    </span>
                                                    <div className="text-[11px] text-slate-400">
                                                        Riwayat:{" "}
                                                        <strong className="text-slate-600 font-semibold">
                                                            {row.transaksi?.length || 0} kali servis
                                                        </strong>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                {row.plat_nomor ? (
                                                    <span className="inline-block rounded-md bg-slate-900 text-slate-100 font-mono text-xs font-semibold px-2.5 py-1 tracking-wider shadow-2xs border border-slate-800">
                                                        {row.plat_nomor}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-slate-400 italic">-</span>
                                                )}
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button
                                                        onClick={() => handleOpenModal(row)}
                                                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                                                        title="Edit Pelanggan"
                                                    >
                                                        <FiEdit2 className="text-base" />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteTarget(row)}
                                                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                                        title="Hapus Pelanggan"
                                                    >
                                                        <FiTrash2 className="text-base" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={6} className="py-16 text-center text-slate-400">
                                        <FiSearch className="mx-auto text-3xl mb-2 opacity-40" />
                                        <p className="text-sm">
                                            Tidak ada data pelanggan yang cocok.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-4 py-3 md:px-6">
                    <div className="text-xs text-slate-500">
                        Menampilkan{" "}
                        <span className="font-semibold text-slate-700">
                            {filteredData.length > 0
                                ? (currentPage - 1) * itemsPerPage + 1
                                : 0}
                        </span>{" "}
                        sampai{" "}
                        <span className="font-semibold text-slate-700">
                            {Math.min(currentPage * itemsPerPage, filteredData.length)}
                        </span>{" "}
                        dari{" "}
                        <span className="font-semibold text-slate-700">
                            {filteredData.length}
                        </span>{" "}
                        pelanggan
                    </div>

                    <div className="flex items-center gap-1.5">
                        <button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((prev) => prev - 1)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                        >
                            <FiChevronLeft className="text-sm" />
                            <span>Sebelumnya</span>
                        </button>

                        <span className="text-xs font-semibold px-2 text-slate-600">
                            {currentPage} / {totalPages}
                        </span>

                        <button
                            disabled={currentPage >= totalPages}
                            onClick={() => setCurrentPage((prev) => prev + 1)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                        >
                            <span>Selanjutnya</span>
                            <FiChevronRight className="text-sm" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Modal Form Tambah/Edit */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-100">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                            <h3 className="text-base font-bold text-slate-900">
                                {editingPelanggan
                                    ? "Edit Data Pelanggan"
                                    : "Tambah Pelanggan Baru"}
                            </h3>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
                            >
                                <FiX className="text-xl" />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="space-y-4 pt-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                    Nama Lengkap *
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Contoh: Budi Santoso"
                                    value={formData.nama}
                                    onChange={(e) =>
                                        setFormData({ ...formData, nama: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/10 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                    No. HP / WhatsApp
                                </label>
                                <input
                                    type="text"
                                    placeholder="Contoh: 082246288643"
                                    value={formData.noHp}
                                    onChange={(e) =>
                                        setFormData({ ...formData, noHp: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/10 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                    Alamat
                                </label>
                                <input
                                    type="text"
                                    placeholder="Contoh: Jl. Ahmad Yani No. 12"
                                    value={formData.alamat}
                                    onChange={(e) =>
                                        setFormData({ ...formData, alamat: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/10 transition-all"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                        Kendaraan
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Honda Beat"
                                        value={formData.kendaraan}
                                        onChange={(e) =>
                                            setFormData({ ...formData, kendaraan: e.target.value })
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/10 transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                        Plat Nomor
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="B 1234 ABC"
                                        value={formData.plat_nomor}
                                        onChange={(e) =>
                                            setFormData({ ...formData, plat_nomor: e.target.value })
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm uppercase focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/10 transition-all"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
                                >
                                    {submitting && <FiLoader className="animate-spin text-sm" />}
                                    <span>{editingPelanggan ? "Simpan Perubahan" : "Tambah"}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Konfirmasi Hapus */}
            {deleteTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 backdrop-blur-xs p-4">
                    <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 mb-4">
                            <FiAlertTriangle className="text-xl" />
                        </div>
                        <h3 className="text-base font-bold text-slate-900 mb-1">
                            Hapus Pelanggan?
                        </h3>
                        <p className="text-xs text-slate-500 mb-6">
                            Apakah Anda yakin ingin menghapus data <strong>{deleteTarget.nama}</strong>? Tindakan ini tidak dapat dibatalkan.
                        </p>
                        <div className="flex items-center justify-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                className="w-full rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={handleDelete}
                                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
                            >
                                {submitting && <FiLoader className="animate-spin text-sm" />}
                                <span>Hapus</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}