import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // Sesuaikan lokasi client Prisma Anda

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const now = new Date();
        // Awal dan akhir bulan saat ini untuk kalkulasi statistik bulanan
        const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfCurrentMonth = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            0,
            23,
            59,
            59
        );

        // -------------------------------------------------------------
        // 1. STATISTIK KEUANGAN BULAN INI
        // -------------------------------------------------------------
        const [pemasukanBulanIni, pengeluaranBulanIni] = await Promise.all([
            prisma.pemasukan.aggregate({
                _sum: { jumlah: true },
                where: {
                    tanggal: {
                        gte: startOfCurrentMonth,
                        lte: endOfCurrentMonth,
                    },
                },
            }),
            prisma.pengeluaran.aggregate({
                _sum: { jumlah: true },
                where: {
                    tanggal: {
                        gte: startOfCurrentMonth,
                        lte: endOfCurrentMonth,
                    },
                },
            }),
        ]);

        // Total akumulasi saldo keseluruhan (sepanjang waktu)
        const [totalPemasukanAllTime, totalPengeluaranAllTime] = await Promise.all([
            prisma.pemasukan.aggregate({ _sum: { jumlah: true } }),
            prisma.pengeluaran.aggregate({ _sum: { jumlah: true } }),
        ]);

        const totalPemasukan = Number(pemasukanBulanIni._sum.jumlah || 0);
        const totalPengeluaran = Number(pengeluaranBulanIni._sum.jumlah || 0);
        const allPemasukan = Number(totalPemasukanAllTime._sum.jumlah || 0);
        const allPengeluaran = Number(totalPengeluaranAllTime._sum.jumlah || 0);
        const saldo = allPemasukan - allPengeluaran;

        // -------------------------------------------------------------
        // 2. STATISTIK SPAREPART & PEGAWAI
        // -------------------------------------------------------------
        const THRESHOLD_STOK_KRITIS = 5; // Batas minimum stok kritis

        const [totalJenisSparepart, stokKritisCount, totalMekanik, totalUserAdmin] =
            await Promise.all([
                prisma.sparepart.count(),
                prisma.sparepart.count({
                    where: {
                        stok: { lte: THRESHOLD_STOK_KRITIS },
                    },
                }),
                prisma.mekanik.count(),
                prisma.user.count({
                    where: { isBlocked: false },
                }),
            ]);

        // -------------------------------------------------------------
        // 3. DATA GRAFIK 6 BULAN TERAKHIR (DALAM JUTA RP)
        // -------------------------------------------------------------
        const monthlyData = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const mStart = new Date(d.getFullYear(), d.getMonth(), 1);
            const mEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);

            const [inRes, outRes] = await Promise.all([
                prisma.pemasukan.aggregate({
                    _sum: { jumlah: true },
                    where: { tanggal: { gte: mStart, lte: mEnd } },
                }),
                prisma.pengeluaran.aggregate({
                    _sum: { jumlah: true },
                    where: { tanggal: { gte: mStart, lte: mEnd } },
                }),
            ]);

            const inVal = Number(inRes._sum.jumlah || 0) / 1_000_000; // Konversi ke Juta Rp
            const outVal = Number(outRes._sum.jumlah || 0) / 1_000_000;

            const monthName = d.toLocaleDateString("id-ID", { month: "short" });

            monthlyData.push({
                month: monthName,
                pemasukan: Number(inVal.toFixed(1)),
                pengeluaran: Number(outVal.toFixed(1)),
            });
        }

        // -------------------------------------------------------------
        // 4. LIST SPAREPART STOK KRITIS
        // -------------------------------------------------------------
        const rawLowStock = await prisma.sparepart.findMany({
            where: {
                stok: { lte: THRESHOLD_STOK_KRITIS },
            },
            take: 5,
            orderBy: { stok: "asc" },
        });

        const lowStockSpareparts = rawLowStock.map((sp) => ({
            name: sp.merek ? `${sp.kode} (${sp.merek})` : sp.kode,
            category: sp.kategori || "Umum",
            stock: sp.stok,
            minStock: THRESHOLD_STOK_KRITIS,
        }));

        // -------------------------------------------------------------
        // 5. TRANSAKSI TERBARU (PEMASUKAN & PENGELUARAN)
        // -------------------------------------------------------------
        const [recentPemasukan, recentPengeluaran] = await Promise.all([
            prisma.pemasukan.findMany({
                take: 5,
                orderBy: { tanggal: "desc" },
                include: {
                    transaksi: {
                        include: { pelanggan: true },
                    },
                },
            }),
            prisma.pengeluaran.findMany({
                take: 5,
                orderBy: { tanggal: "desc" },
            }),
        ]);

        // Gabungkan dan urutkan transaksi terbaru berdasarkan tanggal
        const combinedTransactions = [
            ...recentPemasukan.map((p) => ({
                id: p.transaksi?.noTransaksi || `IN-${p.id}`,
                type: "Pemasukan" as const,
                desc: p.keterangan || `Servis - ${p.transaksi?.pelanggan?.nama || "Pelanggan"}`,
                amount: `+Rp ${Number(p.jumlah).toLocaleString("id-ID")}`,
                date: new Date(p.tanggal).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                }),
                status: "Selesai",
                rawDate: p.tanggal,
            })),
            ...recentPengeluaran.map((k) => ({
                id: `OUT-${k.id}`,
                type: "Pengeluaran" as const,
                desc: k.keterangan || k.kategori || "Pengeluaran Operasional",
                amount: `-Rp ${Number(k.jumlah).toLocaleString("id-ID")}`,
                date: new Date(k.tanggal).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                }),
                status: "Selesai",
                rawDate: k.tanggal,
            })),
        ]
            .sort((a, b) => new Date(b.rawDate).getTime() - new Date(a.rawDate).getTime())
            .slice(0, 5)
            .map(({ rawDate, ...rest }) => rest);

        // -------------------------------------------------------------
        // FINAL RESPONSE
        // -------------------------------------------------------------
        return NextResponse.json({
            success: true,
            data: {
                stats: {
                    totalPemasukan,
                    totalPengeluaran,
                    saldo,
                    totalSparepart: {
                        totalJenis: totalJenisSparepart,
                        stokKritisCount,
                    },
                    totalPegawai: {
                        total: totalMekanik + totalUserAdmin,
                        mekanik: totalMekanik,
                    },
                },
                monthlyData,
                lowStockSpareparts,
                recentTransactions: combinedTransactions,
            },
        });
    } catch (error) {
        console.error("Error pada GET /api/pemilik/dashboard:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil data dashboard.",
            },
            { status: 500 }
        );
    }
}