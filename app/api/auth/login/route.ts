import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json();

        // Validasi input wajib
        if (!email || !password) {
            return NextResponse.json(
                { message: "Email dan password wajib diisi" },
                { status: 400 }
            );
        }

        // 1. Cari pengguna berdasarkan Email di model User
        const user = await prisma.user.findUnique({
            where: {
                email: email,
            },
        });

        // 2. Validasi Akun Ada
        if (!user) {
            return NextResponse.json(
                { message: "Email atau password salah" },
                { status: 401 }
            );
        }

        // 3. Validasi Password Berdasarkan Hash Bcrypt
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return NextResponse.json(
                { message: "Email atau password salah" },
                { status: 401 }
            );
        }

        // 4. Konstruksi Token Keamanan JWT
        const token = jwt.sign(
            {
                userId: user.id,
                role: user.role,
                name: user.name,
                email: user.email,
            },
            process.env.JWT_SECRET || "fallback_secret",
            { expiresIn: "1d" }
        );

        // Sanitisasi data sebelum dikirim (buang field sensitif password)
        const { password: _, ...userWithoutPassword } = user;

        // Tentukan URL tujuan berdasarkan Role
        const redirectUrl =
            user.role === "PEMILIK" ? "/pemilik" : "/admin_bengkel";

        const response = NextResponse.json(
            {
                message: "Login Berhasil",
                token,
                redirectUrl,
                user: userWithoutPassword,
            },
            { status: 200 }
        );

        // 5. Konfigurasi Cookies untuk pengamanan Middleware Next.js
        const cookieOptions = {
            path: "/",
            maxAge: 86400, // 1 hari dalam detik
            sameSite: "lax" as const,
            secure: process.env.NODE_ENV === "production",
        };

        // Set HTTP-Only Cookie untuk JWT Token Keamanan
        response.cookies.set("token", token, {
            ...cookieOptions,
            httpOnly: true,
        });

        // Set Cookies pendukung untuk Middleware & Client Access
        response.cookies.set("userRole", user.role, {
            ...cookieOptions,
            httpOnly: false,
        });

        response.cookies.set("userId", user.id, {
            ...cookieOptions,
            httpOnly: false,
        });

        return response;
    } catch (error) {
        console.error("LOGIN_ERROR:", error);
        return NextResponse.json(
            { message: "Terjadi kesalahan server internal" },
            { status: 500 }
        );
    }
}