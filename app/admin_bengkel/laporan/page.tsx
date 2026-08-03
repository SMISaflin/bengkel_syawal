"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    FiSearch,
    FiRefreshCw,
    FiDownload,
    FiPrinter,
    FiLoader,
    FiAlertCircle,
    FiInfo,
} from "react-icons/fi";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface LaporanItem {
    id: string | number;
    tanggal: string; // Format YYYY-MM-DD
    jenis: "Pemasukan" | "Pengeluaran";
    keterangan: string;
    nominal: number;
}

export default function LaporanKeuanganPage() {
    // State Filter & Freehand Query
    const [search, setSearch] = useState("");
    const [jenisFilter, setJenisFilter] = useState("Semua");
    const [periode, setPeriode] = useState("Semua");
    const [tanggalAwal, setTanggalAwal] = useState("");
    const [tanggalAkhir, setTanggalAkhir] = useState("");

    // State Data dari Database & Indikator UI
    const [dataLaporan, setDataLaporan] = useState<LaporanItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Format Angka ke Rupiah
    const formatRupiah = (angka: number) => {
        return new Intl.NumberFormat("id-ID").format(angka || 0);
    };

    // Function Fetch Data Laporan dari API Database
    const fetchLaporanData = useCallback(async () => {
        setIsLoading(true);
        setErrorMessage(null);

        try {
            const queryParams = new URLSearchParams();
            if (tanggalAwal) queryParams.append("startDate", tanggalAwal);
            if (tanggalAkhir) queryParams.append("endDate", tanggalAkhir);

            const response = await fetch(
                `/api/admin_bengkel/laporan?${queryParams.toString()}`
            );
            const json = await response.json();

            if (json.success && json.detail) {
                const listPemasukan: LaporanItem[] = (json.detail.pemasukan || []).map(
                    (item: any) => ({
                        id: `pemasukan-${item.id}`,
                        tanggal: new Date(item.tanggal).toISOString().split("T")[0],
                        jenis: "Pemasukan",
                        keterangan: item.keterangan || item.sumber || "Pemasukan Bengkel",
                        nominal: Number(item.jumlah || item.nominal || 0),
                    })
                );

                const listPengeluaran: LaporanItem[] = (json.detail.pengeluaran || []).map(
                    (item: any) => ({
                        id: `pengeluaran-${item.id}`,
                        tanggal: new Date(item.tanggal).toISOString().split("T")[0],
                        jenis: "Pengeluaran",
                        keterangan: item.keterangan || item.kategori || "Pengeluaran Bengkel",
                        nominal: Number(item.jumlah || item.nominal || 0),
                    })
                );

                const combinedData = [...listPemasukan, ...listPengeluaran].sort(
                    (a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()
                );

                setDataLaporan(combinedData);
            } else {
                setErrorMessage(json.message || "Gagal mengambil data laporan dari database.");
            }
        } catch (error: any) {
            console.error("Error fetching laporan:", error);
            setErrorMessage("Terjadi kesalahan koneksi ke database.");
        } finally {
            setIsLoading(false);
        }
    }, [tanggalAwal, tanggalAkhir]);

    // Handle Perubahan Dropdown Periode Cepat
    const handlePeriodeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selected = e.target.value;
        setPeriode(selected);

        const now = new Date();
        if (selected === "Bulan Ini") {
            const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
                .toISOString()
                .split("T")[0];
            const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
                .toISOString()
                .split("T")[0];
            setTanggalAwal(firstDay);
            setTanggalAkhir(lastDay);
        } else if (selected === "Tahun Ini") {
            const firstDay = `${now.getFullYear()}-01-01`;
            const lastDay = `${now.getFullYear()}-12-31`;
            setTanggalAwal(firstDay);
            setTanggalAkhir(lastDay);
        } else if (selected === "Semua") {
            setTanggalAwal("");
            setTanggalAkhir("");
        }
    };

    useEffect(() => {
        fetchLaporanData();
    }, [fetchLaporanData]);

    const handleRefresh = () => {
        setSearch("");
        setJenisFilter("Semua");
        setPeriode("Semua");
        setTanggalAwal("");
        setTanggalAkhir("");
        fetchLaporanData();
    };

    // =========================================================================
    // LOGIKA PARSER SMART FREEHAND QUERY
    // =========================================================================
    const parseAndFilterData = () => {
        if (!search.trim()) {
            return dataLaporan.filter(
                (item) => jenisFilter === "Semua" || item.jenis === jenisFilter
            );
        }

        const queryLower = search.toLowerCase();

        let parsedJenis = jenisFilter;
        if (
            queryLower.includes("pemasukan") ||
            queryLower.includes("masuk") ||
            queryLower.includes("pendapatan") ||
            queryLower.includes("penjualan")
        ) {
            parsedJenis = "Pemasukan";
        } else if (
            queryLower.includes("pengeluaran") ||
            queryLower.includes("keluar") ||
            queryLower.includes("pembelian") ||
            queryLower.includes("biaya") ||
            queryLower.includes("belanja")
        ) {
            parsedJenis = "Pengeluaran";
        }

        const dateRegex = /\b(\d{4}-\d{2}-\d{2}|\d{2}-\d{2}-\d{4})\b/g;
        const extractedDates = queryLower.match(dateRegex);

        let queryStartDate: string | null = null;
        let queryEndDate: string | null = null;

        if (extractedDates && extractedDates.length > 0) {
            const normalizeDate = (d: string) => {
                if (d.includes("-") && d.split("-")[0].length === 2) {
                    const [day, month, year] = d.split("-");
                    return `${year}-${month}-${day}`;
                }
                return d;
            };

            queryStartDate = normalizeDate(extractedDates[0]);
            if (extractedDates.length > 1) {
                queryEndDate = normalizeDate(extractedDates[1]);
            }
        }

        const stopWords = [
            "tampilkan", "cari", "carikan", "tolong", "laporan", "data",
            "transaksi", "dari", "sampai", "ke", "pada", "tanggal", "tgl",
            "pemasukan", "pengeluaran", "pendapatan", "pembelian", "biaya",
            "masuk", "keluar", "semua"
        ];

        let queryWithoutDates = queryLower;
        if (extractedDates) {
            extractedDates.forEach((d) => {
                queryWithoutDates = queryWithoutDates.replace(d, "");
            });
        }

        const keywords = queryWithoutDates
            .split(/\s+/)
            .filter((word) => word.length > 1 && !stopWords.includes(word));

        return dataLaporan.filter((item) => {
            if (parsedJenis !== "Semua" && item.jenis !== parsedJenis) {
                return false;
            }

            if (queryStartDate && queryEndDate) {
                if (item.tanggal < queryStartDate || item.tanggal > queryEndDate) {
                    return false;
                }
            } else if (queryStartDate) {
                if (item.tanggal !== queryStartDate) {
                    return false;
                }
            }

            if (keywords.length > 0) {
                const itemText = `${item.keterangan} ${item.nominal}`.toLowerCase();
                const matchesKeyword = keywords.some((kw) => itemText.includes(kw));
                if (!matchesKeyword) return false;
            }

            return true;
        });
    };

    const filteredData = parseAndFilterData();

    const totalPemasukan = filteredData
        .filter((item) => item.jenis === "Pemasukan")
        .reduce((acc, curr) => acc + curr.nominal, 0);

    const totalPengeluaran = filteredData
        .filter((item) => item.jenis === "Pengeluaran")
        .reduce((acc, curr) => acc + curr.nominal, 0);

    const saldoBersih = totalPemasukan - totalPengeluaran;

    // =========================================================================
    // FITUR EXPORT EXCEL
    // =========================================================================
    const handleExportExcel = () => {
        if (filteredData.length === 0) {
            alert("Tidak ada data untuk diexport.");
            return;
        }

        const wb = XLSX.utils.book_new();
        const sheetData: any[][] = [];

        sheetData.push(["LAPORAN KEUANGAN BENGKEL"]);
        sheetData.push([`Periode: ${tanggalAwal || "Semua"} s/d ${tanggalAkhir || "Semua"}`]);
        sheetData.push([`Dicetak Pada: ${new Date().toLocaleString("id-ID")}`]);
        sheetData.push([]);

        sheetData.push(["No", "Tanggal", "Jenis Transaksi", "Keterangan", "Nominal (Rp)"]);

        filteredData.forEach((item, index) => {
            sheetData.push([
                index + 1,
                item.tanggal,
                item.jenis,
                item.keterangan,
                item.nominal,
            ]);
        });

        sheetData.push([]);
        sheetData.push(["", "", "", "TOTAL PEMASUKAN", totalPemasukan]);
        sheetData.push(["", "", "", "TOTAL PENGELUARAN", totalPengeluaran]);
        sheetData.push(["", "", "", "SALDO BERSIH", saldoBersih]);

        const worksheet = XLSX.utils.aoa_to_sheet(sheetData);

        worksheet["!cols"] = [
            { wch: 6 },
            { wch: 15 },
            { wch: 18 },
            { wch: 40 },
            { wch: 20 },
        ];

        XLSX.utils.book_append_sheet(wb, worksheet, "Laporan Keuangan");
        XLSX.writeFile(wb, `Laporan_Keuangan_${new Date().toISOString().split("T")[0]}.xlsx`);
    };

    // =========================================================================
    // FITUR CETAK PDF
    // =========================================================================
    const handleCetakPDF = () => {
        if (filteredData.length === 0) {
            alert("Tidak ada data untuk dicetak.");
            return;
        }

        const doc = new jsPDF("p", "mm", "a4");
        const logoImg = new Image();
        logoImg.src = "/images/logo.png";

        logoImg.onload = () => {
            generatePdfContent(doc, logoImg);
        };

        logoImg.onerror = () => {
            generatePdfContent(doc, null);
        };
    };

    const generatePdfContent = (doc: jsPDF, logoImg: HTMLImageElement | null) => {
        if (logoImg) {
            doc.addImage(logoImg, "PNG", 14, 12, 22, 22);
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(15);
        doc.setTextColor(30, 41, 59);
        doc.text("LAPORAN KEUANGAN BENGKEL", logoImg ? 40 : 14, 18);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text("Sistem Manajemen Arus Kas & Transaksi Terpadu", logoImg ? 40 : 14, 24);

        doc.setLineWidth(0.6);
        doc.setDrawColor(203, 213, 225);
        doc.line(14, 34, 196, 34);

        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);
        doc.text(`Periode Filter : ${tanggalAwal || "Semua"} s/d ${tanggalAkhir || "Semua"}`, 14, 41);
        doc.text(`Kategori       : ${jenisFilter}`, 14, 47);
        doc.text(`Tanggal Cetak  : ${new Date().toLocaleString("id-ID")}`, 14, 53);

        doc.setFillColor(241, 245, 249);
        doc.roundedRect(14, 58, 182, 16, 2, 2, "F");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        doc.text(`Masuk: Rp ${formatRupiah(totalPemasukan)}`, 18, 68);
        doc.text(`Keluar: Rp ${formatRupiah(totalPengeluaran)}`, 78, 68);
        doc.text(`Saldo: Rp ${formatRupiah(saldoBersih)}`, 140, 68);

        const tableColumn = ["No", "Tanggal", "Jenis", "Keterangan", "Nominal (Rp)"];
        const tableRows: any[] = [];

        filteredData.forEach((item, index) => {
            tableRows.push([
                index + 1,
                item.tanggal,
                item.jenis,
                item.keterangan,
                `${item.jenis === "Pemasukan" ? "+ " : "- "}${formatRupiah(item.nominal)}`,
            ]);
        });

        autoTable(doc, {
            startY: 79,
            head: [tableColumn],
            body: tableRows,
            theme: "striped",
            headStyles: {
                fillColor: [37, 99, 235],
                textColor: 255,
                fontStyle: "bold",
                halign: "center",
            },
            bodyStyles: {
                textColor: [51, 65, 85],
            },
            alternateRowStyles: {
                fillColor: [248, 250, 252],
            },
            styles: { fontSize: 8.5, cellPadding: 3.5 },
            columnStyles: {
                0: { halign: "center", cellWidth: 10 },
                1: { halign: "center", cellWidth: 26 },
                2: { halign: "center", cellWidth: 28 },
                3: { halign: "left", cellWidth: 76 },
                4: { halign: "right", cellWidth: 42 },
            },
            didDrawPage: (data: any) => {
                doc.setFontSize(8);
                doc.setTextColor(150);
                doc.text(
                    `Halaman ${data.pageNumber}`,
                    doc.internal.pageSize.width - 20,
                    doc.internal.pageSize.height - 10,
                    { align: "right" }
                );
            },
        });

        doc.save(`Laporan_Keuangan_${new Date().toISOString().split("T")[0]}.pdf`);
    };

    return (
        <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 p-4 sm:p-6 lg:p-8 space-y-6">
            <div className="bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
                            Laporan Keuangan
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                            Rekapitulasi arus kas masuk dan keluar bengkel secara real-time dari database.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={isLoading}
                            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-sm font-medium transition text-slate-700 cursor-pointer disabled:opacity-50 shadow-xs"
                        >
                            <FiRefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                            Reset / Refresh
                        </button>
                        <button
                            type="button"
                            onClick={handleExportExcel}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2 rounded-xl text-sm transition-colors shadow-xs flex items-center gap-2 cursor-pointer"
                        >
                            <FiDownload className="w-4 h-4" /> Export Excel
                        </button>
                        <button
                            type="button"
                            onClick={handleCetakPDF}
                            className="bg-rose-600 hover:bg-rose-700 text-white font-medium px-4 py-2 rounded-xl text-sm transition-colors shadow-xs flex items-center gap-2 cursor-pointer"
                        >
                            <FiPrinter className="w-4 h-4" /> Cetak PDF
                        </button>
                    </div>
                </div>

                {errorMessage && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2 shadow-xs">
                        <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
                        <span>{errorMessage}</span>
                    </div>
                )}

                <div className="flex flex-wrap items-end gap-4 pt-1">
                    <div className="flex-1 min-w-[280px]">
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Pencarian Bebas (Smart Freehand Query)
                        </label>
                        <div className="relative">
                            <FiSearch className="absolute left-3.5 top-3 text-slate-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Contoh: 'tampilkan laporan pembelian dari 2026-01-01 sampai 2026-05-01'..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-10 pr-3 py-2 border border-slate-300 bg-white rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 shadow-xs"
                            />
                        </div>
                    </div>

                    <div className="w-full sm:w-auto min-w-[150px]">
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Jenis Laporan
                        </label>
                        <select
                            value={jenisFilter}
                            onChange={(e) => setJenisFilter(e.target.value)}
                            className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer shadow-xs"
                        >
                            <option value="Semua">Semua Transaksi</option>
                            <option value="Pemasukan">Pemasukan</option>
                            <option value="Pengeluaran">Pengeluaran</option>
                        </select>
                    </div>

                    <div className="w-full sm:w-auto min-w-[130px]">
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Periode
                        </label>
                        <select
                            value={periode}
                            onChange={handlePeriodeChange}
                            className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer shadow-xs"
                        >
                            <option value="Semua">Semua</option>
                            <option value="Bulan Ini">Bulan Ini</option>
                            <option value="Tahun Ini">Tahun Ini</option>
                        </select>
                    </div>

                    <div className="w-full sm:w-auto min-w-[140px]">
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Tanggal Awal
                        </label>
                        <input
                            type="date"
                            value={tanggalAwal}
                            onChange={(e) => {
                                setTanggalAwal(e.target.value);
                                setPeriode("Custom");
                            }}
                            className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600 shadow-xs"
                        />
                    </div>

                    <div className="w-full sm:w-auto min-w-[140px]">
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Tanggal Akhir
                        </label>
                        <input
                            type="date"
                            value={tanggalAkhir}
                            onChange={(e) => {
                                setTanggalAkhir(e.target.value);
                                setPeriode("Custom");
                            }}
                            className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600 shadow-xs"
                        />
                    </div>
                </div>

                <div className="flex items-start gap-2 text-xs text-slate-500 bg-slate-50/80 p-3 rounded-xl border border-slate-200/60">
                    <FiInfo className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                    <span>
                        <strong>Tips Search:</strong> Anda bisa mengetik perintah bebas seperti{" "}
                        <em>"tampilkan pemasukan oli"</em>, <em>"cari pengeluaran dari 2026-01-01 sampai 2026-06-30"</em>, atau cukup mengetik nama sparepart.
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-emerald-50/80 backdrop-blur-sm border border-emerald-200/80 rounded-2xl p-4 shadow-sm">
                    <p className="text-xs font-semibold text-emerald-800 mb-1 uppercase tracking-wider">
                        Total Pemasukan
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-emerald-700">
                        {isLoading ? "..." : `Rp ${formatRupiah(totalPemasukan)}`}
                    </p>
                </div>

                <div className="bg-rose-50/80 backdrop-blur-sm border border-rose-200/80 rounded-2xl p-4 shadow-sm">
                    <p className="text-xs font-semibold text-rose-800 mb-1 uppercase tracking-wider">
                        Total Pengeluaran
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-rose-700">
                        {isLoading ? "..." : `Rp ${formatRupiah(totalPengeluaran)}`}
                    </p>
                </div>

                <div className="bg-blue-50/80 backdrop-blur-sm border border-blue-200/80 rounded-2xl p-4 shadow-sm">
                    <p className="text-xs font-semibold text-blue-800 mb-1 uppercase tracking-wider">
                        Saldo Bersih
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-blue-700">
                        {isLoading ? "..." : `Rp ${formatRupiah(saldoBersih)}`}
                    </p>
                </div>
            </div>

            <div className="bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden relative">
                {isLoading && (
                    <div className="py-16 flex items-center justify-center gap-2 text-slate-500 text-sm bg-white/90">
                        <FiLoader className="w-5 h-5 animate-spin text-blue-600" />
                        <span>Memuat data laporan dari database...</span>
                    </div>
                )}

                {!isLoading && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[700px]">
                            <thead>
                                <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    <th className="py-4 px-5">Tanggal</th>
                                    <th className="py-4 px-5">Jenis Transaksi</th>
                                    <th className="py-4 px-5">Keterangan</th>
                                    <th className="py-4 px-5 text-right">Nominal (Rp)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                                {filteredData.length > 0 ? (
                                    filteredData.map((item, index) => (
                                        <tr
                                            key={`${item.id}-${index}`}
                                            className="hover:bg-slate-50/60 transition-colors"
                                        >
                                            <td className="py-3.5 px-5 whitespace-nowrap text-slate-600 font-medium">
                                                {item.tanggal}
                                            </td>
                                            <td className="py-3.5 px-5 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${item.jenis === "Pemasukan"
                                                            ? "bg-emerald-100 text-emerald-800"
                                                            : "bg-rose-100 text-rose-800"
                                                        }`}
                                                >
                                                    {item.jenis}
                                                </span>
                                            </td>
                                            <td className="py-3.5 px-5 font-medium text-slate-800">
                                                {item.keterangan}
                                            </td>
                                            <td
                                                className={`py-3.5 px-5 text-right font-bold whitespace-nowrap ${item.jenis === "Pemasukan"
                                                        ? "text-emerald-600"
                                                        : "text-rose-600"
                                                    }`}
                                            >
                                                {item.jenis === "Pemasukan" ? "+ " : "- "}
                                                {formatRupiah(item.nominal)}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="py-16 text-center text-slate-400"
                                        >
                                            Tidak ada data laporan keuangan yang sesuai dengan kriteria
                                            pencarian / filter.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}