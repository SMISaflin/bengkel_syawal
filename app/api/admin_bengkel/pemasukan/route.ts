import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// =========================================================================
// 1. GET: Mengambil Semua Pemasukan (Filter Tanggal, Search & Ringkasan)
// =========================================================================
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);

        const search = searchParams.get("search") || "";
        const startDate = searchParams.get("startDate");
        const endDate = searchParams.get("endDate");

        // Filter kondisi dinamis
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

        // Filter Pencarian (Keterangan atau No Transaksi Servis)
        if (search) {
            whereCondition.OR = [
                { keterangan: { contains: search } },
                {
                    transaksi: {
                        noTransaksi: { contains: search },
                    },
                },
                {
                    transaksi: {
                        pelanggan: { nama: { contains: search } },
                    },
                },
            ];
        }

        // Query data pemasukan + relasi ke transaksi servis & pelanggan
        const daftarPemasukan = await prisma.pemasukan.findMany({
            where: whereCondition,
            include: {
                transaksi: {
                    select: {
                        id: true,
                        noTransaksi: true,
                        pelanggan: {
                            select: {
                                nama: true,
                                plat_nomor: true,
                            },
                        },
                        mekanik: {
                            select: {
                                nama: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                tanggal: "desc",
            },
        });

        // Hitung total akumulasi pemasukan dari hasil query
        const totalPemasukan = daftarPemasukan.reduce(
            (acc, curr) => acc + Number(curr.jumlah),
            0
        );

        return NextResponse.json({
            success: true,
            totalPemasukan,
            count: daftarPemasukan.length,
            data: daftarPemasukan,
        });
    } catch (error) {
        console.error("GET Pemasukan Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil data pemasukan",
                error: error instanceof Error ? error.message : "Internal Server Error",
            },
            { status: 500 }
        );
    }
}

// =========================================================================
// 2. POST: Tambah Pemasukan Manual (Non-Transaksi Servis)
// =========================================================================
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { tanggal, keterangan, jumlah } = body;

        // Validasi
        if (!jumlah || Number(jumlah) <= 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Jumlah pemasukan harus lebih dari 0!",
                },
                { status: 400 }
            );
        }

        if (!keterangan) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Keterangan pemasukan wajib diisi!",
                },
                { status: 400 }
            );
        }

        // Catatan: Karena model Pemasukan di schema Prisma membutuhkan `transaksiId`
        // yang bersifat unique, pemasukan manual non-servis biasanya membutuhkan
        // penyesuaian schema (transaksiId dijadikan opsional/nullable) atau
        // dibuat via API khusus ini. 

        const newPemasukan = await prisma.pemasukan.create({
            data: {
                tanggal: tanggal ? new Date(tanggal) : new Date(),
                keterangan,
                jumlah: Number(jumlah),
                // Pastikan di schema.prisma `transaksiId` bernilai opsional (`Int?`)
                // jika Anda ingin mencatat pemasukan di luar TransaksiServis!
            } as any,
        });

        return NextResponse.json(
            {
                success: true,
                message: "Catatan pemasukan berhasil ditambahkan",
                data: newPemasukan,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST Pemasukan Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: error instanceof Error ? error.message : "Gagal menambah pemasukan",
            },
            { status: 400 }
        );
    }
}