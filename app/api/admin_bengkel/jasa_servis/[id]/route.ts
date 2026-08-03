import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // Pastikan path prisma helper sesuai dengan project kamu

// ==========================================
// 1. GET BY ID: Ambil 1 Data Berdasarkan ID
// ==========================================
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params; // Wajib di-await untuk Next.js 15+
        const numId = Number(id);

        if (isNaN(numId)) {
            return NextResponse.json(
                { success: false, message: "ID tidak valid" },
                { status: 400 }
            );
        }

        const jasaServis = await prisma.jasaServis.findUnique({
            where: { id: numId },
        });

        if (!jasaServis) {
            return NextResponse.json(
                { success: false, message: "Data jasa servis tidak ditemukan" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { success: true, data: jasaServis },
            { status: 200 }
        );
    } catch (error) {
        console.error("GET BY ID Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil detail data",
                error: error instanceof Error ? error.message : "Internal Server Error",
            },
            { status: 500 }
        );
    }
}

// ==========================================
// 2. PUT: Mengubah/Edit Data Jasa Servis
// ==========================================
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params; // Wajib di-await untuk Next.js 15+
        const numId = Number(id);

        if (isNaN(numId)) {
            return NextResponse.json(
                { success: false, message: "ID tidak valid" },
                { status: 400 }
            );
        }

        const body = await request.json();
        const { kode, nama, kategori, estimasi, harga } = body;

        // 1. Cek apakah data ada di database
        const existingItem = await prisma.jasaServis.findUnique({
            where: { id: numId },
        });

        if (!existingItem) {
            return NextResponse.json(
                { success: false, message: "Data jasa servis tidak ditemukan" },
                { status: 404 }
            );
        }

        // 2. Jika kode diubah, pastikan kode baru belum digunakan oleh data lain
        if (kode && kode !== existingItem.kode) {
            const duplicateKode = await prisma.jasaServis.findUnique({
                where: { kode },
            });

            if (duplicateKode) {
                return NextResponse.json(
                    {
                        success: false,
                        message: `Kode jasa '${kode}' sudah digunakan oleh data lain.`,
                    },
                    { status: 400 }
                );
            }
        }

        // 3. Update data ke Database
        const updatedData = await prisma.jasaServis.update({
            where: { id: numId },
            data: {
                kode: kode ?? existingItem.kode,
                nama: nama ?? existingItem.nama,
                kategori: kategori ?? existingItem.kategori,
                estimasi: estimasi ?? existingItem.estimasi,
                harga: harga !== undefined ? Number(harga) : existingItem.harga,
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Data jasa servis berhasil diperbarui",
                data: updatedData,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("PUT Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal memperbarui data jasa servis",
                error: error instanceof Error ? error.message : "Internal Server Error",
            },
            { status: 500 }
        );
    }
}

// ==========================================
// 3. DELETE: Menghapus Data Jasa Servis
// ==========================================
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const numId = Number(id);

        if (isNaN(numId)) {
            return NextResponse.json(
                { success: false, message: "ID tidak valid" },
                { status: 400 }
            );
        }

        // Cek apakah data ada sebelum dihapus
        const existingItem = await prisma.jasaServis.findUnique({
            where: { id: numId },
        });

        if (!existingItem) {
            return NextResponse.json(
                { success: false, message: "Data tidak ditemukan" },
                { status: 404 }
            );
        }

        await prisma.jasaServis.delete({
            where: { id: numId },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Data jasa servis berhasil dihapus",
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("DELETE Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal menghapus data",
                error: error instanceof Error ? error.message : "Internal Server Error",
            },
            { status: 500 }
        );
    }
}