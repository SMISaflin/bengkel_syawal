"use client";

import {
    FiCalendar,
    FiDownload,
    FiFileText,
    FiPlus,
    FiPrinter,
    FiRefreshCw,
    FiSearch,
} from "react-icons/fi";

interface FilterBarProps {
    search: string;
    setSearch: (value: string) => void;

    sumber: string;
    setSumber: (value: string) => void;

    tanggalAwal: string;
    setTanggalAwal: (value: string) => void;

    tanggalAkhir: string;
    setTanggalAkhir: (value: string) => void;

    onTambah: () => void;
}

export default function FilterBar({
    search,
    setSearch,
    sumber,
    setSumber,
    tanggalAwal,
    setTanggalAwal,
    tanggalAkhir,
    setTanggalAkhir,
    onTambah,
}: FilterBarProps) {
    return (
        <div className="bg-white border rounded-2xl shadow-sm p-5 space-y-4">

            {/* Baris Atas */}
            <div className="flex flex-col lg:flex-row gap-4 justify-between">

                {/* Search */}
                <div className="relative flex-1">
                    <FiSearch className="absolute left-3 top-3 text-gray-400" />

                    <input
                        type="text"
                        placeholder="Cari invoice, pelanggan, keterangan..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>

                {/* Tambah */}
                <button
                    onClick={onTambah}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl flex items-center justify-center gap-2 transition"
                >
                    <FiPlus />
                    Tambah Pemasukan
                </button>

            </div>

            {/* Filter */}
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">

                <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                        Tanggal Awal
                    </label>

                    <div className="relative">
                        <FiCalendar className="absolute left-3 top-3 text-gray-400" />

                        <input
                            type="date"
                            value={tanggalAwal}
                            onChange={(e) => setTanggalAwal(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>
                </div>

                <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                        Tanggal Akhir
                    </label>

                    <div className="relative">
                        <FiCalendar className="absolute left-3 top-3 text-gray-400" />

                        <input
                            type="date"
                            value={tanggalAkhir}
                            onChange={(e) => setTanggalAkhir(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>
                </div>

                <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                        Sumber
                    </label>

                    <select
                        value={sumber}
                        onChange={(e) => setSumber(e.target.value)}
                        className="w-full py-2.5 px-4 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        <option value="">Semua</option>
                        <option value="Servis Kendaraan">
                            Servis Kendaraan
                        </option>
                        <option value="Penjualan Sparepart">
                            Penjualan Sparepart
                        </option>
                        <option value="Lainnya">
                            Lainnya
                        </option>
                    </select>
                </div>

                <button
                    className="bg-green-600 hover:bg-green-700 text-white rounded-xl flex items-center justify-center gap-2 mt-6 h-11 transition"
                >
                    <FiFileText />
                    PDF
                </button>

                <button
                    className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl flex items-center justify-center gap-2 mt-6 h-11 transition"
                >
                    <FiDownload />
                    Excel
                </button>

            </div>

            {/* Toolbar */}
            <div className="flex flex-wrap gap-3 pt-2 border-t">

                <button className="flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-gray-50 transition">
                    <FiPrinter />
                    Cetak
                </button>

                <button className="flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-gray-50 transition">
                    <FiRefreshCw />
                    Refresh
                </button>

            </div>

        </div>
    );
}