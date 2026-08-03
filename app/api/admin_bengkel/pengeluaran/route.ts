import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// =========================================================================
// 1. GET: Mengambil Semua Pengeluaran (Filter Tanggal, Kategori, Search & Total)
// =========================================================================
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);

        const search = searchParams.get("search") || "";
        const kategori = searchParams.get("kategori") || "";
        const startDate = searchParams.get("startDate");
        const endDate = searchParams.get("endDate");

        // Object filter dinamis
        const whereCondition: any = {};

        // Filter Rentang Tanggal
        if (startDate || endDate) {
            whereCondition.tanggal = {};
            if (startDate) {
                whereCondition.tanggal.gte = new Date(`${startDate}T00:00:00.000Z`);
            }
            if (endDate) {
                whereCondition.tanggal.lte = new Date(`${endDate}T23:59:59.999Z`);
            }
        }

        // Filter Kategori (misal: Pembelian Sparepart, Gaji, Operasional, dll)
        if (kategori) {
            whereCondition.kategori = kategori;
        }

        // Filter Pencarian (Keterangan)
        if (search) {
            whereCondition.keterangan = {
                contains: search,
            };
        }

        // Query data pengeluaran dari database
        const daftarPengeluaran = await prisma.pengeluaran.findMany({
            where: whereCondition,
            orderBy: {
                tanggal: "desc",
            },
        });

        // Hitung total akumulasi pengeluaran
        const totalPengeluaran = daftarPengeluaran.reduce(
            (acc, curr) => acc + Number(curr.jumlah),
            0
        );

        return NextResponse.json({
            success: true,
            totalPengeluaran,
            count: daftarPengeluaran.length,
            data: daftarPengeluaran,
        });
    } catch (error) {
        console.error("GET Pengeluaran Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil data pengeluaran",
                error: error instanceof Error ? error.message : "Internal Server Error",
            },
            { status: 500 }
        );
    }
}

// =========================================================================
// 2. POST: Tambah Pengeluaran Baru
// =========================================================================
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { tanggal, kategori, keterangan, jumlah } = body;

        // Validasi Input
        if (!jumlah || Number(jumlah) <= 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Jumlah pengeluaran harus lebih dari 0!",
                },
                { status: 400 }
            );
        }

        if (!keterangan || keterangan.trim() === "") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Keterangan pengeluaran wajib diisi!",
                },
                { status: 400 }
            );
        }

        // Create data pengeluaran baru di Prisma
        const newPengeluaran = await prisma.pengeluaran.create({
            data: {
                tanggal: tanggal ? new Date(tanggal) : new Date(),
                kategori: kategori || "Operasional",
                keterangan,
                jumlah: Number(jumlah),
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Catatan pengeluaran berhasil disimpan",
                data: newPengeluaran,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST Pengeluaran Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: error instanceof Error ? error.message : "Gagal menambah pengeluaran",
            },
            { status: 400 }
        );
    }
}