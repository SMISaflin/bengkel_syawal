import React from "react";

// Definisi tipe data langsung di dalam file komponen
interface PemasukanItem {
  id: number;
  tanggal: string;
  sumberPemasukan: string;
  keterangan: string;
  nominal: number;
}

// Data statis langsung ditulis di dalam komponen
const dataPemasukan: PemasukanItem[] = [
  { id: 1, tanggal: "19/05/2024", sumberPemasukan: "Servis Kendaraan", keterangan: "Servis Honda Beat", nominal: 160000 },
  { id: 2, tanggal: "19/05/2024", sumberPemasukan: "Penjualan Sparepart", keterangan: "Oli Mesin", nominal: 45000 },
  { id: 3, tanggal: "18/05/2024", sumberPemasukan: "Servis Kendaraan", keterangan: "Servis NMAX", nominal: 220000 },
  { id: 4, tanggal: "18/05/2024", sumberPemasukan: "Penjualan Sparepart", keterangan: "Kampas Rem", nominal: 40000 },
  { id: 5, tanggal: "17/05/2024", sumberPemasukan: "Servis Kendaraan", keterangan: "Servis Vario", nominal: 150000 },
];

export default function PemasukanTable() {
  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat("id-ID").format(angka);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex justify-center items-start">
      <div className="w-full max-w-5xl bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        
        {/* Header Section */}
        <div className="bg-[#0f172a] text-white px-6 py-4 font-bold text-lg">
          7. PEMASUKAN
        </div>

        <div className="p-6">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">Pemasukan</h2>

          {/* Tombol Tambah Pemasukan (Statis) */}
          <div className="mb-6">
            <button
              type="button"
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
            >
              <span className="text-lg leading-none">+</span> Tambah Pemasukan
            </button>
          </div>

          {/* Tabel */}
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 text-sm font-semibold">
                  <th className="py-3.5 px-4 w-16">No</th>
                  <th className="py-3.5 px-4">Tanggal</th>
                  <th className="py-3.5 px-4">Sumber Pemasukan</th>
                  <th className="py-3.5 px-4">Keterangan</th>
                  <th className="py-3.5 px-4 text-right">Nominal (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
                {dataPemasukan.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 font-medium text-slate-600">{index + 1}</td>
                    <td className="py-4 px-4">{item.tanggal}</td>
                    <td className="py-4 px-4">{item.sumberPemasukan}</td>
                    <td className="py-4 px-4">{item.keterangan}</td>
                    <td className="py-4 px-4 text-right font-medium">
                      {formatRupiah(item.nominal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </div>
  );
}