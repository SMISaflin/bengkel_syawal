import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ==========================================
// 1. GET: Mengambil Semua Data Jasa Servis
// ==========================================
export async function GET() {
    try {
        const jasaServis = await prisma.jasaServis.findMany({
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(
            {
                success: true,
                data: jasaServis,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("GET Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil data jasa servis",
                error: error instanceof Error ? error.message : "Internal Server Error",
            },
            { status: 500 }
        );
    }
}

// ==========================================
// 2. POST: Menambahkan Data Jasa Servis Baru
// ==========================================
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { kode, nama, kategori, estimasi, harga } = body;

        // Validasi input wajib
        if (!kode || !nama || harga === undefined || harga === null) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Field 'kode', 'nama', dan 'harga' wajib diisi",
                },
                { status: 400 }
            );
        }

        // Cek apakah kode sudah digunakan (Unique Constraint)
        const existingKode = await prisma.jasaServis.findUnique({
            where: { kode },
        });

        if (existingKode) {
            return NextResponse.json(
                {
                    success: false,
                    message: `Kode jasa '${kode}' sudah digunakan. Gunakan kode lain.`,
                },
                { status: 400 }
            );
        }

        // Insert ke Database
        const newJasaServis = await prisma.jasaServis.create({
            data: {
                kode,
                nama,
                kategori: kategori || null,
                estimasi: estimasi || null,
                harga: Number(harga),
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Jasa servis berhasil ditambahkan",
                data: newJasaServis,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal menambahkan jasa servis",
                error: error instanceof Error ? error.message : "Internal Server Error",
            },
            { status: 500 }
        );
    }
}