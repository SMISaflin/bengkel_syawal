import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { userId, newPassword } = await req.json();

        // 1. Validasi Input
        if (!userId || !newPassword) {
            return NextResponse.json(
                { message: "ID User dan Password baru wajib diisi" },
                { status: 400 }
            );
        }

        // 2. Cari User
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            return NextResponse.json(
                { message: "User tidak ditemukan" },
                { status: 404 }
            );
        }

        // 3. Hash Password Baru
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // 4. Update Password User
        await prisma.user.update({
            where: { id: userId },
            data: {
                password: hashedPassword,
            },
        });

        return NextResponse.json(
            { message: "Password berhasil diperbarui" },
            { status: 200 }
        );
    } catch (error) {
        console.error("RESET_PASSWORD_API_ERROR:", error);
        return NextResponse.json(
            { message: "Terjadi kesalahan sistem internal" },
            { status: 500 }
        );
    }
}