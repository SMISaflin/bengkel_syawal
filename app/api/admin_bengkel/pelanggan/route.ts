import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // Adjust according to your Prisma client path

// GET: Fetch all customers including transaction count
export async function GET() {
    try {
        const pelanggan = await prisma.pelanggan.findMany({
            include: {
                transaksi: true, // Includes related transactions for length check
            },
            orderBy: {
                id: "desc",
            },
        });

        return NextResponse.json({
            success: true,
            data: pelanggan,
        });
    } catch (error) {
        console.error("[GET_PELANGGAN_ERROR]", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil data pelanggan.",
            },
            { status: 500 }
        );
    }
}

// POST: Create a new customer
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { nama, noHp, alamat, kendaraan, plat_nomor } = body;

        if (!nama) {
            return NextResponse.json(
                { success: false, message: "Nama pelanggan wajib diisi." },
                { status: 400 }
            );
        }

        const pelangganBaru = await prisma.pelanggan.create({
            data: {
                nama,
                noHp: noHp || null,
                alamat: alamat || null,
                kendaraan: kendaraan || null,
                plat_nomor: plat_nomor || null,
            },
        });

        return NextResponse.json(
            {
                success: true,
                data: pelangganBaru,
                message: "Pelanggan berhasil ditambahkan.",
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("[POST_PELANGGAN_ERROR]", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal menambahkan data pelanggan.",
            },
            { status: 500 }
        );
    }
}