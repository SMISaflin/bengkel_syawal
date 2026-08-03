import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

async function getAuthUser() {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) return null;

    try {
        const decoded: any = jwt.verify(
            token,
            process.env.JWT_SECRET || "fallback_secret"
        );
        return decoded;
    } catch {
        return null;
    }
}

// GET: Ambil Data Profil Pemilik
export async function GET() {
    try {
        const decoded = await getAuthUser();
        if (!decoded) {
            return NextResponse.json(
                { message: "Tidak terautentikasi" },
                { status: 401 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: {
                id: true,
                name: true,
                email: true,
                telepon: true,
                namaBengkel: true,
                alamatBengkel: true,
                fotoProfil: true,
                role: true,
            },
        });

        if (!user || user.role !== "PEMILIK") {
            return NextResponse.json(
                { message: "Akses ditolak" },
                { status: 403 }
            );
        }

        return NextResponse.json({ data: user });
    } catch (error) {
        console.error("GET_PROFILE_ERROR:", error);
        return NextResponse.json(
            { message: "Terjadi kesalahan server internal" },
            { status: 500 }
        );
    }
}

// PUT: Update Informasi Profil & Foto
export async function PUT(req: Request) {
    try {
        const decoded = await getAuthUser();
        if (!decoded || decoded.role !== "PEMILIK") {
            return NextResponse.json(
                { message: "Akses ditolak / Sesi habis" },
                { status: 401 }
            );
        }

        const body = await req.json();
        const { nama, email, telepon, namaBengkel, alamatBengkel, fotoProfil } = body;

        const updatedUser = await prisma.user.update({
            where: { id: decoded.userId },
            data: {
                name: nama,
                email,
                telepon,
                namaBengkel,
                alamatBengkel,
                fotoProfil,
            },
            select: {
                id: true,
                name: true,
                email: true,
                telepon: true,
                namaBengkel: true,
                alamatBengkel: true,
                fotoProfil: true,
            },
        });

        return NextResponse.json({
            message: "Profil berhasil diperbarui",
            data: updatedUser,
        });
    } catch (error) {
        console.error("PUT_PROFILE_ERROR:", error);
        return NextResponse.json(
            { message: "Gagal memperbarui profil" },
            { status: 500 }
        );
    }
}