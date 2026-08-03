"use client";
import ActionButton from "./ActionButton";
import {
    FiDollarSign,
    FiPrinter,
    FiSave,
    FiX,
} from "react-icons/fi";

interface SummaryCardProps {
    subtotalJasa: number;
    subtotalSparepart: number;
    diskon: number;
    ppn: number;
    grandTotal: number;

    onDiskonChange: (value: number) => void;

    onSimpan?: () => void;
    onCetak?: () => void;
    onBatal?: () => void;
}

const rupiah = (nominal: number) =>
    "Rp " + nominal.toLocaleString("id-ID");

export default function SummaryCard({
    subtotalJasa,
    subtotalSparepart,
    diskon,
    ppn,
    grandTotal,
    onDiskonChange,
    onSimpan,
    onCetak,
    onBatal,
}: SummaryCardProps) {
    return (
        <div className="bg-white rounded-xl shadow border">

            {/* Header */}
            <div className="border-b px-5 py-4 flex items-center gap-2">

                <FiDollarSign className="text-blue-600" />

                <h2 className="font-semibold text-lg">
                    Ringkasan Pembayaran
                </h2>

            </div>

            <div className="p-5 space-y-5">

                {/* Subtotal Jasa */}
                <div className="flex justify-between items-center">

                    <span className="text-gray-600">
                        Subtotal Jasa
                    </span>

                    <span className="font-medium">
                        {rupiah(subtotalJasa)}
                    </span>

                </div>

                {/* Subtotal Sparepart */}
                <div className="flex justify-between items-center">

                    <span className="text-gray-600">
                        Subtotal Sparepart
                    </span>

                    <span className="font-medium">
                        {rupiah(subtotalSparepart)}
                    </span>

                </div>

                {/* Diskon */}
                <div>

                    <label className="block text-sm font-medium mb-2">
                        Diskon
                    </label>

                    <input
                        type="number"
                        min={0}
                        value={diskon}
                        onChange={(e) =>
                            onDiskonChange(Number(e.target.value))
                        }
                        className="w-full rounded-lg border px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    />

                </div>

                {/* PPN */}
                <div className="flex justify-between items-center">

                    <span className="text-gray-600">
                        PPN (11%)
                    </span>

                    <span className="font-medium">
                        {rupiah(ppn)}
                    </span>

                </div>

                <hr />

                {/* Grand Total */}

                <div className="flex justify-between items-center">

                    <span className="text-lg font-bold">
                        Grand Total
                    </span>

                    <span className="text-2xl font-bold text-green-600">
                        {rupiah(grandTotal)}
                    </span>

                </div>

                {/* Tombol */}

                <div className="grid gap-3 pt-2">

                    <ActionButton
                        label="Simpan Transaksi"
                        icon={<FiSave />}
                        color="blue"
                        onClick={onSimpan}
                    />

                    <ActionButton
                        label="Cetak Nota"
                        icon={<FiPrinter />}
                        color="green"
                        onClick={onCetak}
                    />

                    <ActionButton
                        label="Batal"
                        icon={<FiX />}
                        color="gray"
                        onClick={onBatal}
                    />

                </div>

            </div>

        </div>
    );
}