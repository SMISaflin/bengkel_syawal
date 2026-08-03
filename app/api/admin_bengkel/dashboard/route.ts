import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // Adjust import path according to your Prisma client location

export async function GET() {
    try {
        const currentYear = new Date().getFullYear();

        // 1. Total Pemasukan
        const totalPemasukanResult = await prisma.pemasukan.aggregate({
            _sum: {
                jumlah: true,
            },
        });
        const totalPemasukan = totalPemasukanResult._sum.jumlah || 0;

        // 2. Total Pengeluaran
        const totalPengeluaranResult = await prisma.pengeluaran.aggregate({
            _sum: {
                jumlah: true,
            },
        });
        const totalPengeluaran = totalPengeluaranResult._sum.jumlah || 0;

        // 3. Total Sparepart (Stok/Item)
        const totalSparepart = await prisma.sparepart.count();

        // 4. Data Tren Bulanan untuk Grafik Pemasukan & Pengeluaran (12 Bulan)
        const labelsChart = [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "Mei",
            "Jun",
            "Jul",
            "Agu",
            "Sep",
            "Okt",
            "Nov",
            "Des",
        ];

        const chartPemasukan = new Array(12).fill(0);
        const chartPengeluaran = new Array(12).fill(0);

        // Query Pemasukan Tahun Ini
        const rawPemasukan = await prisma.pemasukan.findMany({
            where: {
                tanggal: {
                    gte: new Date(`${currentYear}-01-01T00:00:00.000Z`),
                    lte: new Date(`${currentYear}-12-31T23:59:59.999Z`),
                },
            },
            select: {
                tanggal: true,
                jumlah: true,
            },
        });

        // Query Pengeluaran Tahun Ini
        const rawPengeluaran = await prisma.pengeluaran.findMany({
            where: {
                tanggal: {
                    gte: new Date(`${currentYear}-01-01T00:00:00.000Z`),
                    lte: new Date(`${currentYear}-12-31T23:59:59.999Z`),
                },
            },
            select: {
                tanggal: true,
                jumlah: true,
            },
        });

        // Mengelompokkan Pemasukan Per Bulan
        rawPemasukan.forEach((item) => {
            const month = new Date(item.tanggal).getMonth(); // 0 - 11
            chartPemasukan[month] += Number(item.jumlah || 0);
        });

        // Mengelompokkan Pengeluaran Per Bulan
        rawPengeluaran.forEach((item) => {
            const month = new Date(item.tanggal).getMonth(); // 0 - 11
            chartPengeluaran[month] += Number(item.jumlah || 0);
        });

        return NextResponse.json(
            {
                success: true,
                data: {
                    pemasukan: totalPemasukan,
                    pengeluaran: totalPengeluaran,
                    totalSparepart,
                    labelsChart,
                    chartPemasukan,
                    chartPengeluaran,
                },
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error Dashboard API:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil data dashboard.",
                error: error.message,
            },
            { status: 500 }
        );
    }
}