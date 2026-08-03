"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
    Package,
    Search,
    Filter,
    Download,
    FileSpreadsheet,
    AlertTriangle,
    Boxes,
    CheckCircle2,
    XCircle,
    X,
    Eye,
    ChevronLeft,
    ChevronRight,
    Tag,
    Loader2
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

export default function LaporanSparepartPage() {
    // Filter States
    const [selectedKategori, setSelectedKategori] = useState<string>("Semua");
    const [selectedStatus, setSelectedStatus] = useState<string>("Semua");
    const [searchQuery, setSearchQuery] = useState<string>("");

    // Pagination States
    const [currentPage, setCurrentPage] = useState<number>(1);
    const itemsPerPage = 10;

    // Database Data States
    const [dataSparepart, setDataSparepart] = useState<any[]>([]);
    const [summary, setSummary] = useState({
        totalJenisPart: 0,
        totalUnitStok: 0,
        totalNilaiAset: 0,
        totalStokKritis: 0
    });
    const [isLoading, setIsLoading] = useState<boolean>(true);

    // Modal State untuk View Detail
    const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);
    const [selectedDetail, setSelectedDetail] = useState<any>(null);

    // Helper Formatters
    const formatRupiah = (val: number) => `Rp ${(val || 0).toLocaleString("id-ID")}`;
    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat("id-ID", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        }).format(date);
    };

    // Fetch Data dari API
    const fetchSpareparts = useCallback(async () => {
        setIsLoading(true);
        try {
            const queryParams = new URLSearchParams({
                search: searchQuery,
                kategori: selectedKategori,
                status: selectedStatus,
            }).toString();

            const response = await fetch(`/api/pemilik/sparepart?${queryParams}`);
            const result = await response.json();

            if (result.success) {
                setDataSparepart(result.data || []);
                setSummary(result.summary || {
                    totalJenisPart: 0,
                    totalUnitStok: 0,
                    totalNilaiAset: 0,
                    totalStokKritis: 0
                });
            }
        } catch (error) {
            console.error("Gagal mengambil data sparepart:", error);
        } finally {
            setIsLoading(false);
        }
    }, [searchQuery, selectedKategori, selectedStatus]);

    // Triggers fetch saat filter berubah (dengan Debounce)
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchSpareparts();
            setCurrentPage(1); // Reset ke halaman 1 jika filter berubah
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchSpareparts]);

    // Handle Keyboard Accessibility (Close modal dengan ESC)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isDetailOpen) {
                setIsDetailOpen(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isDetailOpen]);

    // Ambil daftar kategori unik dari data yang di-load
    const listKategori = useMemo(() => {
        const categories = new Set(dataSparepart.map((item) => item.kategori).filter(Boolean));
        return Array.from(categories);
    }, [dataSparepart]);

    // Data Terpaginasi
    const totalPages = Math.ceil(dataSparepart.length / itemsPerPage) || 1;
    const paginatedData = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return dataSparepart.slice(start, start + itemsPerPage);
    }, [dataSparepart, currentPage, itemsPerPage]);

    // Handler untuk melihat detail sparepart
    const handleViewDetail = (item: any) => {
        setSelectedDetail(item);
        setIsDetailOpen(true);
    };

    // Helper penentu tampilan badge status stok
    const getStatusBadge = (statusStok: string) => {
        if (statusStok === "Habis") return { label: "Habis", color: "bg-rose-50 text-rose-700 border-rose-200", icon: XCircle };
        if (statusStok === "Menipis") return { label: "Menipis", color: "bg-amber-50 text-amber-700 border-amber-200", icon: AlertTriangle };
        return { label: "Aman", color: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2 };
    };

    // FUNGSI EXPORT PDF
    const handleExportPDF = () => {
        if (dataSparepart.length === 0) {
            alert("Tidak ada data untuk diekspor!");
            return;
        }

        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.width;

        // 1. HEADER DOKUMEN
        doc.setFillColor(79, 70, 229); // Indigo-600 Accent Bar
        doc.rect(14, 12, 4, 18, "F");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor(31, 41, 55);
        doc.text("BENGKEL SYAWAL", 22, 18);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(107, 114, 128);
        doc.text("Laporan Rekapitulasi Stok & Inventaris Sparepart", 22, 24);

        doc.setFontSize(8);
        doc.text(`Dicetak: ${formatDate(new Date())}`, pageWidth - 14, 18, { align: "right" });

        doc.setDrawColor(243, 244, 246);
        doc.line(14, 34, pageWidth - 14, 34);

        // 2. METADATA LAPORAN
        doc.setFontSize(9);
        doc.setTextColor(55, 65, 81);

        doc.setFont("helvetica", "bold");
        doc.text("Filter Kategori:", 14, 42);
        doc.setFont("helvetica", "normal");
        doc.text(selectedKategori, 45, 42);

        doc.setFont("helvetica", "bold");
        doc.text("Filter Status:", 14, 48);
        doc.setFont("helvetica", "normal");
        doc.text(selectedStatus, 45, 48);

        // 3. RINGKASAN EKSEKUTIF
        doc.setFillColor(249, 250, 251);
        doc.roundedRect(14, 53, pageWidth - 28, 18, 2, 2, "F");

        doc.setFontSize(8);
        doc.setTextColor(107, 114, 128);
        doc.text("ESTIMASI NILAI ASET", 20, 60);
        doc.text("TOTAL KUANTITAS", 80, 60);
        doc.text("JENIS ITEM", 130, 60);
        doc.text("PERLU RESTOCK", 170, 60);

        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(79, 70, 229);
        doc.text(formatRupiah(summary.totalNilaiAset), 20, 66);

        doc.setTextColor(31, 41, 55);
        doc.text(`${summary.totalUnitStok} Unit`, 80, 66);
        doc.text(`${summary.totalJenisPart} Item`, 130, 66);

        doc.setTextColor(217, 119, 6);
        doc.text(`${summary.totalStokKritis} Item`, 170, 66);

        // 4. TABEL DATA SPAREPART
        const tableColumn = ["Kode", "Nama Sparepart", "Kategori / Merek", "Stok", "Harga Modal", "Harga Jual", "Status"];
        const tableRows = dataSparepart.map((item) => [
            item.id,
            item.nama,
            `${item.kategori}\n(${item.merek})`,
            `${item.stok} Pcs`,
            formatRupiah(item.hargaBeli),
            formatRupiah(item.hargaJual),
            item.statusStok
        ]);

        autoTable(doc, {
            startY: 76,
            head: [tableColumn],
            body: tableRows,
            theme: "striped",
            headStyles: {
                fillColor: [79, 70, 229],
                textColor: [255, 255, 255],
                fontStyle: "bold",
                fontSize: 8,
                halign: "left",
            },
            bodyStyles: {
                fontSize: 8,
                textColor: [55, 65, 81],
            },
            columnStyles: {
                0: { fontStyle: "bold", cellWidth: 22 },
                1: { cellWidth: "auto" },
                2: { cellWidth: 35 },
                3: { halign: "center", fontStyle: "bold", cellWidth: 20 },
                4: { halign: "right", cellWidth: 30 },
                5: { halign: "right", fontStyle: "bold", cellWidth: 30 },
                6: { halign: "center", cellWidth: 22 },
            },
            alternateRowStyles: {
                fillColor: [245, 247, 255],
            },
            margin: { left: 14, right: 14 },
            didDrawPage: (data) => {
                const totalPagesNum = doc.getNumberOfPages();
                const str = `Halaman ${data.pageNumber} dari ${totalPagesNum}`;
                doc.setFontSize(8);
                doc.setFont("helvetica", "normal");
                doc.setTextColor(156, 163, 175);
                doc.text(str, pageWidth - 14, doc.internal.pageSize.height - 10, { align: "right" });
                doc.text("Laporan Resmi Stok - Bengkel Syawal", 14, doc.internal.pageSize.height - 10);
            }
        });

        doc.save(`Laporan_Stok_Sparepart_${formatDate(new Date()).replace(/\s+/g, "_")}.pdf`);
    };

    // FUNGSI EXPORT EXCEL
    const handleExportExcel = () => {
        if (dataSparepart.length === 0) {
            alert("Tidak ada data untuk diekspor!");
            return;
        }

        const excelRows: any[] = [
            ["BENGKEL SYAWAL - LAPORAN STOK SPAREPART"],
            [`Kategori Filter: ${selectedKategori}`],
            [`Status Filter: ${selectedStatus}`],
            [`Tanggal Cetak: ${formatDate(new Date())}`],
            [],

            ["RINGKASAN INVENTARIS"],
            ["Estimasi Nilai Aset", summary.totalNilaiAset],
            ["Total Kuantitas (Unit)", summary.totalUnitStok],
            ["Total Jenis Item", summary.totalJenisPart],
            ["Item Perlu Restock", summary.totalStokKritis],
            [],

            ["Kode Barang", "Nama Sparepart", "Kategori", "Merek", "Sisa Stok", "Harga Modal (IDR)", "Harga Jual (IDR)", "Status Stok"],
        ];

        dataSparepart.forEach((item) => {
            excelRows.push([
                item.id,
                item.nama,
                item.kategori,
                item.merek,
                item.stok,
                item.hargaBeli,
                item.hargaJual,
                item.statusStok
            ]);
        });

        excelRows.push([]);
        excelRows.push(["", "", "", "TOTAL ESTIMASI ASET:", summary.totalNilaiAset, "", "", ""]);

        const worksheet = XLSX.utils.aoa_to_sheet(excelRows);

        worksheet["!cols"] = [
            { wch: 15 },
            { wch: 30 },
            { wch: 22 },
            { wch: 18 },
            { wch: 12 },
            { wch: 20 },
            { wch: 20 },
            { wch: 15 },
        ];

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Stok Sparepart");

        const fileName = `Laporan_Stok_Sparepart_${formatDate(new Date()).replace(/\s+/g, "_")}.xlsx`;
        XLSX.writeFile(workbook, fileName);
    };

    return (
        <div className="max-w-7xl mx-auto w-full p-4 md:p-6 space-y-6 bg-slate-50 min-h-screen text-slate-800 font-sans">

            {/* Header & Aksi Utama */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
                <div>
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
                            <Package className="w-5 h-5" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Laporan Stok Sparepart</h2>
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                        Rekapitulasi inventaris barang dari database, nilai estimasi aset, serta batas stok kritis.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={handleExportPDF}
                        className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium px-3.5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 cursor-pointer shadow-2xs active:scale-95"
                    >
                        <Download className="w-4 h-4 text-rose-600" />
                        <span>PDF</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleExportExcel}
                        className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium px-3.5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 cursor-pointer shadow-2xs active:scale-95"
                    >
                        <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                        <span>Excel</span>
                    </button>
                </div>
            </div>

            {/* Dynamic Filter Panel */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                            <Filter className="w-3.5 h-3.5" /> Filter Data
                        </span>

                        {/* Filter Kategori */}
                        <div>
                            <select
                                value={selectedKategori}
                                onChange={(e) => setSelectedKategori(e.target.value)}
                                className="border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-700 focus:ring-2 focus:ring-indigo-600 bg-white outline-none"
                            >
                                <option value="Semua">Semua Kategori</option>
                                {listKategori.map((kat) => (
                                    <option key={kat} value={kat}>{kat}</option>
                                ))}
                                {/* Fallback Options jika data awal belum termuat */}
                                {!listKategori.length && (
                                    <>
                                        <option value="Pelumas & Cairan">Pelumas & Cairan</option>
                                        <option value="Ban & Velg">Ban & Velg</option>
                                        <option value="Sistem Pengereman">Sistem Pengereman</option>
                                        <option value="Kelistrikan & Pengapian">Kelistrikan & Pengapian</option>
                                        <option value="Transmisi / CVT">Transmisi / CVT</option>
                                    </>
                                )}
                            </select>
                        </div>

                        {/* Filter Status Stok */}
                        <div>
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-700 focus:ring-2 focus:ring-indigo-600 bg-white outline-none"
                            >
                                <option value="Semua">Semua Status Stok</option>
                                <option value="Aman">Stok Aman</option>
                                <option value="Menipis">Stok Menipis (&le; 5)</option>
                                <option value="Habis">Stok Habis</option>
                            </select>
                        </div>
                    </div>

                    {/* Search Box */}
                    <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Cari nama, kode, merek..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-600 bg-white outline-none"
                        />
                    </div>
                </div>
            </div>

            {/* Ringkasan Statistik Inventaris */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Card 1: Total Aset Sparepart */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 uppercase">Estimasi Nilai Aset</span>
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
                            <Boxes className="w-4 h-4" />
                        </div>
                    </div>
                    <div className="mt-3">
                        <p className="text-2xl font-bold text-slate-900 tracking-tight">
                            {formatRupiah(summary.totalNilaiAset)}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">Berdasarkan total harga modal</p>
                    </div>
                </div>

                {/* Card 2: Total Unit Stok */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 uppercase">Total Kuantitas</span>
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
                            <Package className="w-4 h-4" />
                        </div>
                    </div>
                    <div className="mt-3">
                        <p className="text-2xl font-bold text-slate-900 tracking-tight">{summary.totalUnitStok} Unit</p>
                        <p className="text-xs text-slate-400 mt-1">Tersebar dari {summary.totalJenisPart} jenis produk</p>
                    </div>
                </div>

                {/* Card 3: Variasi Jenis Barang */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 uppercase">Jenis Barang</span>
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
                            <Tag className="w-4 h-4" />
                        </div>
                    </div>
                    <div className="mt-3">
                        <p className="text-2xl font-bold text-slate-900 tracking-tight">{summary.totalJenisPart} Item</p>
                        <p className="text-xs text-emerald-600 font-medium mt-1">Item terdaftar di database</p>
                    </div>
                </div>

                {/* Card 4: Stok Perlu Restock */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 uppercase">Perlu Restock</span>
                        <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md font-medium border border-amber-200">
                            Peringatan
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-2xl font-bold text-slate-900 tracking-tight">{summary.totalStokKritis} Item</p>
                        <p className="text-xs text-amber-600 font-medium mt-1">Stok &le; 5 unit atau habis</p>
                    </div>
                </div>
            </div>

            {/* Tabel Data Sparepart */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/50">
                    <div>
                        <h3 className="font-bold text-slate-800 text-sm">Rincian Inventaris Suku Cadang</h3>
                        <p className="text-xs text-slate-500">
                            Data real-time ketersediaan barang dan harga dari database.
                        </p>
                    </div>
                    <span className="text-xs text-slate-500 font-medium bg-white px-3 py-1 rounded-lg border border-slate-200 self-start sm:self-auto">
                        Total: {dataSparepart.length} item ditemukan
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">
                                <th className="py-3.5 px-6">Kode</th>
                                <th className="py-3.5 px-6">Nama Sparepart</th>
                                <th className="py-3.5 px-6">Kategori / Merek</th>
                                <th className="py-3.5 px-6 text-center">Sisa Stok</th>
                           
                                <th className="py-3.5 px-6 text-right">Harga Jual</th>
                                <th className="py-3.5 px-6 text-center">Status</th>
                                <th className="py-3.5 px-6 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={8} className="text-center py-12 text-slate-500">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
                                            <span>Memuat data dari database...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedData.length > 0 ? (
                                paginatedData.map((row, i) => {
                                    const status = getStatusBadge(row.statusStok);
                                    const StatusIcon = status.icon;

                                    return (
                                        <tr key={row.dbId || row.id || i} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="py-4 px-6 font-mono font-semibold text-slate-800">{row.id}</td>
                                            <td className="py-4 px-6 font-medium text-slate-900">{row.nama}</td>
                                            <td className="py-4 px-6">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="font-medium text-slate-800">{row.kategori}</span>
                                                    <span className="text-[10px] text-slate-400">Merek: {row.merek}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6 text-center font-bold text-slate-800">
                                                {row.stok} <span className="text-[10px] font-normal text-slate-400">Pcs</span>
                                            </td>
                                         
                                            <td className="py-4 px-6 text-right font-bold text-slate-900 whitespace-nowrap">
                                                {formatRupiah(row.hargaJual)}
                                            </td>
                                            <td className="py-4 px-6 text-center">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${status.color}`}>
                                                    <StatusIcon className="w-3 h-3" />
                                                    <span>{status.label}</span>
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-center">
                                                <button
                                                    onClick={() => handleViewDetail(row)}
                                                    title="Detail Sparepart"
                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 font-medium transition-colors cursor-pointer border border-slate-200/60"
                                                >
                                                    <Eye className="w-3.5 h-3.5 text-slate-500" />
                                                    <span>Lihat</span>
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={8} className="text-center py-8 text-slate-400">
                                        Tidak ada data sparepart ditemukan di database.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Footer */}
                <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
                    <span>
                        Menampilkan {paginatedData.length} dari {dataSparepart.length} data
                    </span>
                    <div className="flex items-center gap-1.5">
                        <button
                            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="p-1.5 border border-slate-200 rounded-lg disabled:opacity-40 bg-white hover:bg-slate-100 cursor-pointer disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <span className="px-3 py-1 bg-indigo-600 text-white font-semibold rounded-lg">
                            {currentPage} / {totalPages}
                        </span>
                        <button
                            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages || totalPages === 0}
                            className="p-1.5 border border-slate-200 rounded-lg disabled:opacity-40 bg-white hover:bg-slate-100 cursor-pointer disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Modal Detail Sparepart */}
            {isDetailOpen && selectedDetail && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="flex items-center justify-between p-5 border-b border-slate-100">
                            <h3 className="font-bold text-slate-900 text-base">Detail Sparepart</h3>
                            <button
                                onClick={() => setIsDetailOpen(false)}
                                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-5 space-y-4 text-xs">
                            <div className="flex justify-between py-2 border-b border-slate-100">
                                <span className="text-slate-500">Kode Barang</span>
                                <span className="font-mono font-bold text-slate-800">{selectedDetail.id}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-slate-100">
                                <span className="text-slate-500">Nama Barang</span>
                                <span className="font-medium text-slate-800">{selectedDetail.nama}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-slate-100">
                                <span className="text-slate-500">Kategori</span>
                                <span className="font-medium text-slate-800">{selectedDetail.kategori}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-slate-100">
                                <span className="text-slate-500">Merek</span>
                                <span className="font-medium text-slate-800">{selectedDetail.merek}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-slate-100">
                                <span className="text-slate-500">Sisa Stok</span>
                                <span className="font-bold text-slate-800">{selectedDetail.stok} Pcs</span>
                            </div>
                            <div className="grid grid-cols-2 gap-3 pt-1">
                            
                                <div className="bg-indigo-50/50 p-3 rounded-xl border border-indigo-100">
                                    <span className="text-indigo-600 block text-[10px] uppercase font-semibold">Harga Jual</span>
                                    <span className="text-sm font-bold text-indigo-700">{formatRupiah(selectedDetail.hargaJual)}</span>
                                </div>
                            </div>

                            <div className="pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsDetailOpen(false)}
                                    className="w-full py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-900 text-white transition-colors cursor-pointer"
                                >
                                    Tutup
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}