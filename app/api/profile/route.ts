import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

// GET: Ambil Data Profil
export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("token")?.value;

        if (!token) {
            return NextResponse.json(
                { message: "Tidak terautentikasi / Sesi habis" },
                { status: 401 }
            );
        }

        let decoded: any;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
        } catch (err) {
            return NextResponse.json(
                { message: "Sesi tidak valid" },
                { status: 401 }
            );
        }

        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { id: decoded.userId },
                    { email: decoded.email }
                ]
            },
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

        if (!user) {
            return NextResponse.json(
                { message: "Pengguna tidak ditemukan" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            data: {
                nama: user.name,
                email: user.email,
                telepon: user.telepon || "",
                namaBengkel: user.namaBengkel || "",
                alamatBengkel: user.alamatBengkel || "",
                fotoProfil: user.fotoProfil || "",
                role: user.role,
            },
        });
    } catch (error) {
        console.error("GET_PROFILE_ERROR:", error);
        return NextResponse.json(
            { message: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}

// PUT: Update Data Profil
export async function PUT(req: Request) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("token")?.value;

        if (!token) {
            return NextResponse.json(
                { message: "Tidak terautentikasi / Sesi habis" },
                { status: 401 }
            );
        }

        let decoded: any;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
        } catch (err) {
            return NextResponse.json(
                { message: "Sesi tidak valid" },
                { status: 401 }
            );
        }

        const body = await req.json();
        const { nama, email, telepon, namaBengkel, alamatBengkel, fotoProfil } = body;

        const updatedUser = await prisma.user.update({
            where: { id: decoded.userId },
            data: {
                name: nama,
                email: email,
                telepon: telepon,
                namaBengkel: namaBengkel,
                alamatBengkel: alamatBengkel,
                fotoProfil: fotoProfil,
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