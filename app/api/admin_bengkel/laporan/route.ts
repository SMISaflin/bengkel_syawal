import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // Sesuaikan path prisma client di proyek Anda

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const startDateParam = searchParams.get("startDate");
        const endDateParam = searchParams.get("endDate");

        // Filter tanggal (Default: Bulan Berjalan jika tidak ada parameter)
        const now = new Date();
        const defaultStartDate = new Date(now.getFullYear(), now.getMonth(), 1);
        const defaultEndDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

        const startDate = startDateParam ? new Date(`${startDateParam}T00:00:00.000Z`) : defaultStartDate;
        const endDate = endDateParam ? new Date(`${endDateParam}T23:59:59.999Z`) : defaultEndDate;

        const dateFilter = {
            gte: startDate,
            lte: endDate,
        };

        // 1. Fetch Total Pemasukan dalam Periode
        const totalPemasukanAgg = await prisma.pemasukan.aggregate({
            where: { tanggal: dateFilter },
            _sum: { jumlah: true },
            _count: { id: true },
        });

        // 2. Fetch Total Pengeluaran dalam Periode
        const totalPengeluaranAgg = await prisma.pengeluaran.aggregate({
            where: { tanggal: dateFilter },
            _sum: { jumlah: true },
            _count: { id: true },
        });

        const totalPemasukan = Number(totalPemasukanAgg._sum.jumlah ?? 0);
        const totalPengeluaran = Number(totalPengeluaranAgg._sum.jumlah ?? 0);
        const sisaSaldo = totalPemasukan - totalPengeluaran; // Laba Bersih Periode

        // 3. Breakdown Pengeluaran per Kategori (Operasional, Stok, Gaji, dll)
        const pengeluaranPerKategori = await prisma.pengeluaran.groupBy({
            by: ["kategori"],
            where: { tanggal: dateFilter },
            _sum: { jumlah: true },
            _count: { id: true },
        });

        // 4. Fetch Detail Transaksi Pemasukan
        const detailPemasukan = await prisma.pemasukan.findMany({
            where: { tanggal: dateFilter },
            orderBy: { tanggal: "desc" },
        });

        // 5. Fetch Detail Transaksi Pengeluaran
        const detailPengeluaran = await prisma.pengeluaran.findMany({
            where: { tanggal: dateFilter },
            orderBy: { tanggal: "desc" },
        });

        return NextResponse.json(
            {
                success: true,
                periode: {
                    startDate: startDate.toISOString().split("T")[0],
                    endDate: endDate.toISOString().split("T")[0],
                },
                ringkasan: {
                    totalPemasukan,
                    jumlahTransaksiPemasukan: totalPemasukanAgg._count.id || 0,
                    totalPengeluaran,
                    jumlahTransaksiPengeluaran: totalPengeluaranAgg._count.id || 0,
                    sisaSaldo,
                },
                kategoriPengeluaran: pengeluaranPerKategori.map((item) => ({
                    kategori: item.kategori,
                    total: item._sum.jumlah || 0,
                    jumlahTransaksi: item._count.id || 0,
                })),
                detail: {
                    pemasukan: detailPemasukan,
                    pengeluaran: detailPengeluaran,
                },
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error Laporan API:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal memuat data laporan keuangan.",
                error: error.message,
            },
            { status: 500 }
        );
    }
}