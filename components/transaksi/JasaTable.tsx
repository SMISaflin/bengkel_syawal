"use client";

import { FiPlus, FiTrash2 } from "react-icons/fi";

export interface JasaItem {
    id: number;
    nama: string;
    tarif: number;
}

interface JasaTableProps {
    jasaList: JasaItem[];
    selectedJasa: string;
    onSelectedJasa: (value: string) => void;
    onTambah: () => void;
    onHapus: (id: number) => void;
}

const daftarJasa: JasaItem[] = [
    {
        id: 1,
        nama: "Ganti Oli",
        tarif: 20000,
    },
    {
        id: 2,
        nama: "Tune Up",
        tarif: 60000,
    },
    {
        id: 3,
        nama: "Servis Mesin",
        tarif: 80000,
    },
    {
        id: 4,
        nama: "Servis Rem",
        tarif: 40000,
    },
    {
        id: 5,
        nama: "Ganti Kampas Rem",
        tarif: 50000,
    },
    {
        id: 6,
        nama: "Ganti Ban",
        tarif: 25000,
    },
];

const rupiah = (nominal: number) =>
    "Rp " + nominal.toLocaleString("id-ID");

export default function JasaTable({
    jasaList,
    selectedJasa,
    onSelectedJasa,
    onTambah,
    onHapus,
}: JasaTableProps) {
    return (
        <div className="bg-white rounded-xl border shadow">

            {/* Header */}
            <div className="border-b px-5 py-4">
                <h2 className="font-semibold text-lg">
                    Tambah Jasa Servis
                </h2>
            </div>

            <div className="p-5">

                {/* Form */}
                <div className="flex flex-col sm:flex-row gap-3 mb-5">

                    <select
                        value={selectedJasa}
                        onChange={(e) => onSelectedJasa(e.target.value)}
                        className="flex-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        <option value="">
                            Pilih Jasa
                        </option>

                        {daftarJasa.map((item) => (
                            <option
                                key={item.id}
                                value={item.id}
                            >
                                {item.nama}
                            </option>
                        ))}

                    </select>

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

                                <th className="text-left p-3 w-14">
                                    No
                                </th>

                                <th className="text-left p-3">
                                    Jasa
                                </th>

                                <th className="text-right p-3">
                                    Tarif
                                </th>

                                <th className="text-center p-3 w-20">
                                    Aksi
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {jasaList.length === 0 ? (
                                <tr>

                                    <td
                                        colSpan={4}
                                        className="text-center py-8 text-gray-400"
                                    >
                                        Belum ada jasa servis.
                                    </td>

                                </tr>
                            ) : (
                                jasaList.map((item, index) => (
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

                                        <td className="p-3 text-right">
                                            {rupiah(item.tarif)}
                                        </td>

                                        <td className="p-3">

                                            <div className="flex justify-center">

                                                <button
                                                    onClick={() => onHapus(item.id)}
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

                        {jasaList.length > 0 && (

                            <tfoot>

                                <tr className="border-t bg-gray-50 font-semibold">

                                    <td
                                        colSpan={2}
                                        className="p-3 text-right"
                                    >
                                        Total
                                    </td>

                                    <td className="p-3 text-right">

                                        {rupiah(
                                            jasaList.reduce(
                                                (total, item) =>
                                                    total + item.tarif,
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