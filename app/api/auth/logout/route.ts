import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
    try {
        const cookieStore = await cookies();

        // 1. Daftar semua kunci cookie otentikasi yang ingin dihapus
        const cookieNames = ["token", "userRole", "userId", "session"];

        // 2. Hapus masing-masing cookie dari server
        for (const name of cookieNames) {
            cookieStore.set(name, "", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: "/",
                expires: new Date(0), // Set tanggal kedaluwarsa ke masa lalu
            });
        }

        // 3. Kembalikan respons sukses
        return NextResponse.json(
            {
                success: true,
                message: "Logout berhasil dan sesi telah dibersihkan",
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("LOGOUT_API_ERROR:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Terjadi kesalahan saat memproses logout",
            },
            { status: 500 }
        );
    }
}