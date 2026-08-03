"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FiFileText,
  FiTrendingUp,
  FiCalendar,
  FiSearch,
  FiFilter,
  FiTool,
  FiCreditCard,
  FiDollarSign,
  FiDownload,
} from "react-icons/fi";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import ExcelJS from "exceljs";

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

export default function LaporanPemasukanPage() {
  const [mode, setMode] = useState<"harian" | "bulanan" | "tahunan">("bulanan");
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<{
    summary: {
      totalPemasukan: number;
      rataRataPerHari: number;
      totalTransaksi: number;
      alokasiUtama: { nama: string; persen: number };
    };
    list: any[];
  }>({
    summary: {
      totalPemasukan: 0,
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
      if (searchQuery) params.append("search", searchQuery);

      const res = await fetch(`/api/pemilik/pemasukan?${params.toString()}`);
      const json = await res.json();

      if (json.success) {
        setData(json.data);
      }
    } catch (error) {
      console.error("Gagal mengambil data pemasukan:", error);
    } finally {
      setLoading(false);
    }
  }, [mode, selectedDate, selectedMonth, selectedYear, searchQuery]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Helper mendapatkan teks deskripsi periode
  const getPeriodeText = () => {
    if (mode === "harian") return formatDate(selectedDate);
    if (mode === "bulanan") return `${MONTHS[selectedMonth - 1]} ${selectedYear}`;
    return `Tahun ${selectedYear}`;
  };

  // ==================== FITUR EXPORT PDF ====================
  // ==================== FITUR EXPORT PDF (FIXED) ====================
  const handleExportPDF = () => {
    if (data.list.length === 0) {
      alert("Tidak ada data untuk diekspor!");
      return;
    }

    try {
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      // Header Kop Bengkel
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.setTextColor(16, 185, 129); // Emerald color
      doc.text("BENGKEL SYAWAL", 14, 18);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text("Laporan Resmi Rekapitulasi Kas Masuk & Pemasukan Bengkel", 14, 23);
      doc.text(`Periode Laporan: ${getPeriodeText()} (Mode: ${mode.toUpperCase()})`, 14, 28);
      doc.text(`Dicetak Pada: ${new Date().toLocaleString("id-ID")}`, 14, 33);

      doc.setDrawColor(220);
      doc.line(14, 36, 196, 36);

      // Box Ringkasan Statistik
      doc.setFillColor(248, 250, 252);
      doc.rect(14, 40, 182, 22, "F");

      doc.setFontSize(9);
      doc.setTextColor(50);
      doc.setFont("helvetica", "bold");
      doc.text("Ringkasan Laporan:", 18, 46);

      doc.setFont("helvetica", "normal");
      doc.text(`Total Pemasukan: ${formatRupiah(data.summary.totalPemasukan)}`, 18, 52);
      doc.text(`Total Transaksi: ${data.summary.totalTransaksi} Transaksi`, 18, 57);

      doc.text(`Rata-rata/Hari: ${formatRupiah(data.summary.rataRataPerHari)}`, 110, 52);
      doc.text(`Sumber Utama: ${data.summary.alokasiUtama.nama} (${data.summary.alokasiUtama.persen}%)`, 110, 57);

      // Tabel Data Transaksi
      const tableHeaders = [
        ["Tanggal", "No. Transaksi", "Pelanggan", "Plat Nomor", "Mekanik", "Jasa", "Sparepart", "Total"]
      ];

      const tableRows = data.list.map((item) => [
        formatDate(item.tanggal),
        item.noTransaksi || "-",
        item.pelanggan || "-",
        item.platNomor || "-",
        item.mekanik || "-",
        formatRupiah(item.totalJasa || 0),
        formatRupiah(item.totalSparepart || 0),
        formatRupiah(item.jumlah || 0),
      ]);

      autoTable(doc, {
        startY: 68,
        head: tableHeaders,
        body: tableRows,
        theme: "striped",
        headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontStyle: "bold" },
        styles: { fontSize: 8, cellPadding: 2.5 },
        columnStyles: {
          5: { halign: "right" },
          6: { halign: "right" },
          7: { halign: "right", fontStyle: "bold" },
        },
      });

      // --- PERBAIKAN METODE DOWNLOAD PDF ---
      const pdfBlob = doc.output("blob");
      const url = URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `Laporan_Pemasukan_BengkelSyawal_${mode}_${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error("Gagal mendownload PDF:", error);
      alert("Terjadi kesalahan saat membuat file PDF.");
    }
  };
  // ==================== FITUR EXPORT EXCEL ====================
  const handleExportExcel = async () => {
    if (data.list.length === 0) {
      alert("Tidak ada data untuk diekspor!");
      return;
    }

    try {
      const workbook = new ExcelJS.Workbook();
      workbook.creator = "Bengkel Syawal";
      workbook.created = new Date();

      // -------------------------------------------------------------
      // SHEET 1: RINGKASAN LAPORAN
      // -------------------------------------------------------------
      const summarySheet = workbook.addWorksheet("Ringkasan Laporan");

      // Title
      summarySheet.mergeCells("B2:D2");
      const titleCell = summarySheet.getCell("B2");
      titleCell.value = "LAPORAN RINGKASAN PEMASUKAN BENGKEL SYAWAL";
      titleCell.font = { name: "Arial", size: 14, bold: true, color: { argb: "FF065F46" } };

      // Meta Information
      summarySheet.getCell("B3").value = `Periode: ${getPeriodeText()} (Mode: ${mode.toUpperCase()})`;
      summarySheet.getCell("B3").font = { italic: true, size: 10, color: { argb: "FF6B7280" } };

      summarySheet.getCell("B4").value = `Tanggal Cetak: ${new Date().toLocaleString("id-ID")}`;
      summarySheet.getCell("B4").font = { italic: true, size: 10, color: { argb: "FF6B7280" } };

      // Header Ringkasan Table
      const summaryHeaders = ["Indikator / Parameter", "Nilai / Jumlah"];
      summarySheet.getRow(6).values = ["", summaryHeaders[0], summaryHeaders[1]];

      const summaryHeaderRow = summarySheet.getRow(6);
      summaryHeaderRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
      ["B6", "C6"].forEach((cellRef) => {
        const cell = summarySheet.getCell(cellRef);
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF10B981" }, // Emerald color
        };
        cell.alignment = { vertical: "middle", horizontal: "center" };
      });

      // Data Ringkasan
      const summaryData = [
        ["Total Pemasukan", data.summary.totalPemasukan, '"Rp"#,##0'],
        ["Rata-Rata Pemasukan Per Hari", data.summary.rataRataPerHari, '"Rp"#,##0'],
        ["Total Transaksi Selesai", data.summary.totalTransaksi, '#,##0" Transaksi"'],
        ["Sumber Utama Pemasukan", `${data.summary.alokasiUtama.nama} (${data.summary.alokasiUtama.persen}%)`, "@"],
      ];

      summaryData.forEach((row, idx) => {
        const rowIndex = 7 + idx;
        const r = summarySheet.getRow(rowIndex);
        r.values = ["", row[0], row[1]];

        const cellB = summarySheet.getCell(`B${rowIndex}`);
        const cellC = summarySheet.getCell(`C${rowIndex}`);

        cellB.font = { bold: true };
        cellC.numFmt = row[2] as string;
        cellC.alignment = { horizontal: idx < 2 ? "right" : "left" };

        // Border styling
        [cellB, cellC].forEach((cell) => {
          cell.border = {
            top: { style: "thin", color: { argb: "FFE5E7EB" } },
            left: { style: "thin", color: { argb: "FFE5E7EB" } },
            bottom: { style: "thin", color: { argb: "FFE5E7EB" } },
            right: { style: "thin", color: { argb: "FFE5E7EB" } },
          };
        });
      });

      summarySheet.getColumn("B").width = 30;
      summarySheet.getColumn("C").width = 35;


      // -------------------------------------------------------------
      // SHEET 2: RINCIAN TRANSAKSI
      // -------------------------------------------------------------
      const sheet = workbook.addWorksheet("Rincian Transaksi");

      // Header Judul Sheet Rincian
      sheet.mergeCells("A1:H1");
      const rincianTitle = sheet.getCell("A1");
      rincianTitle.value = "RINCIAN TRANSAKSI KAS MASUK BENGKEL SYAWAL";
      rincianTitle.font = { name: "Arial", size: 12, bold: true, color: { argb: "FF065F46" } };
      rincianTitle.alignment = { vertical: "middle" };

      // Header Kolom Tabel
      const headers = [
        "No",
        "Tanggal",
        "No. Transaksi",
        "Pelanggan",
        "Plat Nomor",
        "Mekanik",
        "Total Jasa",
        "Total Sparepart",
        "Total Pemasukan",
      ];

      const headerRow = sheet.addRow(headers);
      headerRow.height = 24;

      headerRow.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF10B981" }, // Emerald Green
        };
        cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10 };
        cell.alignment = { vertical: "middle", horizontal: "center" };
        cell.border = {
          top: { style: "medium", color: { argb: "FF059669" } },
          bottom: { style: "medium", color: { argb: "FF059669" } },
        };
      });

      // Isi Data
      data.list.forEach((item, index) => {
        const row = sheet.addRow([
          index + 1,
          formatDate(item.tanggal),
          item.noTransaksi || "-",
          item.pelanggan || "-",
          item.platNomor || "-",
          item.mekanik || "-",
          item.totalJasa || 0,
          item.totalSparepart || 0,
          item.jumlah || 0,
        ]);

        row.height = 20;

        // Styling Sel per Kolom
        row.getCell(1).alignment = { horizontal: "center", vertical: "middle" }; // No
        row.getCell(2).alignment = { horizontal: "center", vertical: "middle" }; // Tanggal
        row.getCell(3).alignment = { horizontal: "center", vertical: "middle" }; // No Transaksi
        row.getCell(4).alignment = { horizontal: "left", vertical: "middle" };   // Pelanggan
        row.getCell(5).alignment = { horizontal: "center", vertical: "middle" }; // Plat
        row.getCell(6).alignment = { horizontal: "left", vertical: "middle" };   // Mekanik

        // Format Rupiah
        const jasaCell = row.getCell(7);
        const spCell = row.getCell(8);
        const totalCell = row.getCell(9);

        [jasaCell, spCell, totalCell].forEach((c) => {
          c.numFmt = '"Rp"#,##0';
          c.alignment = { horizontal: "right", vertical: "middle" };
        });
        totalCell.font = { bold: true, color: { argb: "FF065F46" } };

        // Border & Zebra Striping
        row.eachCell((cell) => {
          cell.border = {
            top: { style: "thin", color: { argb: "FFE5E7EB" } },
            bottom: { style: "thin", color: { argb: "FFE5E7EB" } },
            left: { style: "thin", color: { argb: "FFE5E7EB" } },
            right: { style: "thin", color: { argb: "FFE5E7EB" } },
          };

          if (index % 2 === 1) {
            cell.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: "FFF9FAFB" }, // Light gray zebra background
            };
          }
        });
      });

      // Baris Total di bagian Bawah Tabel Rincian
      const totalRowIndex = data.list.length + 3;
      sheet.mergeCells(`A${totalRowIndex}:F${totalRowIndex}`);
      const labelTotalCell = sheet.getCell(`A${totalRowIndex}`);
      labelTotalCell.value = "TOTAL PEMASUKAN PERIODE INI";
      labelTotalCell.font = { bold: true, size: 10 };
      labelTotalCell.alignment = { horizontal: "right", vertical: "middle" };

      // Formula Excel Sum untuk total
      const sumJasaCell = sheet.getCell(`G${totalRowIndex}`);
      sumJasaCell.value = { formula: `SUM(G3:G${totalRowIndex - 1})` };
      sumJasaCell.numFmt = '"Rp"#,##0';
      sumJasaCell.font = { bold: true };

      const sumSpCell = sheet.getCell(`H${totalRowIndex}`);
      sumSpCell.value = { formula: `SUM(H3:H${totalRowIndex - 1})` };
      sumSpCell.numFmt = '"Rp"#,##0';
      sumSpCell.font = { bold: true };

      const sumTotalCell = sheet.getCell(`I${totalRowIndex}`);
      sumTotalCell.value = { formula: `SUM(I3:I${totalRowIndex - 1})` };
      sumTotalCell.numFmt = '"Rp"#,##0';
      sumTotalCell.font = { bold: true, color: { argb: "FF065F46" } };

      // Style Baris Total
      [labelTotalCell, sumJasaCell, sumSpCell, sumTotalCell].forEach((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFE6F4EA" }, // Light emerald highlight
        };
        cell.border = {
          top: { style: "thin", color: { argb: "FF10B981" } },
          bottom: { style: "double", color: { argb: "FF10B981" } },
        };
      });

      // Pengaturan Lebar Kolom Otomatis
      sheet.columns = [
        { width: 6 },  // No
        { width: 15 }, // Tanggal
        { width: 20 }, // No. Transaksi
        { width: 25 }, // Pelanggan
        { width: 14 }, // Plat
        { width: 20 }, // Mekanik
        { width: 20 }, // Jasa
        { width: 20 }, // Sparepart
        { width: 22 }, // Total
      ];

      // Export File ke Download Browser
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Laporan_Pemasukan_BengkelSyawal_${mode}_${Date.now()}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error("Gagal mendownload Excel:", error);
      alert("Terjadi kesalahan saat membuat file Excel.");
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-sans bg-gray-50/50 min-h-screen">
      {/* 1. HEADER DENGAN TOMBOL EKSPOR */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <FiTrendingUp className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Laporan Pemasukan</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Rekapitulasi seluruh transaksi servis & penjualan produk kas masuk Bengkel Syawal.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-4 py-2 border border-emerald-200 text-emerald-600 rounded-lg text-xs font-semibold hover:bg-emerald-50 transition cursor-pointer"
          >
            <FiDownload /> PDF
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-2 px-4 py-2 border border-emerald-200 text-emerald-600 rounded-lg text-xs font-semibold hover:bg-emerald-50 transition cursor-pointer"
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
                ? "bg-white text-emerald-600 shadow-sm"
                : "text-gray-500 hover:text-gray-800"
                }`}
            >
              Pemasukan {m}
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
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          )}

          {mode === "bulanan" && (
            <>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {[2024, 2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Input Pencarian */}
        <div className="relative w-full md:w-64">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
          <input
            type="text"
            placeholder="Cari transaksi / pelanggan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* 4. STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              TOTAL PEMASUKAN {mode.toUpperCase()}
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <FiCreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-extrabold text-gray-900">
              {formatRupiah(data.summary.totalPemasukan)}
            </p>
            <p className="text-[11px] text-emerald-600 font-medium mt-1">
              Statistik kas masuk terverifikasi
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
            <p className="text-[11px] text-gray-400 mt-1">Estimasi pendapatan harian</p>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              TOTAL TRANSAKSI
            </span>
            <div className="p-2 bg-blue-50 text-blue-500 rounded-lg">
              <FiFileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-extrabold text-gray-900">
              {data.summary.totalTransaksi} Transaksi
            </p>
            <p className="text-[11px] text-gray-400 mt-1">Status seluruhnya Lunas</p>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              SUMBER UTAMA
            </span>
            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded-full">
              Dominan
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
              <FiTool className="text-emerald-600 w-5 h-5" />
              {data.summary.alokasiUtama.nama}
            </p>
            <p className="text-[11px] text-gray-400 mt-1">
              {data.summary.alokasiUtama.persen}% dari total kas masuk
            </p>
          </div>
        </div>
      </div>

      {/* 5. TABEL DATA RINCIAN TRANSAKSI */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h3 className="text-sm font-bold text-gray-800">Rincian Transaksi Pemasukan</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Menampilkan data dalam mode:{" "}
              <strong className="text-gray-700 capitalize">
                {mode} ({getPeriodeText()})
              </strong>
            </p>
          </div>
          <span className="text-xs font-medium text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
            Total: {data.list.length} data ditemukan
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-xs text-gray-400">Memuat data pemasukan...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50/50 text-gray-500 font-semibold border-b border-gray-100">
                <tr>
                  <th className="p-4">Tanggal</th>
                  <th className="p-4">No. Transaksi</th>
                  <th className="p-4">Pelanggan</th>
                  <th className="p-4">Plat Nomor</th>
                  <th className="p-4">Mekanik</th>
                  <th className="p-4 text-right">Jasa</th>
                  <th className="p-4 text-right">Sparepart</th>
                  <th className="p-4 text-right">Total Pemasukan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-gray-700">
                {data.list.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-gray-400">
                      Tidak ada catatan pemasukan ditemukan.
                    </td>
                  </tr>
                ) : (
                  data.list.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition">
                      <td className="p-4 font-medium">{formatDate(item.tanggal)}</td>
                      <td className="p-4 font-semibold text-gray-900">{item.noTransaksi}</td>
                      <td className="p-4 font-medium text-gray-800">{item.pelanggan}</td>
                      <td className="p-4 font-mono text-[11px] text-gray-500">{item.platNomor}</td>
                      <td className="p-4 text-gray-600">{item.mekanik}</td>
                      <td className="p-4 text-right text-gray-600">{formatRupiah(item.totalJasa)}</td>
                      <td className="p-4 text-right text-gray-600">{formatRupiah(item.totalSparepart)}</td>
                      <td className="p-4 text-right font-extrabold text-emerald-600">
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