import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface Params {
    params: Promise<{ id: string }>;
}

// PUT: Update sparepart by ID
export async function PUT(req: Request, { params }: Params) {
    try {
        const { id } = await params;
        const numericId = parseInt(id, 10);

        if (isNaN(numericId)) {
            return NextResponse.json({ message: "ID tidak valid." }, { status: 400 });
        }

        const body = await req.json();
        const { kode, kategori, merek, hargaJual, stok } = body;

        const updatedSparepart = await prisma.sparepart.update({
            where: { id: numericId },
            data: {
                kode,
                kategori,
                merek,
                hargaJual: Number(hargaJual),
                stok: Number(stok),
            },
        });

        return NextResponse.json(updatedSparepart, { status: 200 });
    } catch (error) {
        console.error("PUT Sparepart Error:", error);
        return NextResponse.json(
            { message: "Gagal memperbarui data sparepart." },
            { status: 500 }
        );
    }
}

// DELETE: Remove sparepart by ID
export async function DELETE(req: Request, { params }: Params) {
    try {
        const { id } = await params;
        const numericId = parseInt(id, 10);

        if (isNaN(numericId)) {
            return NextResponse.json({ message: "ID tidak valid." }, { status: 400 });
        }

        await prisma.sparepart.delete({
            where: { id: numericId },
        });

        return NextResponse.json(
            { message: "Sparepart berhasil dihapus." },
            { status: 200 }
        );
    } catch (error) {
        console.error("DELETE Sparepart Error:", error);
        return NextResponse.json(
            { message: "Gagal menghapus sparepart." },
            { status: 500 }
        );
    }
}