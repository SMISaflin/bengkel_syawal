"use client";

import {
    FiDollarSign,
    FiTool,
    FiPackage,
    FiLayers,
} from "react-icons/fi";

interface SummaryCardProps {
    servis: number;
    sparepart: number;
    lainnya: number;
}

export default function SummaryCard({
    servis,
    sparepart,
    lainnya,
}: SummaryCardProps) {
    const total = servis + sparepart + lainnya;

    const formatRupiah = (nominal: number) =>
        "Rp " + nominal.toLocaleString("id-ID");

    const percent = (value: number) => {
        if (total === 0) return 0;
        return (value / total) * 100;
    };

    const items = [
        {
            title: "Servis Kendaraan",
            value: servis,
            icon: FiTool,
            color: "bg-blue-500",
        },
        {
            title: "Penjualan Sparepart",
            value: sparepart,
            icon: FiPackage,
            color: "bg-green-500",
        },
        {
            title: "Lainnya",
            value: lainnya,
            icon: FiLayers,
            color: "bg-orange-500",
        },
    ];

    return (
        <div className="bg-white rounded-2xl shadow-sm border p-6">

            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                    <FiDollarSign className="text-green-600 text-2xl" />
                </div>

                <div>
                    <h2 className="font-bold text-lg text-gray-800">
                        Ringkasan Pemasukan
                    </h2>

                    <p className="text-sm text-gray-500">
                        Berdasarkan kategori transaksi
                    </p>
                </div>
            </div>

            <div className="space-y-5">

                {items.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div key={item.title}>

                            <div className="flex items-center justify-between mb-2">

                                <div className="flex items-center gap-3">

                                    <div
                                        className={`${item.color} w-10 h-10 rounded-lg flex items-center justify-center`}
                                    >
                                        <Icon className="text-white" />
                                    </div>

                                    <div>
                                        <p className="text-sm font-medium text-gray-700">
                                            {item.title}
                                        </p>

                                        <p className="text-xs text-gray-500">
                                            {percent(item.value).toFixed(1)}%
                                        </p>
                                    </div>

                                </div>

                                <span className="font-semibold text-gray-800">
                                    {formatRupiah(item.value)}
                                </span>

                            </div>

                            <div className="w-full bg-gray-200 rounded-full h-2">

                                <div
                                    className={`${item.color} h-2 rounded-full`}
                                    style={{
                                        width: `${percent(item.value)}%`,
                                    }}
                                />

                            </div>

                        </div>
                    );
                })}

            </div>

            <div className="border-t mt-6 pt-6">

                <div className="flex justify-between items-center">

                    <div>

                        <p className="text-sm text-gray-500">
                            Total Pemasukan
                        </p>

                        <h2 className="text-3xl font-bold text-green-600">
                            {formatRupiah(total)}
                        </h2>

                    </div>

                    <div className="bg-green-100 text-green-700 px-4 py-2 rounded-xl text-sm font-semibold">
                        {total > 0 ? "Pemasukan Aktif" : "Belum Ada Data"}
                    </div>

                </div>

            </div>

        </div>
    );
}