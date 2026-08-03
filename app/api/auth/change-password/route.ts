import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
    try {
        const { passwordLama, passwordBaru } = await req.json();

        if (!passwordLama || !passwordBaru) {
            return NextResponse.json(
                { message: "Password lama dan baru wajib diisi" },
                { status: 400 }
            );
        }

        if (passwordBaru.length < 6) {
            return NextResponse.json(
                { message: "Password baru minimal 6 karakter" },
                { status: 400 }
            );
        }

        // 1. Ambil token dari cookie "token" (karena diset di api/auth/login)
        const cookieStore = await cookies();
        const token = cookieStore.get("token")?.value;

        if (!token) {
            return NextResponse.json(
                { message: "Tidak terautentikasi / Sesi habis" },
                { status: 401 }
            );
        }

        // 2. Dekripsi token menggunakan JWT_SECRET
        let decoded: any;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
        } catch (err) {
            return NextResponse.json(
                { message: "Sesi tidak valid atau telah kadaluarsa" },
                { status: 401 }
            );
        }

        // 3. Cari User berdasarkan userId atau email dari isi token
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { id: decoded.userId },
                    { email: decoded.email }
                ]
            }
        });

        if (!user) {
            return NextResponse.json(
                { message: "Pengguna tidak ditemukan" },
                { status: 404 }
            );
        }

        // 4. Cek Password Lama
        const isPasswordValid = await bcrypt.compare(passwordLama, user.password);
        if (!isPasswordValid) {
            return NextResponse.json(
                { message: "Password lama salah!" },
                { status: 400 }
            );
        }

        // 5. Update Password Baru
        const hashedPassword = await bcrypt.hash(passwordBaru, 10);
        await prisma.user.update({
            where: { id: user.id },
            data: { password: hashedPassword },
        });

        return NextResponse.json(
            { message: "Password berhasil diperbarui" },
            { status: 200 }
        );

    } catch (error) {
        console.error("CHANGE_PASSWORD_ERROR:", error);
        return NextResponse.json(
            { message: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}