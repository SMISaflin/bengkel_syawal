import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // Adjust this path based on your Prisma setup

// GET: Fetch all spareparts
export async function GET() {
    try {
        const spareparts = await prisma.sparepart.findMany({
            orderBy: { id: "asc" },
        });

        return NextResponse.json(spareparts, { status: 200 });
    } catch (error) {
        console.error("GET Sparepart Error:", error);
        return NextResponse.json(
            { message: "Gagal mengambil data sparepart." },
            { status: 500 }
        );
    }
}

// POST: Create a new sparepart
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { kode, kategori, merek, hargaJual, stok } = body;

        // Basic Validation
        if (!kode || !kategori || !merek) {
            return NextResponse.json(
                { message: "Kode, kategori, dan merek wajib diisi." },
                { status: 400 }
            );
        }

        const newSparepart = await prisma.sparepart.create({
            data: {
                kode,
                kategori,
                merek,
                hargaJual: Number(hargaJual) || 0,
                stok: Number(stok) || 0,
            },
        });

        return NextResponse.json(newSparepart, { status: 201 });
    } catch (error) {
        console.error("POST Sparepart Error:", error);
        return NextResponse.json(
            { message: "Gagal menambahkan sparepart baru." },
            { status: 500 }
        );
    }
}