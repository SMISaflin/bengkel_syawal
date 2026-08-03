import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { email, noHp } = await req.json();

        if (!email) {
            return NextResponse.json(
                { message: "Email wajib diisi" },
                { status: 400 }
            );
        }

        // 1. Cari user berdasarkan Email di model User
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return NextResponse.json(
                { message: "Data pengguna tidak ditemukan di sistem" },
                { status: 404 }
            );
        }

        // 2. Buat Password Acak Baru (8 Karakter)
        const newRawPassword = Math.random()
            .toString(36)
            .substring(2, 10)
            .toUpperCase();
        const hashedNewPassword = await bcrypt.hash(newRawPassword, 10);

        // 3. Tembak Kredensial Baru ke Fonnte WhatsApp Gateway
        const fonnteToken = process.env.FONNTE_TOKEN;
        let waSent = false;

        // Tentukan nomor tujuan (bisa dikirim lewat body request atau variabel pendukung)
        const targetPhone = noHp || "";

        if (fonnteToken && targetPhone) {
            try {
                const messageContent =
                    `*RESET PASSWORD BENGKEL SYAWAL*\n\n` +
                    `Halo *${user.name || "Pengguna"}*,\n` +
                    `Anda baru saja melakukan permintaan reset password untuk akun Bengkel Syawal.\n\n` +
                    `*KREDENSIAL LOGIN BARU ANDA:*\n` +
                    `• Email : *${user.email}*\n` +
                    `• Password Baru : *${newRawPassword}*\n\n` +
                    `_Demi keamanan, segera login dan ubah password Anda di sistem._`;

                const fonnteRes = await fetch("https://api.fonnte.com/send", {
                    method: "POST",
                    headers: { Authorization: fonnteToken },
                    body: new URLSearchParams({
                        target: targetPhone,
                        message: messageContent,
                        countryCode: "62",
                    }),
                });

                const fonnteData = await fonnteRes.json();
                if (fonnteData.status) waSent = true;
            } catch (waError) {
                console.error("Fonnte Reset Password API Error:", waError);
            }
        }

        // 4. Update Password baru ke Database
        await prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedNewPassword,
            },
        });

        return NextResponse.json(
            {
                message: waSent
                    ? "Password baru berhasil dikirim ke WhatsApp."
                    : "Password berhasil diperbarui di sistem.",
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("FORGOT_PASSWORD_API_ERROR:", error);
        return NextResponse.json(
            { message: "Terjadi kesalahan server internal" },
            { status: 500 }
        );
    }
}