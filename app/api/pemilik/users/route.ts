import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

// GET: Ambil daftar Admin Bengkel
export async function GET() {
    try {
        const users = await prisma.user.findMany({
            where: {
                role: "ADMIN_BENGKEL",
            },
            select: {
                id: true,
                name: true,
                email: true,
                telepon: true,
                role: true,
                isBlocked: true,
                createdAt: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json({ data: users });
    } catch (error: any) {
        console.error("ERROR GET /api/pemilik/users:", error);
        return NextResponse.json(
            { message: "Gagal mengambil data akun." },
            { status: 500 }
        );
    }
}

// POST: Tambah Admin Bengkel Baru
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, password, telepon } = body;

        if (!name || !email || !password) {
            return NextResponse.json(
                { message: "Nama, email, dan password wajib diisi." },
                { status: 400 }
            );
        }

        // Cek apakah email sudah terdaftar
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json(
                { message: "Email sudah terdaftar." },
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                telepon: telepon || null,
                role: "ADMIN_BENGKEL",
                isBlocked: false,
            },
            select: {
                id: true,
                name: true,
                email: true,
                telepon: true,
                role: true,
                isBlocked: true,
                createdAt: true,
            },
        });

        return NextResponse.json(
            { message: "Akun berhasil dibuat.", data: newUser },
            { status: 201 }
        );
    } catch (error: any) {
        console.error("ERROR POST /api/pemilik/users:", error);
        return NextResponse.json(
            { message: error?.message || "Gagal membuat akun." },
            { status: 500 }
        );
    }
}