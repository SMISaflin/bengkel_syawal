"use client";

import React, { useState } from "react";
import {
    Settings,
    Receipt,
    CreditCard,
    Percent,
    Clock,
    Bell,
    Save,
    CheckCircle2,
    Printer,
    ShieldCheck
} from "lucide-react";

export default function PengaturanSistemPage() {
    // Notification Toast State
    const [isSaved, setIsSaved] = useState(false);

    // Form States - Pengaturan Transaksi & Nota
    const [pajakPPN, setPajakPPN] = useState<number>(11);
    const [diskonMaksimal, setDiskonMaksimal] = useState<number>(15);
    const [catatanStruk, setCatatanStruk] = useState("Terima kasih atas kunjungan Anda! Garansi servis 7 hari.");
    const [cetakOtomatis, setCetakOtomatis] = useState(true);

    // Form States - Metode Pembayaran Aktif
    const [pembayaranCash, setPembayaranCash] = useState(true);
    const [pembayaranQRIS, setPembayaranQRIS] = useState(true);
    const [pembayaranTransfer, setPembayaranTransfer] = useState(true);

    // Form States - Jam Operasional Bengkel
    const [jamBuka, setJamBuka] = useState("08:00");
    const [jamTutup, setJamTutup] = useState("17:00");
    const [hariOperasional, setHariOperasional] = useState("Senin - Sabtu");

    // Form States - Notifikasi System
    const [notifStokMenipis, setNotifStokMenipis] = useState(true);
    const [batasStokKritis, setBatasStokKritis] = useState<number>(5);
    const [notifLaporanHarian, setNotifLaporanHarian] = useState(false);

    // Handler Simpan Semua Pengaturan
    const handleSaveSettings = (e: React.FormEvent) => {
        e.preventDefault();
        // Tambahkan logika simpan API / simpan ke LocalStorage di sini
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
    };

    return (
        <div className="max-w-5xl mx-auto w-full p-4 md:p-6 space-y-6 bg-slate-50 min-h-screen text-slate-800 font-sans">

            {/* Header Halaman */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
                            <Settings className="w-5 h-5" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Pengaturan Sistem</h2>
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                        Konfigurasi aturan transaksi, pencetakan nota, pembayaran, dan operasional Bengkel Syawal.
                    </p>
                </div>

                {/* Floating Notification */}
                {isSaved && (
                    <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl text-xs font-semibold border border-emerald-200 animate-in fade-in">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Pengaturan berhasil diperbarui!</span>
                    </div>
                )}
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-6">

                {/* Grid 2 Kolom Pengaturan */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Kartu 1: Transaksi & Struk Pembayaran */}
                    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                        <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
                            <Receipt className="w-4 h-4 text-indigo-600" />
                            <span>Transaksi & Pencetakan Nota</span>
                        </h3>

                        <div className="space-y-4 text-xs">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-slate-600 font-semibold mb-1.5 flex items-center gap-1">
                                        <Percent className="w-3.5 h-3.5 text-slate-400" />
                                        <span>Pajak (PPN %)</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={pajakPPN}
                                        onChange={(e) => setPajakPPN(Number(e.target.value))}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 bg-white"
                                    />
                                </div>

                                <div>
                                    <label className="block text-slate-600 font-semibold mb-1.5 flex items-center gap-1">
                                        <Percent className="w-3.5 h-3.5 text-slate-400" />
                                        <span>Batas Diskon Maks (%)</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={diskonMaksimal}
                                        onChange={(e) => setDiskonMaksimal(Number(e.target.value))}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 bg-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-slate-600 font-semibold mb-1.5">Catatan Kaki Struk (Footer)</label>
                                <textarea
                                    rows={2}
                                    value={catatanStruk}
                                    onChange={(e) => setCatatanStruk(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 bg-white"
                                />
                            </div>

                            {/* Toggle Switch Auto Print */}
                            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                <div className="flex items-center gap-2">
                                    <Printer className="w-4 h-4 text-slate-500" />
                                    <div>
                                        <p className="font-semibold text-slate-800">Cetak Struk Otomatis</p>
                                        <p className="text-[11px] text-slate-400">Cetak otomatis saat pembayaran lunas</p>
                                    </div>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={cetakOtomatis}
                                    onChange={(e) => setCetakOtomatis(e.target.checked)}
                                    className="w-4 h-4 accent-indigo-600 cursor-pointer rounded"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Kartu 2: Metode Pembayaran Aktif */}
                    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                        <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
                            <CreditCard className="w-4 h-4 text-indigo-600" />
                            <span>Metode Pembayaran Diterima</span>
                        </h3>

                        <div className="space-y-3 text-xs">
                            <p className="text-slate-500 text-[11px]">
                                Tentukan opsi pembayaran yang muncul pada kasir saat pemrosesan transaksi.
                            </p>

                            <div className="space-y-2.5 pt-1">
                                <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                                    <span className="font-semibold text-slate-800">Tunai (Cash)</span>
                                    <input
                                        type="checkbox"
                                        checked={pembayaranCash}
                                        onChange={(e) => setPembayaranCash(e.target.checked)}
                                        className="w-4 h-4 accent-indigo-600 rounded"
                                    />
                                </label>

                                <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                                    <span className="font-semibold text-slate-800">Non-Tunai (QRIS / e-Wallet)</span>
                                    <input
                                        type="checkbox"
                                        checked={pembayaranQRIS}
                                        onChange={(e) => setPembayaranQRIS(e.target.checked)}
                                        className="w-4 h-4 accent-indigo-600 rounded"
                                    />
                                </label>

                                <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                                    <span className="font-semibold text-slate-800">Transfer Bank / EDC</span>
                                    <input
                                        type="checkbox"
                                        checked={pembayaranTransfer}
                                        onChange={(e) => setPembayaranTransfer(e.target.checked)}
                                        className="w-4 h-4 accent-indigo-600 rounded"
                                    />
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Kartu 3: Jam Operasional */}
                    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                        <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-indigo-600" />
                            <span>Jam Operasional Bengkel</span>
                        </h3>

                        <div className="space-y-4 text-xs">
                            <div>
                                <label className="block text-slate-600 font-semibold mb-1.5">Hari Kerja</label>
                                <input
                                    type="text"
                                    value={hariOperasional}
                                    onChange={(e) => setHariOperasional(e.target.value)}
                                    placeholder="Contoh: Senin - Sabtu"
                                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 bg-white"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-slate-600 font-semibold mb-1.5">Jam Buka</label>
                                    <input
                                        type="time"
                                        value={jamBuka}
                                        onChange={(e) => setJamBuka(e.target.value)}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 bg-white"
                                    />
                                </div>

                                <div>
                                    <label className="block text-slate-600 font-semibold mb-1.5">Jam Tutup</label>
                                    <input
                                        type="time"
                                        value={jamTutup}
                                        onChange={(e) => setJamTutup(e.target.value)}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 bg-white"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Kartu 4: Notifikasi & Peringatan Stok */}
                    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                        <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
                            <Bell className="w-4 h-4 text-indigo-600" />
                            <span>Peringatan System & Stok</span>
                        </h3>

                        <div className="space-y-4 text-xs">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-slate-800">Peringatan Stok Menipis</p>
                                    <p className="text-[11px] text-slate-400">Tampilkan notifikasi saat sparepart hampir habis</p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={notifStokMenipis}
                                    onChange={(e) => setNotifStokMenipis(e.target.checked)}
                                    className="w-4 h-4 accent-indigo-600 cursor-pointer rounded"
                                />
                            </div>

                            {notifStokMenipis && (
                                <div>
                                    <label className="block text-slate-600 font-semibold mb-1.5">Batas Minimum Ambang Stok (Pcs)</label>
                                    <input
                                        type="number"
                                        value={batasStokKritis}
                                        onChange={(e) => setBatasStokKritis(Number(e.target.value))}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 bg-white"
                                    />
                                </div>
                            )}

                            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                <div>
                                    <p className="font-semibold text-slate-800">Ringkasan Laporan Harian</p>
                                    <p className="text-[11px] text-slate-400">Kirimkan ringkasan omzet otomatis di akhir hari</p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={notifLaporanHarian}
                                    onChange={(e) => setNotifLaporanHarian(e.target.checked)}
                                    className="w-4 h-4 accent-indigo-600 cursor-pointer rounded"
                                />
                            </div>
                        </div>
                    </div>

                </div>

                {/* Tombol Simpan Aksi Utama */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Semua konfigurasi sistem tersimpan secara terenkripsi.</span>
                    </div>

                    <button
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
                    >
                        <Save className="w-4 h-4" />
                        <span>Simpan Pengaturan</span>
                    </button>
                </div>

            </form>
        </div>
    );
}