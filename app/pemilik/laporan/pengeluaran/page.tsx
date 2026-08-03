"use client";

import { useState, useEffect, useCallback } from "react";
import {
    FiFileText,
    FiTrendingDown,
    FiCalendar,
    FiSearch,
    FiFilter,
    FiShoppingBag,
    FiCreditCard,
    FiDollarSign,
    FiDownload,
} from "react-icons/fi";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

const formatRupiah = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(amount);

const formatDate = (dateString: string | Date) =>
    new Date(dateString).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

const MONTHS = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

export default function LaporanPengeluaranPage() {
    const [mode, setMode] = useState<"harian" | "bulanan" | "tahunan">("bulanan");
    const [selectedDate, setSelectedDate] = useState<string>(
        new Date().toISOString().split("T")[0]
    );
    const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
    const [selectedKategori, setSelectedKategori] = useState<string>("Semua Kategori");
    const [searchQuery, setSearchQuery] = useState<string>("");

    const [loading, setLoading] = useState<boolean>(true);
    const [categories, setCategories] = useState<string[]>([]);
    const [data, setData] = useState<{
        summary: {
            totalPengeluaran: number;
            rataRataPerHari: number;
            totalTransaksi: number;
            alokasiUtama: { nama: string; persen: number };
        };
        list: any[];
    }>({
        summary: {
            totalPengeluaran: 0,
            rataRataPerHari: 0,
            totalTransaksi: 0,
            alokasiUtama: { nama: "-", persen: 0 },
        },
        list: [],
    });

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.append("mode", mode);
            params.append("date", selectedDate);
            params.append("month", selectedMonth.toString());
            params.append("year", selectedYear.toString());
            if (selectedKategori) params.append("kategori", selectedKategori);
            if (searchQuery) params.append("search", searchQuery);

            const res = await fetch(`/api/pemilik/pengeluaran?${params.toString()}`);
            const json = await res.json();

            if (json.success) {
                setData(json.data);
                if (json.data.categories) {
                    setCategories(json.data.categories);
                }
            }
        } catch (error) {
            console.error("Gagal mengambil data pengeluaran:", error);
        } finally {
            setLoading(false);
        }
    }, [mode, selectedDate, selectedMonth, selectedYear, selectedKategori, searchQuery]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Helper untuk teks periode aktif
    const getPeriodeLabel = () => {
        if (mode === "harian") return formatDate(selectedDate);
        if (mode === "bulanan") return `${MONTHS[selectedMonth - 1]} ${selectedYear}`;
        return `Tahun ${selectedYear}`;
    };

    // FUNGSI EXPORT PDF
    // FUNGSI EXPORT PDF (DESAIN PROFESIONAL)
    const handleExportPDF = () => {
        if (data.list.length === 0) {
            alert("Tidak ada data untuk diekspor!");
            return;
        }

        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.width;

        // 1. HEADER DOKUMEN
        doc.setFillColor(225, 29, 72); // Rose-600 Accent Bar
        doc.rect(14, 12, 4, 18, "F");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor(31, 41, 55); // Gray-800
        doc.text("BENGKEL SYAWAL", 22, 18);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(107, 114, 128); // Gray-500
        doc.text("Laporan Rekapitulasi Pengeluaran Kas Operasional", 22, 24);

        // Date generated on top right
        doc.setFontSize(8);
        doc.text(`Dicetak: ${formatDate(new Date())}`, pageWidth - 14, 18, { align: "right" });

        doc.setDrawColor(243, 244, 246);
        doc.line(14, 34, pageWidth - 14, 34);

        // 2. METADATA LAPORAN
        doc.setFontSize(9);
        doc.setTextColor(55, 65, 81);

        doc.setFont("helvetica", "bold");
        doc.text("Periode Laporan:", 14, 42);
        doc.setFont("helvetica", "normal");
        doc.text(getPeriodeLabel(), 45, 42);

        doc.setFont("helvetica", "bold");
        doc.text("Kategori Filter:", 14, 48);
        doc.setFont("helvetica", "normal");
        doc.text(selectedKategori, 45, 48);

        // 3. RINGKASAN EKSEKUTIF (RINGKASAN STATISTIK / CARDS)
        doc.setFillColor(249, 250, 251); // Gray-50 background
        doc.roundedRect(14, 53, pageWidth - 28, 18, 2, 2, "F");

        doc.setFontSize(8);
        doc.setTextColor(107, 114, 128);
        doc.text("TOTAL PENGELUARAN", 20, 60);
        doc.text("TOTAL TRANSAKSI", 85, 60);
        doc.text("ALOKASI UTAMA", 145, 60);

        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(225, 29, 72); // Red/Rose text
        doc.text(formatRupiah(data.summary.totalPengeluaran), 20, 66);

        doc.setTextColor(31, 41, 55);
        doc.text(`${data.summary.totalTransaksi} Transaksi`, 85, 66);
        doc.text(`${data.summary.alokasiUtama.nama} (${data.summary.alokasiUtama.persen}%)`, 145, 66);

        // 4. TABEL RINCIAN PENGELUARAN
        const tableColumn = ["No", "Tanggal", "Kategori", "Penerima", "Keterangan", "Jumlah"];
        const tableRows = data.list.map((item, index) => [
            index + 1,
            formatDate(item.tanggal),
            item.kategori,
            item.penerima,
            item.keterangan || "-",
            formatRupiah(item.jumlah),
        ]);

        autoTable(doc, {
            startY: 76,
            head: [tableColumn],
            body: tableRows,
            theme: "striped",
            headStyles: {
                fillColor: [225, 29, 72], // Rose-600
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
                0: { halign: "center", cellWidth: 10 },
                1: { cellWidth: 28 },
                2: { cellWidth: 30 },
                3: { cellWidth: 35 },
                4: { cellWidth: "auto" },
                5: { halign: "right", fontStyle: "bold", cellWidth: 32 },
            },
            alternateRowStyles: {
                fillColor: [253, 242, 242], // Light Rose tint
            },
            margin: { left: 14, right: 14 },
            didDrawPage: (data) => {
                // Footer Halaman
                // SESUDAH (Fix)
                const str = `Halaman ${doc.getNumberOfPages()}`;
                doc.setFontSize(8);
                doc.setFont("helvetica", "normal");
                doc.setTextColor(156, 163, 175);
                doc.text(str, pageWidth - 14, doc.internal.pageSize.height - 10, { align: "right" });
                doc.text("Laporan Resmi - Bengkel Syawal", 14, doc.internal.pageSize.height - 10);
            }
        });

        doc.save(`Laporan_Pengeluaran_${getPeriodeLabel().replace(/\s+/g, "_")}.pdf`);
    };

    // FUNGSI EXPORT EXCEL
    // FUNGSI EXPORT EXCEL (DESAIN RAPI & TERSTRUKTUR)
    const handleExportExcel = () => {
        if (data.list.length === 0) {
            alert("Tidak ada data untuk diekspor!");
            return;
        }

        // 1. SUSUN DATA DENGAN HEADER & METADATA
        const excelRows: any[] = [
            ["BENGKEL SYAWAL - LAPORAN PENGELUARAN"],
            [`Periode: ${getPeriodeLabel()}`],
            [`Kategori: ${selectedKategori}`],
            [`Tanggal Cetak: ${formatDate(new Date())}`],
            [], // Baris Kosong

            // Ringkasan
            ["RINGKASAN LAPORAN"],
            ["Total Pengeluaran", data.summary.totalPengeluaran],
            ["Total Transaksi", data.summary.totalTransaksi],
            ["Alokasi Utama", `${data.summary.alokasiUtama.nama} (${data.summary.alokasiUtama.persen}%)`],
            [], // Baris Kosong

            // Header Tabel
            ["No", "Tanggal", "Kategori", "Penerima", "Keterangan", "Jumlah (IDR)"],
        ];

        // 2. TIMPA DENGAN DATA LIST TRANSAKSI
        data.list.forEach((item, index) => {
            excelRows.push([
                index + 1,
                formatDate(item.tanggal),
                item.kategori,
                item.penerima,
                item.keterangan || "-",
                item.jumlah,
            ]);
        });

        // 3. BARIS FOOTER / TOTAL
        excelRows.push([]);
        excelRows.push(["", "", "", "", "TOTAL PENGELUARAN:", data.summary.totalPengeluaran]);

        // 4. BUAT WORKSHEET
        const worksheet = XLSX.utils.aoa_to_sheet(excelRows);

        // 5. ATUR LEBAR KOLOM (AUTO-FIT WIDTH)
        worksheet["!cols"] = [
            { wch: 6 },  // No
            { wch: 16 }, // Tanggal
            { wch: 22 }, // Kategori
            { wch: 25 }, // Penerima
            { wch: 35 }, // Keterangan
            { wch: 20 }, // Jumlah
        ];

        // 6. BUAT WORKBOOK & SIMPAN FILE
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Pengeluaran");

        const fileName = `Laporan_Pengeluaran_${getPeriodeLabel().replace(/\s+/g, "_")}.xlsx`;
        XLSX.writeFile(workbook, fileName);
    };
    return (
        <div className="p-6 space-y-6 max-w-7xl mx-auto font-sans bg-gray-50/50 min-h-screen">
            {/* 1. HEADER DENGAN TOMBOL EKSPOR */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-start gap-4">
                    <div className="p-3 bg-rose-50 text-rose-500 rounded-xl">
                        <FiTrendingDown className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-gray-800">Laporan Pengeluaran</h1>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Rekapitulasi seluruh catatan beban operasional dan pembelian kas keluar Bengkel Syawal.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={handleExportPDF}
                        className="flex items-center gap-2 px-4 py-2 border border-rose-200 text-rose-600 rounded-lg text-xs font-semibold hover:bg-rose-50 transition"
                    >
                        <FiDownload /> PDF
                    </button>
                    <button
                        onClick={handleExportExcel}
                        className="flex items-center gap-2 px-4 py-2 border border-emerald-200 text-emerald-600 rounded-lg text-xs font-semibold hover:bg-emerald-50 transition"
                    >
                        <FiFileText /> Excel
                    </button>
                </div>
            </div>

            {/* 2. MODE PERIODE SWITCHER */}
            <div className="bg-white p-2 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex bg-gray-100/80 p-1 rounded-xl w-full sm:w-auto">
                    {(["harian", "bulanan", "tahunan"] as const).map((m) => (
                        <button
                            key={m}
                            onClick={() => setMode(m)}
                            className={`flex-1 sm:flex-none px-5 py-2 text-xs font-semibold rounded-lg capitalize transition ${mode === m
                                ? "bg-white text-rose-600 shadow-sm"
                                : "text-gray-500 hover:text-gray-800"
                                }`}
                        >
                            Pengeluaran {m}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500 px-3">
                    <FiCalendar className="w-4 h-4 text-gray-400" />
                    <span>
                        Mode Aktif: <strong className="text-gray-800 capitalize">{mode}</strong>
                    </span>
                </div>
            </div>

            {/* 3. FILTER DATA & SEARCH */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                    <span className="flex items-center gap-1 text-xs font-bold text-gray-400 uppercase tracking-wider">
                        <FiFilter /> Filter Data
                    </span>

                    {/* Dynamic Filter berdasarkan Mode */}
                    {mode === "harian" && (
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                        />
                    )}

                    {mode === "bulanan" && (
                        <>
                            <select
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
                            >
                                {MONTHS.map((m, idx) => (
                                    <option key={idx} value={idx + 1}>
                                        {m}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(Number(e.target.value))}
                                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
                            >
                                {[2024, 2025, 2026, 2027].map((y) => (
                                    <option key={y} value={y}>
                                        {y}
                                    </option>
                                ))}
                            </select>
                        </>
                    )}

                    {mode === "tahunan" && (
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(Number(e.target.value))}
                            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
                        >
                            {[2024, 2025, 2026, 2027].map((y) => (
                                <option key={y} value={y}>
                                    {y}
                                </option>
                            ))}
                        </select>
                    )}

                    <select
                        value={selectedKategori}
                        onChange={(e) => setSelectedKategori(e.target.value)}
                        className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    >
                        <option value="Semua Kategori">Semua Kategori</option>
                        {categories.map((c) => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Input Pencarian */}
                <div className="relative w-full md:w-64">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
                    <input
                        type="text"
                        placeholder="Cari transaksi / barang..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                </div>
            </div>

            {/* 4. STAT CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Card 1 */}
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            TOTAL PENGELUARAN {mode.toUpperCase()}
                        </span>
                        <div className="p-2 bg-rose-50 text-rose-500 rounded-lg">
                            <FiCreditCard className="w-4 h-4" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <p className="text-2xl font-extrabold text-gray-900">
                            {formatRupiah(data.summary.totalPengeluaran)}
                        </p>
                        <p className="text-[11px] text-rose-500 font-medium mt-1">
                            Statistik pengeluaran terdeteksi
                        </p>
                    </div>
                </div>

                {/* Card 2 */}
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            RATA-RATA PER HARI
                        </span>
                        <div className="p-2 bg-amber-50 text-amber-500 rounded-lg">
                            <FiDollarSign className="w-4 h-4" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <p className="text-2xl font-extrabold text-gray-900">
                            {formatRupiah(data.summary.rataRataPerHari)}
                        </p>
                        <p className="text-[11px] text-gray-400 mt-1">Estimasi pengeluaran rata-rata</p>
                    </div>
                </div>

                {/* Card 3 */}
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            TOTAL CATATAN
                        </span>
                        <div className="p-2 bg-blue-50 text-blue-500 rounded-lg">
                            <FiFileText className="w-4 h-4" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <p className="text-2xl font-extrabold text-gray-900">
                            {data.summary.totalTransaksi} Transaksi
                        </p>
                        <p className="text-[11px] text-gray-400 mt-1">Status seluruhnya Terverifikasi</p>
                    </div>
                </div>

                {/* Card 4 */}
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            ALOKASI UTAMA
                        </span>
                        <span className="px-2 py-0.5 bg-rose-50 text-rose-600 text-[10px] font-bold rounded-full">
                            Dominan
                        </span>
                    </div>
                    <div className="mt-4">
                        <p className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                            <FiShoppingBag className="text-rose-500 w-5 h-5" />
                            {data.summary.alokasiUtama.nama}
                        </p>
                        <p className="text-[11px] text-gray-400 mt-1">
                            {data.summary.alokasiUtama.persen}% dari total kas keluar
                        </p>
                    </div>
                </div>
            </div>

            {/* 5. TABEL DATA RINCIAN TRANSAKSI */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <h3 className="text-sm font-bold text-gray-800">Rincian Transaksi Pengeluaran</h3>
                        <p className="text-xs text-gray-400 mt-0.5">
                            Menampilkan data dalam mode:{" "}
                            <strong className="text-gray-700 capitalize">
                                {mode} ({mode === "bulanan" ? `${MONTHS[selectedMonth - 1]} ${selectedYear}` : mode === "tahunan" ? selectedYear : selectedDate})
                            </strong>
                        </p>
                    </div>
                    <span className="text-xs font-medium text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                        Total: {data.list.length} data ditemukan
                    </span>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-xs text-gray-400">Memuat data pengeluaran...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50/50 text-gray-500 font-semibold border-b border-gray-100">
                                <tr>
                                    <th className="p-4">Tanggal</th>
                                    <th className="p-4">Kategori</th>
                                    <th className="p-4">Penerima</th>
                                    <th className="p-4">Keterangan</th>
                                    <th className="p-4 text-right">Jumlah</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-gray-700">
                                {data.list.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-gray-400">
                                            Tidak ada catatan pengeluaran ditemukan.
                                        </td>
                                    </tr>
                                ) : (
                                    data.list.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50/50 transition">
                                            <td className="p-4 font-medium">{formatDate(item.tanggal)}</td>
                                            <td className="p-4">
                                                <span className="px-2.5 py-1 bg-gray-100 text-gray-700 font-semibold rounded-md text-[11px]">
                                                    {item.kategori}
                                                </span>
                                            </td>
                                            <td className="p-4 font-medium text-gray-800">{item.penerima}</td>
                                            <td className="p-4 text-gray-500 max-w-xs truncate">{item.keterangan}</td>
                                            <td className="p-4 text-right font-extrabold text-rose-600">
                                                {formatRupiah(item.jumlah)}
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
    );
}