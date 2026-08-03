import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function toNumber(val: any): number {
    return val ? Number(val.toString()) : 0;
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const mode = searchParams.get("mode") || "bulanan"; // harian | bulanan | tahunan
        const date = searchParams.get("date"); // YYYY-MM-DD
        const month = parseInt(searchParams.get("month") || `${new Date().getMonth() + 1}`);
        const year = parseInt(searchParams.get("year") || `${new Date().getFullYear()}`);
        const kategori = searchParams.get("kategori") || "";
        const search = searchParams.get("search") || "";

        // 1. Tentukan Range Tanggal Utama
        let startDate: Date;
        let endDate: Date;

        if (mode === "harian") {
            const selectedDate = date ? new Date(date) : new Date();
            startDate = new Date(selectedDate.setHours(0, 0, 0, 0));
            endDate = new Date(selectedDate.setHours(23, 59, 59, 999));
        } else if (mode === "tahunan") {
            startDate = new Date(year, 0, 1);
            endDate = new Date(year, 11, 31, 23, 59, 59, 999);
        } else {
            // Bulanan (Default)
            startDate = new Date(year, month - 1, 1);
            endDate = new Date(year, month, 0, 23, 59, 59, 999);
        }

        // 2. Build Prisma Where Clause
        const whereClause: any = {
            tanggal: {
                gte: startDate,
                lte: endDate,
            },
        };

        if (kategori && kategori !== "Semua Kategori") {
            whereClause.kategori = kategori;
        }

        if (search) {
            whereClause.OR = [
                { keterangan: { contains: search } },
                { penerima: { contains: search } },
                { kategori: { contains: search } },
            ];
        }

        // 3. Query Data Utama
        const listPengeluaran = await prisma.pengeluaran.findMany({
            where: whereClause,
            orderBy: { tanggal: "desc" },
        });

        // 4. Hitung Statistik Untuk Cards
        const totalPengeluaran = listPengeluaran.reduce((acc, curr) => acc + toNumber(curr.jumlah), 0);
        const totalTransaksi = listPengeluaran.length;

        // Hitung Rata-Rata per Hari
        let daysInPeriod = 1;
        if (mode === "bulanan") {
            daysInPeriod = new Date(year, month, 0).getDate();
        } else if (mode === "tahunan") {
            daysInPeriod = 365;
        }
        const rataRataPerHari = Math.round(totalPengeluaran / daysInPeriod);

        // Hitung Alokasi Utama (Kategori Dominan)
        const kategoriMap: Record<string, number> = {};
        listPengeluaran.forEach((item) => {
            const kat = item.kategori || "Lain-lain";
            kategoriMap[kat] = (kategoriMap[kat] || 0) + toNumber(item.jumlah);
        });

        let alokasiUtamaNama = "-";
        let alokasiUtamaTotal = 0;
        Object.entries(kategoriMap).forEach(([kat, total]) => {
            if (total > alokasiUtamaTotal) {
                alokasiUtamaNama = kat;
                alokasiUtamaTotal = total;
            }
        });

        const alokasiUtamaPersen = totalPengeluaran > 0
            ? Math.round((alokasiUtamaTotal / totalPengeluaran) * 100)
            : 0;

        // Ambil daftar unik kategori untuk dropdown filter
        const allCategories = await prisma.pengeluaran.findMany({
            distinct: ["kategori"],
            select: { kategori: true },
        });
        const categoriesList = allCategories
            .map((c) => c.kategori)
            .filter((k): k is string => Boolean(k));

        return NextResponse.json({
            success: true,
            data: {
                summary: {
                    totalPengeluaran,
                    rataRataPerHari,
                    totalTransaksi,
                    alokasiUtama: {
                        nama: alokasiUtamaNama,
                        persen: alokasiUtamaPersen,
                    },
                },
                categories: categoriesList,
                list: listPengeluaran.map((p) => ({
                    id: p.id,
                    tanggal: p.tanggal,
                    kategori: p.kategori || "Umum",
                    penerima: p.penerima || "-",
                    keterangan: p.keterangan || "-",
                    jumlah: toNumber(p.jumlah),
                })),
            },
        });
    } catch (error: any) {
        console.error("API Error Laporan Pengeluaran:", error);
        return NextResponse.json(
            { success: false, message: "Gagal mengambil data pengeluaran" },
            { status: 500 }
        );
    }
}