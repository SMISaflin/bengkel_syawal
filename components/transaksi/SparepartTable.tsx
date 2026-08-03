"use client";

import { FiPlus, FiTrash2 } from "react-icons/fi";

export interface SparepartItem {
    id: number;
    nama: string;
    harga: number;
    qty: number;
}

interface SparepartTableProps {
    sparepartList: SparepartItem[];
    selectedSparepart: string;
    qty: number;
    onSelectedSparepart: (value: string) => void;
    onQtyChange: (value: number) => void;
    onTambah: () => void;
    onHapus: (id: number) => void;
}

const daftarSparepart = [
    {
        id: 1,
        nama: "Oli Mesin Federal Matic",
        harga: 45000,
    },
    {
        id: 2,
        nama: "Filter Udara Vario",
        harga: 22000,
    },
    {
        id: 3,
        nama: "Busi NGK CPR6EA-9",
        harga: 25000,
    },
    {
        id: 4,
        nama: "Aki GS GTZ5S",
        harga: 120000,
    },
];

const rupiah = (nominal: number) =>
    "Rp " + nominal.toLocaleString("id-ID");

export default function SparepartTable({
    sparepartList,
    selectedSparepart,
    qty,
    onSelectedSparepart,
    onQtyChange,
    onTambah,
    onHapus,
}: SparepartTableProps) {
    return (
        <div className="bg-white rounded-xl border shadow">

            {/* Header */}
            <div className="border-b px-5 py-4">
                <h2 className="text-lg font-semibold">
                    Tambah Sparepart
                </h2>
            </div>

            <div className="p-5">

                {/* Form */}
                <div className="flex flex-col lg:flex-row gap-3 mb-5">

                    <select
                        value={selectedSparepart}
                        onChange={(e) =>
                            onSelectedSparepart(e.target.value)
                        }
                        className="flex-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        <option value="">
                            Pilih Sparepart
                        </option>

                        {daftarSparepart.map((item) => (
                            <option
                                key={item.id}
                                value={item.id}
                            >
                                {item.nama}
                            </option>
                        ))}

                    </select>

                    <input
                        type="number"
                        min={1}
                        value={qty}
                        onChange={(e) =>
                            onQtyChange(Number(e.target.value))
                        }
                        className="w-24 border rounded-lg px-3 py-2 text-center"
                        placeholder="Qty"
                    />

                    <button
                        onClick={onTambah}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 rounded-lg flex items-center justify-center gap-2"
                    >
                        <FiPlus />

                        Tambah
                    </button>

                </div>

                {/* Table */}

                <div className="overflow-x-auto">

                    <table className="w-full text-sm">

                        <thead className="bg-gray-50">

                            <tr>

                                <th className="p-3 text-left w-14">
                                    No
                                </th>

                                <th className="p-3 text-left">
                                    Sparepart
                                </th>

                                <th className="p-3 text-center">
                                    Qty
                                </th>

                                <th className="p-3 text-right">
                                    Harga
                                </th>

                                <th className="p-3 text-right">
                                    Subtotal
                                </th>

                                <th className="p-3 text-center w-20">
                                    Aksi
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {sparepartList.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan={6}
                                        className="text-center py-8 text-gray-400"
                                    >
                                        Belum ada sparepart.
                                    </td>

                                </tr>

                            ) : (

                                sparepartList.map((item, index) => (

                                    <tr
                                        key={item.id}
                                        className="border-t hover:bg-gray-50"
                                    >

                                        <td className="p-3">
                                            {index + 1}
                                        </td>

                                        <td className="p-3">
                                            {item.nama}
                                        </td>

                                        <td className="p-3 text-center">
                                            {item.qty}
                                        </td>

                                        <td className="p-3 text-right">
                                            {rupiah(item.harga)}
                                        </td>

                                        <td className="p-3 text-right font-medium">
                                            {rupiah(item.qty * item.harga)}
                                        </td>

                                        <td className="p-3">

                                            <div className="flex justify-center">

                                                <button
                                                    onClick={() =>
                                                        onHapus(item.id)
                                                    }
                                                    className="text-red-600 hover:text-red-800"
                                                >
                                                    <FiTrash2 size={18} />
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                        {sparepartList.length > 0 && (

                            <tfoot>

                                <tr className="border-t bg-gray-50 font-semibold">

                                    <td
                                        colSpan={4}
                                        className="text-right p-3"
                                    >
                                        Total
                                    </td>

                                    <td className="text-right p-3">

                                        {rupiah(
                                            sparepartList.reduce(
                                                (total, item) =>
                                                    total +
                                                    item.qty * item.harga,
                                                0
                                            )
                                        )}

                                    </td>

                                    <td></td>

                                </tr>

                            </tfoot>

                        )}

                    </table>

                </div>

            </div>

        </div>
    );
}