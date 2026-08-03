import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("token")?.value;

        if (!token) {
            return NextResponse.json({ message: "Tidak terautentikasi" }, { status: 401 });
        }

        const decoded: any = jwt.verify(
            token,
            process.env.JWT_SECRET || "fallback_secret"
        );

        const { passwordLama, passwordBaru } = await req.json();

        if (!passwordLama || !passwordBaru) {
            return NextResponse.json(
                { message: "Semua field password harus diisi" },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
        });

        if (!user) {
            return NextResponse.json({ message: "Pengguna tidak ditemukan" }, { status: 404 });
        }

        // Verifikasi Password Lama
        const isPasswordValid = await bcrypt.compare(passwordLama, user.password);
        if (!isPasswordValid) {
            return NextResponse.json(
                { message: "Password lama Anda salah!" },
                { status: 400 }
            );
        }

        // Hash Password Baru & Update
        const hashedPassword = await bcrypt.hash(passwordBaru, 10);
        await prisma.user.update({
            where: { id: user.id },
            data: { password: hashedPassword },
        });

        return NextResponse.json({ message: "Password berhasil diperbarui" });
    } catch (error) {
        console.error("CHANGE_PASSWORD_ERROR:", error);
        return NextResponse.json(
            { message: "Terjadi kesalahan saat mengubah password" },
            { status: 500 }
        );
    }
}