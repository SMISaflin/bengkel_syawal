import React from "react";

export default function PengaturanPage() {
    return (
        <div className="min-h-screen bg-slate-50 p-6 flex justify-center items-start">
            <div className="w-full max-w-3xl bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden p-6 space-y-6">

                {/* Judul Halaman */}
                <h2 className="text-xl font-semibold text-slate-800">Pengaturan Bengkel</h2>

                {/* Form Pengaturan */}
                <form className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Nama Bengkel
                        </label>
                        <input
                            type="text"
                            defaultValue="Bengkel Syawal"
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Alamat Bengkel
                        </label>
                        <textarea
                            rows={3}
                            defaultValue="Jl. Contoh Alamat No. 123, Kota Anda"
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Nomor Telepon / WhatsApp
                        </label>
                        <input
                            type="text"
                            defaultValue="081234567890"
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Mata Uang
                        </label>
                        <select
                            defaultValue="IDR"
                            className="w-full border border-slate-300 bg-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                        >
                            <option value="IDR">IDR (Rupiah)</option>
                        </select>
                    </div>

                    <div className="pt-4 border-t border-slate-200 flex justify-end">
                        <button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2.5 rounded-lg text-sm transition-colors shadow-xs cursor-pointer"
                        >
                            Simpan Perubahan
                        </button>
                    </div>
                </form>

            </div>
        </div>
    );
}