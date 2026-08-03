"use client";

interface FormTransaksiProps {
    tanggal: string;
    pelanggan: string;
    noPolisi: string;
    mekanik: string;
    keluhan: string;

    onTanggalChange: (value: string) => void;
    onPelangganChange: (value: string) => void;
    onNoPolisiChange: (value: string) => void;
    onMekanikChange: (value: string) => void;
    onKeluhanChange: (value: string) => void;
}

const pelangganList = [
    "Andi Setiawan",
    "Budi Santoso",
    "Citra Lestari",
    "Dewa Putra",
    "Eka Pratama",
];

const mekanikList = [
    "Joko",
    "Bambang",
    "Andi",
    "Rizal",
];

export default function FormTransaksi({
    tanggal,
    pelanggan,
    noPolisi,
    mekanik,
    keluhan,
    onTanggalChange,
    onPelangganChange,
    onNoPolisiChange,
    onMekanikChange,
    onKeluhanChange,
}: FormTransaksiProps) {
    return (
        <div className="bg-white rounded-xl shadow border p-6">

            <h2 className="text-lg font-semibold mb-6">
                Informasi Transaksi
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-5">

                {/* Tanggal */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tanggal
                    </label>

                    <input
                        type="date"
                        value={tanggal}
                        onChange={(e) => onTanggalChange(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>

                {/* Pelanggan */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pelanggan
                    </label>

                    <select
                        value={pelanggan}
                        onChange={(e) => onPelangganChange(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                        <option value="">Pilih Pelanggan</option>

                        {pelangganList.map((item) => (
                            <option key={item}>{item}</option>
                        ))}
                    </select>
                </div>

                {/* Nomor Polisi */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        No Polisi
                    </label>

                    <input
                        type="text"
                        value={noPolisi}
                        onChange={(e) => onNoPolisiChange(e.target.value)}
                        placeholder="DT 1234 AB"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>

                {/* Mekanik */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Mekanik
                    </label>

                    <select
                        value={mekanik}
                        onChange={(e) => onMekanikChange(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                        <option value="">Pilih Mekanik</option>

                        {mekanikList.map((item) => (
                            <option key={item}>{item}</option>
                        ))}
                    </select>
                </div>

                {/* Keluhan */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Keluhan
                    </label>

                    <textarea
                        rows={1}
                        value={keluhan}
                        onChange={(e) => onKeluhanChange(e.target.value)}
                        placeholder="Masukkan keluhan pelanggan..."
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>

            </div>
        </div>
    );
}