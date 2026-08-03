"use client";

import React, { useState, useEffect } from "react";
import {
    FiPlus,
    FiSearch,
    FiEdit,
    FiTrash2,
    FiDownload,
    FiPrinter,
    FiRefreshCw,
    FiX,
    FiChevronLeft,
    FiChevronRight,
    FiTool,
    FiLoader,
} from "react-icons/fi";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface JasaServis {
    id: number;
    kode: string;
    nama: string;
    kategori: string | null;
    estimasi: string | null;
    harga: number;
}

export default function JasaServisPage() {
    // State Utama
    const [data, setData] = useState<JasaServis[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [search, setSearch] = useState("");
    const [kategoriFilter, setKategoriFilter] = useState("Semua");

    // State Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    // State Modal (Tambah / Edit)
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<JasaServis | null>(null);
    const [formData, setFormData] = useState({
        kode: "",
        nama: "",
        kategori: "Perawatan Rutin",
        estimasi: "",
        harga: 0,
    });

    // State Modal Konfirmasi Hapus
    const [deleteId, setDeleteId] = useState<number | null>(null);

    // Helper Format Rupiah
    const rupiah = (nominal: number) =>
        "Rp " + new Intl.NumberFormat("id-ID").format(nominal);

    // 1. FETCH DATA DARI DATABASE (GET)
    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/admin_bengkel/jasa_servis");

            const contentType = res.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                throw new Error("Respon server bukan JSON. Periksa endpoint API.");
            }

            const result = await res.json();

            if (res.ok && result.success && Array.isArray(result.data)) {
                setData(result.data);
            } else {
                setData([]);
            }
        } catch (err: any) {
            console.error("Fetch Error:", err);
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Filter Data Safe Check
    const safeData = Array.isArray(data) ? data : [];

    const filteredData = safeData.filter((item) => {
        const query = search.toLowerCase().trim();
        const matchesSearch =
            query === "" ||
            item.nama?.toLowerCase().includes(query) ||
            item.kode?.toLowerCase().includes(query) ||
            item.kategori?.toLowerCase().includes(query) ||
            item.harga?.toString().includes(query);

        const matchesKategori =
            kategoriFilter === "Semua" || item.kategori === kategoriFilter;

        return matchesSearch && matchesKategori;
    });

    // Pagination Logic
    const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedData = filteredData.slice(
        startIndex,
        startIndex + itemsPerPage
    );

    // Dynamic Kategori List untuk Filter
    const categories = [
        "Semua",
        ...Array.from(
            new Set(safeData.map((item) => item.kategori).filter(Boolean) as string[])
        ),
    ];

    // ----------------------------------------------------
    // FITUR EXPORT EXCEL (Formatted & Clean)
    // ----------------------------------------------------
    const handleExportExcel = () => {
        if (filteredData.length === 0) {
            alert("Tidak ada data untuk diexport!");
            return;
        }

        const excelData = filteredData.map((item, index) => ({
            "No": index + 1,
            "Kode Jasa": item.kode,
            "Nama Jasa Servis": item.nama,
            "Kategori": item.kategori || "-",
            "Estimasi Waktu": item.estimasi || "-",
            "Harga (IDR)": item.harga,
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // Atur lebar kolom otomatis
        worksheet["!cols"] = [
            { wch: 6 },  // No
            { wch: 15 }, // Kode Jasa
            { wch: 30 }, // Nama Jasa Servis
            { wch: 20 }, // Kategori
            { wch: 18 }, // Estimasi Waktu
            { wch: 18 }, // Harga
        ];

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Daftar Jasa Servis");

        const dateStr = new Date().toISOString().split("T")[0];
        XLSX.writeFile(workbook, `Daftar_Jasa_Servis_${dateStr}.xlsx`);
    };

    // ----------------------------------------------------
    // FITUR CETAK / EXPORT PDF (Styling Rapi & Header Resmi)
    // ----------------------------------------------------
    const handleExportPDF = () => {
        if (filteredData.length === 0) {
            alert("Tidak ada data untuk dicetak!");
            return;
        }

        const doc = new jsPDF();
        const today = new Date().toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });

        // Header Dokumen
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("LAPORAN DAFTAR JASA SERVIS BENGKEL", 14, 18);

        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100);
        doc.text(`Tanggal Cetak: ${today} | Filter Kategori: ${kategoriFilter}`, 14, 25);

        // Garis Pembatas Header
        doc.setDrawColor(200);
        doc.setLineWidth(0.5);
        doc.line(14, 28, 196, 28);

        // Data Tabel PDF
        const tableBody = filteredData.map((item, index) => [
            index + 1,
            item.kode,
            item.nama,
            item.kategori || "-",
            item.estimasi || "-",
            rupiah(item.harga),
        ]);

        autoTable(doc, {
            startY: 32,
            head: [["No", "Kode", "Nama Jasa Servis", "Kategori", "Estimasi Waktu", "Harga"]],
            body: tableBody,
            theme: "grid",
            headStyles: {
                fillColor: [37, 99, 235], // Blue Header
                textColor: [255, 255, 255],
                fontStyle: "bold",
                halign: "center",
            },
            columnStyles: {
                0: { halign: "center", cellWidth: 12 },
                1: { cellWidth: 25 },
                2: { cellWidth: 60 },
                3: { cellWidth: 35 },
                4: { cellWidth: 30 },
                5: { halign: "right", cellWidth: 30 },
            },
            styles: {
                fontSize: 9,
                cellPadding: 3,
            },
            alternateRowStyles: {
                fillColor: [248, 250, 252],
            },
        });

        const dateStr = new Date().toISOString().split("T")[0];
        doc.save(`Laporan_Jasa_Servis_${dateStr}.pdf`);
    };

    // Handler Open Modal
    const handleOpenAddModal = () => {
        setEditingItem(null);
        setFormData({
            kode: `JSA-00${safeData.length + 1}`,
            nama: "",
            kategori: "Perawatan Rutin",
            estimasi: "30 Menit",
            harga: 0,
        });
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (item: JasaServis) => {
        setEditingItem(item);
        setFormData({
            kode: item.kode,
            nama: item.nama,
            kategori: item.kategori || "Perawatan Rutin",
            estimasi: item.estimasi || "",
            harga: item.harga,
        });
        setIsModalOpen(true);
    };

    // 2. SUBMIT FORM (CREATE & UPDATE KE DATABASE)
    const handleSubmitForm = async (e: React.FormEvent) => {
        e.preventDefault();

        const payload = {
            kode: formData.kode,
            nama: formData.nama,
            kategori: formData.kategori,
            estimasi: formData.estimasi,
            harga: Number(formData.harga),
        };

        try {
            const isEdit = Boolean(editingItem);
            const url = isEdit
                ? `/api/admin_bengkel/jasa_servis/${editingItem?.id}`
                : "/api/admin_bengkel/jasa_servis";

            const res = await fetch(url, {
                method: isEdit ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const contentType = res.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                throw new Error("Server mengembalikan respon yang tidak valid.");
            }

            const result = await res.json();

            if (!res.ok || !result.success) {
                throw new Error(result.message || "Gagal menyimpan data.");
            }

            setIsModalOpen(false);
            fetchData();
        } catch (err: any) {
            console.error("Submit Error:", err);
            alert(err.message || "Terjadi kesalahan saat menyimpan data.");
        }
    };

    // 3. DELETE DATA DARI DATABASE
    const handleDelete = async () => {
        if (deleteId === null) return;
        try {
            const res = await fetch(`/api/admin_bengkel/jasa_servis/${deleteId}`, {
                method: "DELETE",
            });
            const result = await res.json();

            if (!res.ok || !result.success) {
                throw new Error(result.message || "Gagal menghapus data.");
            }

            setDeleteId(null);
            fetchData();
        } catch (err: any) {
            console.error("Delete Error:", err);
            alert(err.message || "Terjadi kesalahan saat menghapus data.");
        }
    };

    const handleReset = () => {
        setSearch("");
        setKategoriFilter("Semua");
        setCurrentPage(1);
        fetchData();
    };

    // Calculations untuk Summary Cards
    const totalLayanan = filteredData.length;

    return (
        <div className="w-full min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8 space-y-6">
            {/* Header Utama */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                            Daftar Layanan & Jasa Servis
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                            Kelola daftar pengerjaan servis, estimasi durasi, kategorisasi, dan struktur harga bengkel.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={handleReset}
                            className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-sm font-medium transition text-slate-700 cursor-pointer"
                        >
                            <FiRefreshCw className="w-4 h-4" /> Refresh
                        </button>
                        <button
                            type="button"
                            onClick={handleExportExcel}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors shadow-xs flex items-center gap-2 cursor-pointer"
                        >
                            <FiDownload className="w-4 h-4" /> Export Excel
                        </button>
                        <button
                            type="button"
                            onClick={handleExportPDF}
                            className="bg-rose-600 hover:bg-rose-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors shadow-xs flex items-center gap-2 cursor-pointer"
                        >
                            <FiPrinter className="w-4 h-4" /> Cetak PDF
                        </button>
                    </div>
                </div>

                {/* Toolbar Search & Filter */}
                <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
                    <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
                        <div className="relative flex-1 min-w-[200px]">
                            <FiSearch className="absolute left-3 top-3 text-slate-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Cari kode, nama jasa, atau kategori..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full pl-9 pr-3 py-2 border border-slate-300 bg-white rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                        </div>

                        <div className="w-full sm:w-auto min-w-[160px]">
                            <select
                                value={kategoriFilter}
                                onChange={(e) => {
                                    setKategoriFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full border border-slate-300 bg-white rounded-lg px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
                            >
                                {categories.map((cat, idx) => (
                                    <option key={idx} value={cat}>
                                        {cat === "Semua" ? "Semua Kategori" : cat}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleOpenAddModal}
                        className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition shadow-xs cursor-pointer w-full sm:w-auto"
                    >
                        <FiPlus className="w-4 h-4" />
                        Tambah Jasa Servis
                    </button>
                </div>
            </div>

            {/* Summary Card */}
            <div className="grid grid-cols-1 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold text-slate-500 mb-1">
                            Total Jenis Layanan
                        </p>
                        <p className="text-2xl font-bold text-slate-800">{totalLayanan} Jenis</p>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
                        <FiTool className="w-6 h-6" />
                    </div>
                </div>
            </div>

            {/* Data Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                <th className="py-3.5 px-4 w-12 text-center">No</th>
                                <th className="py-3.5 px-4">Kode</th>
                                <th className="py-3.5 px-4">Nama Jasa Servis</th>
                                <th className="py-3.5 px-4">Kategori</th>
                                <th className="py-3.5 px-4">Estimasi Waktu</th>
                                <th className="py-3.5 px-4 text-right">Harga</th>
                                <th className="py-3.5 px-4 text-center w-28">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-slate-500">
                                        <div className="flex items-center justify-center gap-2">
                                            <FiLoader className="w-5 h-5 animate-spin text-blue-600" />
                                            <span>Memuat data dari database...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedData.length > 0 ? (
                                paginatedData.map((row, index) => (
                                    <tr
                                        key={row.id}
                                        className="hover:bg-slate-50/70 transition-colors"
                                    >
                                        <td className="py-3.5 px-4 text-center font-medium text-slate-500">
                                            {startIndex + index + 1}
                                        </td>
                                        <td className="py-3.5 px-4 font-semibold text-slate-800">
                                            {row.kode}
                                        </td>
                                        <td className="py-3.5 px-4 font-medium text-slate-800">
                                            {row.nama}
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md text-xs font-medium">
                                                {row.kategori || "-"}
                                            </span>
                                        </td>
                                        <td className="py-3.5 px-4 text-slate-600">
                                            <span className="inline-flex items-center gap-1.5">
                                                {row.estimasi || "-"}
                                            </span>
                                        </td>
                                        <td className="py-3.5 px-4 text-right font-semibold text-emerald-600">
                                            {rupiah(row.harga || 0)}
                                        </td>
                                        <td className="py-3.5 px-4 text-center">
                                            <div className="flex items-center justify-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenEditModal(row)}
                                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                                                    title="Edit Data"
                                                >
                                                    <FiEdit className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteId(row.id)}
                                                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                                    title="Hapus Data"
                                                >
                                                    <FiTrash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-slate-400">
                                        Tidak ada layanan jasa servis yang ditemukan.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-100 text-sm text-slate-500">
                    <div>
                        Menampilkan{" "}
                        <span className="font-semibold text-slate-800">
                            {paginatedData.length}
                        </span>{" "}
                        dari{" "}
                        <span className="font-semibold text-slate-800">
                            {filteredData.length}
                        </span>{" "}
                        data
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((prev) => prev - 1)}
                            className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition"
                        >
                            <FiChevronLeft className="w-4 h-4" />
                        </button>
                        <span className="text-xs font-semibold px-3 py-1 bg-slate-100 rounded-md text-slate-700">
                            {currentPage} / {totalPages}
                        </span>
                        <button
                            type="button"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage((prev) => prev + 1)}
                            className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition"
                        >
                            <FiChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Modal Form (Tambah / Edit) */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                            <h3 className="text-lg font-bold text-slate-800">
                                {editingItem ? "Edit Jasa Servis" : "Tambah Jasa Servis Baru"}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
                            >
                                <FiX className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitForm} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                                        Kode Jasa <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.kode}
                                        onChange={(e) =>
                                            setFormData({ ...formData, kode: e.target.value })
                                        }
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                                        Kategori
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="misal: Perawatan Rutin"
                                        value={formData.kategori}
                                        onChange={(e) =>
                                            setFormData({ ...formData, kategori: e.target.value })
                                        }
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">
                                    Nama Jasa Servis <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="misal: Tune Up Injeksi"
                                    value={formData.nama}
                                    onChange={(e) =>
                                        setFormData({ ...formData, nama: e.target.value })
                                    }
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                                        Estimasi Waktu
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="misal: 30 Menit"
                                        value={formData.estimasi}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                estimasi: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                                        Harga (Rp) <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min={0}
                                        value={formData.harga}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                harga: Number(e.target.value),
                                            })
                                        }
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium transition cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition shadow-xs cursor-pointer"
                                >
                                    {editingItem ? "Simpan Perubahan" : "Tambah Jasa"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Konfirmasi Hapus */}
            {deleteId !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-sm p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
                        <h3 className="text-lg font-bold text-slate-800">
                            Hapus Jasa Servis
                        </h3>
                        <p className="text-sm text-slate-600">
                            Apakah Anda yakin ingin menghapus jasa servis ini? Tindakan ini tidak dapat dibatalkan.
                        </p>
                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setDeleteId(null)}
                                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium transition cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleDelete}
                                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition shadow-xs cursor-pointer"
                            >
                                Hapus
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}