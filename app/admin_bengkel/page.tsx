"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FiDollarSign,
  FiTrendingDown,
  FiCreditCard,
  FiBox,
  FiLoader,
  FiRefreshCw,
  FiAlertCircle,
} from "react-icons/fi";

// Import komponen Chart.js
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";

// Registrasi modul Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface DashboardData {
  pemasukan: number;
  pengeluaran: number;
  totalSparepart: number;
  chartPemasukan: number[];
  chartPengeluaran: number[];
  labelsChart: string[];
}

export default function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Initial State murni 0 / kosong dari Database
  const [data, setData] = useState<DashboardData>({
    pemasukan: 0,
    pengeluaran: 0,
    totalSparepart: 0,
    chartPemasukan: [],
    chartPengeluaran: [],
    labelsChart: [],
  });

  // Format Angka ke Rupiah
  const formatRupiah = (nominal: number) => {
    return "Rp " + Number(nominal || 0).toLocaleString("id-ID");
  };

  // Fetch Data Dashboard Murni dari API Database
  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/admin_bengkel/dashboard");
      const json = await res.json();

      if (json.success && json.data) {
        setData({
          pemasukan: json.data.pemasukan || 0,
          pengeluaran: json.data.pengeluaran || 0,
          totalSparepart: json.data.totalSparepart || 0,
          chartPemasukan: json.data.chartPemasukan || [],
          chartPengeluaran: json.data.chartPengeluaran || [],
          labelsChart: json.data.labelsChart || [
            "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", 
            "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
          ],
        });
      } else {
        setErrorMessage(json.message || "Gagal mengambil data dari database.");
      }
    } catch (error: any) {
      console.error("Error fetching dashboard data:", error);
      setErrorMessage("Terjadi kesalahan koneksi ke database.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Kalkulasi Otomatis Sisa Saldo: Pemasukan - Pengeluaran (Murni dari DB)
  const sisaSaldo = (data.pemasukan || 0) - (data.pengeluaran || 0);

  // Konfigurasi Data Grafik Pemasukan & Pengeluaran dari Database
  const chartDataConfig = {
    labels:
      data.labelsChart.length > 0
        ? data.labelsChart
        : ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
    datasets: [
      {
        label: "Pemasukan",
        data: data.chartPemasukan,
        borderColor: "#10B981", // Emerald / Green
        backgroundColor: "rgba(16, 185, 129, 0.1)",
        fill: true,
        tension: 0.4,
        borderWidth: 2.5,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: "Pengeluaran",
        data: data.chartPengeluaran,
        borderColor: "#EF4444", // Red
        backgroundColor: "rgba(239, 68, 68, 0.08)",
        fill: true,
        tension: 0.4,
        borderWidth: 2.5,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
        align: "end" as const,
        labels: {
          usePointStyle: true,
          boxWidth: 8,
          font: {
            size: 12,
            weight: 500,
          },
        },
      },
      tooltip: {
        mode: "index" as const,
        intersect: false,
        callbacks: {
          label: function (context: any) {
            let label = context.dataset.label || "";
            if (label) label += ": ";
            if (context.parsed.y !== null) {
              label += "Rp " + context.parsed.y.toLocaleString("id-ID");
            }
            return label;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: { size: 11 },
          color: "#64748B",
        },
      },
      y: {
        grid: {
          color: "#F1F5F9",
        },
        ticks: {
          font: { size: 11 },
          color: "#64748B",
          callback: function (value: any) {
            return "Rp " + (value / 1000000).toFixed(1) + " Jt";
          },
        },
      },
    },
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 space-y-6">
      {/* Header Dashboard */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-sm text-slate-500">
            Selamat datang di Sistem Informasi Keuangan Bengkel Syawal.
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          disabled={isLoading}
          className="self-start md:self-auto bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition shadow-xs disabled:opacity-50"
        >
          <FiRefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          Refresh Data
        </button>
      </div>

      {/* Pesan Error Jika Database/API Bermasalah */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Grid 4 Kartu Statistik */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* 1. Kartu Pemasukan */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 border-b-4 border-b-emerald-500 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Total Pemasukan</p>
            <h3 className="text-xl font-bold text-slate-800">
              {isLoading ? "..." : formatRupiah(data.pemasukan)}
            </h3>
            <span className="inline-block text-[11px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
              Pemasukan Keuangan
            </span>
          </div>
          <div className="p-3 bg-emerald-500 text-white rounded-2xl shadow-xs">
            <FiDollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* 2. Kartu Pengeluaran */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 border-b-4 border-b-red-500 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Total Pengeluaran</p>
            <h3 className="text-xl font-bold text-slate-800">
              {isLoading ? "..." : formatRupiah(data.pengeluaran)}
            </h3>
            <span className="inline-block text-[11px] font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-md">
              Pengeluaran Keuangan
            </span>
          </div>
          <div className="p-3 bg-red-500 text-white rounded-2xl shadow-xs">
            <FiTrendingDown className="w-6 h-6" />
          </div>
        </div>

        {/* 3. Kartu Sisa Saldo (Pemasukan - Pengeluaran) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 border-b-4 border-b-blue-500 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Sisa Saldo Kas</p>
            <h3 className="text-xl font-bold text-slate-800">
              {isLoading ? "..." : formatRupiah(sisaSaldo)}
            </h3>
            <span className="inline-block text-[11px] font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
              Pemasukan − Pengeluaran
            </span>
          </div>
          <div className="p-3 bg-blue-500 text-white rounded-2xl shadow-xs">
            <FiCreditCard className="w-6 h-6" />
          </div>
        </div>

        {/* 4. Kartu Sparepart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 border-b-4 border-b-purple-500 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Total Sparepart</p>
            <h3 className="text-2xl font-bold text-slate-800">
              {isLoading ? "..." : data.totalSparepart}
            </h3>
            <span className="inline-block text-[11px] font-medium text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">
              Item Tersedia
            </span>
          </div>
          <div className="p-3 bg-purple-500 text-white rounded-2xl shadow-xs">
            <FiBox className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Bagian Grafik Pemasukan dan Pengeluaran */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Grafik Pemasukan vs Pengeluaran
            </h2>
            <p className="text-xs text-slate-500">
              Perbandingan tren pendapatan dan pengeluaran bengkel tahun {new Date().getFullYear()}.
            </p>
          </div>
          <div className="self-start sm:self-auto px-3 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600">
            Tahun {new Date().getFullYear()}
          </div>
        </div>

        {/* Container Chart */}
        <div className="h-80 w-full relative">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <FiLoader className="w-5 h-5 animate-spin text-blue-600" />
                <span>Memuat data dari database...</span>
              </div>
            </div>
          )}
          <Line data={chartDataConfig} options={chartOptions as any} />
        </div>
      </div>
    </div>
  );
}