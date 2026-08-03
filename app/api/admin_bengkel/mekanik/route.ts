import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 1. GET: Ambil Semua Data Mekanik
export async function GET() {
    try {
        const mekanikList = await prisma.mekanik.findMany({
            include: {
                transaksi: true, // mengambil riwayat pekerjaan/transaksi mekanik
            },
            orderBy: {
                id: "desc",
            },
        });

        return NextResponse.json(
            { success: true, data: mekanikList },
            { status: 200 }
        );
    } catch (error) {
        console.error("Error GET /api/admin_bengkel/mekanik:", error);
        return NextResponse.json(
            { success: false, error: "Gagal mengambil data mekanik." },
            { status: 500 }
        );
    }
}

// 2. POST: Tambah Mekanik Baru
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { kode, nama, noHp, alamat } = body;

        // Validasi sederhana
        if (!kode || !nama) {
            return NextResponse.json(
                { success: false, error: "Kode dan Nama mekanik wajib diisi." },
                { status: 400 }
            );
        }

        // Cek apakah kode mekanik sudah digunakan
        const existingCode = await prisma.mekanik.findUnique({
            where: { kode },
        });

        if (existingCode) {
            return NextResponse.json(
                {
                    success: false,
                    error: `Kode mekanik '${kode}' sudah digunakan!`,
                },
                { status: 400 }
            );
        }

        const newMekanik = await prisma.mekanik.create({
            data: {
                kode,
                nama,
                noHp: noHp || null,
                alamat: alamat || null,
            },
        });

        return NextResponse.json(
            { success: true, data: newMekanik },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error POST /api/admin_bengkel/mekanik:", error);
        return NextResponse.json(
            { success: false, error: "Gagal menambahkan mekanik." },
            { status: 500 }
        );
    }
}

// 3. PUT: Update Data Mekanik
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { id, kode, nama, noHp, alamat } = body;

        if (!id) {
            return NextResponse.json(
                { success: false, error: "ID mekanik dibutuhkan." },
                { status: 400 }
            );
        }

        // Cek jika kode diubah dan sudah dipunyai mekanik lain
        const existingCode = await prisma.mekanik.findFirst({
            where: {
                kode,
                NOT: { id: Number(id) },
            },
        });

        if (existingCode) {
            return NextResponse.json(
                {
                    success: false,
                    error: `Kode mekanik '${kode}' sudah digunakan oleh mekanik lain!`,
                },
                { status: 400 }
            );
        }

        const updated = await prisma.mekanik.update({
            where: { id: Number(id) },
            data: {
                kode,
                nama,
                noHp: noHp || null,
                alamat: alamat || null,
            },
        });

        return NextResponse.json(
            { success: true, data: updated },
            { status: 200 }
        );
    } catch (error) {
        console.error("Error PUT /api/admin_bengkel/mekanik:", error);
        return NextResponse.json(
            { success: false, error: "Gagal memperbarui data mekanik." },
            { status: 500 }
        );
    }
}

// 4. DELETE: Hapus Data Mekanik
export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json(
                { success: false, error: "Parameter ID tidak ditemukan." },
                { status: 400 }
            );
        }

        await prisma.mekanik.delete({
            where: { id: Number(id) },
        });

        return NextResponse.json(
            { success: true, message: "Mekanik berhasil dihapus." },
            { status: 200 }
        );
    } catch (error) {
        console.error("Error DELETE /api/admin_bengkel/mekanik:", error);
        return NextResponse.json(
            { success: false, error: "Gagal menghapus mekanik." },
            { status: 500 }
        );
    }
}