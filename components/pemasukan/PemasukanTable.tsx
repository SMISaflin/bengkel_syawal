"use client";

import {
    FiEdit,
    FiEye,
    FiPrinter,
    FiTrash2,
} from "react-icons/fi";

interface Pemasukan {
    id: number;
    tanggal: string;
    invoice: string;
    pelanggan: string;
    sumber: string;
    keterangan: string;
    nominal: number;
    status: "Lunas" | "Belum Lunas";
}

interface PemasukanTableProps {
    data: Pemasukan[];
    formatRupiah: (nominal: number) => string;
}

export default function PemasukanTable({
    data,
    formatRupiah,
}: PemasukanTableProps) {
    return (
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">

            <div className="overflow-x-auto">

                <table className="w-full">

                    <thead className="bg-slate-100 border-b">

                        <tr className="text-sm text-slate-700">

                            <th className="px-4 py-3 text-left">
                                No
                            </th>

                            <th className="px-4 py-3 text-left">
                                Tanggal
                            </th>

                            <th className="px-4 py-3 text-left">
                                Invoice
                            </th>

                            <th className="px-4 py-3 text-left">
                                Pelanggan
                            </th>

                            <th className="px-4 py-3 text-left">
                                Sumber
                            </th>

                            <th className="px-4 py-3 text-left">
                                Keterangan
                            </th>

                            <th className="px-4 py-3 text-right">
                                Nominal
                            </th>

                            <th className="px-4 py-3 text-center">
                                Status
                            </th>

                            <th className="px-4 py-3 text-center">
                                Aksi
                            </th>

                        </tr>

                    </thead>

                    <tbody>

                        {data.length > 0 ? (
                            data.map((item, index) => (
                                <tr
                                    key={item.id}
                                    className="border-b hover:bg-slate-50 transition"
                                >

                                    <td className="px-4 py-4">
                                        {index + 1}
                                    </td>

                                    <td className="px-4 py-4">
                                        {item.tanggal}
                                    </td>

                                    <td className="px-4 py-4 font-medium text-blue-600">
                                        {item.invoice}
                                    </td>

                                    <td className="px-4 py-4">
                                        {item.pelanggan}
                                    </td>

                                    <td className="px-4 py-4">
                                        {item.sumber}
                                    </td>

                                    <td className="px-4 py-4">
                                        {item.keterangan}
                                    </td>

                                    <td className="px-4 py-4 text-right font-semibold text-green-600">
                                        {formatRupiah(item.nominal)}
                                    </td>

                                    <td className="px-4 py-4 text-center">

                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-semibold
                                            ${item.status === "Lunas"
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-red-100 text-red-700"
                                                }`}
                                        >
                                            {item.status}
                                        </span>

                                    </td>

                                    <td className="px-4 py-4">

                                        <div className="flex justify-center gap-2">

                                            <button
                                                className="w-9 h-9 rounded-lg bg-sky-100 text-sky-600 hover:bg-sky-600 hover:text-white transition"
                                                title="Detail"
                                            >
                                                <FiEye />
                                            </button>

                                            <button
                                                className="w-9 h-9 rounded-lg bg-yellow-100 text-yellow-600 hover:bg-yellow-500 hover:text-white transition"
                                                title="Edit"
                                            >
                                                <FiEdit />
                                            </button>

                                            <button
                                                className="w-9 h-9 rounded-lg bg-green-100 text-green-600 hover:bg-green-600 hover:text-white transition"
                                                title="Cetak"
                                            >
                                                <FiPrinter />
                                            </button>

                                            <button
                                                className="w-9 h-9 rounded-lg bg-red-100 text-red-600 hover:bg-red-600 hover:text-white transition"
                                                title="Hapus"
                                            >
                                                <FiTrash2 />
                                            </button>

                                        </div>

                                    </td>

                                </tr>
                            ))
                        ) : (

                            <tr>

                                <td
                                    colSpan={9}
                                    className="py-14 text-center text-slate-500"
                                >

                                    <div className="flex flex-col items-center gap-2">

                                        <FiEye className="text-5xl text-slate-300" />

                                        <p className="text-lg font-semibold">
                                            Belum ada data pemasukan
                                        </p>

                                        <span className="text-sm">
                                            Silakan tambahkan data pemasukan terlebih dahulu.
                                        </span>

                                    </div>

                                </td>

                            </tr>

                        )}

                    </tbody>

                </table>

            </div>

            {/* Pagination */}

            <div className="flex flex-col md:flex-row items-center justify-between gap-4 px-6 py-4 border-t bg-slate-50">

                <p className="text-sm text-slate-600">
                    Menampilkan <b>{data.length}</b> data
                </p>

                <div className="flex gap-2">

                    <button className="px-4 py-2 rounded-lg border hover:bg-slate-100">
                        Previous
                    </button>

                    <button className="w-10 h-10 rounded-lg bg-blue-600 text-white">
                        1
                    </button>

                    <button className="w-10 h-10 rounded-lg border hover:bg-slate-100">
                        2
                    </button>

                    <button className="w-10 h-10 rounded-lg border hover:bg-slate-100">
                        3
                    </button>

                    <button className="px-4 py-2 rounded-lg border hover:bg-slate-100">
                        Next
                    </button>

                </div>

            </div>

        </div>
    );
}