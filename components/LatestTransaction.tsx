"use client";

import {
  FiArrowUpRight,
  FiCalendar,
  FiUser,
} from "react-icons/fi";

interface Transaction {
  id: number;
  tanggal: string;
  pelanggan: string;
  layanan: string;
  total: number;
  status: "Lunas" | "Pending";
}

const transactions: Transaction[] = [
  {
    id: 1,
    tanggal: "21 Jul 2026",
    pelanggan: "Andi Saputra",
    layanan: "Servis Honda Beat",
    total: 350000,
    status: "Lunas",
  },
  {
    id: 2,
    tanggal: "21 Jul 2026",
    pelanggan: "Rizki Ahmad",
    layanan: "Ganti Oli",
    total: 95000,
    status: "Pending",
  },
  {
    id: 3,
    tanggal: "20 Jul 2026",
    pelanggan: "Budi Santoso",
    layanan: "Servis Yamaha NMAX",
    total: 475000,
    status: "Lunas",
  },
  {
    id: 4,
    tanggal: "20 Jul 2026",
    pelanggan: "Fajar Ramadhan",
    layanan: "Tune Up",
    total: 220000,
    status: "Lunas",
  },
];

const formatRupiah = (value: number) => {
  return "Rp " + value.toLocaleString("id-ID");
};

export default function LatestTransaction() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">

      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b">

        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Transaksi Terbaru
          </h2>

          <p className="text-sm text-gray-500">
            Aktivitas transaksi hari ini
          </p>
        </div>

        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1">
          Lihat Semua
          <FiArrowUpRight />
        </button>

      </div>

      {/* List */}
      <div className="divide-y">

        {transactions.map((item) => (
          <div
            key={item.id}
            className="p-5 hover:bg-gray-50 transition"
          >

            <div className="flex justify-between items-start">

              <div>

                <h3 className="font-semibold text-gray-800">
                  {item.layanan}
                </h3>

                <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">

                  <FiUser />

                  {item.pelanggan}

                </div>

                <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">

                  <FiCalendar />

                  {item.tanggal}

                </div>

              </div>

              <div className="text-right">

                <h3 className="font-bold text-green-600">
                  {formatRupiah(item.total)}
                </h3>

                <span
                  className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold
                  ${
                    item.status === "Lunas"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {item.status}
                </span>

              </div>

            </div>

          </div>
        ))}

      </div>

    </div>
  );
}