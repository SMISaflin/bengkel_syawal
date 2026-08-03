import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // Adjust according to your Prisma client path

interface ContextParams {
    params: {
        id: string;
    };
}

// PUT: Update customer data by ID
export async function PUT(req: Request, { params }: ContextParams) {
    try {
        const pelangganId = parseInt(params.id, 10);

        if (isNaN(pelangganId)) {
            return NextResponse.json(
                { success: false, message: "ID pelanggan tidak valid." },
                { status: 400 }
            );
        }

        const body = await req.json();
        const { nama, noHp, alamat, kendaraan, plat_nomor } = body;

        if (!nama) {
            return NextResponse.json(
                { success: false, message: "Nama pelanggan wajib diisi." },
                { status: 400 }
            );
        }

        const updatedPelanggan = await prisma.pelanggan.update({
            where: { id: pelangganId },
            data: {
                nama,
                noHp: noHp || null,
                alamat: alamat || null,
                kendaraan: kendaraan || null,
                plat_nomor: plat_nomor || null,
            },
        });

        return NextResponse.json({
            success: true,
            data: updatedPelanggan,
            message: "Data pelanggan berhasil diperbarui.",
        });
    } catch (error) {
        console.error("[PUT_PELANGGAN_ERROR]", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal memperbarui data pelanggan.",
            },
            { status: 500 }
        );
    }
}

// DELETE: Delete customer by ID
export async function DELETE(req: Request, { params }: ContextParams) {
    try {
        const pelangganId = parseInt(params.id, 10);

        if (isNaN(pelangganId)) {
            return NextResponse.json(
                { success: false, message: "ID pelanggan tidak valid." },
                { status: 400 }
            );
        }

        await prisma.pelanggan.delete({
            where: { id: pelangganId },
        });

        return NextResponse.json({
            success: true,
            message: "Data pelanggan berhasil dihapus.",
        });
    } catch (error) {
        console.error("[DELETE_PELANGGAN_ERROR]", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal menghapus data pelanggan.",
            },
            { status: 500 }
        );
    }
}