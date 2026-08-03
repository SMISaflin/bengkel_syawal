import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

// PUT: Edit Data Admin Bengkel
export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await req.json();
        const { name, email, telepon, password } = body;

        if (!name || !email) {
            return NextResponse.json(
                { message: "Nama dan email wajib diisi." },
                { status: 400 }
            );
        }

        // Cek ketersediaan email pada user lain
        const existingUser = await prisma.user.findFirst({
            where: {
                email,
                NOT: { id },
            },
        });

        if (existingUser) {
            return NextResponse.json(
                { message: "Email sudah digunakan oleh pengguna lain." },
                { status: 400 }
            );
        }

        // Persiapkan payload update
        const updateData: Record<string, any> = {
            name,
            email,
            telepon: telepon || null,
        };

        // Jika password diisi, lakukan hash
        if (password && password.trim() !== "") {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const updatedUser = await prisma.user.update({
            where: { id },
            data: updateData,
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

        return NextResponse.json({
            message: "Data akun berhasil diperbarui.",
            data: updatedUser,
        });
    } catch (error: any) {
        console.error("ERROR PUT /api/pemilik/users/[id]:", error);
        return NextResponse.json(
            { message: "Gagal memperbarui data akun." },
            { status: 500 }
        );
    }
}

// PATCH: Toggle Status Block / Unblock
export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await req.json();
        const { isBlocked } = body;

        if (typeof isBlocked !== "boolean") {
            return NextResponse.json(
                { message: "Status isBlocked harus berupa boolean." },
                { status: 400 }
            );
        }

        const updatedUser = await prisma.user.update({
            where: { id },
            data: { isBlocked },
            select: {
                id: true,
                name: true,
                email: true,
                isBlocked: true,
            },
        });

        return NextResponse.json({
            message: `Akun berhasil ${isBlocked ? "diblokir" : "diaktifkan kembali"}.`,
            data: updatedUser,
        });
    } catch (error: any) {
        console.error("ERROR PATCH /api/pemilik/users/[id]:", error);
        return NextResponse.json(
            { message: "Gagal memperbarui status blokir." },
            { status: 500 }
        );
    }
}