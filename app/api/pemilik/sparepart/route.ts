import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);

        // 1. Ambil parameter filter dari Query String
        const search = searchParams.get("search")?.trim() || "";
        const kategori = searchParams.get("kategori") || "Semua";
        const status = searchParams.get("status") || "Semua";

        const STOK_MENIPIS_THRESHOLD = 5;

        // 2. Susun dynamic WHERE clause sesuai kolom di model Sparepart (kode, kategori, merek)
        const whereCondition: any = {};

        if (search !== "") {
            whereCondition.OR = [
                { kode: { contains: search } },
                { kategori: { contains: search } },
                { merek: { contains: search } },
            ];
        }

        if (kategori !== "Semua") {
            whereCondition.kategori = kategori;
        }

        if (status === "Habis") {
            whereCondition.stok = 0;
        } else if (status === "Menipis") {
            whereCondition.stok = {
                gt: 0,
                lte: STOK_MENIPIS_THRESHOLD,
            };
        } else if (status === "Aman") {
            whereCondition.stok = {
                gt: STOK_MENIPIS_THRESHOLD,
            };
        }

        // 3. Fetch Data Sparepart
        const spareparts = await prisma.sparepart.findMany({
            where: whereCondition,
            orderBy: {
                createdAt: "desc",
            },
        });

        // 4. Mapping Data ke Response (Tanpa hargaBeli & disesuaikan dengan field Schema)
        const formattedData = spareparts.map((item) => {
            const hargaJualNum = Number(item.hargaJual) || 0;

            // Status Stok Otomatis
            let statusStok = "Aman";
            if (item.stok === 0) {
                statusStok = "Habis";
            } else if (item.stok <= STOK_MENIPIS_THRESHOLD) {
                statusStok = "Menipis";
            }

            return {
                dbId: item.id, // Type: Int
                id: item.kode, // Kode Unik Sparepart
                nama: item.merek ? `${item.merek} (${item.kode})` : item.kode, // Fallback gabungan merek & kode untuk display UI
                kategori: item.kategori || "-",
                merek: item.merek || "-",
                stok: item.stok || 0,
                hargaJual: hargaJualNum,
                statusStok: statusStok,
                createdAt: item.createdAt,
                updatedAt: item.updatedAt,
            };
        });

        // 5. Hitung Stat & Ringkasan Keseluruhan
        const totalJenisPart = await prisma.sparepart.count();

        const allSpareparts = await prisma.sparepart.findMany({
            select: {
                stok: true,
                hargaJual: true,
            },
        });

        const totalUnitStok = allSpareparts.reduce(
            (acc, item) => acc + (item.stok || 0),
            0
        );

        // Total Nilai Aset dihitung berdasarkan (Stok * Harga Jual)
        const totalNilaiAset = allSpareparts.reduce(
            (acc, item) => acc + (item.stok || 0) * (Number(item.hargaJual) || 0),
            0
        );

        const totalStokKritis = allSpareparts.filter(
            (item) => (item.stok || 0) <= STOK_MENIPIS_THRESHOLD
        ).length;

        return NextResponse.json(
            {
                success: true,
                data: formattedData,
                summary: {
                    totalJenisPart,
                    totalUnitStok,
                    totalNilaiAset,
                    totalStokKritis,
                },
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Error GET /api/pemilik/sparepart:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil data sparepart dari database",
                error: error instanceof Error ? error.message : "Internal Server Error",
            },
            { status: 500 }
        );
    }
}