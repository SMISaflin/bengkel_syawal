"use client";

import { useState, useEffect, useCallback } from "react";
import {
    FiTrendingUp,
    FiCalendar,
    FiDollarSign,
    FiClock,
    FiSearch,
    FiRefreshCw
} from "react-icons/fi";

// Tipe data Pemasukan sesuai response API & Prisma
interface PemasukanItem {
    id: number;
    tanggal: string;
    keterangan: string | null;
    jumlah: number | string;
    transaksiId: number | null;
    transaksi?: {
        id: number;
        noTransaksi: string;
        pelanggan?: {
            nama: string;
            plat_nomor: string | null;
        };
        mekanik?: {
            nama: string;
        };
    } | null;
}

export default function PemasukanPage() {
    // State Data & Loading
    const [dataPemasukan, setDataPemasukan] = useState<PemasukanItem[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    // State Filter & Search
    const [search, setSearch] = useState("");
    const [sumber, setSumber] = useState("");
    const [tanggalAwal, setTanggalAwal] = useState("");
    const [tanggalAkhir, setTanggalAkhir] = useState("");

    // --- Fetch Data dari API ---
    const fetchPemasukan = useCallback(async () => {
        setIsLoading(true);
        try {
            const queryParams = new URLSearchParams();
            if (search) queryParams.append("search", search);
            if (tanggalAwal) queryParams.append("startDate", tanggalAwal);
            if (tanggalAkhir) queryParams.append("endDate", tanggalAkhir);

            const res = await fetch(`/api/admin_bengkel/pemasukan?${queryParams.toString()}`);
            const result = await res.json();

            if (result.success && Array.isArray(result.data)) {
                setDataPemasukan(result.data);
            } else {
                setDataPemasukan([]);
            }
        } catch (error) {
            console.error("Gagal mengambil data pemasukan:", error);
            setDataPemasukan([]);
        } finally {
            setIsLoading(false);
        }
    }, [search, tanggalAwal, tanggalAkhir]);

    // Re-fetch saat filter query berubah
    useEffect(() => {
        const handler = setTimeout(() => {
            fetchPemasukan();
        }, 300); // Debounce pencarian

        return () => clearTimeout(handler);
    }, [fetchPemasukan]);

    // Format Rupiah
    const formatRupiah = (nominal: number | string) => {
        const val = typeof nominal === "string" ? parseFloat(nominal) : nominal;
        return "Rp " + (val || 0).toLocaleString("id-ID");
    };

    // Format Tanggal Tampilan (DD/MM/YYYY HH:mm)
    const formatTanggal = (dateString: string) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return date.toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // Filter lokal berdasarkan Jenis Sumber (Servis vs Manual/Lainnya)
    const filteredData = dataPemasukan.filter((item) => {
        if (sumber === "Servis Kendaraan") {
            return item.transaksiId !== null;
        }
        if (sumber === "Lainnya") {
            return item.transaksiId === null;
        }
        return true;
    });

    // --- Kalkulasi Statistik Dinamis (Berdasarkan Tanggal Sistem Riil) ---
    const now = new Date();
    const todayStr = now.toISOString().split("T")[0]; // YYYY-MM-DD hari ini

    // Tanggal 7 hari yang lalu
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 7);

    // Month & Year saat ini
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const pemasukanHarian = dataPemasukan
        .filter((item) => {
            const itemDate = new Date(item.tanggal).toISOString().split("T")[0];
            return itemDate === todayStr;
        })
        .reduce((acc, curr) => acc + Number(curr.jumlah), 0);

    const pemasukanMingguan = dataPemasukan
        .filter((item) => {
            const itemDate = new Date(item.tanggal);
            return itemDate >= sevenDaysAgo && itemDate <= now;
        })
        .reduce((acc, curr) => acc + Number(curr.jumlah), 0);

    const pemasukanBulanan = dataPemasukan
        .filter((item) => {
            const itemDate = new Date(item.tanggal);
            return itemDate.getFullYear() === currentYear && itemDate.getMonth() === currentMonth;
        })
        .reduce((acc, curr) => acc + Number(curr.jumlah), 0);

    const totalPemasukan = dataPemasukan.reduce((acc, curr) => acc + Number(curr.jumlah), 0);

    return (
        <div className="min-h-screen bg-slate-50 p-6 space-y-6">

            {/* Header Halaman */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Manajemen Pemasukan</h1>
                    <p className="text-sm text-gray-500">Rekapitulasi otomatis pendapatan dari transaksi servis dan penjualan.</p>
                </div>
                <button
                    onClick={fetchPemasukan}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 font-medium hover:bg-slate-100 transition-colors self-start md:self-auto"
                >
                    <FiRefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                    Refresh Data
                </button>
            </div>

            {/* Grid Statistik Kartu */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* Harian */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                        <FiClock className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs font-medium text-slate-500">Pemasukan Harian</p>
                        <h4 className="text-lg font-bold text-slate-800 mt-0.5">{formatRupiah(pemasukanHarian)}</h4>
                        <span className="text-[11px] text-emerald-600 font-medium">Hari ini</span>
                    </div>
                </div>

                {/* Mingguan */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <FiCalendar className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs font-medium text-slate-500">Pemasukan Mingguan</p>
                        <h4 className="text-lg font-bold text-slate-800 mt-0.5">{formatRupiah(pemasukanMingguan)}</h4>
                        <span className="text-[11px] text-blue-600 font-medium">7 Hari terakhir</span>
                    </div>
                </div>

                {/* Bulanan */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                        <FiTrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs font-medium text-slate-500">Pemasukan Bulanan</p>
                        <h4 className="text-lg font-bold text-slate-800 mt-0.5">{formatRupiah(pemasukanBulanan)}</h4>
                        <span className="text-[11px] text-indigo-600 font-medium">Bulan ini</span>
                    </div>
                </div>

                {/* Total Keseluruhan */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
                    <div className="p-3 bg-slate-100 text-slate-700 rounded-xl">
                        <FiDollarSign className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs font-medium text-slate-500">Total Pemasukan</p>
                        <h4 className="text-lg font-bold text-slate-800 mt-0.5">{formatRupiah(totalPemasukan)}</h4>
                        <span className="text-[11px] text-slate-500 font-medium">Akumulasi terfilter</span>
                    </div>
                </div>
            </div>

            {/* Filter & Pencarian Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center gap-4">
                {/* Input Pencarian */}
                <div className="relative w-full md:flex-1">
                    <FiSearch className="absolute left-3.5 top-3.5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Cari berdasarkan invoice, pelanggan, atau keterangan..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                </div>

                {/* Filter Sumber */}
                <div className="w-full md:w-48">
                    <select
                        value={sumber}
                        onChange={(e) => setSumber(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                        <option value="">Semua Sumber</option>
                        <option value="Servis Kendaraan">Servis Kendaraan</option>
                        <option value="Lainnya">Lainnya (Manual)</option>
                    </select>
                </div>

                {/* Filter Tanggal Awal */}
                <div className="w-full md:w-auto">
                    <input
                        type="date"
                        value={tanggalAwal}
                        onChange={(e) => setTanggalAwal(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                </div>

                <span className="text-slate-400 hidden md:inline">-</span>

                {/* Filter Tanggal Akhir */}
                <div className="w-full md:w-auto">
                    <input
                        type="date"
                        value={tanggalAkhir}
                        onChange={(e) => setTanggalAkhir(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                </div>
            </div>

            {/* Tabel Pemasukan */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                                <th className="py-3.5 px-4">Tanggal</th>
                                <th className="py-3.5 px-4">No. Transaksi</th>
                                <th className="py-3.5 px-4">Pelanggan</th>
                                <th className="py-3.5 px-4">Sumber</th>
                                <th className="py-3.5 px-4">Keterangan</th>
                                <th className="py-3.5 px-4 text-right">Nominal</th>
                                <th className="py-3.5 px-4 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-slate-400">
                                        Memuat data pemasukan dari server...
                                    </td>
                                </tr>
                            ) : filteredData.length > 0 ? (
                                filteredData.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="py-4 px-4 whitespace-nowrap text-slate-500">
                                            {formatTanggal(item.tanggal)}
                                        </td>
                                        <td className="py-4 px-4 font-semibold text-blue-600 whitespace-nowrap">
                                            {item.transaksi?.noTransaksi || "-"}
                                        </td>
                                        <td className="py-4 px-4 font-medium text-slate-800">
                                            {item.transaksi?.pelanggan?.nama || "Umum / Non-Servis"}
                                            {item.transaksi?.pelanggan?.plat_nomor && (
                                                <span className="block text-xs font-normal text-slate-400">
                                                    {item.transaksi.pelanggan.plat_nomor}
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-4 px-4 text-slate-600">
                                            <span className="px-2.5 py-1 bg-slate-100 rounded-md text-xs font-medium text-slate-600">
                                                {item.transaksiId ? "Servis Kendaraan" : "Lainnya"}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-slate-600 max-w-xs truncate">
                                            {item.keterangan || "Pemasukan Transaksi"}
                                        </td>
                                        <td className="py-4 px-4 text-right font-bold text-slate-800 whitespace-nowrap">
                                            {formatRupiah(item.jumlah)}
                                        </td>
                                        <td className="py-4 px-4 text-center whitespace-nowrap">
                                            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">
                                                Lunas
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-slate-400">
                                        Tidak ada data pemasukan yang cocok dengan filter.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
}