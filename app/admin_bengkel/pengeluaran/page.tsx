"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FiTrendingDown,
  FiCalendar,
  FiDollarSign,
  FiClock,
  FiSearch,
  FiPlus,
  FiX,
  FiLoader,
} from "react-icons/fi";

// Tipe data Pengeluaran dari API/Database
interface Pengeluaran {
  id: number;
  tanggal: string;
  kategori: string;
  keterangan: string;
  jumlah: number;
  createdAt?: string;
}

export default function PengeluaranPage() {
  // State Filter & Search
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("");
  const [tanggalAwal, setTanggalAwal] = useState("");
  const [tanggalAkhir, setTanggalAkhir] = useState("");

  // State Data & Status
  const [dataPengeluaran, setDataPengeluaran] = useState<Pengeluaran[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State Modal Tambah
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formTanggal, setFormTanggal] = useState("");
  const [formKategori, setFormKategori] = useState("Operasional");
  const [formKeterangan, setFormKeterangan] = useState("");
  const [formJumlah, setFormJumlah] = useState("");

  // Format Rupiah
  const formatRupiah = (nominal: number) => {
    return "Rp " + Number(nominal || 0).toLocaleString("id-ID");
  };

  // Format Tanggal (YYYY-MM-DD ke format lokal)
  const formatTanggal = (dateString: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // 1. Fetch Data Pengeluaran dari API Database
  const fetchPengeluaran = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (kategori) params.append("kategori", kategori);
      if (tanggalAwal) params.append("startDate", tanggalAwal);
      if (tanggalAkhir) params.append("endDate", tanggalAkhir);

      const res = await fetch(`/api/admin_bengkel/pengeluaran?${params.toString()}`);
      const json = await res.json();

      if (json.success) {
        setDataPengeluaran(json.data || []);
      } else {
        console.error("Gagal memuat pengeluaran:", json.message);
      }
    } catch (error) {
      console.error("Error fetching pengeluaran:", error);
    } finally {
      setIsLoading(false);
    }
  }, [search, kategori, tanggalAwal, tanggalAkhir]);

  // Efek samping untuk panggil data saat filter berubah
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPengeluaran();
    }, 300); // Debounce pencarian

    return () => clearTimeout(timer);
  }, [fetchPengeluaran]);

  // Buka Modal Tambah
  const handleBukaModal = () => {
    setFormTanggal(new Date().toISOString().split("T")[0]);
    setFormKategori("Operasional");
    setFormKeterangan("");
    setFormJumlah("");
    setIsModalOpen(true);
  };

  // 2. Submit Data Pengeluaran Baru ke API
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formKeterangan || !formJumlah) {
      alert("Keterangan dan Nominal wajib diisi!");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin_bengkel/pengeluaran", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tanggal: formTanggal,
          kategori: formKategori,
          keterangan: formKeterangan,
          jumlah: Number(formJumlah),
        }),
      });

      const json = await res.json();

      if (json.success) {
        setIsModalOpen(false);
        fetchPengeluaran(); // Reload data dari database
      } else {
        alert(json.message || "Gagal menyimpan pengeluaran");
      }
    } catch (error) {
      console.error("Error submit pengeluaran:", error);
      alert("Terjadi kesalahan sistem saat menyimpan data.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Hitung Kalkulasi Statistik Real-time dari Database
  const todayStr = new Date().toISOString().split("T")[0];

  const pengeluaranHarian = dataPengeluaran
    .filter((item) => item.tanggal && item.tanggal.startsWith(todayStr))
    .reduce((acc, curr) => acc + Number(curr.jumlah), 0);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const pengeluaranMingguan = dataPengeluaran
    .filter((item) => new Date(item.tanggal) >= sevenDaysAgo)
    .reduce((acc, curr) => acc + Number(curr.jumlah), 0);

  const currentMonthStr = todayStr.substring(0, 7); // YYYY-MM
  const pengeluaranBulanan = dataPengeluaran
    .filter((item) => item.tanggal && item.tanggal.startsWith(currentMonthStr))
    .reduce((acc, curr) => acc + Number(curr.jumlah), 0);

  const totalPengeluaran = dataPengeluaran.reduce(
    (acc, curr) => acc + Number(curr.jumlah),
    0
  );

  return (
    <div className="min-h-screen bg-slate-50 p-6 space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Manajemen Pengeluaran
          </h1>
          <p className="text-sm text-gray-500">
            Kelola dan pantau seluruh transaksi pengeluaran operasional bengkel.
          </p>
        </div>
        <button
          onClick={handleBukaModal}
          suppressHydrationWarning
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 shadow-sm transition"
        >
          <FiPlus className="w-4 h-4" />
          Tambah Pengeluaran
        </button>
      </div>

      {/* Grid Statistik Kartu */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Harian */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-red-50 text-red-600 rounded-xl">
            <FiClock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Pengeluaran Harian
            </p>
            <h4 className="text-lg font-bold text-slate-800 mt-0.5">
              {formatRupiah(pengeluaranHarian)}
            </h4>
            <span className="text-[11px] text-red-600 font-medium">Hari ini</span>
          </div>
        </div>

        {/* Mingguan */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
            <FiCalendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Pengeluaran Mingguan
            </p>
            <h4 className="text-lg font-bold text-slate-800 mt-0.5">
              {formatRupiah(pengeluaranMingguan)}
            </h4>
            <span className="text-[11px] text-orange-600 font-medium">
              7 Hari terakhir
            </span>
          </div>
        </div>

        {/* Bulanan */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <FiTrendingDown className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Pengeluaran Bulanan
            </p>
            <h4 className="text-lg font-bold text-slate-800 mt-0.5">
              {formatRupiah(pengeluaranBulanan)}
            </h4>
            <span className="text-[11px] text-amber-600 font-medium">
              Bulan ini
            </span>
          </div>
        </div>

        {/* Total Keseluruhan */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-slate-100 text-slate-700 rounded-xl">
            <FiDollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Total Pengeluaran
            </p>
            <h4 className="text-lg font-bold text-slate-800 mt-0.5">
              {formatRupiah(totalPengeluaran)}
            </h4>
            <span className="text-[11px] text-slate-500 font-medium">
              Akumulasi terfilter
            </span>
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
            suppressHydrationWarning
            placeholder="Cari berdasarkan keterangan pengeluaran..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        {/* Filter Kategori */}
        <div className="w-full md:w-48">
          <select
            value={kategori}
            suppressHydrationWarning
            onChange={(e) => setKategori(e.target.value)}
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="">Semua Kategori</option>
            <option value="Pembelian Stok">Pembelian Stok</option>
            <option value="Operasional">Operasional</option>
            <option value="Gaji Karyawan">Gaji Karyawan</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>

        {/* Filter Tanggal Awal */}
        <div className="w-full md:w-auto">
          <input
            type="date"
            suppressHydrationWarning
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
            suppressHydrationWarning
            value={tanggalAkhir}
            onChange={(e) => setTanggalAkhir(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* Tabel Pengeluaran */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                <th className="py-3.5 px-4">Tanggal</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-4">Keterangan</th>
                <th className="py-3.5 px-4 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <FiLoader className="w-5 h-5 animate-spin text-blue-600" />
                      <span>Memuat data pengeluaran dari database...</span>
                    </div>
                  </td>
                </tr>
              ) : dataPengeluaran.length > 0 ? (
                dataPengeluaran.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="py-4 px-4 whitespace-nowrap text-slate-500">
                      {formatTanggal(item.tanggal)}
                    </td>
                    <td className="py-4 px-4 text-slate-600">
                      <span className="px-2.5 py-1 bg-slate-100 rounded-md text-xs font-medium text-slate-600">
                        {item.kategori}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-medium text-slate-800 max-w-xs truncate">
                      {item.keterangan}
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-red-600 whitespace-nowrap">
                      {formatRupiah(item.jumlah)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400">
                    Tidak ada data pengeluaran yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL TAMBAH PENGELUARAN */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl relative space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-bold text-gray-800">
                Tambah Pengeluaran Baru
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <FiX className="text-xl" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">
                  Tanggal
                </label>
                <input
                  type="date"
                  suppressHydrationWarning
                  value={formTanggal}
                  onChange={(e) => setFormTanggal(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">
                  Kategori
                </label>
                <select
                  value={formKategori}
                  suppressHydrationWarning
                  onChange={(e) => setFormKategori(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Pembelian Stok">Pembelian Stok</option>
                  <option value="Operasional">Operasional</option>
                  <option value="Gaji Karyawan">Gaji Karyawan</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">
                  Keterangan
                </label>
                <input
                  type="text"
                  suppressHydrationWarning
                  placeholder="Contoh: Beli oli mesin / Listrik bulanan"
                  value={formKeterangan}
                  onChange={(e) => setFormKeterangan(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">
                  Nominal (Rp)
                </label>
                <input
                  type="number"
                  suppressHydrationWarning
                  placeholder="Contoh: 1500000"
                  value={formJumlah}
                  onChange={(e) => setFormJumlah(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg border text-sm text-slate-600 hover:bg-slate-100 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-sm text-white hover:bg-blue-700 transition flex items-center gap-2"
                >
                  {isSubmitting && <FiLoader className="animate-spin" />}
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}