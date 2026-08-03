"use client";

import React, { useState, useEffect, useCallback } from "react";
import * as XLSX from "xlsx";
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
    FiPackage,
    FiDollarSign,
    FiAlertTriangle,
    FiLoader,
} from "react-icons/fi";

interface Sparepart {
    id: number;
    kode: string;
    kategori: string;
    merek: string;
    hargaJual: number;
    stok: number;
}

export default function SparepartPage() {
    // State Data & Status API
    const [data, setData] = useState<Sparepart[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState<boolean>(false);

    // State Filter & Pagination
    const [search, setSearch] = useState("");
    const [stokFilter, setStokFilter] = useState("Semua"); // 'Semua' | 'Rendah' | 'Aman'
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    // State Modal (Tambah / Edit)
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Sparepart | null>(null);
    const [formData, setFormData] = useState({
        kode: "",
        kategori: "",
        merek: "",
        hargaJual: 0,
        stok: 0,
    });

    // State Modal Konfirmasi Hapus
    const [deleteId, setDeleteId] = useState<number | null>(null);

    // Helper Format Rupiah
    const rupiah = (nominal: number) =>
        "Rp " + new Intl.NumberFormat("id-ID").format(nominal);

    const fetchSpareparts = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("/api/admin_bengkel/sparepart");
            if (!res.ok) throw new Error("Gagal mengambil data sparepart.");

            const result = await res.json();

            if (Array.isArray(result)) {
                setData(result);
            } else if (Array.isArray(result.data)) {
                setData(result.data);
            } else {
                setData([]);
                setError("Format data dari server tidak valid.");
            }
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Terjadi kesalahan server");
            setData([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSpareparts();
    }, [fetchSpareparts]);

    // Filter & Search Logic
    const filteredData = data.filter((item) => {
        const query = search.toLowerCase().trim();
        const matchesSearch =
            query === "" ||
            item.kode.toLowerCase().includes(query) ||
            item.kategori.toLowerCase().includes(query) ||
            item.merek.toLowerCase().includes(query) ||
            item.hargaJual.toString().includes(query) ||
            item.stok.toString().includes(query);

        let matchesStok = true;
        if (stokFilter === "Rendah") matchesStok = item.stok < 10;
        if (stokFilter === "Aman") matchesStok = item.stok >= 10;

        return matchesSearch && matchesStok;
    });

    // Pagination Logic
    const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedData = filteredData.slice(
        startIndex,
        startIndex + itemsPerPage
    );

    // Modal Handlers
    const handleOpenAddModal = () => {
        setEditingItem(null);
        setFormData({
            kode: `SPR${String(data.length + 1).padStart(3, "0")}`,
            kategori: "",
            merek: "",
            hargaJual: 0,
            stok: 0,
        });
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (item: Sparepart) => {
        setEditingItem(item);
        setFormData({
            kode: item.kode,
            kategori: item.kategori,
            merek: item.merek,
            hargaJual: item.hargaJual,
            stok: item.stok,
        });
        setIsModalOpen(true);
    };

    // Submit Form (Create / Update API)
    const handleSubmitForm = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            if (editingItem) {
                const res = await fetch(`/api/admin_bengkel/sparepart/${editingItem.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData),
                });
                if (!res.ok) throw new Error("Gagal memperbarui data.");
            } else {
                const res = await fetch("/api/admin_bengkel/sparepart", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData),
                });
                if (!res.ok) throw new Error("Gagal menambah data baru.");
            }

            await fetchSpareparts();
            setIsModalOpen(false);
        } catch (err: unknown) {
            alert(err instanceof Error ? err.message : "Terjadi kesalahan.");
        } finally {
            setSubmitting(false);
        }
    };

    // Delete Data via API
    const handleDelete = async () => {
        if (deleteId === null) return;
        setSubmitting(true);

        try {
            const res = await fetch(`/api/admin_bengkel/sparepart/${deleteId}`, {
                method: "DELETE",
            });
            if (!res.ok) throw new Error("Gagal menghapus data.");

            await fetchSpareparts();
            setDeleteId(null);
        } catch (err: unknown) {
            alert(err instanceof Error ? err.message : "Gagal menghapus data.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleRefresh = () => {
        setSearch("");
        setStokFilter("Semua");
        setCurrentPage(1);
        fetchSpareparts();
    };

    // Summary Stats
    const totalStok = filteredData.reduce((acc, curr) => acc + curr.stok, 0);
    const stokRendahCount = filteredData.filter((item) => item.stok < 10).length;

    // ==========================================
    // 📊 FUNGSI EXPORT EXCEL
    // ==========================================
    const handleExportExcel = () => {
        const exportArray = filteredData.map((item, index) => ({
            No: index + 1,
            "Kode Sparepart": item.kode,
            Kategori: item.kategori,
            Merek: item.merek,
            "Harga Jual (Rp)": item.hargaJual,
            "Stok (Unit)": item.stok,
            Status: item.stok < 10 ? "Stok Kritis" : "Stok Aman",
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportArray);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Data Sparepart");

        // Format Lebar Kolom
        worksheet["!cols"] = [
            { wch: 5 },  // No
            { wch: 15 }, // Kode
            { wch: 20 }, // Kategori
            { wch: 20 }, // Merek
            { wch: 15 }, // Harga Jual
            { wch: 10 }, // Stok
            { wch: 15 }, // Status
        ];

        XLSX.writeFile(workbook, `Laporan_Sparepart_Barakati_${new Date().toISOString().slice(0, 10)}.xlsx`);
    };

    // ==========================================
    // 🖨️ FUNGSI CETAK / EXPORT PDF (HTML PRINT WINDOW)
    // ==========================================
    const handlePrintPDF = () => {
        const printWindow = window.open("", "_blank");
        if (!printWindow) return;

        const tableRows = filteredData
            .map(
                (item, index) => `
                <tr>
                    <td style="text-align:center; padding: 6px; border: 1px solid #cbd5e1;">${index + 1}</td>
                    <td style="text-align:center; padding: 6px; border: 1px solid #cbd5e1; font-weight: bold;">${item.kode}</td>
                    <td style="padding: 6px; border: 1px solid #cbd5e1;">${item.kategori}</td>
                    <td style="padding: 6px; border: 1px solid #cbd5e1;">${item.merek}</td>
                    <td style="text-align:right; padding: 6px; border: 1px solid #cbd5e1; font-weight: bold; color: #059669;">${rupiah(item.hargaJual)}</td>
                    <td style="text-align:center; padding: 6px; border: 1px solid #cbd5e1; ${item.stok < 10 ? "background-color: #ffe4e6; color: #991b1b; font-weight: bold;" : ""}">
                        ${item.stok}
                    </td>
                </tr>
            `
            )
            .join("");

        const todayStr = new Date().toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });

        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Laporan Sparepart - Bengkel Syawal</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; color: #1e293b; }
                    .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #1e293b; padding-bottom: 12px; margin-bottom: 16px; }
                    .brand { display: flex; align-items: center; gap: 12px; }
                    .logo-box { width: 42px; height: 42px; background-color: #2563eb; color: #fff; font-size: 20px; font-weight: bold; display: flex; align-items: center; justify-content: center; border-radius: 8px; }
                    .brand-title { font-size: 18px; font-weight: bold; color: #0f172a; margin: 0; }
                    .brand-sub { font-size: 11px; color: #64748b; margin: 0; }
                    .doc-info { text-align: right; }
                    .doc-info h2 { font-size: 14px; margin: 0; color: #2563eb; }
                    .doc-info p { font-size: 10px; color: #64748b; margin: 2px 0 0 0; }
                    
                    .summary { display: flex; gap: 10px; margin-bottom: 16px; }
                    .card { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; padding: 8px 12px; border-radius: 6px; }
                    .card-label { font-size: 9px; text-transform: uppercase; color: #64748b; font-weight: bold; }
                    .card-val { font-size: 14px; font-weight: bold; color: #0f172a; }

                    table { width: 100%; border-collapse: collapse; font-size: 11px; }
                    th { background-color: #1e293b; color: white; padding: 8px 6px; text-transform: uppercase; border: 1px solid #1e293b; }
                    
                    .footer-sign { margin-top: 40px; display: flex; justify-content: flex-end; }
                    .sign-box { text-align: center; font-size: 11px; width: 200px; }
                    .sign-space { height: 50px; }
                    
                    @media print {
                        body { margin: 0; }
                        @page { size: A4 portrait; margin: 12mm; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="brand">
                        <div class="logo-box">B</div>
                        <div>
                            <p class="brand-title">BENGKEL SYAWAL</p>
                            <p class="brand-sub">Data Sparepart Bengkel</p>
                        </div>
                    </div>
                    <div class="doc-info">
                        <h2>LAPORAN DATA SPAREPART</h2>
                        <p>Tanggal: ${todayStr}</p>
                    </div>
                </div>

                <div class="summary">
                    <div class="card">
                        <div class="card-label">Total Jenis Sparepart</div>
                        <div class="card-val">${filteredData.length} Item</div>
                    </div>
                    <div class="card">
                        <div class="card-label">Total Stok Unit</div>
                        <div class="card-val" style="color: #059669;">${totalStok} Unit</div>
                    </div>
                    <div class="card">
                        <div class="card-label">Stok Kritis (&lt; 10)</div>
                        <div class="card-val" style="color: #d97706;">${stokRendahCount} Item</div>
                    </div>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th style="width: 5%;">No</th>
                            <th style="width: 20%;">Kode</th>
                            <th style="width: 25%;">Kategori</th>
                            <th style="width: 25%;">Merek</th>
                            <th style="width: 15%; text-align: right;">Harga Jual</th>
                            <th style="width: 10%;">Stok</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>

                <div class="footer-sign">
                    <div class="sign-box">
                        <p>Dicetak Oleh,</p>
                        <div class="sign-space"></div>
                        <p><strong>( Admin Bengkel Barakati )</strong></p>
                    </div>
                </div>

                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(function() { window.close(); }, 500);
                    };
                </script>
            </body>
            </html>
        `;

        printWindow.document.write(htmlContent);
        printWindow.document.close();
    };

    return (
        <div className="w-full min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8 space-y-6">
            {/* Header Utama & Tombol Ekspor */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-xs">
                            B
                        </div>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                                Manajemen Data Sparepart — Barakati
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                                Kelola stok barang, merk, tipe kendaraan, serta inventaris bengkel secara terpadu.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={handleRefresh}
                            className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-sm font-medium transition text-slate-700 cursor-pointer"
                        >
                            <FiRefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Reset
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
                            onClick={handlePrintPDF}
                            className="bg-rose-600 hover:bg-rose-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors shadow-xs flex items-center gap-2 cursor-pointer"
                        >
                            <FiPrinter className="w-4 h-4" /> Cetak PDF
                        </button>
                    </div>
                </div>

                {/* Filter, Search & Tambah Data */}
                <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
                    <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
                        <div className="relative flex-1 min-w-[200px]">
                            <FiSearch className="absolute left-3 top-3 text-slate-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Cari kode, kategori, merk, harga, stok..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full pl-9 pr-3 py-2 border border-slate-300 bg-white rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                        </div>

                        <div className="w-full sm:w-auto min-w-[140px]">
                            <select
                                value={stokFilter}
                                onChange={(e) => {
                                    setStokFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full border border-slate-300 bg-white rounded-lg px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
                            >
                                <option value="Semua">Semua Stok</option>
                                <option value="Aman">Stok Aman (≥ 10)</option>
                                <option value="Rendah">Stok Kritis (&lt; 10)</option>
                            </select>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleOpenAddModal}
                        className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition shadow-xs cursor-pointer w-full sm:w-auto"
                    >
                        <FiPlus className="w-4 h-4" /> Tambah Sparepart
                    </button>
                </div>
            </div>

            {/* Ringkasan Informasi Stat */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold text-slate-500 mb-1">Total Jenis Sparepart</p>
                        <p className="text-2xl font-bold text-slate-800">{filteredData.length} Item</p>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
                        <FiPackage className="w-6 h-6" />
                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold text-slate-500 mb-1">Total Unit Stok</p>
                        <p className="text-2xl font-bold text-emerald-600">{totalStok} Unit</p>
                    </div>
                    <div className="bg-emerald-50 p-3 rounded-lg text-emerald-600">
                        <FiDollarSign className="w-6 h-6" />
                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold text-slate-500 mb-1">Stok Menipis (&lt; 10)</p>
                        <p className="text-2xl font-bold text-amber-600">{stokRendahCount} Item</p>
                    </div>
                    <div className="bg-amber-50 p-3 rounded-lg text-amber-600">
                        <FiAlertTriangle className="w-6 h-6" />
                    </div>
                </div>
            </div>

            {/* Tabel Data Sparepart */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                {error && (
                    <div className="p-4 bg-rose-50 border-b border-rose-100 text-rose-700 text-sm flex items-center gap-2">
                        <FiAlertTriangle /> {error}
                    </div>
                )}

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                <th className="py-3.5 px-4 w-12">No</th>
                                <th className="py-3.5 px-4">Kode</th>
                                <th className="py-3.5 px-4">Kategori</th>
                                <th className="py-3.5 px-4">Merek</th>
                                <th className="py-3.5 px-4 text-right">Harga Jual</th>
                                <th className="py-3.5 px-4 text-center">Stok</th>
                                <th className="py-3.5 px-4 text-center w-28">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-slate-500">
                                        <div className="flex justify-center items-center gap-2">
                                            <FiLoader className="w-5 h-5 animate-spin text-blue-600" />
                                            Memuat data dari server...
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedData.length > 0 ? (
                                paginatedData.map((row, index) => (
                                    <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                                        <td className="py-3.5 px-4 font-medium text-slate-500">{startIndex + index + 1}</td>
                                        <td className="py-3.5 px-4 font-semibold text-slate-800">{row.kode}</td>
                                        <td className="py-3.5 px-4 text-slate-600">
                                            <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md text-xs font-medium">
                                                {row.kategori}
                                            </span>
                                        </td>
                                        <td className="py-3.5 px-4 font-medium text-slate-700">{row.merek}</td>
                                        <td className="py-3.5 px-4 text-right font-semibold text-emerald-600">{rupiah(row.hargaJual)}</td>
                                        <td className="py-3.5 px-4 text-center">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${row.stok < 10 ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"
                                                }`}>
                                                {row.stok} unit
                                            </span>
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
                                        Tidak ada data sparepart yang cocok dengan pencarian atau filter.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Section */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-100 text-sm text-slate-500">
                    <div>
                        Menampilkan <span className="font-semibold text-slate-800">{paginatedData.length}</span> dari{" "}
                        <span className="font-semibold text-slate-800">{filteredData.length}</span> data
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

            {/* Modal Tambah / Edit Data */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                            <h3 className="text-lg font-bold text-slate-800">
                                {editingItem ? "Edit Data Sparepart" : "Tambah Sparepart Baru"}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
                            >
                                <FiX className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitForm} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Kode Sparepart</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.kode}
                                    onChange={(e) => setFormData({ ...formData, kode: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.kategori}
                                        onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Merek</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.merek}
                                        onChange={(e) => setFormData({ ...formData, merek: e.target.value })}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Harga Jual (Rp)</label>
                                    <input
                                        type="number"
                                        min={0}
                                        required
                                        value={formData.hargaJual}
                                        onChange={(e) => setFormData({ ...formData, hargaJual: Number(e.target.value) })}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Stok Unit</label>
                                    <input
                                        type="number"
                                        min={0}
                                        required
                                        value={formData.stok}
                                        onChange={(e) => setFormData({ ...formData, stok: Number(e.target.value) })}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition cursor-pointer flex items-center gap-2"
                                >
                                    {submitting && <FiLoader className="w-4 h-4 animate-spin" />}
                                    Simpan Data
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Konfirmasi Hapus */}
            {deleteId !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
                        <div className="flex items-center gap-3 text-rose-600">
                            <FiAlertTriangle className="w-6 h-6 shrink-0" />
                            <h3 className="text-lg font-bold text-slate-800">Konfirmasi Hapus</h3>
                        </div>
                        <p className="text-sm text-slate-600">
                            Apakah Anda yakin ingin menghapus data sparepart ini? Tindakan ini tidak dapat dibatalkan.
                        </p>
                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setDeleteId(null)}
                                className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={submitting}
                                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm font-medium transition cursor-pointer flex items-center gap-2"
                            >
                                {submitting && <FiLoader className="w-4 h-4 animate-spin" />}
                                Ya, Hapus
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}