"use client";

import { useMemo, useState, useEffect } from "react";
import {
    FiPlus,
    FiSave,
    FiPrinter,
    FiX,
    FiTrash2,
} from "react-icons/fi";

// Model Interfaces Sesuai Schema Prisma
interface Jasa {
    id: number;
    kode: string;
    nama: string;
    harga: number;
}

interface Sparepart {
    id: number;
    kode: string;
    nama: string;
    merek?: string; // <-- Perubahan: Ditambahkan atribut merek
    hargaJual: number;
    stok: number;
}

interface Pelanggan {
    id: number;
    nama: string;
    plat_nomor: string | null;
}

interface Mekanik {
    id: number;
    nama: string;
}

const rupiah = (nominal: number) =>
    "Rp " + (nominal || 0).toLocaleString("id-ID");

export default function TransaksiServisPage() {
    // State Data Master
    const [daftarJasa, setDaftarJasa] = useState<Jasa[]>([]);
    const [daftarSparepart, setDaftarSparepart] = useState<Sparepart[]>([]);
    const [daftarPelanggan, setDaftarPelanggan] = useState<Pelanggan[]>([]);
    const [daftarMekanik, setDaftarMekanik] = useState<Mekanik[]>([]);

    // State Loading & Saving
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isSaving, setIsSaving] = useState<boolean>(false);

    // State Form Header
    const [tanggal, setTanggal] = useState<string>(
        () => new Date().toISOString().split("T")[0]
    );
    const [selectedPelangganId, setSelectedPelangganId] = useState<string>("");
    const [platNomor, setPlatNomor] = useState<string>("");
    const [selectedMekanikId, setSelectedMekanikId] = useState<string>("");

    // State Item Dipilih
    const [jasaDipilih, setJasaDipilih] = useState<Jasa[]>([]);
    const [sparepartDipilih, setSparepartDipilih] = useState<
        (Sparepart & { qty: number })[]
    >([]);

    // State Dropdown/Input Sementara
    const [selectedJasaId, setSelectedJasaId] = useState<string>("");
    const [selectedSparepartId, setSelectedSparepartId] = useState<string>("");
    const [qtySparepart, setQtySparepart] = useState<number>(1);

    useEffect(() => {
        const fetchMasterData = async () => {
            try {
                setIsLoading(true);
                const [resJasa, resSparepart, resPelanggan, resMekanik] = await Promise.all([
                    fetch("/api/admin_bengkel/jasa_servis"),
                    fetch("/api/admin_bengkel/sparepart"),
                    fetch("/api/admin_bengkel/pelanggan"),
                    fetch("/api/admin_bengkel/mekanik"),
                ]);

                const endpoints = [
                    { name: "jasa_servis", res: resJasa },
                    { name: "sparepart", res: resSparepart },
                    { name: "pelanggan", res: resPelanggan },
                    { name: "mekanik", res: resMekanik },
                ];

                const failed = endpoints.filter((item) => !item.res.ok);
                if (failed.length > 0) {
                    const failedNames = failed.map((f) => `${f.name} (${f.res.status})`).join(", ");
                    throw new Error(`Gagal mengambil data dari endpoint: ${failedNames}`);
                }

                const [jasaRes, sparepartRes, pelangganRes, mekanikRes] = await Promise.all([
                    resJasa.json(),
                    resSparepart.json(),
                    resPelanggan.json(),
                    resMekanik.json(),
                ]);

                const jasaData: Jasa[] = jasaRes.data || jasaRes || [];
                const sparepartData: Sparepart[] = sparepartRes.data || sparepartRes || [];
                const pelangganData: Pelanggan[] = pelangganRes.data || pelangganRes || [];
                const mekanikData: Mekanik[] = mekanikRes.data || mekanikRes || [];

                setDaftarJasa(jasaData);
                setDaftarSparepart(sparepartData);
                setDaftarPelanggan(pelangganData);
                setDaftarMekanik(mekanikData);

                if (pelangganData.length > 0) {
                    setSelectedPelangganId(pelangganData[0].id.toString());
                    setPlatNomor(pelangganData[0].plat_nomor || "");
                }
                if (mekanikData.length > 0) {
                    setSelectedMekanikId(mekanikData[0].id.toString());
                }
            } catch (error) {
                console.error("Gagal mengambil data dari database:", error);
                alert(error instanceof Error ? error.message : "Terjadi kesalahan sistem saat memuat data.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchMasterData();
    }, []);

    const handleSelectPelanggan = (pelangganIdStr: string) => {
        setSelectedPelangganId(pelangganIdStr);
        const selected = daftarPelanggan.find((p) => p.id === Number(pelangganIdStr));
        setPlatNomor(selected ? selected.plat_nomor || "" : "");
    };

    // Kalkulasi Subtotal & Total Pembayaran
    const subtotalJasa = useMemo(
        () => jasaDipilih.reduce((a, b) => a + Number(b.harga), 0),
        [jasaDipilih]
    );

    const subtotalSparepart = useMemo(
        () => sparepartDipilih.reduce((a, b) => a + b.qty * Number(b.hargaJual), 0),
        [sparepartDipilih]
    );

    const grandTotal = subtotalJasa + subtotalSparepart;

    // Handlers Jasa
    const handleTambahJasa = () => {
        if (!selectedJasaId) return;
        const jasaItem = daftarJasa.find((j) => j.id === Number(selectedJasaId));

        if (jasaItem) {
            const exists = jasaDipilih.some((j) => j.id === jasaItem.id);
            if (exists) {
                alert("Jasa ini sudah ditambahkan ke daftar!");
                return;
            }

            setJasaDipilih((prev) => [...prev, jasaItem]);
            setSelectedJasaId("");
        }
    };

    const handleHapusJasa = (index: number) => {
        setJasaDipilih((prev) => prev.filter((_, i) => i !== index));
    };

    // Handlers Sparepart
    const handleTambahSparepart = () => {
        if (!selectedSparepartId) return;
        const sparepartItem = daftarSparepart.find((s) => s.id === Number(selectedSparepartId));

        if (sparepartItem) {
            const qtyNum = Number(qtySparepart) || 1;
            if (qtyNum <= 0) {
                alert("Jumlah Qty harus minimal 1!");
                return;
            }

            const existingItem = sparepartDipilih.find((s) => s.id === sparepartItem.id);
            const totalQtyBaru = (existingItem ? existingItem.qty : 0) + qtyNum;

            if (totalQtyBaru > sparepartItem.stok) {
                alert(`Stok tidak mencukupi! Stok tersedia: ${sparepartItem.stok}`);
                return;
            }

            setSparepartDipilih((prev) => {
                const indexExist = prev.findIndex((s) => s.id === sparepartItem.id);
                if (indexExist >= 0) {
                    return prev.map((item, idx) =>
                        idx === indexExist ? { ...item, qty: item.qty + qtyNum } : item
                    );
                }
                return [...prev, { ...sparepartItem, qty: qtyNum }];
            });

            setSelectedSparepartId("");
            setQtySparepart(1);
        }
    };

    const handleHapusSparepart = (id: number) => {
        setSparepartDipilih((prev) => prev.filter((s) => s.id !== id));
    };

    const handleResetForm = () => {
        setJasaDipilih([]);
        setSparepartDipilih([]);
        if (daftarPelanggan.length > 0) {
            setSelectedPelangganId(daftarPelanggan[0].id.toString());
            setPlatNomor(daftarPelanggan[0].plat_nomor || "");
        }
        if (daftarMekanik.length > 0) {
            setSelectedMekanikId(daftarMekanik[0].id.toString());
        }
    };

    const handleSimpan = async () => {
        if (!selectedPelangganId || !selectedMekanikId) {
            alert("Harap pilih pelanggan dan mekanik!");
            return;
        }

        if (jasaDipilih.length === 0 && sparepartDipilih.length === 0) {
            alert("Harap pilih minimal 1 jasa atau sparepart!");
            return;
        }

        const dataTransaksi = {
            tanggal,
            pelangganId: Number(selectedPelangganId),
            mekanikId: Number(selectedMekanikId),
            jasa: jasaDipilih.map((j) => ({ id: j.id, harga: Number(j.harga) })),
            sparepart: sparepartDipilih.map((s) => ({
                sparepartId: s.id,
                harga: Number(s.hargaJual),
                qty: s.qty,
            })),
            subtotalJasa,
            subtotalSparepart,
            grandTotal,
        };

        try {
            setIsSaving(true);
            const response = await fetch("/api/admin_bengkel/transaksi-servis", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dataTransaksi),
            });

            if (!response.ok) {
                const errJson = await response.json().catch(() => ({}));
                throw new Error(errJson.message || "Gagal menyimpan transaksi ke server.");
            }

            alert("Transaksi servis berhasil disimpan ke database!");
            handleResetForm();
        } catch (error) {
            console.error("Error saving transaction:", error);
            alert(error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan transaksi.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleCetak = () => {
        window.print();
    };

    const handleBatal = () => {
        if (confirm("Apakah Anda ingin membatalkan dan mereset form transaksi?")) {
            handleResetForm();
        }
    };

    const selectedPelangganObj = daftarPelanggan.find((p) => p.id === Number(selectedPelangganId));

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50 text-slate-600 font-medium">
                Mengambil data dari database...
            </div>
        );
    }

    return (
        <div className="space-y-6 p-2 md:p-6 bg-slate-50 min-h-screen">
            {/* HEADER SECTION - HIDDEN ON PRINT */}
            <div className="print:hidden">
                <h1 className="text-2xl font-bold text-slate-800">Transaksi Servis</h1>
                <p className="text-sm text-slate-500">
                    Kelola rincian servis kendaraan dan cetak nota pembayaran.
                </p>
            </div>

            {/* FORM HEADER - HIDDEN ON PRINT */}
            <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 print:hidden">
                <div className="grid lg:grid-cols-4 gap-4">
                    <div>
                        <label className="text-sm font-medium text-slate-700">Tanggal</label>
                        <input
                            type="date"
                            value={tanggal}
                            onChange={(e) => setTanggal(e.target.value)}
                            className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-700">Pelanggan</label>
                        <select
                            value={selectedPelangganId}
                            onChange={(e) => handleSelectPelanggan(e.target.value)}
                            className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                        >
                            <option value="">-- Pilih Pelanggan --</option>
                            {daftarPelanggan.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.nama}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-700">No Polisi</label>
                        <input
                            value={platNomor}
                            readOnly
                            placeholder="Terisi otomatis"
                            className="mt-1 w-full border border-slate-300 bg-slate-100 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-700">Mekanik</label>
                        <select
                            value={selectedMekanikId}
                            onChange={(e) => setSelectedMekanikId(e.target.value)}
                            className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                        >
                            <option value="">-- Pilih Mekanik --</option>
                            {daftarMekanik.map((m) => (
                                <option key={m.id} value={m.id}>
                                    {m.nama}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* TABLE & NOTA CONTAINER */}
            <div className="grid xl:grid-cols-3 gap-6">
                {/* Jasa Input - HIDDEN ON PRINT */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4 print:hidden">
                    <h2 className="font-semibold text-slate-800">Tambah Jasa Servis</h2>
                    <div className="flex gap-2">
                        <select
                            value={selectedJasaId}
                            onChange={(e) => setSelectedJasaId(e.target.value)}
                            className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                        >
                            <option value="">-- Pilih Jasa Servis --</option>
                            {daftarJasa.map((j) => (
                                <option key={j.id} value={j.id}>
                                    {j.nama} ({rupiah(Number(j.harga))})
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={handleTambahJasa}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg flex items-center gap-1 text-sm transition cursor-pointer"
                        >
                            <FiPlus /> Tambah
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-600">
                                    <th className="py-2 text-left">Jasa</th>
                                    <th className="text-center">Tarif</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-700">
                                {jasaDipilih.length > 0 ? (
                                    jasaDipilih.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="py-3">{item.nama}</td>
                                            <td className="text-center">{rupiah(Number(item.harga))}</td>
                                            <td className="text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => handleHapusJasa(idx)}
                                                    className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                                                    title="Hapus Jasa"
                                                >
                                                    <FiTrash2 />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={3} className="py-6 text-center text-slate-400">
                                            Belum ada jasa dipilih
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Sparepart Input - HIDDEN ON PRINT */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4 print:hidden">
                    <h2 className="font-semibold text-slate-800">Tambah Sparepart</h2>
                    <div className="space-y-2">
                        <select
                            value={selectedSparepartId}
                            onChange={(e) => setSelectedSparepartId(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                        >
                            <option value="">-- Pilih Sparepart --</option>
                            {daftarSparepart.map((s) => (
                                <option key={s.id} value={s.id} disabled={s.stok <= 0}>
                                    {s.nama} {s.merek ? `(${s.merek})` : ""} - {rupiah(Number(s.hargaJual))} | Stok: {s.stok} {s.stok <= 0 ? "(Habis)" : ""}
                                </option>
                            ))}
                        </select>
                        <div className="flex gap-2">
                            <input
                                type="number"
                                min={1}
                                value={qtySparepart}
                                onChange={(e) => setQtySparepart(Math.max(1, Number(e.target.value)))}
                                className="w-20 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                                placeholder="Qty"
                            />
                            <button
                                type="button"
                                onClick={handleTambahSparepart}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg flex items-center justify-center gap-1 text-sm transition cursor-pointer"
                            >
                                <FiPlus /> Tambah
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-600">
                                    <th className="text-left py-2">Sparepart</th>
                                    <th className="text-left py-2">Merek</th>
                                    <th className="text-center">Qty</th>
                                    <th className="text-right">Subtotal</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-700">
                                {sparepartDipilih.length > 0 ? (
                                    sparepartDipilih.map((item) => (
                                        <tr key={item.id}>
                                            <td className="py-3">{item.nama}</td>
                                            <td className="py-3 text-slate-500">{item.merek || "-"}</td>
                                            <td className="text-center">{item.qty}</td>
                                            <td className="text-right">{rupiah(item.qty * Number(item.hargaJual))}</td>
                                            <td className="text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => handleHapusSparepart(item.id)}
                                                    className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                                                    title="Hapus Sparepart"
                                                >
                                                    <FiTrash2 />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="py-6 text-center text-slate-400">
                                            Belum ada sparepart dipilih
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* NOTA PRINT SECTION */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4 print:col-span-3 print:border-none print:shadow-none">
                    <div className="text-center border-b border-slate-200 pb-3">
                        <h2 className="text-xl font-bold text-slate-800">NOTA SERVIS</h2>
                        <p className="text-sm text-slate-500">Bengkel Syawal Motor</p>
                        <p className="text-xs text-slate-400 mt-1">
                            Pelanggan: <span className="font-medium text-slate-600">{selectedPelangganObj?.nama || "-"}</span> | No. Pol:{" "}
                            <span className="font-medium text-slate-600">{platNomor || "-"}</span>
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-500 mb-1">
                            Jasa Servis
                        </h3>
                        <table className="w-full text-sm">
                            <tbody>
                                {jasaDipilih.map((item, idx) => (
                                    <tr key={idx} className="text-slate-700">
                                        <td className="py-1">{item.nama}</td>
                                        <td className="text-right">{rupiah(Number(item.harga))}</td>
                                    </tr>
                                ))}
                                {jasaDipilih.length === 0 && (
                                    <tr>
                                        <td colSpan={2} className="text-xs text-slate-400 py-1 italic">-</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div>
                        <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-500 mb-1">
                            Sparepart
                        </h3>
                        <table className="w-full text-sm">
                            <tbody>
                                {sparepartDipilih.map((item) => (
                                    <tr key={item.id} className="text-slate-700">
                                        <td className="py-1">
                                            {item.nama} {item.merek ? `(${item.merek})` : ""} (x{item.qty})
                                        </td>
                                        <td className="text-right">{rupiah(item.qty * Number(item.hargaJual))}</td>
                                    </tr>
                                ))}
                                {sparepartDipilih.length === 0 && (
                                    <tr>
                                        <td colSpan={2} className="text-xs text-slate-400 py-1 italic">-</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <hr className="border-slate-200" />

                    {/* Rincian Pembayaran */}
                    <div className="space-y-1.5 text-sm text-slate-600 pt-1">
                        <div className="flex justify-between">
                            <span>Subtotal Jasa</span>
                            <span>{rupiah(subtotalJasa)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Subtotal Sparepart</span>
                            <span>{rupiah(subtotalSparepart)}</span>
                        </div>

                        <div className="border-t border-slate-200 pt-3 flex justify-between text-lg font-bold text-green-700">
                            <span>TOTAL BAYAR</span>
                            <span>{rupiah(grandTotal)}</span>
                        </div>
                    </div>

                    <div className="text-center text-xs text-slate-400 border-t border-slate-200 pt-3">
                        Terima kasih telah mempercayakan servis kendaraan Anda kepada kami.
                    </div>
                </div>
            </div>

            {/* ACTION BUTTONS - HIDDEN ON PRINT */}
            <div className="flex justify-end gap-3 pt-2 print:hidden">
                <button
                    type="button"
                    onClick={handleSimpan}
                    disabled={isSaving}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 text-sm font-medium shadow-xs transition cursor-pointer"
                >
                    <FiSave />
                    {isSaving ? "Menyimpan..." : "Simpan"}
                </button>
                <button
                    type="button"
                    onClick={handleCetak}
                    className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 text-sm font-medium shadow-xs transition cursor-pointer"
                >
                    <FiPrinter />
                    Cetak Nota
                </button>
                <button
                    type="button"
                    onClick={handleBatal}
                    className="bg-slate-500 hover:bg-slate-600 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 text-sm font-medium shadow-xs transition cursor-pointer"
                >
                    <FiX />
                    Batal
                </button>
            </div>
        </div>
    );
}