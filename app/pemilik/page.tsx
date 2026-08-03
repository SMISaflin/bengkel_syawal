"use client";

import React, { useEffect, useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Package,
  Users,
  Wallet,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  Calendar,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface DashboardData {
  stats: {
    totalPemasukan: number;
    totalPengeluaran: number;
    saldo: number;
    totalSparepart: {
      totalJenis: number;
      stokKritisCount: number;
    };
    totalPegawai: {
      total: number;
      mekanik: number;
    };
  };
  monthlyData: Array<{
    month: string;
    pemasukan: number;
    pengeluaran: number;
  }>;
  lowStockSpareparts: Array<{
    name: string;
    category: string;
    stock: number;
    minStock: number;
  }>;
  recentTransactions: Array<{
    id: string;
    type: "Pemasukan" | "Pengeluaran";
    desc: string;
    amount: string;
    date: string;
    status: string;
  }>;
}

export default function DashboardPemilikPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/pemilik/dashboard", {
        cache: "no-store",
      });
      const result = await response.json();

      if (result.success) {
        setData(result.data);
      } else {
        setError(result.message || "Gagal memuat data dashboard.");
      }
    } catch (err) {
      console.error("Fetch Error:", err);
      setError("Gagal terhubung ke server. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Format ke Rupiah
  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Periode bulan saat ini
  const currentMonthYear = new Date().toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  // Tampilan Loading Skeleton
  if (loading) {
    return (
      <div className="p-6 md:p-8 bg-slate-50 min-h-screen text-slate-800 space-y-8 font-sans flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-slate-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Memuat data dashboard...</p>
      </div>
    );
  }

  // Tampilan Error State
  if (error || !data) {
    return (
      <div className="p-6 md:p-8 bg-slate-50 min-h-screen text-slate-800 flex flex-col items-center justify-center">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center max-w-md">
          <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">Gagal Memuat Data</h2>
          <p className="text-sm text-slate-500 mt-1 mb-4">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  // Pemetaan data statistik dari API
  const stats = [
    {
      title: "Total Pemasukan",
      value: formatRupiah(data.stats.totalPemasukan),
      change: "+0.0%",
      isPositive: true,
      icon: TrendingUp,
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-600",
      borderColor: "border-emerald-200",
      period: "Bulan ini",
    },
    {
      title: "Total Pengeluaran",
      value: formatRupiah(data.stats.totalPengeluaran),
      change: "-0.0%",
      isPositive: true,
      icon: TrendingDown,
      bgColor: "bg-rose-50",
      textColor: "text-rose-600",
      borderColor: "border-rose-200",
      period: "Bulan ini",
    },
    {
      title: "Saldo",
      value: formatRupiah(data.stats.saldo),
      change: "+0.0%",
      isPositive: true,
      icon: Wallet,
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
      borderColor: "border-blue-200",
      period: "Bulan ini",
    },
    {
      title: "Total Sparepart",
      value: `${data.stats.totalSparepart.totalJenis} Jenis`,
      subtext: `${data.stats.totalSparepart.stokKritisCount} item stok kritis`,
      icon: Package,
      bgColor: "bg-amber-50",
      textColor: "text-amber-600",
      borderColor: "border-amber-200",
    },
    {
      title: "Total Pegawai",
      value: `${data.stats.totalPegawai.total} Orang`,
      subtext: `${data.stats.totalPegawai.mekanik} Mekanik`,
      icon: Users,
      bgColor: "bg-indigo-50",
      textColor: "text-indigo-600",
      borderColor: "border-indigo-200",
    },
  ];

  // Nilai maksimum untuk skala Bar Chart secara dinamis
  const maxChartValue = Math.max(
    ...data.monthlyData.map((d) => Math.max(d.pemasukan, d.pengeluaran)),
    10
  );

  return (
    <div className="p-6 md:p-8 bg-slate-50 min-h-screen text-slate-800 space-y-8 font-sans">
      {/* Header Halaman */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">
            Ringkasan statistik keuangan, inventaris sparepart, dan aktivitas Bengkel Syawal.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs bg-slate-100 text-slate-700 px-3.5 py-2 rounded-xl font-medium border border-slate-200">
            <Calendar className="w-4 h-4 text-slate-500" />
            <span>
              Periode: <strong className="text-slate-900 font-semibold">{currentMonthYear}</strong>
            </span>
          </div>
          <button
            onClick={fetchDashboardData}
            title="Refresh Data"
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl border border-slate-200 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid Cards Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
        {stats.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{item.title}</span>
                <div className={`p-2.5 rounded-xl ${item.bgColor} ${item.textColor} border ${item.borderColor}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <div className="mt-4">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{item.value}</h3>

                {item.change ? (
                  <div className="flex items-center gap-1.5 mt-2 text-xs">
                    <span
                      className={`inline-flex items-center font-semibold px-2 py-0.5 rounded-md ${item.isPositive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                    >
                      {item.isPositive ? (
                        <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                      ) : (
                        <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                      )}
                      {item.change}
                    </span>
                    <span className="text-slate-400">{item.period}</span>
                  </div>
                ) : (
                  <p className="text-xs text-amber-600 font-medium mt-2 flex items-center gap-1">
                    {item.subtext}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Visualisasi Grafik Statistik & Alert Stok */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Grafis Bar Chart */}
        <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">Statistik Pendapatan & Pengeluaran</h2>
              <p className="text-xs text-slate-500 mt-0.5">Perbandingan performa keuangan 6 bulan terakhir (dalam Juta Rp)</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200/60 self-start sm:self-auto">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block shadow-sm"></span>
                <span className="text-slate-700">Pemasukan</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500 inline-block shadow-sm"></span>
                <span className="text-slate-700">Pengeluaran</span>
              </div>
            </div>
          </div>

          {/* Bar Chart Visualizer */}
          <div className="h-64 flex items-end justify-between gap-3 sm:gap-6 pt-8 px-2 border-b border-slate-100">
            {data.monthlyData.map((d, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <div className="w-full flex items-end justify-center gap-1.5 h-full">
                  {/* Bar Pemasukan */}
                  <div
                    className="w-1/2 bg-gradient-to-t from-emerald-500 to-emerald-400 hover:from-emerald-600 hover:to-emerald-500 rounded-t-lg transition-all duration-200 relative group/bar shadow-sm"
                    style={{ height: `${(d.pemasukan / maxChartValue) * 100}%` }}
                  >
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] font-medium bg-slate-900 text-white px-2 py-0.5 rounded-md opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap shadow-md z-10">
                      Rp {d.pemasukan}M
                    </span>
                  </div>

                  {/* Bar Pengeluaran */}
                  <div
                    className="w-1/2 bg-gradient-to-t from-rose-500 to-rose-400 hover:from-rose-600 hover:to-rose-500 rounded-t-lg transition-all duration-200 relative group/bar shadow-sm"
                    style={{ height: `${(d.pengeluaran / maxChartValue) * 100}%` }}
                  >
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] font-medium bg-slate-900 text-white px-2 py-0.5 rounded-md opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap shadow-md z-10">
                      Rp {d.pengeluaran}M
                    </span>
                  </div>
                </div>
                <span className="text-xs text-slate-500 mt-2 font-semibold group-hover:text-slate-900 transition-colors">
                  {d.month}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Card Alert Sparepart Stok Menipis */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Stok Sparepart Kritis
              </h2>
              <span className="text-[11px] font-medium text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                Peringatan
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-4">Item yang memerlukan pengadaan (restock) segera.</p>

            <div className="space-y-3">
              {data.lowStockSpareparts.length === 0 ? (
                <p className="text-xs text-slate-400 italic text-center py-4">Semua stok aman.</p>
              ) : (
                data.lowStockSpareparts.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors"
                  >
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800">{item.name}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{item.category}</p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-md ${item.stock === 0 ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"
                          }`}
                      >
                        Stok: {item.stock}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-1 font-medium">Min: {item.minStock}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

     
        </div>
      </div>

      {/* Modern Activity List (Pengganti Tabel) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">Aktivitas Transaksi Terbaru</h2>
            <p className="text-xs text-slate-500 mt-0.5">Catatan riwayat pemasukan dan pengeluaran operasional bengkel.</p>
          </div>
          <button className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
            Lihat Semua <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* List Items */}
        <div className="space-y-3">
          {data.recentTransactions.length === 0 ? (
            <p className="text-xs text-slate-400 italic text-center py-4">Belum ada transaksi recorded.</p>
          ) : (
            data.recentTransactions.map((trx, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-slate-50/60 border border-slate-100 hover:bg-slate-50 hover:border-slate-200/80 transition-all gap-3"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`p-2.5 rounded-xl flex-shrink-0 ${trx.type === "Pemasukan" ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
                      }`}
                  >
                    {trx.type === "Pemasukan" ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{trx.id}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${trx.type === "Pemasukan"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}
                      >
                        {trx.type}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-700 mt-0.5">{trx.desc}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200/50">
                  <div className="text-left sm:text-right">
                    <span
                      className={`text-sm font-bold ${trx.type === "Pemasukan" ? "text-emerald-600" : "text-slate-900"
                        }`}
                    >
                      {trx.amount}
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">{trx.date}</p>
                  </div>

                  <span className="text-xs bg-white text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200 font-medium shadow-2xs">
                    {trx.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}